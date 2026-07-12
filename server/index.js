import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { readDB, writeDB, resetDB } from './db.js';
import { analyzeAudioCall } from './services/ai.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

// Serve uploaded audio files statically
app.use('/api/audio', express.static(path.join(__dirname, '../data/uploads')));

// Setup Multer for upload storage
const UPLOADS_DIR = path.join(__dirname, '../data/uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

const upload = multer({ storage: storage });

// Helper: Calculate statistics
const calculateAdvisorStats = (advisorId, calls) => {
  const advCalls = calls.filter(c => c.advisorId === advisorId);
  const totalCalls = advCalls.length;
  
  if (totalCalls === 0) {
    return { overall: 0, greeting: 0, needs_discovery: 0, product_knowledge: 0, objection_handling: 0, compliance: 0, trial_booking: 0, totalCalls: 0, issueCount: 0, criticalIssues: 0, callsList: [] };
  }

  const sumScores = advCalls.reduce((acc, c) => {
    acc.overall += c.scores.overall;
    acc.greeting += c.scores.greeting;
    acc.needs_discovery += c.scores.needs_discovery;
    acc.product_knowledge += c.scores.product_knowledge || 0;
    acc.objection_handling += c.scores.objection_handling;
    acc.compliance += c.scores.compliance;
    acc.trial_booking += c.scores.trial_booking || 0;
    return acc;
  }, { overall: 0, greeting: 0, needs_discovery: 0, product_knowledge: 0, objection_handling: 0, compliance: 0, trial_booking: 0 });

  const totalIssues = advCalls.reduce((acc, c) => acc + c.issues.length, 0);
  const criticalIssues = advCalls.reduce((acc, c) => acc + c.issues.filter(i => i.severity === 'Critical').length, 0);

  // Group issues by type
  const issueCounts = {};
  advCalls.forEach(c => {
    c.issues.forEach(i => {
      issueCounts[i.issue] = (issueCounts[i.issue] || 0) + 1;
    });
  });

  const commonIssues = Object.entries(issueCounts)
    .map(([issue, count]) => ({ issue, count }))
    .sort((a, b) => b.count - a.count);

  return {
    overall: Math.round(sumScores.overall / totalCalls),
    greeting: Math.round(sumScores.greeting / totalCalls),
    needs_discovery: Math.round(sumScores.needs_discovery / totalCalls),
    product_knowledge: Math.round(sumScores.product_knowledge / totalCalls),
    objection_handling: Math.round(sumScores.objection_handling / totalCalls),
    compliance: Math.round(sumScores.compliance / totalCalls),
    trial_booking: Math.round(sumScores.trial_booking / totalCalls),
    totalCalls,
    issueCount: totalIssues,
    criticalIssues,
    commonIssues,
    callsList: advCalls.sort((a, b) => new Date(b.date) - new Date(a.date))
  };
};

// --- ROUTES ---

// 1. Get Settings
app.get('/api/settings', (req, res) => {
  const db = readDB();
  const apiKey = db.settings?.geminiApiKey || '';
  res.json({
    geminiApiKeyConfigured: apiKey !== '',
    apiKeyMasked: apiKey ? `••••••••••••${apiKey.slice(-4)}` : ''
  });
});

// 2. Update Settings
app.post('/api/settings', (req, res) => {
  const { geminiApiKey } = req.body;
  const db = readDB();
  db.settings = db.settings || {};
  db.settings.geminiApiKey = geminiApiKey || '';
  writeDB(db);
  res.json({ success: true, geminiApiKeyConfigured: db.settings.geminiApiKey !== '' });
});

// 3. Reset Database
app.post('/api/db/reset', (req, res) => {
  const db = resetDB();
  res.json({ success: true, callsCount: db.calls.length });
});

// 4. Get List of Calls (with search / filters)
app.get('/api/calls', (req, res) => {
  const db = readDB();
  const { teamId, advisorId, search } = req.query;
  let filtered = [...db.calls];

  if (teamId) {
    filtered = filtered.filter(c => c.teamId === teamId);
  }
  if (advisorId) {
    filtered = filtered.filter(c => c.advisorId === advisorId);
  }
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(c => 
      c.customerName.toLowerCase().includes(q) || 
      c.advisorName.toLowerCase().includes(q) ||
      (c.summary && c.summary.toLowerCase().includes(q))
    );
  }

  // Sort descending by date
  filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
  res.json(filtered);
});

// 5. Get Call Details
app.get('/api/calls/:id', (req, res) => {
  const db = readDB();
  const call = db.calls.find(c => c.id === req.params.id);
  if (!call) {
    return res.status(404).json({ error: 'Call not found.' });
  }
  res.json(call);
});

// 6. Ingest Call Audio & Run AI Analysis
app.post('/api/calls/upload', upload.single('audio'), async (req, res) => {
  try {
    const { advisorId, customerName } = req.body;
    
    if (!req.file) {
      return res.status(400).json({ error: 'Audio file is required.' });
    }
    if (!advisorId) {
      return res.status(400).json({ error: 'Advisor ID is required.' });
    }
    if (!customerName) {
      return res.status(400).json({ error: 'Customer Name is required.' });
    }

    const db = readDB();
    const advisor = db.advisors.find(a => a.id === advisorId);
    
    if (!advisor) {
      return res.status(404).json({ error: 'Advisor not found.' });
    }

    console.log(`Ingesting call for Advisor: ${advisor.name}, Customer: ${customerName}`);

    // Call analysis (Real Gemini or Simulator fallback)
    const analysis = await analyzeAudioCall(
      req.file.path,
      req.file.originalname,
      advisor.id,
      advisor.name,
      advisor.teamId,
      advisor.teamName,
      customerName
    );

    // Save call to database
    const newCall = {
      id: 'call-' + Date.now(),
      advisorId: advisor.id,
      advisorName: advisor.name,
      teamId: advisor.teamId,
      teamName: advisor.teamName,
      customerName: customerName,
      audioName: req.file.originalname,
      audioFilename: req.file.filename, // multer-generated filename for playback
      analysisMode: analysis.analysisMode || 'simulated', // 'gemini' or 'simulated'
      date: new Date().toISOString(),
      duration: '03:45',
      scores: analysis.scores,
      summary: analysis.summary,
      recommendations: analysis.recommendations,
      issues: analysis.issues,
      transcript: analysis.transcript
    };


    db.calls.push(newCall);
    writeDB(db);

    console.log(`Call successfully processed and saved. ID: ${newCall.id}, Score: ${newCall.scores.overall}`);
    res.json(newCall);

  } catch (error) {
    console.error('Failed to process call upload:', error);
    res.status(500).json({ error: 'Failed to analyze call: ' + error.message });
  }
});

// 6b. Re-analyze an existing call with Gemini AI (retry after quota reset)
app.post('/api/calls/:id/reanalyze', async (req, res) => {
  try {
    const db = readDB();
    const call = db.calls.find(c => c.id === req.params.id);
    if (!call) return res.status(404).json({ error: 'Call not found.' });
    if (!call.audioFilename) return res.status(400).json({ error: 'No audio file attached to this call. Re-upload to analyze.' });

    const audioPath = path.join(UPLOADS_DIR, call.audioFilename);
    if (!fs.existsSync(audioPath)) {
      return res.status(404).json({ error: 'Audio file not found on server. Please re-upload the recording.' });
    }

    const advisor = db.advisors.find(a => a.id === call.advisorId);
    console.log(`Re-analyzing call ${call.id} for ${call.customerName} using Gemini AI...`);

    const analysis = await analyzeAudioCall(
      audioPath,
      call.audioName,
      call.advisorId,
      call.advisorName,
      call.teamId,
      call.teamName,
      call.customerName
    );

    // Update existing call record with new analysis
    call.scores       = analysis.scores;
    call.summary      = analysis.summary;
    call.recommendations = analysis.recommendations;
    call.issues       = analysis.issues;
    call.transcript   = analysis.transcript;
    call.analysisMode = analysis.analysisMode;
    call.reanalyzedAt = new Date().toISOString();

    writeDB(db);
    console.log(`Re-analysis complete for call ${call.id}. Mode: ${call.analysisMode}, Score: ${call.scores.overall}`);
    res.json(call);
  } catch (error) {
    console.error('Re-analysis failed:', error);
    res.status(500).json({ error: 'Re-analysis failed: ' + error.message });
  }
});

// Helper: Recalculate call scores based on active compliance issues
const recalculateCallScores = (call) => {
  if (!call.issues) call.issues = [];
  const activeIssues = call.issues.filter(i => i.contestStatus !== 'approved');
  
  let compliance = 100;
  if (activeIssues.length > 0) {
    const hasCritical = activeIssues.some(i => i.severity === 'Critical');
    const hasHigh = activeIssues.some(i => i.severity === 'High');
    
    if (hasCritical) {
      compliance = 20;
    } else if (hasHigh) {
      compliance = 50;
    } else {
      compliance = 75;
    }
    
    compliance = Math.max(10, compliance - (activeIssues.length - 1) * 5);
  }
  
  call.scores.compliance = compliance;
  
  const sc = call.scores;
  const greeting = sc.greeting || 70;
  const needs_discovery = sc.needs_discovery || 70;
  const product_knowledge = sc.product_knowledge || 70;
  const objection_handling = sc.objection_handling || 70;
  const trial_booking = sc.trial_booking || 70;
  
  call.scores.overall = Math.round((greeting + needs_discovery + product_knowledge + objection_handling + compliance + trial_booking) / 6);
};

// 6c. Contest a compliance flag (Advisor view)
app.post('/api/calls/:id/issues/:issueIdx/contest', (req, res) => {
  try {
    const db = readDB();
    const call = db.calls.find(c => c.id === req.params.id);
    if (!call) return res.status(404).json({ error: 'Call not found.' });
    
    const issueIdx = parseInt(req.params.issueIdx, 10);
    if (!call.issues || !call.issues[issueIdx]) {
      return res.status(404).json({ error: 'Issue not found at specified index.' });
    }
    
    const { reason } = req.body;
    if (!reason) {
      return res.status(400).json({ error: 'Contest reason is required.' });
    }
    
    // Update contest status on this issue
    call.issues[issueIdx].contestStatus = 'pending';
    call.issues[issueIdx].contestReason = reason;
    call.issues[issueIdx].contestedAt = new Date().toISOString();
    
    writeDB(db);
    res.json(call);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 6d. Review contested flag (Team Leader view)
app.post('/api/calls/:id/issues/:issueIdx/review', (req, res) => {
  try {
    const db = readDB();
    const call = db.calls.find(c => c.id === req.params.id);
    if (!call) return res.status(404).json({ error: 'Call not found.' });
    
    const issueIdx = parseInt(req.params.issueIdx, 10);
    if (!call.issues || !call.issues[issueIdx]) {
      return res.status(404).json({ error: 'Issue not found.' });
    }
    
    const { action, notes } = req.body; // action: 'approve' (dismiss issue) or 'reject' (keep issue)
    if (!action || !['approve', 'reject'].includes(action)) {
      return res.status(400).json({ error: 'Action must be "approve" or "reject".' });
    }
    
    // Update status
    call.issues[issueIdx].contestStatus = action === 'approve' ? 'approved' : 'rejected';
    call.issues[issueIdx].leaderNotes = notes || '';
    call.issues[issueIdx].reviewedAt = new Date().toISOString();
    
    // If contest approved, recalculate the compliance score & overall score
    if (action === 'approve') {
      recalculateCallScores(call);
    }
    
    writeDB(db);
    res.json(call);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});




// 7. Get Advisor Dashboard Stats
app.get('/api/stats/advisor/:id', (req, res) => {
  const db = readDB();
  const advisor = db.advisors.find(a => a.id === req.params.id);
  if (!advisor) {
    return res.status(404).json({ error: 'Advisor not found.' });
  }

  const stats = calculateAdvisorStats(advisor.id, db.calls);
  res.json({
    advisor,
    stats
  });
});

// 8. Get Team Leader Dashboard Stats
app.get('/api/stats/leader/:teamId', (req, res) => {
  const db = readDB();
  const team = db.teams.find(t => t.id === req.params.teamId);
  if (!team) {
    return res.status(404).json({ error: 'Team not found.' });
  }

  const teamAdvisors = db.advisors.filter(a => a.teamId === team.id);
  const teamCalls = db.calls.filter(c => c.teamId === team.id);

  const totalCalls = teamCalls.length;
  
  // Calculate average scores
  const sumScores = teamCalls.reduce((acc, c) => {
    acc.overall += c.scores.overall;
    return acc;
  }, { overall: 0 });

  const avgScore = totalCalls > 0 ? Math.round(sumScores.overall / totalCalls) : 0;

  // Breakdown of advisors
  const advisorPerformance = teamAdvisors.map(a => {
    const advStats = calculateAdvisorStats(a.id, db.calls);
    return {
      id: a.id,
      name: a.name,
      avatar: a.avatar,
      callsCount: advStats.totalCalls,
      avgScore: advStats.overall,
      criticalIssues: advStats.criticalIssues,
      complianceRate: advStats.compliance
    };
  }).sort((a, b) => b.avgScore - a.avgScore);

  // Group issues by type
  const issueCounts = {};
  teamCalls.forEach(c => {
    c.issues.forEach(i => {
      issueCounts[i.issue] = (issueCounts[i.issue] || 0) + 1;
    });
  });

  const commonIssues = Object.entries(issueCounts)
    .map(([issue, count]) => {
      // Find severity from template
      const item = teamCalls.find(c => c.issues.find(iss => iss.issue === issue));
      const severity = item ? item.issues.find(iss => iss.issue === issue).severity : 'Medium';
      return { issue, count, severity };
    })
    .sort((a, b) => b.count - a.count);

  // Weekly Trend: past 7 days
  const weeklyTrend = [];
  for (let i = 6; i >= 0; i--) {
    const dateStr = new Date();
    dateStr.setDate(dateStr.getDate() - i);
    const dateFormatted = dateStr.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    
    const dayCalls = teamCalls.filter(c => {
      const cDate = new Date(c.date);
      return cDate.getFullYear() === dateStr.getFullYear() &&
             cDate.getMonth() === dateStr.getMonth() &&
             cDate.getDate() === dateStr.getDate();
    });

    const dayAvg = dayCalls.length > 0
      ? Math.round(dayCalls.reduce((acc, c) => acc + c.scores.overall, 0) / dayCalls.length)
      : null; // null represents no calls on this day

    weeklyTrend.push({
      date: dateFormatted,
      avgScore: dayAvg,
      volume: dayCalls.length
    });
  }

  res.json({
    team,
    totalAdvisors: teamAdvisors.length,
    totalCalls,
    averageScore: avgScore,
    advisorPerformance,
    commonIssues,
    weeklyTrend
  });
});

// 9. Get Sales Director Dashboard Stats
app.get('/api/stats/director', (req, res) => {
  const db = readDB();
  const allCalls = db.calls;
  const totalCalls = allCalls.length;

  if (totalCalls === 0) {
    return res.json({
      totalCalls: 0,
      averageScore: 0,
      complianceRate: 100,
      criticalAlerts: 0,
      teamComparison: [],
      globalIssues: [],
      monthlyTrend: []
    });
  }

  const avgScore = Math.round(allCalls.reduce((acc, c) => acc + c.scores.overall, 0) / totalCalls);

  // Compliance Rate = percentage of calls without Critical/High issues
  const nonCompliantCalls = allCalls.filter(c => 
    c.issues.some(i => i.severity === 'Critical' || i.severity === 'High')
  ).length;
  const complianceRate = Math.round(((totalCalls - nonCompliantCalls) / totalCalls) * 100);

  const criticalAlerts = allCalls.reduce((acc, c) => 
    acc + c.issues.filter(i => i.severity === 'Critical').length, 0
  );

  // Team comparison
  const teamComparison = db.teams.map(t => {
    const tCalls = allCalls.filter(c => c.teamId === t.id);
    const tVol = tCalls.length;
    const tAvg = tVol > 0 ? Math.round(tCalls.reduce((acc, c) => acc + c.scores.overall, 0) / tVol) : 0;
    const tNonCompliant = tCalls.filter(c => 
      c.issues.some(i => i.severity === 'Critical' || i.severity === 'High')
    ).length;
    const tCompliance = tVol > 0 ? Math.round(((tVol - tNonCompliant) / tVol) * 100) : 100;

    return {
      id: t.id,
      name: t.name,
      leader: t.leader,
      advisorCount: db.advisors.filter(a => a.teamId === t.id).length,
      volume: tVol,
      avgScore: tAvg,
      complianceRate: tCompliance
    };
  }).sort((a, b) => b.avgScore - a.avgScore);

  // Global Issues heatmap
  const issueCounts = {};
  allCalls.forEach(c => {
    c.issues.forEach(i => {
      issueCounts[i.issue] = (issueCounts[i.issue] || 0) + 1;
    });
  });

  const globalIssues = Object.entries(issueCounts).map(([issue, count]) => {
    // Find representative severity
    const item = allCalls.find(c => c.issues.find(iss => iss.issue === issue));
    const severity = item ? item.issues.find(iss => iss.issue === issue).severity : 'Medium';
    return { issue, count, severity };
  }).sort((a, b) => b.count - a.count);

  // Monthly trends (past 4 weeks)
  const monthlyTrend = [];
  for (let i = 3; i >= 0; i--) {
    const startOffset = i * 7 + 6;
    const endOffset = i * 7;
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - startOffset);
    const endDate = new Date();
    endDate.setDate(endDate.getDate() - endOffset);

    const weekCalls = allCalls.filter(c => {
      const cDate = new Date(c.date);
      return cDate >= startDate && cDate <= endDate;
    });

    const weekAvg = weekCalls.length > 0
      ? Math.round(weekCalls.reduce((acc, c) => acc + c.scores.overall, 0) / weekCalls.length)
      : 75;

    const label = `Wk -${i}`;
    monthlyTrend.push({
      label: i === 0 ? 'This Week' : label,
      avgScore: weekAvg,
      volume: weekCalls.length
    });
  }

  // Provide dropdown helper lists
  res.json({
    totalCalls,
    averageScore: avgScore,
    complianceRate,
    criticalAlerts,
    teamComparison,
    globalIssues,
    monthlyTrend,
    advisors: db.advisors,
    teams: db.teams
  });
});

// Serve compiled client build in production
const DIST_DIR = path.join(__dirname, '../dist');
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

// Start Server
app.listen(PORT, () => {
  console.log(`FitNova Sales Call Intelligence Backend is running on port ${PORT}`);
});

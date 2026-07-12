import fs from 'fs';
import { readDB } from '../db.js';

// Base64 helper
const fileToBase64 = (filePath) => {
  const fileBuffer = fs.readFileSync(filePath);
  return fileBuffer.toString('base64');
};

// Mock Scenarios for offline usage
const MOCK_SCENARIOS = [
  // Scenario 1: Excellent Call
  {
    scores: { greeting: 92, needs_discovery: 95, product_knowledge: 90, objection_handling: 88, compliance: 100, trial_booking: 95, overall: 93 },
    summary: 'Advisor did an outstanding job mapping client\'s health goals (general toning and strength) to our 3-month coaching package. Excellent tone and active listening. Successfully booked trial.',
    recommendations: 'Outstanding discovery. Keep up the high standard. Try transitioning slightly faster into the trial pitch to save time.',
    details: {
      customerGoal: 'Muscle toning and consistency',
      budget: '₹5,000 to ₹6,000 per month',
      objections: 'Thought it was too expensive or for bodybuilders',
      recommendedPlan: '3-month plan for ₹18,000',
      nextStep: 'Free 7-day trial kickoff call tomorrow at 6 PM'
    },
    issues: [],
    transcript: [
      { speaker: 'Advisor', timestamp: '00:03', text: 'Hello, thank you for connecting with FitNova! My name is [AdvisorName]. May I know who I am speaking with?' },
      { speaker: 'Customer', timestamp: '00:10', text: 'Hi, this is [CustomerName]. I filled out a form on your site earlier today.' },
      { speaker: 'Advisor', timestamp: '00:15', text: 'Ah, yes, [CustomerName]! It is great to speak with you. I noticed you mentioned wanting to work on muscle toning and consistency. Tell me, what does your current routine look like?' },
      { speaker: 'Customer', timestamp: '00:25', text: 'Well, honestly, I work from home and don\'t move much. I try doing pushups, but I lose motivation. I need someone to push me.' },
      { speaker: 'Advisor', timestamp: '00:36', text: 'That makes perfect sense. Accountability is exactly what we specialize in. A dedicated coach checks in with you daily, sets up your workout routines, and monitors your meals. Have you ever worked with a fitness coach before?' },
      { speaker: 'Customer', timestamp: '00:50', text: 'No, never. I always thought it was too expensive or for bodybuilders.' },
      { speaker: 'Advisor', timestamp: '00:55', text: 'A common misconception! Our clients are regular busy professionals. We adjust everything to your budget. Speaking of which, what is your comfortable monthly budget for fitness?' },
      { speaker: 'Customer', timestamp: '01:05', text: 'I think ₹5,000 to ₹6,000 per month is reasonable.' },
      { speaker: 'Advisor', timestamp: '01:10', text: 'That is great. Our 3-month plan fits that perfectly at ₹18,000 total. You get custom diet templates, home workout plans, and daily WhatsApp support. How does that sound?' },
      { speaker: 'Customer', timestamp: '01:21', text: 'Sounds good. Can I try it out first?' },
      { speaker: 'Advisor', timestamp: '01:24', text: 'Absolutely. We offer a free 7-day trial with a coach. They will set up a call and design your first meal chart. Can I book that kickoff call for tomorrow evening?' },
      { speaker: 'Customer', timestamp: '01:36', text: 'Yes, please. Tomorrow at 6 PM works.' },
      { speaker: 'Advisor', timestamp: '01:40', text: 'All set! I\'ll message you the details. Welcome to FitNova, [CustomerName]!' }
    ]
  },
  // Scenario 2: Critical Compliance Breach - Guaranteeing outcomes
  {
    scores: { greeting: 85, needs_discovery: 80, product_knowledge: 60, objection_handling: 65, compliance: 15, trial_booking: 30, overall: 48 },
    summary: 'Advisor breached standard compliance guidelines by guaranteeing a specific weight loss (15kg in 30 days) and claiming FitNova results are medically certified.',
    recommendations: 'CRITICAL WARNING: Re-train advisor immediately on compliance rules. Pushing clinical guarantees violates legal boundaries and creates extreme reputational liability.',
    details: {
      customerGoal: 'Lose 15kg quickly (has thyroid issue)',
      budget: 'Not mentioned',
      objections: 'Doctor said weight loss will be slow; concerned about safety',
      recommendedPlan: 'Direct purchase at ₹15,000 (bypassing trial)',
      nextStep: 'Advisor attempted to send payment link immediately'
    },
    issues: [
      { issue: 'Guaranteed Weight Loss', severity: 'Critical', timestamp: '01:05', quote: 'With our program, we guarantee you will lose all 15 kgs in 30 days. It\'s 100% guaranteed.', reason: 'Advisor guaranteed a loss of 15 kg in exactly 30 days.' },
      { issue: 'Medical Claims', severity: 'High', timestamp: '01:35', quote: 'Our diet plan will completely cure your thyroid and diabetes in 30 days. You won\'t need any medicines.', reason: 'Advisor claimed our programs cure diabetes and thyroid without doctor consulting.' }
    ],
    transcript: [
      { speaker: 'Advisor', timestamp: '00:03', text: 'Hello, this is [AdvisorName] from FitNova. Am I speaking with [CustomerName]?' },
      { speaker: 'Customer', timestamp: '00:08', text: 'Yes, [CustomerName] here.' },
      { speaker: 'Advisor', timestamp: '00:11', text: 'Great. I saw you want to lose weight. How much weight are you planning to lose?' },
      { speaker: 'Customer', timestamp: '00:16', text: 'I have a thyroid issue and I\'ve gained 15 kgs. I want to lose it quickly.' },
      { speaker: 'Advisor', timestamp: '00:23', text: 'Oh, that is very easy. With our program, we guarantee you will lose all 15 kgs in 30 days. It\'s 100% guaranteed.' },
      { speaker: 'Customer', timestamp: '00:32', text: 'Really? But I have thyroid, my doctor said weight loss will be slow.' },
      { speaker: 'Advisor', timestamp: '00:38', text: 'Doctors don\'t want you to cure it because they sell medicines. Our diet plan will completely cure your thyroid and diabetes in 30 days. You won\'t need any medicines. I give you my word.' },
      { speaker: 'Customer', timestamp: '00:52', text: 'Is it safe? What if I don\'t lose it?' },
      { speaker: 'Advisor', timestamp: '00:56', text: 'We will refund your full money back. It\'s risk-free. You just pay ₹15,000 today and start.' },
      { speaker: 'Customer', timestamp: '01:05', text: 'Okay, let me think. Let\'s do the free trial first.' },
      { speaker: 'Advisor', timestamp: '01:10', text: 'No, for thyroid cases we don\'t have trials, you have to buy directly. Shall I send the payment link?' }
    ]
  },
  // Scenario 3: Price Rushing / Missed Needs Discovery
  {
    scores: { greeting: 70, needs_discovery: 30, product_knowledge: 85, objection_handling: 50, compliance: 85, trial_booking: 20, overall: 55 },
    summary: 'Advisor pitched the most expensive pricing package (₹25,000) within 35 seconds of the call starting, without conducting any health history, diet history, or goal assessment.',
    recommendations: 'Re-train on structure. Needs discovery must precede pricing. Establish client challenges and budget constraints before discussing coaching costs.',
    details: {
      customerGoal: 'Wanted to know pricing for personal training',
      budget: 'Low (College student)',
      objections: '₹25,000 is too expensive',
      recommendedPlan: 'Elite Transformation plan (₹25,000 for 3 months)',
      nextStep: 'Customer declined and looked elsewhere'
    },
    issues: [
      { issue: 'Price Before Value', severity: 'High', timestamp: '00:32', quote: 'We have the Elite Transformation plan. It is ₹25,000 for 3 months. It is our best plan.', reason: 'Pitched elite package pricing without identifying customer\'s fitness goals or physical limitations.' }
    ],
    transcript: [
      { speaker: 'Advisor', timestamp: '00:03', text: 'Hello, this is [AdvisorName] from FitNova Coaching.' },
      { speaker: 'Customer', timestamp: '00:08', text: 'Hello. Yes, I wanted to know the pricing for your personal training.' },
      { speaker: 'Advisor', timestamp: '00:12', text: 'Yes! We have the Elite Transformation plan. It is ₹25,000 for 3 months. It is our best plan with our senior-most trainers. Shall we book that for you?' },
      { speaker: 'Customer', timestamp: '00:23', text: 'Wait... ₹25,000? That\'s too expensive. I don\'t even know what I\'m paying for. What does it include?' },
      { speaker: 'Advisor', timestamp: '00:30', text: 'It includes personal workouts and diets. It is very effective.' },
      { speaker: 'Customer', timestamp: '00:36', text: 'But I\'m just a college student. I can\'t afford ₹25,000. Do you have anything cheaper?' },
      { speaker: 'Advisor', timestamp: '00:43', text: 'We have a Basic plan for ₹10,000, but there is no trainer support. It\'s just a PDF file. I recommend the premium one. Can you ask your parents for the budget?' },
      { speaker: 'Customer', timestamp: '00:54', text: 'No, I can\'t ask my parents for that. Let me look elsewhere.' }
    ]
  }
];

export const analyzeAudioCall = async (filePath, originalFilename, advisorId, advisorName, teamId, teamName, customerName) => {
  const db = readDB();
  const apiKey = db.settings?.geminiApiKey || process.env.GEMINI_API_KEY;

  if (apiKey) {
    try {
      console.log(`Starting real Gemini AI analysis for call from ${customerName}...`);
      
      const audioBase64 = fileToBase64(filePath);
      let mimeType = 'audio/mp3';
      if (originalFilename.toLowerCase().endsWith('.wav')) {
        mimeType = 'audio/wav';
      } else if (originalFilename.toLowerCase().endsWith('.ogg')) {
        mimeType = 'audio/ogg';
      } else if (originalFilename.toLowerCase().endsWith('.m4a')) {
        mimeType = 'audio/m4a';
      }

      // Gemini prompt targeting full analysis
      const promptText = `
        Analyze this recorded sales call between our sales advisor named "${advisorName}" and a prospective customer named "${customerName}".
        Perform these tasks:
        1. Transcribe the conversation with speaker diarization. Mark who is speaking: "Advisor" or "Customer".
        2. Set timestamps for each speech segment (approximate based on flow).
        3. Evaluate the advisor's performance out of 100 on these dimensions:
           - Greeting (friendly, introduces brand, gathers name)
           - Needs Discovery (asks about goals, lifestyle, constraints, budget, medical conditions)
           - Product Knowledge (explains program details clearly, confident in services)
           - Objection Handling (empathetic, clarifies value, answers questions)
           - Compliance (polite, does not promise guarantees, does not offer refunds, follows guidelines)
           - Trial Booking (pitches the free trial, attempts to schedule the next step)
           - Overall Score (weighted average, or representative of sales quality)
        4. Detect sales coaching or compliance issues, such as:
           - "Guaranteed Weight Loss" (promising definite results e.g. "guarantee 10kg loss") - Critical Severity.
           - "Medical Claims" (claiming programs cure clinical issues e.g. thyroid/diabetes) - High Severity.
           - "Price Before Value" (pitching pricing before asking lifestyle/health questions or establishing coaching value) - High Severity.
           - "Talking Over Customer" (speaking over the customer, conversational interruptions) - High Severity.
           - "Pressure Selling" (false urgency, pushing payment immediately, forcing card details) - High/Medium Severity.
           - "Hidden Charges" (mentioning additional fees like taxes/handling charges only at the payment link stage) - Medium Severity.
           - "No Trial Booking" (failing to close the call with a free trial offer) - Medium/Low Severity.
        5. Formulate a summary of the interaction, and actionable recommendations for coaching the advisor.
        6. Extract structured data from the call:
           - customerGoal: The customer's primary fitness goal.
           - budget: The customer's stated budget (or "Not mentioned").
           - objections: Any objections raised by the customer.
           - recommendedPlan: The specific plan/package the advisor recommended.
           - nextStep: The agreed upon next step (e.g., trial booking, callback).

        You MUST respond ONLY with a valid JSON object matching the schema below. No markdown wrappers except valid JSON, no surrounding comments.

        
        {
          "scores": {
            "greeting": number (0-100),
            "needs_discovery": number (0-100),
            "product_knowledge": number (0-100),
            "objection_handling": number (0-100),
            "compliance": number (0-100),
            "trial_booking": number (0-100),
            "overall": number (0-100)
          },
          "summary": "string summarizing the call",
          "recommendations": "string of recommendations for the advisor",
          "details": {
            "customerGoal": "string",
            "budget": "string",
            "objections": "string",
            "recommendedPlan": "string",
            "nextStep": "string"
          },
          "issues": [
            {
              "issue": "string naming the issue",
              "severity": "Critical" | "High" | "Medium" | "Low",
              "timestamp": "MM:SS",
              "quote": "string containing the exact words/sentence spoken by the advisor causing this compliance breach",
              "reason": "string describing what advisor did to cause this issue"
            }
          ],
          "transcript": [
            {
              "speaker": "Advisor" | "Customer",
              "timestamp": "MM:SS",
              "text": "string of actual dialogue"
            }
          ]
        }
      `;

      // API Request to Gemini
      // Using gemini-3.5-flash as it supports multimodal audio input and has free tier quota
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  inlineData: {
                    mimeType: mimeType,
                    data: audioBase64
                  }
                },
                {
                  text: promptText
                }
              ]
            }
          ],
          generationConfig: {
            responseMimeType: 'application/json'
          }
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Gemini API HTTP ${response.status}: ${errorText}`);
      }

      const resJson = await response.json();
      const textResult = resJson.candidates?.[0]?.content?.parts?.[0]?.text;
      
      if (!textResult) {
        throw new Error('Empty text content received from Gemini API.');
      }

      // Strip markdown code fences if Gemini wrapped JSON in ```json ... ```
      let cleanText = textResult.trim();
      const fenceMatch = cleanText.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (fenceMatch) cleanText = fenceMatch[1].trim();

      const parsedAnalysis = JSON.parse(cleanText);
      
      // Fill placeholder names if AI left them as variables
      if (parsedAnalysis.transcript) {
        parsedAnalysis.transcript = parsedAnalysis.transcript.map(segment => {
          let text = segment.text;
          text = text.replace(/\[AdvisorName\]/gi, advisorName);
          text = text.replace(/\[CustomerName\]/gi, customerName);
          return { ...segment, text };
        });
      }

      console.log(`Gemini AI analysis complete for ${customerName}. Overall score: ${parsedAnalysis.scores?.overall}`);

      return {
        analysisMode: 'gemini',
        scores: parsedAnalysis.scores || { greeting: 70, needs_discovery: 70, product_knowledge: 70, objection_handling: 70, compliance: 70, trial_booking: 70, overall: 70 },
        summary: parsedAnalysis.summary || 'Summary unavailable.',
        recommendations: parsedAnalysis.recommendations || 'No recommendations generated.',
        issues: parsedAnalysis.issues || [],
        transcript: parsedAnalysis.transcript || []
      };

    } catch (err) {
      console.error('Gemini AI analysis failed:', err.message);
      throw new Error(`Gemini AI analysis failed: ${err.message}. Please check your API key or quota.`);
    }
  }

  // Simulator Fallback (Mock Mode)
  console.log(`Running simulated analysis for customer: ${customerName}`);
  
  // Decide scenario based on customer name hash or index
  let scenarioIndex = 0;
  const nameLower = customerName.toLowerCase();
  if (nameLower.includes('anil') || nameLower.includes('gupta') || nameLower.includes('karan')) {
    scenarioIndex = 1; // Critical compliance breach
  } else if (nameLower.includes('amit') || nameLower.includes('raj') || nameLower.includes('verma')) {
    scenarioIndex = 2; // Price rushing
  } else {
    // Random or based on advisor's name
    scenarioIndex = (advisorName.length + customerName.length) % MOCK_SCENARIOS.length;
  }

  // Clone scenario data and fill placeholders
  const baseScenario = MOCK_SCENARIOS[scenarioIndex];
  const scores = { ...baseScenario.scores };
  const summary = baseScenario.summary
    .replace(/\[AdvisorName\]/gi, advisorName)
    .replace(/\[CustomerName\]/gi, customerName);
  
  const recommendations = baseScenario.recommendations
    .replace(/\[AdvisorName\]/gi, advisorName)
    .replace(/\[CustomerName\]/gi, customerName);

  const issues = baseScenario.issues.map(iss => ({
    ...iss,
    reason: iss.reason.replace(/\[AdvisorName\]/gi, advisorName).replace(/\[CustomerName\]/gi, customerName)
  }));

  const transcript = baseScenario.transcript.map(segment => ({
    ...segment,
    text: segment.text
      .replace(/\[AdvisorName\]/gi, advisorName)
      .replace(/\[CustomerName\]/gi, customerName)
  }));

  // Simulate a delay of 2.5 seconds to represent transcription/diarization loading
  await new Promise(resolve => setTimeout(resolve, 2500));

  return { analysisMode: 'simulated', scores, summary, recommendations, issues, transcript };
};

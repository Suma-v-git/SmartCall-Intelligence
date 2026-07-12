import React, { useState, useEffect } from 'react';
import { 
  Users, 
  User, 
  TrendingUp, 
  Settings as SettingsIcon, 
  Upload as UploadIcon, 
  Award,
  Sparkles,
  Phone
} from 'lucide-react';
import DirectorDashboard from './components/DirectorDashboard';
import LeaderDashboard from './components/LeaderDashboard';
import AdvisorDashboard from './components/AdvisorDashboard';
import CallDetail from './components/CallDetail';
import UploadModal from './components/UploadModal';
import SettingsModal from './components/SettingsModal';

export default function App() {
  const [role, setRole] = useState('Director'); // Director | Leader | Advisor
  const [selectedTeamId, setSelectedTeamId] = useState('team-alpha');
  const [selectedAdvisorId, setSelectedAdvisorId] = useState('adv-1');
  const [selectedCallId, setSelectedCallId] = useState(null);

  // Modals state
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  // Loaded API statistics state
  const [directorStats, setDirectorStats] = useState(null);
  const [leaderStats, setLeaderStats] = useState(null);
  const [advisorStats, setAdvisorStats] = useState(null);

  // Selectable lists for dropdown role contexts
  const [teamsList, setTeamsList] = useState([]);
  const [advisorsList, setAdvisorsList] = useState([]);

  // Fetch stats depending on active state
  const fetchAllStats = () => {
    // 1. Fetch Director
    fetch('/api/stats/director')
      .then(res => res.json())
      .then(data => {
        setDirectorStats(data);
        if (data.teams) setTeamsList(data.teams);
        if (data.advisors) setAdvisorsList(data.advisors);
      })
      .catch(err => console.error(err));

    // 2. Fetch Team Leader
    fetch(`/api/stats/leader/${selectedTeamId}`)
      .then(res => res.json())
      .then(data => setLeaderStats(data))
      .catch(err => console.error(err));

    // 3. Fetch Advisor
    fetch(`/api/stats/advisor/${selectedAdvisorId}`)
      .then(res => res.json())
      .then(data => setAdvisorStats(data))
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchAllStats();
  }, [selectedTeamId, selectedAdvisorId]);

  const handleRoleChange = (newRole) => {
    setRole(newRole);
    setSelectedCallId(null); // Clear active call audit when switching views
  };

  const handleSelectTeamFromDirector = (teamId) => {
    setSelectedTeamId(teamId);
    setRole('Leader');
    setSelectedCallId(null);
  };

  const handleSelectAdvisorFromLeader = (callId, advisorId) => {
    if (advisorId) {
      setSelectedAdvisorId(advisorId);
      setRole('Advisor');
      setSelectedCallId(null);
    }
  };

  const handleSelectCall = (callId, customAdvisorId) => {
    if (customAdvisorId) {
      setSelectedAdvisorId(customAdvisorId);
      setRole('Advisor');
    }
    if (callId) {
      setSelectedCallId(callId);
    }
  };

  return (
    <div className="app-container">
      
      {/* App Header Header */}
      <header className="app-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            background: 'var(--gradient-brand)',
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 'bold',
            fontSize: '16px',
            boxShadow: 'var(--shadow-glow)'
          }}>
            FN
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '6px', fontFamily: 'var(--font-title)' }}>
              <span>FitNova</span>
              <span style={{ fontSize: '10px', background: 'rgba(6, 182, 212, 0.1)', color: 'var(--color-secondary)', padding: '2px 6px', borderRadius: '4px', border: '1px solid rgba(6, 182, 212, 0.2)' }}>
                CALL INTEL
              </span>
            </h1>
          </div>
        </div>

        {/* Role perspective selector buttons */}
        <div style={{ display: 'flex', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-light)', padding: '4px', borderRadius: 'var(--radius-md)', gap: '4px' }}>
          <button 
            className={`btn ${role === 'Director' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.45rem 1rem', fontSize: '0.8rem', gap: '4px' }}
            onClick={() => handleRoleChange('Director')}
          >
            <Award size={14} />
            <span>Director View</span>
          </button>
          
          <button 
            className={`btn ${role === 'Leader' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.45rem 1rem', fontSize: '0.8rem', gap: '4px' }}
            onClick={() => handleRoleChange('Leader')}
          >
            <Users size={14} />
            <span>Leader View</span>
          </button>

          <button 
            className={`btn ${role === 'Advisor' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.45rem 1rem', fontSize: '0.8rem', gap: '4px' }}
            onClick={() => handleRoleChange('Advisor')}
          >
            <User size={14} />
            <span>Advisor View</span>
          </button>
        </div>

        {/* Utility panel controls (Settings + Upload Ingestion) */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            className="btn btn-secondary" 
            style={{ padding: '8px' }}
            onClick={() => setShowSettingsModal(true)}
            title="Configure System Settings"
          >
            <SettingsIcon size={16} />
          </button>
          
          <button 
            className="btn btn-primary"
            style={{ gap: '6px' }}
            onClick={() => setShowUploadModal(true)}
          >
            <UploadIcon size={14} />
            <span>Ingest call</span>
          </button>
        </div>
      </header>

      {/* Main Dashboard Layout Area */}
      <main className="app-content">
        
        {/* Context Selector Bar for Team Leader / Advisor role views */}
        {!selectedCallId && role !== 'Director' && (
          <div className="glass-panel" style={{ padding: '10px 1.5rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-secondary)' }}>
              <Sparkles size={14} style={{ color: 'var(--color-secondary)' }} />
              <span>Select context view parameter:</span>
            </div>

            {role === 'Leader' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Team:</span>
                <select 
                  value={selectedTeamId}
                  onChange={(e) => setSelectedTeamId(e.target.value)}
                  className="form-select"
                  style={{ padding: '4px 8px', fontSize: '12px' }}
                >
                  {teamsList.map(t => (
                    <option key={t.id} value={t.id}>{t.name} ({t.leader})</option>
                  ))}
                </select>
              </div>
            )}

            {role === 'Advisor' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Advisor:</span>
                <select 
                  value={selectedAdvisorId}
                  onChange={(e) => setSelectedAdvisorId(e.target.value)}
                  className="form-select"
                  style={{ padding: '4px 8px', fontSize: '12px' }}
                >
                  {advisorsList.map(a => (
                    <option key={a.id} value={a.id}>{a.name} ({a.teamName})</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

        {/* View Routing Router */}
        {selectedCallId ? (
          <CallDetail 
            callId={selectedCallId} 
            userRole={role}
            onBack={() => setSelectedCallId(null)} 
            onUpdateCall={fetchAllStats}
          />
        ) : role === 'Director' ? (
          <DirectorDashboard 
            data={directorStats} 
            onSelectCall={handleSelectCall} 
            onSelectTeam={handleSelectTeamFromDirector} 
          />
        ) : role === 'Leader' ? (
          <LeaderDashboard 
            data={leaderStats} 
            onSelectCall={handleSelectAdvisorFromLeader} 
            onBackToDirector={() => setRole('Director')} 
          />
        ) : (
          <AdvisorDashboard 
            data={advisorStats} 
            onSelectCall={handleSelectCall} 
            onBackToLeader={leaderStats ? () => setRole('Leader') : null} 
          />
        )}
      </main>

      {/* Popups & Modals */}
      {showUploadModal && (
        <UploadModal 
          onClose={() => setShowUploadModal(false)} 
          onUploadSuccess={(newCall) => {
            fetchAllStats();
            // Automatically view details of the newly uploaded and audited call!
            setSelectedCallId(newCall.id);
            setSelectedAdvisorId(newCall.advisorId);
            setRole('Advisor');
          }} 
        />
      )}

      {showSettingsModal && (
        <SettingsModal 
          onClose={() => setShowSettingsModal(false)} 
          onResetSuccess={() => {
            fetchAllStats();
            setSelectedCallId(null);
          }}
        />
      )}

    </div>
  );
}

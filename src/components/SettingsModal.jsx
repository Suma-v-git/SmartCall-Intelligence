import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  X, 
  Key, 
  Database, 
  Eye, 
  EyeOff, 
  Save, 
  RotateCcw,
  Sparkles,
  ShieldCheck
} from 'lucide-react';

export default function SettingsModal({ onClose, onResetSuccess }) {
  const [apiKey, setApiKey] = useState('');
  const [isConfigured, setIsConfigured] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [saveStatus, setSaveStatus] = useState('idle'); // idle | saving | success
  const [resetStatus, setResetStatus] = useState('idle'); // idle | resetting | success

  // Fetch current config status
  useEffect(() => {
    fetch('/api/settings')
      .then(res => res.json())
      .then(data => {
        setIsConfigured(data.geminiApiKeyConfigured);
        if (data.geminiApiKeyConfigured) {
          setApiKey(data.apiKeyMasked);
        }
      })
      .catch(err => console.error(err));
  }, []);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaveStatus('saving');
    
    try {
      const response = await fetch('/api/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          geminiApiKey: apiKey.includes('••••') ? undefined : apiKey // Don't send masked value if unchanged
        })
      });

      if (!response.ok) throw new Error('Failed to save settings.');

      const result = await response.json();
      setIsConfigured(result.geminiApiKeyConfigured);
      setSaveStatus('success');
      
      setTimeout(() => {
        setSaveStatus('idle');
      }, 2000);

    } catch (err) {
      console.error(err);
      setSaveStatus('idle');
    }
  };

  const handleResetDb = async () => {
    if (!window.confirm('Are you sure you want to reset the database? This will delete all custom uploaded calls and restore seeds.')) {
      return;
    }
    
    setResetStatus('resetting');
    
    try {
      const response = await fetch('/api/db/reset', {
        method: 'POST'
      });

      if (!response.ok) throw new Error('Failed to reset DB.');
      
      setResetStatus('success');
      setTimeout(() => {
        setResetStatus('idle');
        if (onResetSuccess) onResetSuccess();
        onClose();
      }, 1500);

    } catch (err) {
      console.error(err);
      setResetStatus('idle');
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.75)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 100,
      padding: '1rem'
    }}>
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '480px',
        background: '#0c111e',
        padding: '2rem',
        position: 'relative',
        boxShadow: '0 20px 25px -5px rgba(0,0,0,0.5), var(--shadow-glow)'
      }}>
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          style={{ position: 'absolute', top: '15px', right: '15px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
        >
          <X size={20} />
        </button>

        <h2 style={{ fontSize: '1.5rem', fontFamily: 'var(--font-title)', marginBottom: '1.75rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Settings size={22} style={{ color: 'var(--color-secondary)' }} />
          <span>System Settings</span>
        </h2>

        {/* Gemini API Key Configuration Section */}
        <div style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: '1.75rem', marginBottom: '1.75rem' }}>
          <h3 style={{ fontSize: '0.875rem', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Key size={14} />
            <span>Gemini AI Engine Integration</span>
          </h3>

          <form onSubmit={handleSaveSettings} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
              Input your Gemini API key to evaluate real audio recordings. The system uses multimodal ingestion (Speech Recognition → Diarization → Quality Audit) directly. If empty, the app runs in <strong>Mock Simulator Mode</strong>.
            </p>

            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <input 
                type={showKey ? 'text' : 'password'}
                placeholder="Enter Gemini API Key (AIzaSy...)"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="form-input"
                style={{ width: '100%', paddingRight: '40px' }}
              />
              <button 
                type="button"
                onClick={() => setShowKey(!showKey)}
                style={{
                  position: 'absolute',
                  right: '10px',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
              {isConfigured ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--color-success)', fontSize: '11px' }}>
                  <ShieldCheck size={14} />
                  <span>Gemini API Enabled</span>
                </div>
              ) : (
                <div style={{ color: 'var(--text-muted)', fontSize: '11px' }}>
                  Mock Simulator Fallback Mode
                </div>
              )}

              <button 
                type="submit" 
                className="btn btn-primary"
                style={{ padding: '6px 12px', fontSize: '12px' }}
                disabled={saveStatus === 'saving'}
              >
                <Save size={12} />
                <span>{saveStatus === 'saving' ? 'Saving...' : saveStatus === 'success' ? 'Saved!' : 'Save Key'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Database administration Section */}
        <div>
          <h3 style={{ fontSize: '0.875rem', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Database size={14} />
            <span>Database Maintenance</span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
              Resetting the database deletes all custom recordings, uploaded files, and custom configurations. It restores the system to the initial clean organization structure seeded with 20+ historical calls across teams.
            </p>

            <button 
              type="button" 
              onClick={handleResetDb}
              className="btn btn-danger"
              style={{ width: '100%', fontSize: '12px', justifyContent: 'center', display: 'flex', gap: '6px', padding: '10px' }}
              disabled={resetStatus === 'resetting'}
            >
              <RotateCcw size={14} />
              <span>{resetStatus === 'resetting' ? 'Re-seeding db.json...' : resetStatus === 'success' ? 'Database Reset!' : 'Reset Database to Seed State'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

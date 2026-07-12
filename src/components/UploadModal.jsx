import React, { useState, useEffect } from 'react';
import { 
  Upload, 
  X, 
  CheckCircle2, 
  Loader2, 
  FileAudio,
  Sparkles,
  UserCheck,
  Cloud,
  Database,
  PhoneCall,
  Headphones
} from 'lucide-react';

export default function UploadModal({ onClose, onUploadSuccess }) {
  const [advisors, setAdvisors] = useState([]);
  const [selectedAdvisorId, setSelectedAdvisorId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('idle'); // idle | loading | success | error
  const [currentStep, setCurrentStep] = useState(0); // 0 to 4 represent processing phases
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedSource, setSelectedSource] = useState('manual');

  const steps = [
    'Ingesting audio file & payload...',
    'Transcribing Speech (Speech-to-Text)...',
    'Separating Speakers (Diarization)...',
    'Auditing compliance via Gemini AI Engine...',
    'Ingestion and Analysis Complete!'
  ];

  // Fetch advisors list for select dropdown
  useEffect(() => {
    fetch('/api/stats/director')
      .then(res => res.json())
      .then(data => {
        if (data.advisors) {
          setAdvisors(data.advisors);
          if (data.advisors.length > 0) {
            setSelectedAdvisorId(data.advisors[0].id);
          }
        }
      })
      .catch(err => console.error('Failed to load advisors:', err));
  }, []);

  // Multi-phase progress loader effect
  useEffect(() => {
    if (uploadStatus === 'loading') {
      const stepDurations = [800, 1000, 800, 1200]; // in ms
      
      const runStep = (idx) => {
        if (idx < stepDurations.length) {
          setCurrentStep(idx);
          setTimeout(() => {
            runStep(idx + 1);
          }, stepDurations[idx]);
        } else {
          setCurrentStep(4);
        }
      };

      runStep(0);
    }
  }, [uploadStatus]);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file || !selectedAdvisorId || !customerName) {
      setErrorMessage('Please fill in all details and upload an audio file.');
      return;
    }

    setUploadStatus('loading');
    setErrorMessage('');

    const formData = new FormData();
    formData.append('audio', file);
    formData.append('advisorId', selectedAdvisorId);
    formData.append('customerName', customerName);

    try {
      const response = await fetch('/api/calls/upload', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.error || 'Failed to process audio ingestion.');
      }

      const result = await response.json();
      setUploadStatus('success');
      
      // Notify parent on success
      setTimeout(() => {
        onUploadSuccess(result);
        onClose();
      }, 1000);

    } catch (err) {
      console.error(err);
      setUploadStatus('error');
      setErrorMessage(err.message);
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
        maxWidth: '520px',
        background: '#0c111e',
        padding: '2rem',
        position: 'relative',
        boxShadow: '0 20px 25px -5px rgba(0,0,0,0.5), var(--shadow-glow)'
      }}>
        
        {/* Close Button */}
        {uploadStatus !== 'loading' && (
          <button 
            onClick={onClose}
            style={{ position: 'absolute', top: '15px', right: '15px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
          >
            <X size={20} />
          </button>
        )}

        <h2 style={{ fontSize: '1.5rem', fontFamily: 'var(--font-title)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Upload size={22} style={{ color: 'var(--color-secondary)' }} />
          <span>Ingest Audio Recording</span>
        </h2>

        {uploadStatus === 'idle' || uploadStatus === 'error' ? (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            
            {errorMessage && (
              <div style={{ padding: '10px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: 'var(--color-danger)', borderRadius: '6px', fontSize: '12px' }}>
                {errorMessage}
              </div>
            )}

            {/* Source Connectors Visual */}
            <div style={{ marginBottom: '0.5rem' }}>
              <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Source Connectors</span>
                <span style={{ fontSize: '10px', color: 'var(--color-secondary)' }}>Extensible Architecture</span>
              </label>
              <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px', padding: '4px' }}>
                
                {/* Manual Upload */}
                <div 
                  onClick={() => setSelectedSource('manual')}
                  style={{ 
                    flexShrink: 0, padding: '8px 12px', borderRadius: '6px', cursor: 'pointer', transition: 'all 0.2s',
                    background: selectedSource === 'manual' ? 'rgba(6, 182, 212, 0.15)' : 'rgba(255, 255, 255, 0.02)', 
                    border: `1px solid ${selectedSource === 'manual' ? 'var(--color-secondary)' : 'var(--border-light)'}`,
                    display: 'flex', alignItems: 'center', gap: '6px', 
                    color: selectedSource === 'manual' ? '#fff' : 'var(--text-muted)', fontSize: '12px'
                  }}>
                  <Upload size={14} style={{ color: selectedSource === 'manual' ? 'var(--color-secondary)' : 'var(--text-muted)' }} /> Manual Upload
                </div>
                
                {/* CRM Export */}
                <div 
                  onClick={() => setSelectedSource('crm')}
                  style={{ 
                    flexShrink: 0, padding: '8px 12px', borderRadius: '6px', cursor: 'pointer', transition: 'all 0.2s',
                    background: selectedSource === 'crm' ? 'rgba(6, 182, 212, 0.15)' : 'rgba(255, 255, 255, 0.02)', 
                    border: `1px solid ${selectedSource === 'crm' ? 'var(--color-secondary)' : 'var(--border-light)'}`,
                    display: 'flex', alignItems: 'center', gap: '6px', 
                    color: selectedSource === 'crm' ? '#fff' : 'var(--text-muted)', fontSize: '12px'
                  }}>
                  <Database size={14} style={{ color: selectedSource === 'crm' ? 'var(--color-secondary)' : 'var(--text-muted)' }} /> CRM Export
                </div>

                {/* Cloud Storage */}
                <div 
                  onClick={() => setSelectedSource('cloud')}
                  style={{ 
                    flexShrink: 0, padding: '8px 12px', borderRadius: '6px', cursor: 'pointer', transition: 'all 0.2s',
                    background: selectedSource === 'cloud' ? 'rgba(6, 182, 212, 0.15)' : 'rgba(255, 255, 255, 0.02)', 
                    border: `1px solid ${selectedSource === 'cloud' ? 'var(--color-secondary)' : 'var(--border-light)'}`,
                    display: 'flex', alignItems: 'center', gap: '6px', 
                    color: selectedSource === 'cloud' ? '#fff' : 'var(--text-muted)', fontSize: '12px'
                  }}>
                  <Cloud size={14} style={{ color: selectedSource === 'cloud' ? 'var(--color-secondary)' : 'var(--text-muted)' }} /> Cloud Storage
                </div>

                {/* Dialer APIs */}
                <div 
                  onClick={() => setSelectedSource('dialer')}
                  style={{ 
                    flexShrink: 0, padding: '8px 12px', borderRadius: '6px', cursor: 'pointer', transition: 'all 0.2s',
                    background: selectedSource === 'dialer' ? 'rgba(6, 182, 212, 0.15)' : 'rgba(255, 255, 255, 0.02)', 
                    border: `1px solid ${selectedSource === 'dialer' ? 'var(--color-secondary)' : 'var(--border-light)'}`,
                    display: 'flex', alignItems: 'center', gap: '6px', 
                    color: selectedSource === 'dialer' ? '#fff' : 'var(--text-muted)', fontSize: '12px'
                  }}>
                  <PhoneCall size={14} style={{ color: selectedSource === 'dialer' ? 'var(--color-secondary)' : 'var(--text-muted)' }} /> Dialer APIs
                </div>

                {/* Telephony APIs */}
                <div 
                  onClick={() => setSelectedSource('telephony')}
                  style={{ 
                    flexShrink: 0, padding: '8px 12px', borderRadius: '6px', cursor: 'pointer', transition: 'all 0.2s',
                    background: selectedSource === 'telephony' ? 'rgba(6, 182, 212, 0.15)' : 'rgba(255, 255, 255, 0.02)', 
                    border: `1px solid ${selectedSource === 'telephony' ? 'var(--color-secondary)' : 'var(--border-light)'}`,
                    display: 'flex', alignItems: 'center', gap: '6px', 
                    color: selectedSource === 'telephony' ? '#fff' : 'var(--text-muted)', fontSize: '12px'
                  }}>
                  <Headphones size={14} style={{ color: selectedSource === 'telephony' ? 'var(--color-secondary)' : 'var(--text-muted)' }} /> Telephony APIs
                </div>

              </div>
            </div>

            {/* Advisor Selector */}
            <div className="form-group">
              <label className="form-label" htmlFor="advisor-select">Select Sales Advisor</label>
              <select 
                id="advisor-select"
                value={selectedAdvisorId} 
                onChange={(e) => setSelectedAdvisorId(e.target.value)}
                className="form-select"
                required
              >
                {advisors.map(a => (
                  <option key={a.id} value={a.id}>{a.name} ({a.teamName})</option>
                ))}
              </select>
            </div>

            {/* Customer Name */}
            <div className="form-group">
              <label className="form-label" htmlFor="customer-input">Prospective Customer Name</label>
              <input 
                id="customer-input"
                type="text" 
                placeholder="e.g. Ramesh Kumar"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="form-input"
                required
              />
            </div>
            {/* Dynamic Content Area based on Source */}
            {selectedSource === 'manual' && (
              <div 
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                style={{
                  border: isDragging ? '2px dashed var(--color-secondary)' : '2px dashed var(--border-light)',
                  borderRadius: '8px',
                  padding: '1.5rem',
                  textAlign: 'center',
                  background: isDragging ? 'rgba(6, 182, 212, 0.05)' : 'rgba(255,255,255,0.01)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onClick={() => document.getElementById('audio-file').click()}
              >
                <input 
                  type="file" 
                  id="audio-file" 
                  accept="audio/*" 
                  onChange={handleFileChange} 
                  style={{ display: 'none' }} 
                />
                
                {file ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                    <FileAudio size={42} style={{ color: 'var(--color-primary)' }} />
                    <div style={{ fontSize: '13px', fontWeight: '600' }}>{file.name}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      {(file.size / (1024 * 1024)).toFixed(2)} MB • Audio ready
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                    <Upload size={36} style={{ color: 'var(--text-muted)' }} />
                    <div style={{ fontSize: '13px', fontWeight: '500' }}>
                      Drag & drop call recording or <span style={{ color: 'var(--color-secondary)', textDecoration: 'underline' }}>browse</span>
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      Supports MP3, WAV, OGG, M4A
                    </div>
                  </div>
                )}
              </div>
            )}

            {selectedSource === 'crm' && (
              <div style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '8px', textAlign: 'center' }}>
                <Database size={32} style={{ color: 'var(--color-secondary)', margin: '0 auto 12px' }} />
                <h4 style={{ fontSize: '14px', marginBottom: '8px' }}>CRM Integration Active</h4>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>Automatically pulling calls from Salesforce & HubSpot nightly.</p>
                <button type="button" className="btn btn-secondary" style={{ fontSize: '12px', padding: '6px 12px' }}>Configure Sync Settings</button>
              </div>
            )}

            {selectedSource === 'cloud' && (
              <div style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '8px', textAlign: 'center' }}>
                <Cloud size={32} style={{ color: 'var(--color-secondary)', margin: '0 auto 12px' }} />
                <h4 style={{ fontSize: '14px', marginBottom: '8px' }}>AWS S3 Bucket Connected</h4>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>Monitoring s3://fitnova-calls-prod/ for new recordings.</p>
                <button type="button" className="btn btn-secondary" style={{ fontSize: '12px', padding: '6px 12px' }}>Change Bucket</button>
              </div>
            )}

            {selectedSource === 'dialer' && (
              <div style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '8px', textAlign: 'center' }}>
                <PhoneCall size={32} style={{ color: 'var(--color-secondary)', margin: '0 auto 12px' }} />
                <h4 style={{ fontSize: '14px', marginBottom: '8px' }}>Aircall / RingCentral Integration</h4>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>Listening for completed call webhook events.</p>
                <button type="button" className="btn btn-secondary" style={{ fontSize: '12px', padding: '6px 12px' }}>View API Keys</button>
              </div>
            )}

            {selectedSource === 'telephony' && (
              <div style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '8px', textAlign: 'center' }}>
                <Headphones size={32} style={{ color: 'var(--color-secondary)', margin: '0 auto 12px' }} />
                <h4 style={{ fontSize: '14px', marginBottom: '8px' }}>Twilio Stream Enabled</h4>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>Live capturing real-time streams (SIP trunking active).</p>
                <button type="button" className="btn btn-secondary" style={{ fontSize: '12px', padding: '6px 12px' }}>Manage Endpoints</button>
              </div>
            )}

            {/* Bottom Actions */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '1rem' }}>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              {selectedSource === 'manual' && (
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={!file || !customerName || !selectedAdvisorId}
                >
                  Analyze Call with AI <Sparkles size={16} />
                </button>
              )}
            </div>

          </form>
        ) : uploadStatus === 'loading' ? (
          /* Multi-phase animated progress loader */
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2rem 0', gap: '1.5rem' }}>
            <Loader2 size={48} className="animate-spin" style={{ color: 'var(--color-secondary)', animation: 'spin 1.5s linear infinite' }} />
            
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {steps.map((step, idx) => {
                const isDone = idx < currentStep;
                const isCurrent = idx === currentStep;
                const isPending = idx > currentStep;
                
                return (
                  <div 
                    key={idx} 
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '10px',
                      fontSize: '13px',
                      opacity: isDone ? 0.5 : isCurrent ? 1 : 0.3,
                      transition: 'opacity 0.2s ease',
                      fontWeight: isCurrent ? '600' : 'normal'
                    }}
                  >
                    {isDone ? (
                      <CheckCircle2 size={16} style={{ color: 'var(--color-success)' }} />
                    ) : isCurrent ? (
                      <Loader2 size={16} className="animate-spin" style={{ color: 'var(--color-secondary)', animation: 'spin 1.5s linear infinite' }} />
                    ) : (
                      <div style={{ width: '16px', height: '16px', borderRadius: '50%', border: '1.5px solid var(--text-muted)' }} />
                    )}
                    <span style={{ color: isCurrent ? 'var(--text-primary)' : 'var(--text-secondary)' }}>{step}</span>
                  </div>
                );
              })}
            </div>
            
            <style>{`
              @keyframes spin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
              }
            `}</style>
          </div>
        ) : (
          /* Success display */
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2.5rem 0', gap: '1rem', textAlign: 'center' }}>
            <div style={{ 
              width: '64px', 
              height: '64px', 
              borderRadius: '50%', 
              background: 'rgba(16, 185, 129, 0.1)', 
              border: '2px solid var(--color-success)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              color: 'var(--color-success)',
              boxShadow: 'var(--shadow-glow-success)'
            }}>
              <CheckCircle2 size={36} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-title)', marginBottom: '4px' }}>Analysis Saved!</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Call metadata and analysis populated to database.</p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

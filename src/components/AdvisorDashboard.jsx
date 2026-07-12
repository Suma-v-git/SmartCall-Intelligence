import React from 'react';
import { 
  Award, 
  PhoneCall, 
  ShieldAlert, 
  TrendingUp, 
  BookOpen, 
  CheckCircle,
  HelpCircle,
  Play
} from 'lucide-react';

export default function AdvisorDashboard({ data, onSelectCall, onBackToLeader }) {
  if (!data) return <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>Loading Coach Profile...</div>;

  const { advisor, stats } = data;
  const {
    overall,
    greeting,
    needs_discovery,
    product_knowledge,
    objection_handling,
    compliance,
    trial_booking,
    totalCalls,
    issueCount,
    criticalIssues,
    commonIssues,
    callsList
  } = stats;

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Header Profile details */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ 
            width: '56px', 
            height: '56px', 
            borderRadius: '50%', 
            background: 'var(--gradient-brand)', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            fontWeight: 'bold',
            fontSize: '20px',
            color: 'white',
            boxShadow: 'var(--shadow-glow)'
          }}>
            {advisor.avatar}
          </div>
          <div>
            <h2 style={{ fontSize: '1.75rem', fontFamily: 'var(--font-title)' }}>
              Advisor Profile: {advisor.name}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              Team: <strong>{advisor.teamName}</strong> • FitNova Sales Advisor
            </p>
          </div>
        </div>
        {onBackToLeader && (
          <button className="btn btn-secondary" onClick={onBackToLeader}>
            Back to Team
          </button>
        )}
      </div>

      {/* KPI Stats Grid */}
      <div className="metrics-grid">
        {/* Metric 1: My Average */}
        <div className="glass-panel metric-card">
          <div className="metric-card-info">
            <h3>My Quality Score</h3>
            <div className="value">{overall}%</div>
            <div className="trend" style={{ color: overall >= 80 ? 'var(--color-success)' : overall >= 65 ? 'var(--color-warning)' : 'var(--color-danger)' }}>
              <span>Target standard: 80%</span>
            </div>
          </div>
          <div className="metric-icon-container" style={{ color: 'var(--color-primary)' }}>
            <Award size={22} />
          </div>
        </div>

        {/* Metric 2: Call volume */}
        <div className="glass-panel metric-card">
          <div className="metric-card-info">
            <h3>Calls Evaluated</h3>
            <div className="value">{totalCalls}</div>
            <div className="trend" style={{ color: 'var(--text-muted)' }}>
              <span>Completed calls</span>
            </div>
          </div>
          <div className="metric-icon-container" style={{ color: 'var(--color-secondary)' }}>
            <PhoneCall size={22} />
          </div>
        </div>

        {/* Metric 3: Total Issues */}
        <div className="glass-panel metric-card">
          <div className="metric-card-info">
            <h3>Sales / Quality Flaws</h3>
            <div className="value">{issueCount}</div>
            <div className="trend" style={{ color: 'var(--text-muted)' }}>
              <span>Total notes flagged</span>
            </div>
          </div>
          <div className="metric-icon-container" style={{ color: 'var(--color-warning)' }}>
            <HelpCircle size={22} />
          </div>
        </div>

        {/* Metric 4: Critical alerts */}
        <div className="glass-panel metric-card" style={{ borderColor: criticalIssues > 0 ? 'rgba(239, 68, 68, 0.3)' : 'var(--border-light)' }}>
          <div className="metric-card-info">
            <h3>Critical Breaches</h3>
            <div className="value" style={{ color: criticalIssues > 0 ? 'var(--color-danger)' : 'var(--text-primary)' }}>
              {criticalIssues}
            </div>
            <div className="trend">
              <span>Guideline compliance</span>
            </div>
          </div>
          <div className="metric-icon-container" style={{ color: criticalIssues > 0 ? 'var(--color-danger)' : 'var(--text-muted)' }}>
            <ShieldAlert size={22} />
          </div>
        </div>
      </div>

      {/* Category breakdown meters */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '1.5rem' }}>
        
        {/* Quality Dimension Scorebars */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h3>Performance by Category</h3>
          
          {/* Greeting */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
              <span style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>Greeting & Introduction</span>
              <span style={{ fontWeight: 'bold' }}>{greeting}/100</span>
            </div>
            <div style={{ height: '8px', background: 'rgba(255,255,255,0.04)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${greeting}%`, background: 'var(--gradient-brand)', borderRadius: '4px' }} />
            </div>
          </div>

          {/* Needs Discovery */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
              <span style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>Needs Discovery & Goals</span>
              <span style={{ fontWeight: 'bold' }}>{needs_discovery}/100</span>
            </div>
            <div style={{ height: '8px', background: 'rgba(255,255,255,0.04)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${needs_discovery}%`, background: 'var(--gradient-brand)', borderRadius: '4px' }} />
            </div>
          </div>

          {/* Product Knowledge */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
              <span style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>Product Knowledge</span>
              <span style={{ fontWeight: 'bold' }}>{(product_knowledge || 0)}/100</span>
            </div>
            <div style={{ height: '8px', background: 'rgba(255,255,255,0.04)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${(product_knowledge || 0)}%`, background: 'var(--gradient-brand)', borderRadius: '4px' }} />
            </div>
          </div>

          {/* Objection Handling */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
              <span style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>Objection Handling & Empathy</span>
              <span style={{ fontWeight: 'bold' }}>{objection_handling}/100</span>
            </div>
            <div style={{ height: '8px', background: 'rgba(255,255,255,0.04)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${objection_handling}%`, background: 'var(--gradient-brand)', borderRadius: '4px' }} />
            </div>
          </div>

          {/* Compliance */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
              <span style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>Script Compliance</span>
              <span style={{ fontWeight: 'bold' }}>{compliance}/100</span>
            </div>
            <div style={{ height: '8px', background: 'rgba(255,255,255,0.04)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${compliance}%`,
                background: compliance >= 85 ? 'var(--color-success)' : compliance >= 60 ? 'var(--color-warning)' : 'var(--color-danger)',
                borderRadius: '4px'
              }} />
            </div>
          </div>

          {/* Trial Booking */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
              <span style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>Trial Booking Closing</span>
              <span style={{ fontWeight: 'bold' }}>{(trial_booking || 0)}/100</span>
            </div>
            <div style={{ height: '8px', background: 'rgba(255,255,255,0.04)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${(trial_booking || 0)}%`, background: 'var(--gradient-brand)', borderRadius: '4px' }} />
            </div>
          </div>
        </div>

        {/* My Coaching Recommendations Card */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BookOpen size={18} style={{ color: 'var(--color-primary)' }} />
              <span>Coaching Insights</span>
            </h3>
            
            {commonIssues.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  Your most frequent areas for improvement:
                </div>
                {commonIssues.slice(0, 2).map((item, idx) => (
                  <div key={idx} style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '6px' }}>
                    <div style={{ display: 'flex', justify: 'space-between', marginBottom: '4px' }}>
                      <span style={{ fontWeight: '600', fontSize: '12px', color: 'var(--text-primary)' }}>{item.issue}</span>
                      <span className="badge badge-low" style={{ fontSize: '8px' }}>x{item.count} calls</span>
                    </div>
                    <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.3' }}>
                      {item.issue === 'Customer Interruption' && 'Wait 2 seconds after customer stops speaking. Practice active listening.'}
                      {item.issue === 'No Needs Discovery' && 'Ensure you ask about physical limitations, background, and budget before offering a package.'}
                      {item.issue === 'Guaranteed Outcomes' && 'CRITICAL: Do NOT guarantee timelines (e.g. 10kg in 30 days). Maintain strict guideline adherence.'}
                      {item.issue === 'Missed Trial Booking' && 'Remember to close every discovery call by booking a free week trial session.'}
                      {item.issue === 'Pressure Selling' && 'Avoid pressure statements about discount expirations. Build value first.'}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-muted)' }}>
                <CheckCircle size={32} style={{ color: 'var(--color-success)', marginBottom: '8px' }} />
                <p style={{ fontSize: '13px' }}>Excellent work! No recurring compliance issues flagged.</p>
              </div>
            )}
          </div>
          
          <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '12px', marginTop: '12px', fontSize: '11px', color: 'var(--text-muted)' }}>
            Tips update automatically based on Call Audits.
          </div>
        </div>
      </div>

      {/* Call evaluations table */}
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <h3 style={{ marginBottom: '1.25rem' }}>My Call Evaluation Audits</h3>
        
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Call Date</th>
                <th>Duration</th>
                <th>My Score</th>
                <th>Compliance Issues</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {callsList.map(c => (
                <tr key={c.id}>
                  <td style={{ fontWeight: '500' }}>{c.customerName}</td>
                  <td>{new Date(c.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                  <td>{c.duration}</td>
                  <td style={{ fontWeight: '700', color: c.scores.overall >= 80 ? 'var(--color-success)' : c.scores.overall >= 65 ? 'var(--color-warning)' : 'var(--color-danger)' }}>
                    {c.scores.overall}%
                  </td>
                  <td>
                    {c.issues.length > 0 ? (
                      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                        {c.issues.slice(0, 2).map((iss, index) => (
                          <span key={index} className={`badge badge-${iss.severity.toLowerCase()}`} style={{ fontSize: '8px' }}>
                            {iss.issue}
                          </span>
                        ))}
                        {c.issues.length > 2 && <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>+{c.issues.length - 2} more</span>}
                      </div>
                    ) : (
                      <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.08)', color: 'var(--color-success)', border: '1px solid rgba(16, 185, 129, 0.15)', fontSize: '8px' }}>
                        Compliant
                      </span>
                    )}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button 
                      className="btn btn-secondary" 
                      style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                      onClick={() => onSelectCall(c.id)}
                    >
                      <Play size={10} fill="currentColor" />
                      <span>Review Audit</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
    </div>
  );
}

import React from 'react';
import { LineChart, DonutChart } from './Charts';
import { 
  TrendingUp, 
  PhoneCall, 
  ShieldAlert, 
  AlertOctagon, 
  ArrowUpRight, 
  CheckCircle,
  Users,
  Award
} from 'lucide-react';

export default function DirectorDashboard({ data, onSelectCall, onSelectTeam }) {
  if (!data) return <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>Loading Director Insights...</div>;

  const {
    totalCalls,
    averageScore,
    complianceRate,
    criticalAlerts,
    teamComparison,
    globalIssues,
    monthlyTrend
  } = data;

  // Format donut data for severities
  const severityCounts = { Critical: 0, High: 0, Medium: 0, Low: 0 };
  globalIssues.forEach(iss => {
    severityCounts[iss.severity] = (severityCounts[iss.severity] || 0) + iss.count;
  });

  const donutData = Object.entries(severityCounts)
    .filter(([_, count]) => count > 0)
    .map(([name, count]) => ({ name, count, severity: name }));

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Sales Director KPI Metrics Header */}
      <div className="metrics-grid">
        {/* Metric 1: Avg Score */}
        <div className="glass-panel metric-card">
          <div className="metric-card-info">
            <h3>Corporate Quality Score</h3>
            <div className="value">{averageScore}%</div>
            <div className="trend up">
              <TrendingUp size={14} />
              <span>+2.4% vs last week</span>
            </div>
          </div>
          <div className="metric-icon-container" style={{ color: 'var(--color-primary)' }}>
            <Award size={22} />
          </div>
        </div>

        {/* Metric 2: Total Call Volume */}
        <div className="glass-panel metric-card">
          <div className="metric-card-info">
            <h3>Total Calls Processed</h3>
            <div className="value">{totalCalls}</div>
            <div className="trend up">
              <TrendingUp size={14} />
              <span>+15% monthly growth</span>
            </div>
          </div>
          <div className="metric-icon-container" style={{ color: 'var(--color-secondary)' }}>
            <PhoneCall size={22} />
          </div>
        </div>

        {/* Metric 3: Compliance Rate */}
        <div className="glass-panel metric-card">
          <div className="metric-card-info">
            <h3>Compliance Rate</h3>
            <div className="value">{complianceRate}%</div>
            <div className="trend" style={{ color: complianceRate >= 80 ? 'var(--color-success)' : 'var(--color-danger)' }}>
              <CheckCircle size={14} />
              <span>Target standard: 85%</span>
            </div>
          </div>
          <div className="metric-icon-container" style={{ color: 'var(--color-success)' }}>
            <TrendingUp size={22} />
          </div>
        </div>

        {/* Metric 4: Critical Alerts */}
        <div className="glass-panel metric-card" style={{ borderColor: criticalAlerts > 0 ? 'rgba(239, 68, 68, 0.3)' : 'var(--border-light)' }}>
          <div className="metric-card-info">
            <h3>Critical Quality Breaches</h3>
            <div className="value" style={{ color: criticalAlerts > 0 ? 'var(--color-danger)' : 'var(--text-primary)' }}>
              {criticalAlerts}
            </div>
            <div className="trend">
              {criticalAlerts > 0 ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--color-danger)' }}>
                  <span className="pulse-indicator" />
                  <span>Requires immediate audit</span>
                </div>
              ) : (
                <span style={{ color: 'var(--text-muted)' }}>No critical alerts</span>
              )}
            </div>
          </div>
          <div className="metric-icon-container" style={{ color: criticalAlerts > 0 ? 'var(--color-danger)' : 'var(--text-muted)' }}>
            <ShieldAlert size={22} />
          </div>
        </div>
      </div>

      {/* Corporate Dashboard Charts Section */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '1.5rem' }}>
        
        {/* Monthly score trends */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>Weekly Score & Quality Trends</span>
          </h3>
          <div style={{ padding: '0 10px' }}>
            <LineChart data={monthlyTrend} height={220} color="#06b6d4" valueKey="avgScore" labelKey="label" />
          </div>
        </div>

        {/* Issue Heatmap */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <h3 style={{ marginBottom: '1rem' }}>Global Issue Severity</h3>
          <div style={{ margin: 'auto 0' }}>
            <DonutChart data={donutData} />
          </div>
        </div>
      </div>

      {/* Team Comparison Grid Table */}
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <h3 style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Users size={18} style={{ color: 'var(--color-secondary)' }} />
          <span>Team-Level Breakdown & Leaderboard</span>
        </h3>
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Team Name</th>
                <th>Team Leader</th>
                <th>Advisors</th>
                <th>Calls Evaluated</th>
                <th>Average Quality</th>
                <th>Compliance Rate</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {teamComparison.map(t => (
                <tr key={t.id}>
                  <td style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{t.name}</td>
                  <td>{t.leader}</td>
                  <td>{t.advisorCount} advisors</td>
                  <td>{t.volume} calls</td>
                  <td style={{ fontWeight: '700', color: t.avgScore >= 80 ? 'var(--color-success)' : 'inherit' }}>
                    {t.avgScore}%
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ flex: 1, height: '4px', bg: 'rgba(255,255,255,0.05)', borderRadius: '2px', overflow: 'hidden', minWidth: '60px', background: 'rgba(255,255,255,0.05)' }}>
                        <div style={{
                          height: '100%',
                          width: `${t.complianceRate}%`,
                          backgroundColor: t.complianceRate >= 85 ? 'var(--color-success)' : t.complianceRate >= 70 ? 'var(--color-warning)' : 'var(--color-danger)'
                        }} />
                      </div>
                      <span>{t.complianceRate}%</span>
                    </div>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button 
                      className="btn btn-secondary" 
                      style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}
                      onClick={() => onSelectTeam(t.id)}
                    >
                      View Team
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Global Issues Distribution & Checklist Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        
        {/* Most common issues across company */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertOctagon size={18} style={{ color: 'var(--color-warning)' }} />
            <span>Top Compliance & Sales Flaws</span>
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {globalIssues.slice(0, 5).map((iss, index) => (
              <div 
                key={index} 
                style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  padding: '10px 12px',
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid var(--border-light)',
                  borderRadius: '6px'
                }}
              >
                <div>
                  <div style={{ fontWeight: '500', fontSize: '13px' }}>{iss.issue}</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                    Severity: {iss.severity}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className={`badge badge-${iss.severity.toLowerCase()}`} style={{ fontSize: '9px' }}>
                    {iss.severity}
                  </span>
                  <span style={{ fontWeight: '600', fontSize: '14px' }}>x{iss.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Global Actionable Guidance / Admin Checklist */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ marginBottom: '1rem' }}>Executive Actions Needed</h3>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: '12px', listStyleType: 'none' }}>
              <li style={{ display: 'flex', gap: '10px', fontSize: '13px' }}>
                <span style={{ color: 'var(--color-danger)', fontWeight: 'bold' }}>[1]</span>
                <span style={{ color: 'var(--text-secondary)' }}>Re-train <strong>Team Beta</strong> advisors on compliant weight loss messaging. High severity issues detected with <strong>Marcus Thorne</strong>.</span>
              </li>
              <li style={{ display: 'flex', gap: '10px', fontSize: '13px' }}>
                <span style={{ color: 'var(--color-warning)', fontWeight: 'bold' }}>[2]</span>
                <span style={{ color: 'var(--text-secondary)' }}>Configure <strong>Gemini API Key</strong> in dashboard settings to analyze live customer calls instead of simulated intakes.</span>
              </li>
              <li style={{ display: 'flex', gap: '10px', fontSize: '13px' }}>
                <span style={{ color: 'var(--color-info)', fontWeight: 'bold' }}>[3]</span>
                <span style={{ color: 'var(--text-secondary)' }}>Review <strong>Chloe Vance</strong> (Team Alpha) for high interruption counts. Schedule active listening coaching.</span>
              </li>
            </ul>
          </div>
          <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '15px', marginTop: '15px', display: 'flex', justifyContent: 'flex-end' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Updated real-time • Powered by Gemini AI</span>
          </div>
        </div>
      </div>
      
    </div>
  );
}

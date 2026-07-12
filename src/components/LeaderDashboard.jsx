import React from 'react';
import { LineChart, DonutChart } from './Charts';
import { 
  Users, 
  PhoneCall, 
  Award, 
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Sparkles
} from 'lucide-react';

export default function LeaderDashboard({ data, onSelectCall, onBackToDirector }) {
  if (!data) return <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>Loading Team Metrics...</div>;

  const {
    team,
    totalAdvisors,
    totalCalls,
    averageScore,
    advisorPerformance,
    commonIssues,
    weeklyTrend
  } = data;

  // Format donut data for severities/issues
  const donutData = commonIssues.map(iss => ({
    name: iss.issue,
    count: iss.count,
    severity: iss.severity
  }));

  const totalTeamIssues = commonIssues.reduce((acc, c) => acc + c.count, 0);

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Header and navigation back */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {onBackToDirector && (
            <button 
              className="btn btn-secondary" 
              onClick={onBackToDirector}
              style={{ padding: '8px' }}
            >
              <ArrowLeft size={16} />
            </button>
          )}
          <div>
            <h2 style={{ fontSize: '1.75rem', fontFamily: 'var(--font-title)' }}>
              {team.name} Performance Dashboard
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              Team Leader: <strong>{team.leader}</strong>
            </p>
          </div>
        </div>
        <div className="badge badge-medium" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Sparkles size={12} />
          <span>Active Coaching Mode</span>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="metrics-grid">
        {/* Stat 1: Average Quality */}
        <div className="glass-panel metric-card">
          <div className="metric-card-info">
            <h3>Team Average Score</h3>
            <div className="value">{averageScore}%</div>
            <div className="trend" style={{ color: averageScore >= 75 ? 'var(--color-success)' : 'var(--color-warning)' }}>
              <span>Target Standard: 80%</span>
            </div>
          </div>
          <div className="metric-icon-container" style={{ color: 'var(--color-primary)' }}>
            <Award size={22} />
          </div>
        </div>

        {/* Stat 2: Call Volume */}
        <div className="glass-panel metric-card">
          <div className="metric-card-info">
            <h3>Calls Monitored</h3>
            <div className="value">{totalCalls}</div>
            <div className="trend" style={{ color: 'var(--text-muted)' }}>
              <span>100% automated coverage</span>
            </div>
          </div>
          <div className="metric-icon-container" style={{ color: 'var(--color-secondary)' }}>
            <PhoneCall size={22} />
          </div>
        </div>

        {/* Stat 3: Team Size */}
        <div className="glass-panel metric-card">
          <div className="metric-card-info">
            <h3>Active Advisors</h3>
            <div className="value">{totalAdvisors}</div>
            <div className="trend" style={{ color: 'var(--text-muted)' }}>
              <span>Coaching group</span>
            </div>
          </div>
          <div className="metric-icon-container" style={{ color: 'var(--color-info)' }}>
            <Users size={22} />
          </div>
        </div>

        {/* Stat 4: Issues Detected */}
        <div className="glass-panel metric-card" style={{ borderColor: totalTeamIssues > 0 ? 'rgba(245, 158, 11, 0.25)' : 'var(--border-light)' }}>
          <div className="metric-card-info">
            <h3>Total Team Issues</h3>
            <div className="value" style={{ color: totalTeamIssues > 0 ? 'var(--color-warning)' : 'var(--text-primary)' }}>
              {totalTeamIssues}
            </div>
            <div className="trend">
              <span>Flags requiring attention</span>
            </div>
          </div>
          <div className="metric-icon-container" style={{ color: totalTeamIssues > 0 ? 'var(--color-warning)' : 'var(--text-muted)' }}>
            <AlertTriangle size={22} />
          </div>
        </div>
      </div>

      {/* Charts section */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '1.5rem' }}>
        
        {/* Weekly Trend Line */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Calendar size={18} style={{ color: 'var(--color-secondary)' }} />
            <span>Weekly Score Trend</span>
          </h3>
          <div style={{ padding: '0 10px' }}>
            {/* Filter null values out for chart */}
            <LineChart 
              data={weeklyTrend} 
              height={220} 
              color="#6366f1" 
              valueKey="avgScore" 
              labelKey="date" 
            />
          </div>
        </div>

        {/* Issue Breakdown Donut */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <h3 style={{ marginBottom: '1rem' }}>Team Error Patterns</h3>
          <div style={{ margin: 'auto 0' }}>
            <DonutChart data={donutData} />
          </div>
        </div>
      </div>

      {/* Advisor Performance Leaderboard */}
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <h3 style={{ marginBottom: '1.25rem' }}>Advisor Scoreboard & Details</h3>
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Advisor Name</th>
                <th>Calls Analyzed</th>
                <th>Average Quality</th>
                <th>Compliance Avg</th>
                <th>Critical Breaches</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {advisorPerformance.map(adv => (
                <tr key={adv.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ 
                        width: '32px', 
                        height: '32px', 
                        borderRadius: '50%', 
                        background: 'var(--gradient-brand)', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        fontWeight: 'bold',
                        fontSize: '11px',
                        color: 'white'
                      }}>
                        {adv.avatar}
                      </div>
                      <span style={{ fontWeight: '500' }}>{adv.name}</span>
                    </div>
                  </td>
                  <td>{adv.callsCount} calls</td>
                  <td style={{ fontWeight: '700', color: adv.avgScore >= 80 ? 'var(--color-success)' : adv.avgScore >= 65 ? 'var(--color-warning)' : 'var(--color-danger)' }}>
                    {adv.avgScore}%
                  </td>
                  <td>{adv.complianceRate}%</td>
                  <td>
                    {adv.criticalIssues > 0 ? (
                      <span className="badge badge-critical" style={{ fontSize: '9px' }}>
                        {adv.criticalIssues} Critical
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>0</span>
                    )}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button 
                      className="btn btn-secondary" 
                      style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}
                      onClick={() => onSelectCall(null, adv.id)}
                    >
                      Select Advisor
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

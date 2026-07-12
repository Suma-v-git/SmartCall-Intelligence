import React, { useState } from 'react';

// 1. Line / Area Chart for trends (overall score, volume over time)
export const LineChart = ({ data = [], height = 200, color = '#06b6d4', valueKey = 'avgScore', labelKey = 'date' }) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  if (!data || data.length === 0) {
    return <div className="flex items-center justify-center h-full text-gray-500">No data available</div>;
  }

  // Filter out null/undefined values to find min/max
  const validValues = data.map(d => d[valueKey]).filter(v => v !== null && v !== undefined);
  const maxVal = validValues.length > 0 ? Math.max(...validValues, 100) : 100;
  const minVal = validValues.length > 0 ? Math.min(...validValues, 0) : 0;
  const range = maxVal - minVal || 1;

  const padding = { top: 20, right: 30, bottom: 30, left: 40 };
  const width = 500;
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  // Generate points
  const points = data.map((d, index) => {
    const val = d[valueKey] ?? 0;
    const x = padding.left + (index / (data.length - 1 || 1)) * chartWidth;
    const y = padding.top + chartHeight - ((val - minVal) / range) * chartHeight;
    return { x, y, val, label: d[labelKey], original: d };
  });

  const polylinePoints = points.map(p => `${p.x},${p.y}`).join(' ');

  // Create area path
  let areaPath = '';
  if (points.length > 0) {
    const first = points[0];
    const last = points[points.length - 1];
    areaPath = `M ${first.x} ${padding.top + chartHeight} L ${polylinePoints} L ${last.x} ${padding.top + chartHeight} Z`;
  }

  // Grid lines
  const gridLines = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div style={{ position: 'relative', width: '100%', height: `${height}px` }}>
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%" style={{ overflow: 'visible' }}>
        <defs>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.4" />
            <stop offset="100%" stopColor={color} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Grid Lines */}
        {gridLines.map((ratio, idx) => {
          const y = padding.top + chartHeight * ratio;
          const gridVal = Math.round(maxVal - ratio * range);
          return (
            <g key={idx}>
              <line
                x1={padding.left}
                y1={y}
                x2={width - padding.right}
                y2={y}
                stroke="rgba(255,255,255,0.05)"
                strokeWidth="1"
              />
              <text
                x={padding.left - 8}
                y={y + 4}
                fill="#6b7280"
                fontSize="10"
                textAnchor="end"
                fontFamily="system-ui"
              >
                {gridVal}
              </text>
            </g>
          );
        })}

        {/* X Axis Labels */}
        {points.map((p, idx) => {
          // Show every label if short, or every 2nd/3rd if long
          if (data.length > 6 && idx % Math.round(data.length / 5) !== 0) return null;
          return (
            <text
              key={idx}
              x={p.x}
              y={height - 8}
              fill="#6b7280"
              fontSize="10"
              textAnchor="middle"
              fontFamily="system-ui"
            >
              {p.label}
            </text>
          );
        })}

        {/* Area fill */}
        {points.length > 0 && (
          <path d={areaPath} fill="url(#lineGrad)" style={{ transition: 'all 0.3s ease' }} />
        )}

        {/* Line */}
        <polyline
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={polylinePoints}
          style={{ transition: 'all 0.3s ease' }}
        />

        {/* Interactive Dots */}
        {points.map((p, idx) => (
          <g key={idx}>
            <circle
              cx={p.x}
              cy={p.y}
              r={hoveredIdx === idx ? 6 : 4}
              fill={hoveredIdx === idx ? '#fff' : color}
              stroke={color}
              strokeWidth="2"
              style={{ cursor: 'pointer', transition: 'all 0.15s ease' }}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            />
            {/* Transparent wider target for easy hovering */}
            <circle
              cx={p.x}
              cy={p.y}
              r={15}
              fill="transparent"
              style={{ cursor: 'pointer' }}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            />
          </g>
        ))}
      </svg>

      {/* Hover Tooltip Overlay */}
      {hoveredIdx !== null && points[hoveredIdx] && (
        <div style={{
          position: 'absolute',
          left: `${(points[hoveredIdx].x / width) * 100}%`,
          top: `${(points[hoveredIdx].y / height) * 100 - 45}%`,
          transform: 'translateX(-50%)',
          background: 'rgba(9, 13, 22, 0.95)',
          border: '1px solid rgba(255,255,255,0.15)',
          padding: '6px 10px',
          borderRadius: '6px',
          color: '#fff',
          fontSize: '11px',
          pointerEvents: 'none',
          boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
          whiteSpace: 'nowrap',
          zIndex: 10
        }}>
          <strong>{points[hoveredIdx].label}</strong>
          <div style={{ marginTop: '2px', color: color }}>
            Value: {points[hoveredIdx].val} {valueKey === 'avgScore' ? '%' : ''}
          </div>
          {points[hoveredIdx].original.volume !== undefined && (
            <div style={{ color: '#9ca3af', fontSize: '9px' }}>
              Volume: {points[hoveredIdx].original.volume} calls
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// 2. Bar Chart for performance comparisons (Advisor scoring, Team scores)
export const BarChart = ({ data = [], height = 200, color = '#6366f1', valueKey = 'value', labelKey = 'name' }) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  if (!data || data.length === 0) {
    return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#6b7280' }}>No data available</div>;
  }

  const values = data.map(d => d[valueKey]);
  const maxVal = Math.max(...values, 100);

  const padding = { top: 20, right: 20, bottom: 40, left: 40 };
  const width = 500;
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const barWidth = (chartWidth / data.length) * 0.65;
  const barSpacing = (chartWidth / data.length) * 0.35;

  return (
    <div style={{ position: 'relative', width: '100%', height: `${height}px` }}>
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%" style={{ overflow: 'visible' }}>
        {/* Y Axis Grid Lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
          const y = padding.top + chartHeight * ratio;
          const gridVal = Math.round(maxVal - ratio * maxVal);
          return (
            <g key={idx}>
              <line
                x1={padding.left}
                y1={y}
                x2={width - padding.right}
                y2={y}
                stroke="rgba(255,255,255,0.05)"
                strokeWidth="1"
              />
              <text
                x={padding.left - 8}
                y={y + 4}
                fill="#6b7280"
                fontSize="10"
                textAnchor="end"
              >
                {gridVal}
              </text>
            </g>
          );
        })}

        {/* Bars */}
        {data.map((d, index) => {
          const val = d[valueKey];
          const barHeight = (val / maxVal) * chartHeight;
          const x = padding.left + index * (barWidth + barSpacing) + barSpacing / 2;
          const y = padding.top + chartHeight - barHeight;

          return (
            <g key={index}>
              {/* Bar Rect */}
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                fill={hoveredIdx === index ? '#818cf8' : color}
                rx="4"
                style={{ cursor: 'pointer', transition: 'all 0.2s ease' }}
                onMouseEnter={() => setHoveredIdx(index)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
              {/* Text Value above bar */}
              <text
                x={x + barWidth / 2}
                y={y - 6}
                fill={hoveredIdx === index ? '#fff' : '#9ca3af'}
                fontSize="10"
                fontWeight="600"
                textAnchor="middle"
              >
                {val}
              </text>
              {/* X Axis Label */}
              <text
                x={x + barWidth / 2}
                y={height - 22}
                fill="#6b7280"
                fontSize="10"
                textAnchor="middle"
                transform={`rotate(15, ${x + barWidth / 2}, ${height - 22})`}
              >
                {d[labelKey]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

// 3. Donut Chart for issue severities
export const DonutChart = ({ data = [] }) => {
  if (!data || data.length === 0) {
    return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100px', color: '#6b7280' }}>No issues reported</div>;
  }

  const total = data.reduce((acc, d) => acc + d.count, 0);

  // Map severities to colors
  const getColor = (severity) => {
    switch (severity.toLowerCase()) {
      case 'critical': return '#ef4444'; // Rose
      case 'high': return '#f59e0b'; // Amber
      case 'medium': return '#3b82f6'; // Blue
      case 'low': return '#9ca3af'; // Muted Grey
      default: return '#6366f1';
    }
  };

  // Compute angles and cumulative percent
  let accumulatedPercent = 0;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
      {/* SVG Donut */}
      <svg width="120" height="120" viewBox="0 0 40 40" style={{ transform: 'rotate(-90deg)', overflow: 'visible' }}>
        {total === 0 ? (
          <circle cx="20" cy="20" r="15" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
        ) : (
          data.map((item, idx) => {
            const percent = (item.count / total) * 100;
            const strokeDash = `${percent} ${100 - percent}`;
            const strokeOffset = 100 - accumulatedPercent;
            accumulatedPercent += percent;

            return (
              <circle
                key={idx}
                cx="20"
                cy="20"
                r="15"
                fill="none"
                stroke={getColor(item.severity || item.name)}
                strokeWidth="5"
                strokeDasharray={strokeDash}
                strokeDashoffset={strokeOffset}
                pathLength="100"
                style={{ transition: 'stroke-dasharray 0.5s ease, stroke-dashoffset 0.5s ease' }}
              />
            );
          })
        )}
        <circle cx="20" cy="20" r="12" fill="#090d16" />

        {/* Total Label center (needs rotation reverse) */}
        <g transform="rotate(90, 20, 20)">
          <text x="20" y="19" fill="#f3f4f6" fontSize="6" fontWeight="bold" textAnchor="middle">
            {total}
          </text>
          <text x="20" y="24" fill="#6b7280" fontSize="4.5" textAnchor="middle">
            Issues
          </text>
        </g>
      </svg>

      {/* Legend */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
        {data.map((item, idx) => {
          const color = getColor(item.severity || item.name);
          return (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: color }} />
                <span style={{ color: '#e5e7eb', textTransform: 'capitalize' }}>{item.name || item.issue}</span>
              </div>
              <span style={{ color: '#9ca3af', fontWeight: '500' }}>
                {item.count} ({Math.round((item.count / total) * 100)}%)
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

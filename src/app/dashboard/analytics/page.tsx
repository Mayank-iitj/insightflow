'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { generateTimeSeries, generateScatterData, generateHeatmapData, generateCategoryData } from '@/lib/data';
import { useToast } from '@/components/toast';
import { downloadTextFile } from '@/lib/download';

// Lightweight SVG chart components (no external deps needed)
function LineChart({ data, color = '#7c3aed', height = 160, showArea = true }: {
  data: number[]; color?: string; height?: number; showArea?: boolean;
}) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const W = 480, H = height;
  
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * W;
    const y = H - ((v - min) / range) * (H - 16) - 4;
    return `${x},${y}`;
  });
  
  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p}`).join(' ');
  const areaD = `${pathD} L ${W},${H} L 0,${H} Z`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height }} preserveAspectRatio="none">
      <defs>
        <linearGradient id={`area-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.15" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {showArea && <path d={areaD} fill={`url(#area-${color.replace('#', '')})`} />}
      <path d={pathD} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BarChart({ data, colors, labels, height = 160 }: {
  data: number[]; colors: string[]; labels?: string[]; height?: number;
}) {
  const max = Math.max(...data);
  const barW = 32, gap = 12;
  const W = data.length * (barW + gap);

  return (
    <svg viewBox={`0 0 ${W} ${height}`} style={{ width: '100%', height }} preserveAspectRatio="none">
      {data.map((v, i) => {
        const barH = (v / max) * (height - 30);
        const x = i * (barW + gap);
        const y = height - barH - 20;
        const color = colors[i % colors.length];
        return (
          <g key={i}>
            <rect x={x} y={y} width={barW} height={barH} rx={4} fill={color} opacity="0.8" />
            {labels && (
              <text x={x + barW / 2} y={height - 4} textAnchor="middle" fill="#64748b" fontSize={10} fontWeight="600">
                {labels[i]}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function DonutChart({ data, size = 120 }: { data: { name: string; value: number; color: string }[]; size?: number }) {
  const total = data.reduce((a, b) => a + b.value, 0);
  const cx = size / 2, cy = size / 2, R = size / 2 - 8, r = R * 0.55;

  const segments = data.reduce<{ startAngle: number; endAngle: number }[]>((acc, d) => {
    const prevEnd = acc.length ? acc[acc.length - 1].endAngle : -Math.PI / 2;
    const angle = (d.value / total) * 2 * Math.PI;
    acc.push({ startAngle: prevEnd, endAngle: prevEnd + angle });
    return acc;
  }, []);

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {data.map((d, i) => {
        const { startAngle, endAngle } = segments[i];
        const angle = endAngle - startAngle;
        const x1 = cx + R * Math.cos(startAngle);
        const y1 = cy + R * Math.sin(startAngle);
        const x2 = cx + R * Math.cos(endAngle);
        const y2 = cy + R * Math.sin(endAngle);
        const xi1 = cx + r * Math.cos(startAngle);
        const yi1 = cy + r * Math.sin(startAngle);
        const xi2 = cx + r * Math.cos(endAngle);
        const yi2 = cy + r * Math.sin(endAngle);
        const largeArc = angle > Math.PI ? 1 : 0;
        const path = `M ${x1} ${y1} A ${R} ${R} 0 ${largeArc} 1 ${x2} ${y2} L ${xi2} ${yi2} A ${r} ${r} 0 ${largeArc} 0 ${xi1} ${yi1} Z`;
        return (
          <g key={i}>
            <path d={path} fill={d.color} opacity="0.9" />
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r={r - 2} fill="#ffffff" />
      <text x={cx} y={cy - 2} textAnchor="middle" fill="#0f172a" fontSize={18} fontWeight="bold">
        {total.toFixed(0)}%
      </text>
      <text x={cx} y={cy + 12} textAnchor="middle" fill="#64748b" fontSize={9} fontWeight="600">
        TOTAL
      </text>
    </svg>
  );
}

function ScatterPlot({ height = 200 }: { height?: number }) {
  const data = useMemo(() => generateScatterData(80), []);
  const W = 400, H = height;
  const COLORS: Record<string, string> = {
    Healthcare: '#3b82f6', Retail: '#6366f1', Logistics: '#06b6d4',
    Energy: '#10b981', Financial: '#a855f7',
  };

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height }} preserveAspectRatio="xMidYMid meet">
      {/* Grid lines */}
      {[0.25, 0.5, 0.75].map(f => (
        <React.Fragment key={f}>
          <line x1={0} y1={H * f} x2={W} y2={H * f} stroke="#e2e8f0" strokeDasharray="4 4" />
          <line x1={W * f} y1={0} x2={W * f} y2={H} stroke="#e2e8f0" strokeDasharray="4 4" />
        </React.Fragment>
      ))}
      {data.map((d, i) => (
        <circle
          key={i}
          cx={(d.x / 100) * W}
          cy={H - (d.y / 100) * H}
          r={Math.max(4, (d.z / 50) * 8)}
          fill={COLORS[d.category] || '#94a3b8'}
          opacity="0.8"
        />
      ))}
    </svg>
  );
}

function HeatmapChart({ height = 140 }: { height?: number }) {
  const data = useMemo(() => generateHeatmapData(), []);
  const hours = 24, days = 7;
  const cellW = 16, cellH = height / days;
  const maxVal = Math.max(...data.map(d => d[2] as number));
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const getColor = (v: number) => {
    const t = v / maxVal;
    if (t < 0.25) return `rgba(16, 185, 129, ${0.1 + t * 0.4})`; // Mint green scale
    if (t < 0.5) return `rgba(59, 130, 246, ${0.4 + t * 0.4})`; // Blue scale
    if (t < 0.75) return `rgba(124, 58, 237, ${0.5 + t * 0.5})`; // Purple scale
    return `rgba(220, 38, 38, ${0.6 + t * 0.4})`; // Red scale
  };

  return (
    <svg viewBox={`0 0 ${hours * cellW + 30} ${height + 20}`} style={{ width: '100%', height: height + 20 }}>
      {DAYS.map((day, di) => (
        <text key={day} x={2} y={di * cellH + cellH / 2 + 4} fill="#64748b" fontSize={9} fontWeight="600">{day}</text>
      ))}
      {data.map(([h, d, v]) => (
        <rect
          key={`${h}-${d}`}
          x={(h as number) * cellW + 28}
          y={(d as number) * cellH}
          width={cellW - 2}
          height={cellH - 2}
          rx={2}
          fill={getColor(v as number)}
        />
      ))}
    </svg>
  );
}

const TABS = ['Overview', 'Time Series', 'Distribution', 'Correlation', 'Geospatial'];

const METRICS = [
  { label: 'Avg ICU Occupancy', value: '72.4%', delta: '+2.1%', color: '#3b82f6' },
  { label: 'Avg Length of Stay', value: '4.2 days', delta: '-0.3d', color: '#10b981' },
  { label: 'Patient Throughput', value: '847/day', delta: '+12.4%', color: '#06b6d4' },
  { label: 'Staff Utilization', value: '84.7%', delta: '+3.2%', color: '#7c3aed' },
];

export default function AnalyticsPage() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('Overview');
  const [timeRange, setTimeRange] = useState('30d');
  const [loaded, setLoaded] = useState(false);

  const generateSQL = () => {
    const sql = `-- Auto-generated by InsightFlow AI\nSELECT hospital_id, AVG(icu_occupancy) AS avg_icu,\n       APPROX_QUANTILES(length_of_stay, 100)[OFFSET(95)] AS p95_los\nFROM \`insightflow-prod.hospital_analytics.admissions\`\nWHERE admit_date >= DATE_SUB(CURRENT_DATE(), INTERVAL ${timeRange.replace('d', '')} DAY)\nGROUP BY hospital_id\nHAVING avg_icu > 0.9\nORDER BY avg_icu DESC;`;
    downloadTextFile('insightflow-query.sql', sql, 'text/plain');
    toast('BigQuery SQL generated & downloaded', 'success');
  };

  useEffect(() => { setTimeout(() => setLoaded(true), 100); }, []);

  const series1 = useMemo(() => generateTimeSeries(60, 1000, 0.1, 0.05).map(d => d.value), []);
  const series2 = useMemo(() => generateTimeSeries(60, 800, 0.12, 0.03).map(d => d.value), []);
  const series3 = useMemo(() => generateTimeSeries(60, 600, 0.08, 0.07).map(d => d.value), []);
  const [barData] = useState(() => Array.from({ length: 12 }, () => 20 + Math.random() * 80));
  const barLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const donutData = useMemo(() => generateCategoryData(), []);
  const barColors = ['#7c3aed', '#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#06b6d4', '#7c3aed', '#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#06b6d4'];

  return (
    <div style={{ padding: '24px', maxWidth: 1600 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.5px', marginBottom: 4, color: '#0f172a' }}>
            Analytics Dashboard
          </h1>
          <p style={{ fontSize: 14, color: '#64748b' }}>Hospital Resource Analytics · BigQuery · 4.2M records</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {['7d', '30d', '90d', '1y'].map(r => (
            <button
              key={r}
              onClick={() => setTimeRange(r)}
              style={{
                padding: '6px 14px', borderRadius: 999, fontSize: 13, fontWeight: 600,
                background: timeRange === r ? '#f5f3ff' : '#ffffff',
                border: timeRange === r ? '1px solid #7c3aed' : '1px solid #e2e8f0',
                color: timeRange === r ? '#7c3aed' : '#64748b',
                cursor: 'pointer', transition: 'all 0.2s',
                boxShadow: timeRange === r ? '0 2px 4px rgba(124,58,237,0.1)' : 'none',
              }}
            >{r}</button>
          ))}
        </div>
      </div>

      {/* Metric row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        {METRICS.map(m => (
          <div key={m.label} className="card" style={{
            padding: '20px 24px',
            opacity: loaded ? 1 : 0, transition: 'opacity 0.5s',
          }}>
            <div style={{ fontSize: 13, color: '#64748b', fontWeight: 600, marginBottom: 8 }}>{m.label}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#0f172a', marginBottom: 4, letterSpacing: '-0.5px' }}>{m.value}</div>
            <span style={{
              fontSize: 12, fontWeight: 700, padding: '2px 8px', borderRadius: 999,
              background: m.delta.startsWith('+') ? '#ecfdf5' : '#eff6ff',
              color: m.delta.startsWith('+') ? '#059669' : '#2563eb',
              border: m.delta.startsWith('+') ? '1px solid #a7f3d0' : '1px solid #bfdbfe'
            }}>{m.delta}</span>
            <span style={{ fontSize: 12, color: '#94a3b8', marginLeft: 8 }}>vs prev period</span>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
        {TABS.map(tab => (
          <div
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '6px 16px', borderRadius: 999, fontSize: 13, fontWeight: activeTab === tab ? 600 : 500, cursor: 'pointer',
              background: activeTab === tab ? '#ffffff' : 'transparent',
              color: activeTab === tab ? '#7c3aed' : '#64748b',
              border: activeTab === tab ? '1px solid #7c3aed' : '1px solid transparent',
              boxShadow: activeTab === tab ? '0 2px 4px rgba(124,58,237,0.1)' : 'none',
              transition: 'all 0.2s',
            }}
          >
            {tab}
          </div>
        ))}
      </div>

      {activeTab === 'Overview' && (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
          {/* Main Chart */}
          <div className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }}>Patient Admissions & Discharges</h3>
              <div style={{ display: 'flex', gap: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: '#7c3aed' }} />
                  <span style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>Admissions</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: '#10b981' }} />
                  <span style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>Discharges</span>
                </div>
              </div>
            </div>
            <div style={{ position: 'relative' }}>
              <div style={{ position: 'absolute', inset: 0, opacity: loaded ? 1 : 0, transition: 'opacity 1s ease' }}>
                <LineChart data={series1} color="#7c3aed" height={260} />
              </div>
              <div style={{ position: 'absolute', inset: 0, opacity: loaded ? 1 : 0, transition: 'opacity 1s ease 0.2s' }}>
                <LineChart data={series2} color="#10b981" height={260} showArea={false} />
              </div>
              <div style={{ height: 260 }} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* Donut Chart */}
            <div className="card" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 24, color: '#0f172a' }}>Resource Allocation</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                <div style={{ flexShrink: 0 }}>
                  <DonutChart data={donutData.map((d, i) => ({ ...d, color: barColors[i] }))} size={140} />
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {donutData.map((d, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: barColors[i] }} />
                        <span style={{ fontSize: 13, color: '#64748b', fontWeight: 600 }}>{d.name}</span>
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>{d.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Heatmap */}
            <div className="card" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, color: '#0f172a' }}>ER Congestion Heatmap</h3>
              <HeatmapChart height={140} />
            </div>
          </div>

          {/* Bottom Bar Chart */}
          <div className="card" style={{ gridColumn: '1 / -1', padding: '24px' }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 24, color: '#0f172a' }}>Revenue vs Costs (YTD)</h3>
            <div style={{ opacity: loaded ? 1 : 0, transition: 'opacity 1s ease 0.4s' }}>
              <BarChart data={barData} colors={barColors} labels={barLabels} height={200} />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'Distribution' && (
        <div className="card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 24, color: '#0f172a' }}>Patient Length of Stay Distribution</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40 }}>
            <div>
              <ScatterPlot height={300} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <h4 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 12 }}>Outlier Analysis</h4>
              <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.6, marginBottom: 20 }}>
                GPU accelerated clustering via RAPIDS cuML identified 3 distinct clusters of length-of-stay anomalies. 
                <strong style={{ color: '#0f172a' }}> Cluster A (Purple)</strong> represents complex surgical cases with unexpected readmissions.
              </p>
              <div style={{ display: 'flex', gap: 12 }}>
                <button onClick={generateSQL} className="btn-primary" style={{ padding: '8px 16px', fontSize: 13 }}>Generate SQL Query</button>
                <button onClick={() => toast('Results exported to BigQuery table', 'success')} className="btn-secondary" style={{ padding: '8px 16px', fontSize: 13 }}>Export to BigQuery</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'Time Series' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {[
            { title: 'Patient Admissions', data: series1, color: '#7c3aed' },
            { title: 'Discharges', data: series2, color: '#10b981' },
            { title: 'ICU Occupancy Index', data: series3, color: '#06b6d4' },
          ].map(s => (
            <div key={s.title} className="card" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, color: '#0f172a' }}>{s.title} · {timeRange}</h3>
              <LineChart data={s.data} color={s.color} height={180} />
            </div>
          ))}
        </div>
      )}

      {activeTab === 'Correlation' && (
        <div className="card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 24, color: '#0f172a' }}>Feature Correlation Analysis</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40 }}>
            <ScatterPlot height={320} />
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <h4 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 12 }}>Top Correlated Metrics</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { pair: 'ICU Occupancy ↔ Length of Stay', r: 0.87 },
                  { pair: 'Admissions ↔ Staff Utilization', r: 0.74 },
                  { pair: 'Wait Time ↔ ER Congestion', r: 0.69 },
                  { pair: 'Discharges ↔ Bed Availability', r: -0.58 },
                ].map(c => (
                  <div key={c.pair} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontSize: 13, color: '#475569', width: 220, fontWeight: 600 }}>{c.pair}</span>
                    <div style={{ flex: 1, height: 8, background: '#f1f5f9', borderRadius: 4, overflow: 'hidden' }}>
                      <div style={{ width: `${Math.abs(c.r) * 100}%`, height: '100%', background: c.r > 0 ? '#7c3aed' : '#06b6d4' }} />
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 700, color: c.r > 0 ? '#7c3aed' : '#06b6d4', width: 44, textAlign: 'right' }}>{c.r.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'Geospatial' && (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
          <div className="card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, color: '#0f172a' }}>Regional Congestion Heatmap</h3>
            <HeatmapChart height={200} />
          </div>
          <div className="card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, color: '#0f172a' }}>Load by Region</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                { region: 'US Central', load: 94, color: '#dc2626' },
                { region: 'US East', load: 78, color: '#f59e0b' },
                { region: 'US West', load: 62, color: '#10b981' },
                { region: 'EU West', load: 45, color: '#3b82f6' },
                { region: 'APAC', load: 31, color: '#6366f1' },
              ].map(r => (
                <div key={r.region}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600, color: '#0f172a', marginBottom: 4 }}>
                    <span>{r.region}</span><span>{r.load}%</span>
                  </div>
                  <div style={{ height: 8, background: '#f1f5f9', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ width: `${r.load}%`, height: '100%', background: r.color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

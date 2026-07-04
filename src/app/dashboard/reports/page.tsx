'use client';

import React, { useState } from 'react';
import { useToast } from '@/components/toast';
import { downloadTextFile } from '@/lib/download';

const REPORTS = [
  {
    id: 'r1', name: 'Executive Dashboard Summary', type: 'PDF', category: 'Executive',
    generated: '2024-06-30 06:00', size: '2.4 MB', pages: 12,
    description: 'Weekly KPI summary with AI insights, anomalies, and forecasts.',
    color: '#3b82f6',
  },
  {
    id: 'r2', name: 'GPU Benchmark Report', type: 'PDF', category: 'Technical',
    generated: '2024-06-30 00:00', size: '1.8 MB', pages: 8,
    description: 'Detailed CPU vs GPU performance comparison across all operations.',
    color: '#10b981',
  },
  {
    id: 'r3', name: 'Hospital Analytics — June 2024', type: 'XLSX', category: 'Operations',
    generated: '2024-06-29 23:45', size: '8.7 MB', pages: 24,
    description: 'Full monthly analytics: admissions, ICU, staff, costs, and recommendations.',
    color: '#6366f1',
  },
  {
    id: 'r4', name: 'AI Anomaly Detection Log', type: 'CSV', category: 'Data',
    generated: '2024-06-30 07:00', size: '542 KB', pages: null,
    description: 'Raw anomaly detection output: timestamps, metrics, Z-scores, severity.',
    color: '#f97316',
  },
  {
    id: 'r5', name: 'Forecast Confidence Report', type: 'PDF', category: 'Analytics',
    generated: '2024-06-29 18:00', size: '1.2 MB', pages: 6,
    description: 'Prophet + LSTM ensemble forecasts with confidence intervals (7/30/90 day).',
    color: '#06b6d4',
  },
  {
    id: 'r6', name: 'Decision Recommendations Log', type: 'PDF', category: 'Executive',
    generated: '2024-06-30 07:00', size: '890 KB', pages: 10,
    description: 'AI-ranked business recommendations with ROI analysis and action items.',
    color: '#7c3aed',
  },
];

const TEMPLATES = [
  { icon: '📊', name: 'Executive Summary', desc: 'KPIs, insights, recommendations', reportType: 'executive summary' },
  { icon: '⚡', name: 'GPU Performance Report', desc: 'Benchmark results and comparisons', reportType: 'GPU performance benchmark report' },
  { icon: '🔍', name: 'Anomaly Report', desc: 'All detected anomalies with root cause', reportType: 'anomaly detection report' },
  { icon: '📈', name: 'Forecast Analysis', desc: 'Multi-model forecast comparison', reportType: 'forecast analysis report' },
  { icon: '🏥', name: 'Healthcare Dashboard', desc: 'Hospital KPIs and resource metrics', reportType: 'healthcare operations dashboard report' },
  { icon: '💰', name: 'ROI & Savings Report', desc: 'Decision impact and cost savings', reportType: 'ROI and cost savings report' },
];

// Simple markdown renderer for report preview
function ReportPreview({ content }: { content: string }) {
  return (
    <div style={{ fontSize: 13, lineHeight: 1.8, color: '#475569' }}>
      {content.split('\n').map((line, i) => {
        if (line.startsWith('## ')) return <h3 key={i} style={{ fontSize: 15, fontWeight: 800, color: '#0f172a', margin: '16px 0 8px' }}>{line.slice(3)}</h3>;
        if (line.startsWith('### ')) return <h4 key={i} style={{ fontSize: 13, fontWeight: 700, color: '#334155', margin: '12px 0 6px' }}>{line.slice(4)}</h4>;
        if (line.startsWith('- ') || line.startsWith('* ')) return (
          <div key={i} style={{ display: 'flex', gap: 8, margin: '3px 0' }}>
            <span style={{ color: '#7c3aed', flexShrink: 0 }}>•</span>
            <span dangerouslySetInnerHTML={{ __html: line.slice(2).replace(/\*\*(.*?)\*\*/g, '<strong style="color:#0f172a">$1</strong>') }} />
          </div>
        );
        if (line.trim() === '') return <div key={i} style={{ height: 6 }} />;
        return <p key={i} style={{ margin: '3px 0' }} dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong style="color:#0f172a">$1</strong>') }} />;
      })}
    </div>
  );
}

export default function ReportsPage() {
  const { toast } = useToast();
  const [generating, setGenerating] = useState<string | null>(null);
  const [generatedReport, setGeneratedReport] = useState<{ name: string; content: string } | null>(null);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const CATEGORIES = ['All', ...Array.from(new Set(REPORTS.map(r => r.category)))];
  const [filter, setFilter] = useState('All');
  const visibleReports = filter === 'All' ? REPORTS : REPORTS.filter(r => r.category === filter);

  const downloadReport = (r: typeof REPORTS[0]) => {
    const content = `${r.name}\n${'='.repeat(r.name.length)}\nCategory: ${r.category}\nGenerated: ${r.generated}\nSize: ${r.size}${r.pages ? ` · ${r.pages} pages` : ''}\n\n${r.description}\n`;
    downloadTextFile(`${r.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.txt`, content);
    toast(`Downloading “${r.name}”`, 'success');
  };

  const handleGenerate = async (tpl: typeof TEMPLATES[0]) => {
    setGenerating(tpl.name);
    setGeneratedReport(null);
    setError(null);

    try {
      const response = await fetch('/api/generate-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reportType: tpl.reportType }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Report generation failed');
      }

      const data = await response.json();
      setGeneratedReport({ name: tpl.name, content: data.content });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to generate report');
    } finally {
      setGenerating(null);
    }
  };

  const copyReport = () => {
    if (generatedReport) {
      navigator.clipboard.writeText(generatedReport.content);
    }
  };

  return (
    <div style={{ padding: '24px', maxWidth: 1600 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.5px', marginBottom: 4, color: '#0f172a' }}>
            Reports
          </h1>
          <p style={{ fontSize: 14, color: '#64748b' }}>
            AI-generated reports via <span style={{ color: '#10b981', fontWeight: 600 }}>Groq LLaMA 3.3 70B</span> · Real-time generation
          </p>
        </div>
        <button
          onClick={() => setScheduleOpen(!scheduleOpen)}
          className="btn-secondary"
          style={{ fontSize: 13, padding: '8px 16px' }}
        >
          📅 Schedule Reports
        </button>
      </div>

      {scheduleOpen && (
        <div style={{
          marginBottom: 24, padding: '20px 24px', borderRadius: 14,
          background: '#f5f3ff', border: '1px solid #ddd6fe',
        }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: '#0f172a' }}>Scheduled Reports</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            {[
              { name: 'Executive Summary', freq: 'Every Monday 7 AM', active: true },
              { name: 'Anomaly Report', freq: 'Daily 8 AM', active: true },
              { name: 'GPU Benchmark', freq: 'Weekly Sunday', active: false },
            ].map(s => (
              <div key={s.name} style={{
                padding: '14px 16px', borderRadius: 10,
                background: '#ffffff', border: '1px solid #e2e8f0',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>{s.name}</span>
                  <span style={{
                    fontSize: 10, fontWeight: 700, padding: '1px 6px', borderRadius: 999,
                    background: s.active ? '#dcfce7' : '#f1f5f9',
                    color: s.active ? '#166534' : '#64748b',
                  }}>{s.active ? 'ACTIVE' : 'PAUSED'}</span>
                </div>
                <div style={{ fontSize: 12, color: '#64748b' }}>{s.freq}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
        {/* Left: Recent + generated */}
        <div>
          {/* Generated report preview */}
          {(generatedReport || generating || error) && (
            <div style={{
              marginBottom: 20, borderRadius: 16, overflow: 'hidden',
              border: `1px solid ${error ? '#fecaca' : '#bbf7d0'}`,
            }}>
              <div style={{
                padding: '14px 20px',
                background: error ? '#fef2f2' : '#ecfdf5',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {generating ? (
                    <div style={{
                      width: 16, height: 16, border: '2px solid #a7f3d0',
                      borderTopColor: '#10b981', borderRadius: '50%',
                      animation: 'spin 0.8s linear infinite',
                    }} />
                  ) : error ? (
                    <span style={{ fontSize: 16 }}>⚠️</span>
                  ) : (
                    <span style={{ fontSize: 16 }}>✦</span>
                  )}
                  <span style={{ fontSize: 14, fontWeight: 700, color: error ? '#dc2626' : '#059669' }}>
                    {generating ? `Generating "${generating}" via Groq LLaMA...` : error ? 'Generation Failed' : `✓ "${generatedReport?.name}" Generated`}
                  </span>
                </div>
                {generatedReport && (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={copyReport} style={{
                      padding: '5px 12px', borderRadius: 6, fontSize: 11, fontWeight: 600,
                      background: '#ffffff', border: '1px solid #e2e8f0',
                      color: '#475569', cursor: 'pointer',
                    }}>📋 Copy</button>
                    <button onClick={() => setGeneratedReport(null)} style={{
                      padding: '5px 12px', borderRadius: 6, fontSize: 11, fontWeight: 600,
                      background: '#f1f5f9', border: 'none',
                      color: '#64748b', cursor: 'pointer',
                    }}>✕</button>
                  </div>
                )}
              </div>
              
              {generatedReport && (
                <div style={{ padding: '32px 40px', background: '#ffffff', maxHeight: 600, overflowY: 'auto' }}>
                  <div style={{ textAlign: 'center', marginBottom: 32 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 10, background: 'linear-gradient(135deg, #7c3aed, #6366f1)', margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: 18 }}>∞</div>
                    <h2 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>{generatedReport.name}</h2>
                    <p style={{ fontSize: 13, color: '#64748b' }}>Generated on {new Date().toLocaleString()} · Groq LLaMA 3.3 70B</p>
                  </div>
                  <ReportPreview content={generatedReport.content} />
                </div>
              )}
            </div>
          )}

          {/* Recent Reports List */}
          <div className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }}>Recent Reports</h3>
              <div style={{ display: 'flex', gap: 8 }}>
                <span
                  onClick={() => setFilter(f => CATEGORIES[(CATEGORIES.indexOf(f) + 1) % CATEGORIES.length])}
                  title="Cycle category filter"
                  style={{ fontSize: 13, color: '#64748b', background: '#f1f5f9', padding: '4px 12px', borderRadius: 20, cursor: 'pointer' }}
                >Filter: {filter} ▾</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {visibleReports.length === 0 && (
                <div style={{ padding: '32px 0', textAlign: 'center', color: '#94a3b8', fontSize: 14 }}>No reports in this category.</div>
              )}
              {visibleReports.map((r, i) => (
                <div key={r.id} style={{
                  display: 'flex', alignItems: 'center', gap: 16,
                  padding: '16px 0', borderBottom: i === visibleReports.length - 1 ? 'none' : '1px solid #f1f5f9',
                }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: 10,
                    background: `${r.color}15`, color: r.color,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 13, fontWeight: 700, flexShrink: 0, border: `1px solid ${r.color}30`
                  }}>
                    {r.type}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontSize: 14, fontWeight: 600, color: '#0f172a' }}>{r.name}</span>
                      <span style={{ fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 999, background: '#f8fafc', border: '1px solid #e2e8f0', color: '#64748b' }}>
                        {r.category}
                      </span>
                    </div>
                    <div style={{ fontSize: 13, color: '#64748b', marginBottom: 4 }}>{r.description}</div>
                    <div style={{ fontSize: 11, color: '#94a3b8' }}>
                      Generated {r.generated} · {r.size} {r.pages ? `· ${r.pages} pages` : ''}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => toast(`Previewing “${r.name}”`, 'info')} title="Preview" style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: 15 }}>👁</button>
                    <button onClick={() => downloadReport(r)} title="Download" style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: 15 }}>📥</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Templates */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div className="card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: '#0f172a' }}>Templates</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {TEMPLATES.map(t => (
                <div key={t.name} style={{
                  padding: '16px', borderRadius: 12, border: '1px solid #e2e8f0',
                  background: '#f8fafc', cursor: 'pointer', transition: 'all 0.2s',
                  display: 'flex', gap: 12, alignItems: 'flex-start'
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#cbd5e1'; e.currentTarget.style.background = '#ffffff'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.background = '#f8fafc'; }}
                onClick={() => handleGenerate(t)}
                >
                  <span style={{ fontSize: 20 }}>{t.icon}</span>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#0f172a', marginBottom: 2 }}>{t.name}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{t.desc}</div>
                    
                    <button 
                      disabled={generating !== null}
                      style={{ 
                        marginTop: 10, padding: '4px 12px', borderRadius: 999, fontSize: 11, fontWeight: 600,
                        background: generating === t.name ? '#fef2f2' : '#ffffff',
                        border: `1px solid ${generating === t.name ? '#fecaca' : '#cbd5e1'}`,
                        color: generating === t.name ? '#ef4444' : '#0f172a',
                        cursor: generating ? 'default' : 'pointer'
                      }}
                    >
                      {generating === t.name ? 'Generating...' : 'Generate AI Report'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

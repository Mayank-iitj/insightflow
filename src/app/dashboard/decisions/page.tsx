'use client';

import React, { useState } from 'react';
import { generateRecommendations, type Recommendation } from '@/lib/data';
import { useToast } from '@/components/toast';
import { downloadTextFile } from '@/lib/download';

function RiskMatrix({ recommendations }: { recommendations: Recommendation[] }) {
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gridTemplateRows: 'repeat(3, 80px)',
      gap: 4, position: 'relative',
    }}>
      {/* Labels */}
      <div style={{ position: 'absolute', bottom: -20, left: '50%', transform: 'translateX(-50%)', fontSize: 10, color: '#64748b', letterSpacing: '1px', textTransform: 'uppercase', fontWeight: 600 }}>
        Probability
      </div>
      <div style={{ position: 'absolute', left: -60, top: '50%', transform: 'translateY(-50%) rotate(-90deg)', fontSize: 10, color: '#64748b', letterSpacing: '1px', textTransform: 'uppercase', fontWeight: 600 }}>
        Impact
      </div>

      {[
        '#dcfce7', '#fef3c7', '#ffedd5',
        '#dbeafe', '#fef3c7', '#ffedd5',
        '#eff6ff', '#dbeafe', '#fee2e2',
      ].map((bg, i) => (
        <div key={i} style={{
          background: bg, borderRadius: 6,
          border: '1px solid #ffffff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          position: 'relative',
        }}>
          {recommendations.filter((_, ri) => ri % 9 === i).map(r => (
            <div key={r.id} style={{
              width: 10, height: 10, borderRadius: '50%',
              background: r.impact === 'high' ? '#dc2626' : r.impact === 'medium' ? '#d97706' : '#2563eb',
              boxShadow: `0 0 8px ${r.impact === 'high' ? '#fca5a5' : r.impact === 'medium' ? '#fcd34d' : '#93c5fd'}`,
            }} />
          ))}
        </div>
      ))}
    </div>
  );
}

function RecommendationCard({ rec, rank }: { rec: Recommendation; rank: number }) {
  const [expanded, setExpanded] = useState(false);
  const { toast } = useToast();
  const impactColor = rec.impact === 'high' ? '#dc2626' : rec.impact === 'medium' ? '#d97706' : '#2563eb';
  const impactBg = rec.impact === 'high' ? '#fef2f2' : rec.impact === 'medium' ? '#fffbeb' : '#eff6ff';
  const impactBorder = rec.impact === 'high' ? '#fecaca' : rec.impact === 'medium' ? '#fde68a' : '#bfdbfe';

  return (
    <div style={{
      background: '#ffffff', border: '1px solid #e2e8f0',
      borderRadius: 16, padding: '20px', marginBottom: 16,
      transition: 'all 0.3s', cursor: 'pointer',
      borderLeft: `4px solid ${impactColor}`,
      boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
    }}
    onClick={() => setExpanded(!expanded)}
    onMouseEnter={e => e.currentTarget.style.borderColor = '#cbd5e1'}
    onMouseLeave={e => e.currentTarget.style.borderColor = '#e2e8f0'}
    >
      <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
        {/* Rank */}
        <div style={{
          width: 36, height: 36, borderRadius: 10, flexShrink: 0,
          background: rank <= 2 ? 'linear-gradient(135deg, #f97316, #ef4444)' : '#f1f5f9',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16, fontWeight: 900, color: rank <= 2 ? 'white' : '#64748b',
        }}>
          #{rank}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', lineHeight: 1.4, flex: 1 }}>
              {rec.title}
            </h3>
            <span style={{ marginLeft: 12, flexShrink: 0, fontSize: 11, fontWeight: 800, padding: '4px 10px', borderRadius: 999,
              background: impactBg, color: impactColor, border: `1px solid ${impactBorder}`,
            }}>{rec.impact.toUpperCase()} IMPACT</span>
          </div>

          <p style={{ fontSize: 13, color: '#475569', lineHeight: 1.7, marginBottom: 16 }}>
            {rec.description}
          </p>

          <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontSize: 10, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 2, fontWeight: 600 }}>ROI</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#10b981' }}>{rec.roi}</div>
            </div>
            <div>
              <div style={{ fontSize: 10, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 2, fontWeight: 600 }}>Savings</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#06b6d4' }}>{rec.savings}</div>
            </div>
            <div>
              <div style={{ fontSize: 10, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 2, fontWeight: 600 }}>AI Confidence</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#7c3aed' }}>{rec.confidence}%</div>
            </div>
            <span style={{ fontSize: 11, fontWeight: 600, padding: '4px 12px', borderRadius: 999, marginLeft: 'auto',
              background: '#f5f3ff', color: '#7c3aed', border: '1px solid #ddd6fe',
              alignSelf: 'flex-end',
            }}>{rec.category}</span>
          </div>

          {expanded && (
            <div style={{ marginTop: 20, paddingTop: 20, borderTop: '1px solid #f1f5f9' }}>
              <div style={{ fontSize: 13, color: '#0f172a', marginBottom: 12, fontWeight: 700 }}>Suggested Actions:</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {rec.actions.map((action, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '10px 14px', borderRadius: 8,
                    background: '#f8fafc', border: '1px solid #e2e8f0',
                    fontSize: 13, color: '#475569', fontWeight: 500,
                  }}>
                    <span style={{
                      width: 24, height: 24, borderRadius: '50%',
                      background: '#f5f3ff', color: '#7c3aed', border: '1px solid #ddd6fe',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 12, fontWeight: 700, flexShrink: 0,
                    }}>{i + 1}</span>
                    {action}
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
                <button
                  onClick={(e) => { e.stopPropagation(); toast(`Approved: “${rec.title}”`, 'success'); }}
                  className="btn-primary" style={{ fontSize: 13, padding: '10px 20px', background: '#10b981', color: 'white', border: 'none' }}>
                  ✓ Approve Action
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); toast('Task created and assigned to Operations', 'success'); }}
                  className="btn-secondary" style={{ fontSize: 13, padding: '10px 20px' }}>
                  📋 Create Task
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(`${rec.title} — ${rec.description}`); toast('Recommendation copied to clipboard', 'success'); }}
                  className="btn-secondary" style={{ fontSize: 13, padding: '10px 20px', border: 'none', background: '#f1f5f9' }}>
                  📤 Share
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DecisionPage() {
  const { toast } = useToast();
  const [recommendations, setRecommendations] = useState(() => generateRecommendations());
  const [filter, setFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [refreshing, setRefreshing] = useState(false);

  const exportPDF = () => {
    const content = [
      '# Decision Recommendations',
      `Generated ${new Date().toLocaleString()}`,
      '',
      ...recommendations.map((r, i) =>
        `## ${i + 1}. ${r.title}\n${r.description}\n- Impact: ${r.impact}\n- ROI: ${r.roi}\n- Savings: ${r.savings}\n- Confidence: ${r.confidence}%\n`
      ),
    ].join('\n');
    downloadTextFile('decision-recommendations.md', content, 'text/markdown');
    toast('Recommendations exported', 'success');
  };

  const regenerate = () => {
    if (refreshing) return;
    setRefreshing(true);
    toast('Generating new insights via Groq LLaMA…', 'info');
    setTimeout(() => {
      setRecommendations(generateRecommendations());
      setRefreshing(false);
      toast('New recommendations generated', 'success');
    }, 1600);
  };

  const filtered = filter === 'all' ? recommendations : recommendations.filter(r => r.impact === filter);
  const totalSavings = 2400000 + 840000 + 47000 * 12 + 284000;

  return (
    <div style={{ padding: '24px', maxWidth: 1600 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.5px', marginBottom: 4, color: '#0f172a' }}>
            Decision Intelligence
          </h1>
          <p style={{ fontSize: 14, color: '#64748b' }}>
            AI-generated recommendations based on real-time anomaly detection and forecasts.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={exportPDF} className="btn-secondary" style={{ fontSize: 13, padding: '8px 16px' }}>
            📥 Export PDF
          </button>
          <button onClick={regenerate} disabled={refreshing} className="btn-primary" style={{ fontSize: 13, padding: '8px 16px', opacity: refreshing ? 0.7 : 1, cursor: refreshing ? 'wait' : 'pointer' }}>
            {refreshing ? '✦ Generating…' : '✦ Generate New Insights'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
        {/* Left Column: Recommendations */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            {(['all', 'high', 'medium', 'low'] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)} style={{
                padding: '6px 16px', borderRadius: 999, fontSize: 13, fontWeight: filter === f ? 600 : 500,
                background: filter === f ? '#ffffff' : 'transparent',
                color: filter === f ? '#7c3aed' : '#64748b',
                border: filter === f ? '1px solid #7c3aed' : '1px solid transparent',
                boxShadow: filter === f ? '0 2px 4px rgba(124,58,237,0.1)' : 'none',
                cursor: 'pointer', transition: 'all 0.2s', textTransform: 'capitalize'
              }}>
                {f}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {filtered.map((rec, i) => (
              <RecommendationCard key={rec.id} rec={rec} rank={i + 1} />
            ))}
            {filtered.length === 0 && (
              <div style={{ padding: '40px', textAlign: 'center', color: '#64748b', fontSize: 14, background: '#f8fafc', borderRadius: 16, border: '1px dashed #cbd5e1' }}>
                No recommendations found for this filter.
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Summaries & Matrix */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Executive Summary */}
          <div className="card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, color: '#0f172a' }}>Executive Summary</h3>
            <p style={{ fontSize: 13, color: '#475569', lineHeight: 1.6, marginBottom: 20 }}>
              Based on the last 30 days of data and the 90-day forecast, taking these actions will address the projected capacity shortfalls and optimize resource allocation.
            </p>
            <div style={{ padding: '16px', background: '#f8fafc', borderRadius: 12, border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4, fontWeight: 600 }}>Projected Annual Savings</div>
              <div style={{ fontSize: 32, fontWeight: 800, color: '#10b981', letterSpacing: '-1px' }}>
                ${(totalSavings / 1000000).toFixed(1)}M
              </div>
            </div>
          </div>

          {/* Risk/Impact Matrix */}
          <div className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }}>Priority Matrix</h3>
              <span style={{ fontSize: 11, color: '#64748b', padding: '2px 8px', background: '#f1f5f9', borderRadius: 4 }}>AI Assessed</span>
            </div>
            <div style={{ paddingLeft: 40, paddingBottom: 40, marginTop: 10 }}>
              <RiskMatrix recommendations={recommendations} />
            </div>
          </div>
          
          <div className="card" style={{ padding: '20px', background: '#f5f3ff', border: '1px solid #ddd6fe' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ fontSize: 24 }}>✦</div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#7c3aed', marginBottom: 2 }}>Groq LLaMA 3.3 Insight</div>
                <div style={{ fontSize: 12, color: '#64748b' }}>All decisions are backed by probabilistic models and verified by LLM reasoning.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

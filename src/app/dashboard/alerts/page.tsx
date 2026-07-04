'use client';

import React, { useState } from 'react';
import { generateAlerts, formatTimeAgo, type Alert } from '@/lib/data';
import { useToast } from '@/components/toast';

function AlertCard({ alert, onAck, onMute }: { alert: Alert; onAck: (id: string) => void; onMute: (id: string) => void }) {
  const [expanded, setExpanded] = useState(false);
  const { toast } = useToast();
  const colors = {
    critical: { bg: '#fef2f2', border: '#fecaca', text: '#dc2626', dot: '#ef4444', left: '#ef4444' },
    high: { bg: '#fffbeb', border: '#fde68a', text: '#d97706', dot: '#f59e0b', left: '#f59e0b' },
    medium: { bg: '#fffbeb', border: '#fde68a', text: '#d97706', dot: '#f59e0b', left: '#f59e0b' },
    low: { bg: '#f1f5f9', border: '#e2e8f0', text: '#64748b', dot: '#94a3b8', left: '#64748b' },
  };
  const c = colors[alert.severity];

  return (
    <div style={{
      background: alert.acknowledged ? '#ffffff' : c.bg,
      border: `1px solid ${alert.acknowledged ? '#e2e8f0' : c.border}`,
      borderRadius: 12, marginBottom: 12, overflow: 'hidden',
      borderLeft: `4px solid ${alert.acknowledged ? '#cbd5e1' : c.left}`,
      transition: 'all 0.3s', opacity: alert.acknowledged ? 0.6 : 1,
      boxShadow: alert.acknowledged ? 'none' : '0 2px 4px rgba(0,0,0,0.02)',
    }}>
      <div
        style={{ padding: '16px 20px', cursor: 'pointer', display: 'flex', gap: 14, alignItems: 'flex-start' }}
        onClick={() => setExpanded(!expanded)}
      >
        <div style={{
          width: 8, height: 8, borderRadius: '50%', background: alert.acknowledged ? '#cbd5e1' : c.dot,
          flexShrink: 0, marginTop: 5,
          boxShadow: alert.acknowledged ? 'none' : `0 0 8px ${c.dot}80`,
          animation: alert.acknowledged ? 'none' : 'pulse-dot 2s ease-in-out infinite',
        }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <h4 style={{ fontSize: 14, fontWeight: 700, color: alert.acknowledged ? '#64748b' : '#0f172a' }}>
              {alert.title}
            </h4>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0, marginLeft: 12 }}>
              <span style={{
                fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 999,
                background: `${c.dot}15`, color: c.text,
                border: `1px solid ${c.dot}30`, textTransform: 'uppercase', letterSpacing: '0.5px',
              }}>{alert.severity}</span>
              <span style={{ fontSize: 11, color: '#64748b' }}>{formatTimeAgo(alert.timestamp)}</span>
            </div>
          </div>
          <p style={{ fontSize: 13, color: '#475569', lineHeight: 1.6, margin: 0 }}>{alert.description}</p>
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <span className="badge badge-blue" style={{ fontSize: 10 }}>{alert.dataset}</span>
            {alert.acknowledged && <span className="badge" style={{ fontSize: 10, background: '#f1f5f9', color: '#64748b', border: '1px solid #e2e8f0' }}>ACK</span>}
          </div>
        </div>
        <span style={{ color: '#94a3b8', fontSize: 18, flexShrink: 0, marginTop: 2 }}>
          {expanded ? '▲' : '▼'}
        </span>
      </div>
      {expanded && (
        <div style={{ padding: '0 20px 16px 42px' }}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {!alert.acknowledged && (
              <button
                onClick={(e) => { e.stopPropagation(); onAck(alert.id); }}
                style={{
                  padding: '7px 16px', borderRadius: 7, fontSize: 12, fontWeight: 700,
                  background: '#ecfdf5', border: '1px solid #a7f3d0',
                  color: '#059669', cursor: 'pointer', transition: 'all 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#dcfce7'}
                onMouseLeave={e => e.currentTarget.style.background = '#ecfdf5'}
              >✓ Acknowledge</button>
            )}
            <button
              onClick={(e) => { e.stopPropagation(); toast(`Investigating “${alert.title}” — opening data drill-down`, 'info'); }}
              style={{
              padding: '7px 16px', borderRadius: 7, fontSize: 12, fontWeight: 600,
              background: '#eff6ff', border: '1px solid #bfdbfe',
              color: '#2563eb', cursor: 'pointer', transition: 'all 0.2s'
            }}>🔍 Investigate</button>
            <button
              onClick={(e) => { e.stopPropagation(); toast(`Escalated “${alert.title}” to the on-call team`, 'success'); }}
              style={{
              padding: '7px 16px', borderRadius: 7, fontSize: 12, fontWeight: 600,
              background: '#ffffff', border: '1px solid #e2e8f0',
              color: '#475569', cursor: 'pointer',
            }}>📤 Escalate</button>
            <button
              onClick={(e) => { e.stopPropagation(); onMute(alert.id); toast('Muted for 24 hours', 'info'); }}
              style={{
              padding: '7px 16px', borderRadius: 7, fontSize: 12, fontWeight: 600,
              background: '#ffffff', border: '1px solid #e2e8f0',
              color: '#475569', cursor: 'pointer',
            }}>🔕 Mute 24h</button>
          </div>
        </div>
      )}
    </div>
  );
}

type AlertFilter = 'all' | 'unack' | 'critical' | 'high' | 'medium' | 'low';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState(generateAlerts());
  const [filter, setFilter] = useState<AlertFilter>('all');
  const [showConfig, setShowConfig] = useState(false);

  const acknowledge = (id: string) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, acknowledged: true } : a));
  };

  const ackAll = () => {
    setAlerts(prev => prev.map(a => ({ ...a, acknowledged: true })));
  };

  const filteredAlerts = alerts.filter(a => {
    if (filter === 'unack') return !a.acknowledged;
    if (filter === 'all') return true;
    return a.severity === filter;
  }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const stats = {
    total: alerts.length,
    unack: alerts.filter(a => !a.acknowledged).length,
    critical: alerts.filter(a => a.severity === 'critical' && !a.acknowledged).length,
  };

  return (
    <div style={{ padding: '24px', maxWidth: 1200 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.5px', marginBottom: 4, color: '#0f172a' }}>
            Alert Center
          </h1>
          <p style={{ fontSize: 14, color: '#64748b' }}>
            AI-driven anomaly detection and operational alerts
          </p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={() => setShowConfig(!showConfig)} className="btn-secondary" style={{ fontSize: 13, padding: '8px 16px' }}>
            ⚙ Alert Rules
          </button>
          {stats.unack > 0 && (
            <button onClick={ackAll} className="btn-secondary" style={{ fontSize: 13, padding: '8px 16px' }}>
              ✓ Ack All
            </button>
          )}
        </div>
      </div>

      {showConfig && (
        <div className="card" style={{ padding: '24px', marginBottom: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, color: '#0f172a' }}>Active Alert Rules</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            {[
              { rule: 'ICU Capacity > 90%', dataset: 'Hospital Admissions', target: 'Critical', active: true },
              { rule: 'Wait Time > 2 std dev', dataset: 'ER Triage', target: 'High', active: true },
              { rule: 'Staffing Shortfall Predicted', dataset: 'Roster vs Demand', target: 'Medium', active: true },
              { rule: 'Supply Chain Delay', dataset: 'Inventory', target: 'Medium', active: false },
            ].map(r => (
              <div key={r.rule} style={{ padding: '16px', background: '#f8fafc', borderRadius: 12, border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>{r.rule}</span>
                  <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 999, background: r.active ? '#dcfce7' : '#f1f5f9', color: r.active ? '#166534' : '#64748b', fontWeight: 700 }}>
                    {r.active ? 'ON' : 'OFF'}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>Source: {r.dataset}</div>
                <div style={{ fontSize: 12, color: '#64748b' }}>Severity: {r.target}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: 13, color: '#64748b', fontWeight: 600, marginBottom: 4 }}>Unacknowledged</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#0f172a' }}>{stats.unack}</div>
          </div>
          <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>
            🔔
          </div>
        </div>
        <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: stats.critical > 0 ? '1px solid #fecaca' : '1px solid #e2e8f0', background: stats.critical > 0 ? '#fef2f2' : '#ffffff' }}>
          <div>
            <div style={{ fontSize: 13, color: stats.critical > 0 ? '#dc2626' : '#64748b', fontWeight: 600, marginBottom: 4 }}>Critical</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: stats.critical > 0 ? '#dc2626' : '#0f172a' }}>{stats.critical}</div>
          </div>
          <div style={{ width: 40, height: 40, borderRadius: '50%', background: stats.critical > 0 ? '#fecaca' : '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>
            🚨
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
        {([
          { id: 'all', label: 'All Alerts' },
          { id: 'unack', label: `Unacknowledged (${stats.unack})` },
          { id: 'critical', label: 'Critical' },
          { id: 'high', label: 'High' },
        ] as { id: AlertFilter; label: string }[]).map(t => (
          <div
            key={t.id}
            onClick={() => setFilter(t.id)}
            style={{
              padding: '6px 16px', borderRadius: 999, fontSize: 13, fontWeight: filter === t.id ? 600 : 500, cursor: 'pointer',
              background: filter === t.id ? '#ffffff' : 'transparent',
              color: filter === t.id ? '#7c3aed' : '#64748b',
              border: filter === t.id ? '1px solid #7c3aed' : '1px solid transparent',
              boxShadow: filter === t.id ? '0 2px 4px rgba(124,58,237,0.1)' : 'none',
              transition: 'all 0.2s',
            }}
          >
            {t.label}
          </div>
        ))}
      </div>

      {/* Alert List */}
      <div>
        {filteredAlerts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
            <div style={{ fontSize: 40, marginBottom: 16 }}>✨</div>
            <div style={{ fontSize: 16, fontWeight: 600, color: '#0f172a', marginBottom: 8 }}>All caught up!</div>
            <p style={{ fontSize: 14 }}>No alerts matching this filter.</p>
          </div>
        ) : (
          filteredAlerts.map(alert => (
            <AlertCard key={alert.id} alert={alert} onAck={acknowledge} onMute={acknowledge} />
          ))
        )}
      </div>
    </div>
  );
}

'use client';

import React, { useEffect, useState } from 'react';
import { useToast } from '@/components/toast';

type SectionId = 'profile' | 'notifications' | 'security' | 'apikeys' | 'datasources' | 'compute' | 'appearance';

const SECTIONS: { id: SectionId; label: string; icon: string }[] = [
  { id: 'profile', label: 'Profile', icon: '👤' },
  { id: 'notifications', label: 'Notifications', icon: '🔔' },
  { id: 'security', label: 'Security', icon: '🔒' },
  { id: 'apikeys', label: 'API Keys', icon: '🔑' },
  { id: 'datasources', label: 'Data Sources', icon: '🗄️' },
  { id: 'compute', label: 'Compute Resources', icon: '⚙' },
  { id: 'appearance', label: 'Appearance', icon: '🎨' },
];

interface SettingsState {
  fullName: string;
  email: string;
  role: string;
  bio: string;
  notify: { critical: boolean; weekly: boolean; product: boolean; forecast: boolean };
  twoFactor: boolean;
  gpuCluster: string;
  autoscale: boolean;
  maxNodes: number;
  theme: 'light' | 'dark' | 'system';
  accent: string;
}

const DEFAULTS: SettingsState = {
  fullName: 'Alex Developer',
  email: 'alex@insightflow.ai',
  role: 'Senior Data Scientist',
  bio: 'Data scientist focused on predictive analytics and AI integration.',
  notify: { critical: true, weekly: true, product: false, forecast: true },
  twoFactor: false,
  gpuCluster: '8× NVIDIA A100 80GB',
  autoscale: true,
  maxNodes: 12,
  theme: 'light',
  accent: '#7c3aed',
};

const STORAGE_KEY = 'insightflow-settings';

// ---- shared UI bits -------------------------------------------------------
const card: React.CSSProperties = {
  background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 16,
  padding: '24px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
};
const label: React.CSSProperties = { display: 'block', fontSize: 13, fontWeight: 600, color: '#475569', marginBottom: 6 };
const input: React.CSSProperties = {
  width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid #e2e8f0',
  fontSize: 14, color: '#0f172a', outline: 'none', background: '#f8fafc',
};

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!on)}
      style={{
        width: 44, height: 24, borderRadius: 999, border: 'none', cursor: 'pointer',
        background: on ? '#7c3aed' : '#cbd5e1', position: 'relative', transition: 'background 0.2s', flexShrink: 0,
      }}
      role="switch"
      aria-checked={on}
    >
      <span style={{
        position: 'absolute', top: 3, left: on ? 23 : 3, width: 18, height: 18, borderRadius: '50%',
        background: '#fff', transition: 'left 0.2s', boxShadow: '0 1px 2px rgba(0,0,0,0.2)',
      }} />
    </button>
  );
}

function Row({ title, desc, children }: { title: string; desc: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: '14px 0', borderBottom: '1px solid #f1f5f9' }}>
      <div>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#0f172a' }}>{title}</div>
        <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{desc}</div>
      </div>
      {children}
    </div>
  );
}

export default function SettingsPage() {
  const { toast } = useToast();
  const [active, setActive] = useState<SectionId>('profile');
  const [settings, setSettings] = useState<SettingsState>(DEFAULTS);
  const [saved, setSaved] = useState<SettingsState>(DEFAULTS);

  // Load persisted settings on mount.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = { ...DEFAULTS, ...JSON.parse(raw) };
        // Hydrating persisted settings after mount is intentional (localStorage
        // is unavailable during SSR), so the set-state-in-effect rule is moot.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSettings(parsed);
        setSaved(parsed);
      }
    } catch { /* ignore */ }
  }, []);

  const dirty = JSON.stringify(settings) !== JSON.stringify(saved);

  const save = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    setSaved(settings);
    toast('Settings saved', 'success');
  };
  const cancel = () => {
    setSettings(saved);
    toast('Changes discarded', 'info');
  };

  const set = <K extends keyof SettingsState>(key: K, value: SettingsState[K]) =>
    setSettings((s) => ({ ...s, [key]: value }));

  const API_KEYS = [
    { name: 'Production', key: 'sk_live_••••••••••••7f3a', created: 'Jan 2, 2026' },
    { name: 'Staging', key: 'sk_test_••••••••••••92c1', created: 'Dec 18, 2025' },
  ];
  const DATA_SOURCES = [
    { name: 'Google BigQuery', detail: 'insightflow-prod · US', connected: true, icon: '📊' },
    { name: 'Google Cloud Storage', detail: 'gs://insightflow-prod-us', connected: true, icon: '☁️' },
    { name: 'PostgreSQL', detail: 'Not connected', connected: false, icon: '🐘' },
    { name: 'Snowflake', detail: 'Not connected', connected: false, icon: '❄️' },
  ];
  const [sources, setSources] = useState(DATA_SOURCES);

  return (
    <div style={{ padding: '4px 0 40px' }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.5px', marginBottom: 4, color: '#0f172a' }}>Settings</h1>
        <p style={{ fontSize: 14, color: '#64748b' }}>Manage your account, workspace, and compute preferences.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: 24, alignItems: 'start' }}>
        {/* Nav */}
        <nav style={{ ...card, padding: 8, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              onClick={() => setActive(s.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 8,
                border: 'none', cursor: 'pointer', textAlign: 'left', fontSize: 14, fontWeight: 600,
                background: active === s.id ? '#f5f3ff' : 'transparent',
                color: active === s.id ? '#7c3aed' : '#475569',
              }}
            >
              <span style={{ fontSize: 16 }}>{s.icon}</span> {s.label}
            </button>
          ))}
        </nav>

        {/* Panels */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {active === 'profile' && (
            <div style={card}>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 20 }}>Profile</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div><label style={label}>Full Name</label><input style={input} value={settings.fullName} onChange={(e) => set('fullName', e.target.value)} /></div>
                <div><label style={label}>Email Address</label><input style={input} type="email" value={settings.email} onChange={(e) => set('email', e.target.value)} /></div>
                <div><label style={label}>Role / Job Title</label><input style={input} value={settings.role} onChange={(e) => set('role', e.target.value)} /></div>
                <div><label style={label}>Bio</label><textarea rows={4} style={{ ...input, resize: 'vertical' }} value={settings.bio} onChange={(e) => set('bio', e.target.value)} /></div>
              </div>
            </div>
          )}

          {active === 'notifications' && (
            <div style={card}>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>Notifications</h2>
              <Row title="Critical alerts" desc="Get notified immediately on critical anomalies.">
                <Toggle on={settings.notify.critical} onChange={(v) => set('notify', { ...settings.notify, critical: v })} />
              </Row>
              <Row title="Weekly digest" desc="A weekly summary of KPIs and insights every Monday.">
                <Toggle on={settings.notify.weekly} onChange={(v) => set('notify', { ...settings.notify, weekly: v })} />
              </Row>
              <Row title="Forecast updates" desc="Notify when forecast confidence changes materially.">
                <Toggle on={settings.notify.forecast} onChange={(v) => set('notify', { ...settings.notify, forecast: v })} />
              </Row>
              <Row title="Product news" desc="Occasional updates about new InsightFlow features.">
                <Toggle on={settings.notify.product} onChange={(v) => set('notify', { ...settings.notify, product: v })} />
              </Row>
            </div>
          )}

          {active === 'security' && (
            <div style={card}>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 20 }}>Security</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 8 }}>
                <div><label style={label}>Current Password</label><input style={input} type="password" placeholder="••••••••" /></div>
                <div><label style={label}>New Password</label><input style={input} type="password" placeholder="At least 8 characters" /></div>
                <div>
                  <button
                    onClick={() => toast('Password updated', 'success')}
                    style={{ padding: '9px 18px', borderRadius: 10, border: 'none', background: '#7c3aed', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
                  >Update Password</button>
                </div>
              </div>
              <Row title="Two-factor authentication" desc="Require a one-time code at sign-in.">
                <Toggle on={settings.twoFactor} onChange={(v) => { set('twoFactor', v); toast(v ? '2FA enabled' : '2FA disabled', 'info'); }} />
              </Row>
            </div>
          )}

          {active === 'apikeys' && (
            <div style={card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a' }}>API Keys</h2>
                <button onClick={() => toast('New API key generated', 'success')} style={{ padding: '8px 14px', borderRadius: 10, border: 'none', background: '#7c3aed', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>+ New Key</button>
              </div>
              {API_KEYS.map((k) => (
                <div key={k.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid #f1f5f9' }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#0f172a' }}>{k.name}</div>
                    <div style={{ fontSize: 12, color: '#64748b', fontFamily: 'JetBrains Mono, monospace' }}>{k.key} · created {k.created}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => { navigator.clipboard.writeText(k.key); toast('API key copied', 'success'); }} style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid #e2e8f0', background: '#fff', color: '#475569', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>Copy</button>
                    <button onClick={() => toast(`${k.name} key revoked`, 'info')} style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid #fecaca', background: '#fef2f2', color: '#dc2626', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>Revoke</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {active === 'datasources' && (
            <div style={card}>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>Data Sources</h2>
              {sources.map((d, i) => (
                <div key={d.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid #f1f5f9' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontSize: 22 }}>{d.icon}</span>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#0f172a' }}>{d.name}</div>
                      <div style={{ fontSize: 12, color: d.connected ? '#059669' : '#64748b' }}>{d.connected ? d.detail : 'Not connected'}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setSources((prev) => prev.map((s, si) => si === i ? { ...s, connected: !s.connected } : s));
                      toast(`${d.name} ${d.connected ? 'disconnected' : 'connected'}`, d.connected ? 'info' : 'success');
                    }}
                    style={{
                      padding: '7px 14px', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer',
                      border: d.connected ? '1px solid #e2e8f0' : 'none',
                      background: d.connected ? '#fff' : '#7c3aed',
                      color: d.connected ? '#475569' : '#fff',
                    }}
                  >{d.connected ? 'Disconnect' : 'Connect'}</button>
                </div>
              ))}
            </div>
          )}

          {active === 'compute' && (
            <div style={card}>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 20 }}>Compute Resources</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={label}>GPU Cluster</label>
                  <select style={{ ...input, cursor: 'pointer' }} value={settings.gpuCluster} onChange={(e) => set('gpuCluster', e.target.value)}>
                    <option>8× NVIDIA A100 80GB</option>
                    <option>4× NVIDIA A100 80GB</option>
                    <option>8× NVIDIA H100 80GB</option>
                    <option>2× NVIDIA L4 24GB</option>
                  </select>
                </div>
                <Row title="Auto-scaling" desc="Automatically add nodes under heavy load.">
                  <Toggle on={settings.autoscale} onChange={(v) => set('autoscale', v)} />
                </Row>
                <div>
                  <label style={label}>Max nodes: <strong style={{ color: '#7c3aed' }}>{settings.maxNodes}</strong></label>
                  <input type="range" min={1} max={32} value={settings.maxNodes} onChange={(e) => set('maxNodes', Number(e.target.value))} style={{ width: '100%', accentColor: '#7c3aed' }} />
                </div>
              </div>
            </div>
          )}

          {active === 'appearance' && (
            <div style={card}>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 20 }}>Appearance</h2>
              <label style={label}>Theme</label>
              <div style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
                {(['light', 'dark', 'system'] as const).map((t) => (
                  <button key={t} onClick={() => set('theme', t)} style={{
                    padding: '10px 20px', borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: 'pointer', textTransform: 'capitalize',
                    border: settings.theme === t ? '2px solid #7c3aed' : '1px solid #e2e8f0',
                    background: settings.theme === t ? '#f5f3ff' : '#fff',
                    color: settings.theme === t ? '#7c3aed' : '#475569',
                  }}>{t}</button>
                ))}
              </div>
              <label style={label}>Accent color</label>
              <div style={{ display: 'flex', gap: 10 }}>
                {['#7c3aed', '#3b82f6', '#10b981', '#f97316', '#ec4899'].map((c) => (
                  <button key={c} onClick={() => set('accent', c)} style={{
                    width: 32, height: 32, borderRadius: '50%', background: c, cursor: 'pointer',
                    border: settings.accent === c ? '3px solid #0f172a' : '2px solid #fff',
                    boxShadow: '0 0 0 1px #e2e8f0',
                  }} />
                ))}
              </div>
            </div>
          )}

          {/* Save bar */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, alignItems: 'center' }}>
            {dirty && <span style={{ fontSize: 12, color: '#d97706', fontWeight: 600, marginRight: 'auto' }}>● Unsaved changes</span>}
            <button onClick={cancel} disabled={!dirty} style={{
              padding: '10px 20px', borderRadius: 10, border: '1px solid #e2e8f0', background: '#fff',
              color: '#475569', fontSize: 14, fontWeight: 600, cursor: dirty ? 'pointer' : 'not-allowed', opacity: dirty ? 1 : 0.5,
            }}>Cancel</button>
            <button onClick={save} disabled={!dirty} style={{
              padding: '10px 20px', borderRadius: 10, border: 'none', background: '#7c3aed',
              color: '#fff', fontSize: 14, fontWeight: 700, cursor: dirty ? 'pointer' : 'not-allowed', opacity: dirty ? 1 : 0.6,
            }}>Save Changes</button>
          </div>
        </div>
      </div>
    </div>
  );
}

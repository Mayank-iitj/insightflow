'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const ROLES = [
  { id: 'admin', label: 'Administrator', icon: '👑', description: 'Full platform access, user management, settings' },
  { id: 'manager', label: 'Operations Manager', icon: '📊', description: 'Analytics, decisions, alerts, reports' },
  { id: 'analyst', label: 'Data Analyst', icon: '🔬', description: 'Analytics, AI insights, export data' },
  { id: 'viewer', label: 'Viewer', icon: '👁️', description: 'Read-only access to dashboards and reports' },
];

export default function LoginPage() {
  const router = useRouter();

  const [selectedRole, setSelectedRole] = useState('manager');
  const [loading, setLoading] = useState(false);

  const handleLaunch = () => {
    setLoading(true);
    const callbackUrl =
      new URLSearchParams(window.location.search).get('callbackUrl') || '/dashboard';
    router.push(callbackUrl);
  };

  return (
    <div style={{
      minHeight: '100vh', background: '#040812',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Background */}
      <div style={{
        position: 'fixed', inset: 0,
        backgroundImage: `
          linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)
        `,
        backgroundSize: '40px 40px',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'fixed', top: '-20%', left: '50%', transform: 'translateX(-50%)',
        width: '80vw', height: '60vh',
        background: 'radial-gradient(ellipse, rgba(99,102,241,0.1) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'fixed', bottom: '10%', right: '10%',
        width: '40vw', height: '40vh',
        background: 'radial-gradient(ellipse, rgba(6,182,212,0.06) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: 480, padding: '0 24px' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <Link href="/" style={{ textDecoration: 'none' }}>
            <div style={{
              width: 56, height: 56, borderRadius: 16,
              background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 28, margin: '0 auto 16px',
              boxShadow: '0 0 40px rgba(99,102,241,0.4)',
            }}>⚡</div>
            <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.5px', color: '#f1f5f9' }}>
              InsightFlow AI
            </div>
            <div style={{ fontSize: 13, color: '#475569', marginTop: 4 }}>
              GPU-Powered Decision Intelligence
            </div>
          </Link>
        </div>

        <div style={{
          background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 20, padding: '36px 36px',
          backdropFilter: 'blur(20px)',
        }}>
            <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6, textAlign: 'center' }}>
              Select your role
            </h2>
            <p style={{ fontSize: 14, color: '#64748b', textAlign: 'center', marginBottom: 28 }}>
              This customizes your InsightFlow dashboard experience
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 28 }}>
              {ROLES.map(role => (
                <div
                  key={role.id}
                  onClick={() => setSelectedRole(role.id)}
                  style={{
                    padding: '16px 20px', borderRadius: 12, cursor: 'pointer',
                    background: selectedRole === role.id ? 'rgba(99,102,241,0.12)' : 'rgba(255,255,255,0.03)',
                    border: selectedRole === role.id ? '1px solid rgba(99,102,241,0.5)' : '1px solid rgba(255,255,255,0.06)',
                    display: 'flex', alignItems: 'center', gap: 16,
                    transition: 'all 0.2s',
                    transform: selectedRole === role.id ? 'scale(1.01)' : 'scale(1)',
                  }}
                >
                  <span style={{ fontSize: 28 }}>{role.icon}</span>
                  <div>
                    <div style={{
                      fontSize: 15, fontWeight: 600,
                      color: selectedRole === role.id ? '#c7d2fe' : '#e2e8f0',
                    }}>
                      {role.label}
                    </div>
                    <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                      {role.description}
                    </div>
                  </div>
                  {selectedRole === role.id && (
                    <div style={{
                      marginLeft: 'auto',
                      width: 20, height: 20, borderRadius: '50%',
                      background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 12, color: 'white',
                    }}>✓</div>
                  )}
                </div>
              ))}
            </div>

            <button
              onClick={handleLaunch}
              disabled={loading}
              style={{
                width: '100%', padding: '14px', borderRadius: 10, fontSize: 15, fontWeight: 700,
                background: loading ? 'rgba(99,102,241,0.5)' : 'linear-gradient(135deg, #3b82f6, #6366f1)',
                color: 'white', border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                boxShadow: '0 8px 30px rgba(99,102,241,0.4)',
                transition: 'all 0.3s',
              }}
            >
              {loading ? (
                <>
                  <div style={{
                    width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)',
                    borderTopColor: 'white', borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite',
                  }} />
                  Launching workspace...
                </>
              ) : (
                <>🚀 Launch InsightFlow</>
              )}
            </button>


          </div>
        <p style={{ textAlign: 'center', fontSize: 12, color: '#334155', marginTop: 24 }}>
          Protected by Google Cloud IAM • SOC 2 Type II • GDPR Compliant
        </p>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

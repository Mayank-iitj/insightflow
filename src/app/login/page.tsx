'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn, signOut, useSession } from 'next-auth/react';

const ROLES = [
  { id: 'admin', label: 'Administrator', icon: '👑', description: 'Full platform access, user management, settings' },
  { id: 'manager', label: 'Operations Manager', icon: '📊', description: 'Analytics, decisions, alerts, reports' },
  { id: 'analyst', label: 'Data Analyst', icon: '🔬', description: 'Analytics, AI insights, export data' },
  { id: 'viewer', label: 'Viewer', icon: '👁️', description: 'Read-only access to dashboards and reports' },
];

export default function LoginPage() {
  const router = useRouter();
  const { status } = useSession();
  const [selectedRole, setSelectedRole] = useState('manager');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailNotice, setEmailNotice] = useState(false);
  // Once the Google OAuth round-trip completes, the session becomes
  // authenticated — advance to the role-selection step. The login button
  // (and its googleLoading spinner) unmounts at that point, so no effect
  // is needed to reset it.
  const step: 'login' | 'role' = status === 'authenticated' ? 'role' : 'login';

  const handleGoogleLogin = () => {
    setGoogleLoading(true);
    // Real OAuth: redirects to Google, then back to /login where the
    // `useEffect` above picks up the authenticated session.
    signIn('google', { callbackUrl: '/login' });
  };

  const handleEmailLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Email/password sign-in isn't wired to a provider yet — only Google
    // OAuth is enabled. Surface that instead of faking a login.
    setEmailNotice(true);
  };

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

        {step === 'login' ? (
          <div style={{
            background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 20, padding: '36px 36px',
            backdropFilter: 'blur(20px)',
          }}>
            <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8, textAlign: 'center' }}>
              Welcome back
            </h1>
            <p style={{ fontSize: 14, color: '#64748b', textAlign: 'center', marginBottom: 28 }}>
              Sign in to your InsightFlow workspace
            </p>

            {/* Google Sign In */}
            <button
              onClick={handleGoogleLogin}
              disabled={googleLoading}
              style={{
                width: '100%', padding: '13px 20px', borderRadius: 10,
                background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
                color: '#f1f5f9', fontSize: 15, fontWeight: 600,
                cursor: googleLoading ? 'not-allowed' : 'pointer',
                opacity: googleLoading ? 0.7 : 1,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
                transition: 'all 0.2s', marginBottom: 20,
              }}
              onMouseEnter={e => { if (!googleLoading) e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; }}
              onMouseLeave={e => { if (!googleLoading) e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
            >
              {googleLoading ? (
                <>
                  <div style={{
                    width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)',
                    borderTopColor: 'white', borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite',
                  }} />
                  Redirecting to Google...
                </>
              ) : (
                <>
                  <svg width="20" height="20" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Continue with Google
                </>
              )}
            </button>

            <div style={{
              display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20,
            }}>
              <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
              <span style={{ fontSize: 12, color: '#475569' }}>or continue with email</span>
              <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
            </div>

            <form onSubmit={handleEmailLogin}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 13, color: '#94a3b8', display: 'block', marginBottom: 6, fontWeight: 500 }}>
                  Email address
                </label>
                <input
                  type="email"
                  className="input"
                  placeholder="you@company.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />
              </div>
              <div style={{ marginBottom: 24 }}>
                <label style={{ fontSize: 13, color: '#94a3b8', display: 'block', marginBottom: 6, fontWeight: 500 }}>
                  Password
                </label>
                <input
                  type="password"
                  className="input"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
              </div>
              <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '13px' }}>
                Sign In →
              </button>
            </form>

            {emailNotice && (
              <p style={{
                marginTop: 16, padding: '10px 14px', borderRadius: 8,
                background: 'rgba(234,67,53,0.08)', border: '1px solid rgba(234,67,53,0.25)',
                fontSize: 13, color: '#fca5a5', textAlign: 'center',
              }}>
                Email sign-in isn&apos;t enabled yet — please continue with Google.
              </p>
            )}

            <p style={{ textAlign: 'center', fontSize: 13, color: '#475569', marginTop: 20 }}>
              Don&apos;t have an account?{' '}
              <span style={{ color: '#818cf8', cursor: 'pointer', fontWeight: 600 }}>Request Access</span>
            </p>
          </div>
        ) : (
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

            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              style={{
                width: '100%', padding: '10px', borderRadius: 8, marginTop: 10,
                background: 'transparent', border: 'none', color: '#475569',
                fontSize: 13, cursor: 'pointer', transition: 'color 0.2s',
              }}
              onMouseEnter={e => e.currentTarget.style.color = '#94a3b8'}
              onMouseLeave={e => e.currentTarget.style.color = '#475569'}
            >
              ← Back to sign in
            </button>
          </div>
        )}

        <p style={{ textAlign: 'center', fontSize: 12, color: '#334155', marginTop: 24 }}>
          Protected by Google Cloud IAM • SOC 2 Type II • GDPR Compliant
        </p>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

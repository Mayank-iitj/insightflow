'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { ToastProvider, useToast } from '@/components/toast';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Overview', exact: true },
  { href: '/dashboard/pipeline', label: 'Projects' },
  { href: '/dashboard/insights', label: 'Inbox' },
  { href: '/dashboard/analytics', label: 'Analytics' },
  { href: '/dashboard/gpu-benchmark', label: 'Benchmarks' },
];

function DashboardHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const { data: session } = useSession();

  const user = session?.user;
  const initials = (user?.name || user?.email || 'AM')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const quickActions: { icon: string; bg: string; color: string; border?: string; title: string; onClick: () => void }[] = [
    { icon: '↑', bg: '#34d399', color: 'white', title: 'Upload a dataset', onClick: () => router.push('/dashboard/upload') },
    { icon: '✉', bg: '#3b82f6', color: 'white', title: 'Open AI inbox', onClick: () => router.push('/dashboard/insights') },
    { icon: '$', bg: '#10b981', color: 'white', title: 'View reports', onClick: () => router.push('/dashboard/reports') },
    { icon: '+', bg: 'transparent', color: '#94a3b8', border: '1px dashed #cbd5e1', title: 'New project', onClick: () => toast('New project workspace created', 'success') },
  ];

  return (
    <header style={{
      height: 72,
      background: '#ffffff',
      borderBottom: '1px solid var(--border)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 32px',
      position: 'sticky',
      top: 0,
      zIndex: 50,
    }}>
      {/* Left: Logo & Quick Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'linear-gradient(135deg, #7c3aed, #6366f1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 14, color: 'white', fontWeight: 800,
          }}>
            ∞
          </div>
          <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--text-primary)' }}>
            InsightFlow
          </div>
        </Link>

        <div style={{ display: 'flex', gap: 8, marginLeft: 16 }}>
          {quickActions.map((a) => (
            <button
              key={a.icon}
              onClick={a.onClick}
              title={a.title}
              style={{
                width: 32, height: 32, borderRadius: '50%', background: a.bg, color: a.color,
                border: a.border || 'none', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15,
                transition: 'transform 0.15s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.1)')}
              onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
            >
              {a.icon}
            </button>
          ))}
        </div>
      </div>

      {/* Center: Navigation Pills */}
      <nav style={{ display: 'flex', gap: 12 }}>
        {NAV_ITEMS.map((item) => {
          const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                textDecoration: 'none',
                padding: '8px 20px',
                borderRadius: 999,
                fontSize: 14,
                fontWeight: 600,
                transition: 'all 0.2s',
                color: isActive ? '#0f172a' : '#64748b',
                border: isActive ? '1px solid #7c3aed' : '1px solid transparent',
                background: isActive ? '#ffffff' : 'transparent',
                boxShadow: isActive ? '0 2px 8px rgba(124, 58, 237, 0.15)' : 'none',
              }}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Right: User & Settings */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Link href="/dashboard/settings" title="Settings" style={{
          width: 40, height: 40, borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          border: '1px solid var(--border)', color: '#64748b', textDecoration: 'none',
        }}>
          ⚙
        </Link>
        <div style={{ position: 'relative' }}>
          <Link href="/dashboard/alerts" title="Alerts" style={{
            width: 40, height: 40, borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '1px solid var(--border)', color: '#64748b', textDecoration: 'none',
          }}>
            🔔
          </Link>
          <div style={{
            position: 'absolute', top: -2, right: -2,
            width: 10, height: 10, borderRadius: '50%', background: '#ef4444',
            border: '2px solid white'
          }} />
        </div>
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          title={user?.name || user?.email ? `Sign out (${user?.name || user?.email})` : 'Sign out'}
          style={{
            width: 40, height: 40, borderRadius: '50%', padding: 0, cursor: 'pointer',
            background: 'linear-gradient(135deg, #3b82f6, #a855f7)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontWeight: 600, fontSize: 14,
            border: '2px solid white', boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            overflow: 'hidden',
          }}
        >
          {user?.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.image} alt={user.name || 'User'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            initials
          )}
        </button>
      </div>
    </header>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--bg-primary)' }}>
        <DashboardHeader />
        <main style={{ flex: 1, overflow: 'auto', padding: '24px 32px' }}>
          <div style={{ maxWidth: 1600, margin: '0 auto' }}>
            {children}
          </div>
        </main>
      </div>
    </ToastProvider>
  );
}

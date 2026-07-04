'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';

type ToastKind = 'success' | 'info' | 'error';

interface Toast {
  id: number;
  message: string;
  kind: ToastKind;
}

interface ToastContextValue {
  toast: (message: string, kind?: ToastKind) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  // Fall back to a no-op-with-alert if used outside the provider, so callers
  // never crash.
  if (!ctx) {
    return {
      toast: (message: string) => {
        if (typeof window !== 'undefined') console.info('[toast]', message);
      },
    };
  }
  return ctx;
}

const ICONS: Record<ToastKind, string> = {
  success: '✓',
  info: 'ℹ',
  error: '⚠',
};

const COLORS: Record<ToastKind, { bg: string; border: string; text: string }> = {
  success: { bg: '#ecfdf5', border: '#a7f3d0', text: '#059669' },
  info: { bg: '#eff6ff', border: '#bfdbfe', text: '#2563eb' },
  error: { bg: '#fef2f2', border: '#fecaca', text: '#dc2626' },
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((message: string, kind: ToastKind = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, kind }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div style={{
        position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
        display: 'flex', flexDirection: 'column', gap: 10, pointerEvents: 'none',
      }}>
        {toasts.map((t) => {
          const c = COLORS[t.kind];
          return (
            <div
              key={t.id}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                minWidth: 260, maxWidth: 380, padding: '12px 16px',
                borderRadius: 10, background: c.bg, border: `1px solid ${c.border}`,
                color: c.text, fontSize: 13, fontWeight: 600,
                boxShadow: '0 8px 24px rgba(15,23,42,0.12)',
                animation: 'toast-in 0.25s ease',
              }}
            >
              <span style={{
                width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
                background: c.text, color: c.bg,
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12,
              }}>{ICONS[t.kind]}</span>
              <span>{t.message}</span>
            </div>
          );
        })}
      </div>
      <style>{`@keyframes toast-in { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }`}</style>
    </ToastContext.Provider>
  );
}

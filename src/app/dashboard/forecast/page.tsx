'use client';

import React, { useState, useMemo } from 'react';
import { generateForecastData } from '@/lib/data';

type Horizon = 7 | 30 | 90;

function ForecastChart({ data, height = 300 }: {
  data: ReturnType<typeof generateForecastData>; height?: number;
}) {
  const allValues = data.flatMap(d => [d.predicted, d.lower, d.upper, ...(d.actual ? [d.actual] : [])]);
  const max = Math.max(...allValues) * 1.05;
  const min = Math.min(...allValues) * 0.95;
  const range = max - min;
  const W = 600, H = height;

  const toX = (i: number) => (i / (data.length - 1)) * W;
  const toY = (v: number) => H - ((v - min) / range) * H;

  const histLen = data.filter(d => d.actual !== undefined).length;

  const areaPath = `
    M ${toX(histLen)} ${toY(data[histLen]?.upper || 0)}
    ${data.slice(histLen).map((d, i) => `L ${toX(histLen + i)} ${toY(d.upper)}`).join(' ')}
    ${[...data.slice(histLen)].reverse().map((d, i) => `L ${toX(data.length - 1 - i)} ${toY(d.lower)}`).join(' ')}
    Z
  `;

  const historicalPath = data.slice(0, histLen).map((d, i) =>
    `${i === 0 ? 'M' : 'L'} ${toX(i)} ${toY(d.actual!)}`
  ).join(' ');

  const forecastPath = data.slice(histLen - 1).map((d, i) =>
    `${i === 0 ? 'M' : 'L'} ${toX(histLen - 1 + i)} ${toY(d.predicted)}`
  ).join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height }} preserveAspectRatio="none">
      <defs>
        <linearGradient id="conf-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.05" />
        </linearGradient>
      </defs>
      {/* Grid */}
      {[0.25, 0.5, 0.75].map(f => (
        <line key={f} x1={0} y1={H * f} x2={W} y2={H * f} stroke="#e2e8f0" strokeDasharray="4 4" />
      ))}
      {/* Historical/forecast divider */}
      <line x1={toX(histLen)} y1={0} x2={toX(histLen)} y2={H}
        stroke="#94a3b8" strokeDasharray="4 3" />
      {/* Confidence band */}
      <path d={areaPath} fill="url(#conf-grad)" />
      <path d={[...data.slice(histLen)].map((d, i) =>
        `${i === 0 ? 'M' : 'L'} ${toX(histLen + i)} ${toY(d.upper)}`
      ).join(' ')} fill="none" stroke="rgba(6,182,212,0.4)" strokeWidth={1} strokeDasharray="3 2" />
      <path d={[...data.slice(histLen)].map((d, i) =>
        `${i === 0 ? 'M' : 'L'} ${toX(histLen + i)} ${toY(d.lower)}`
      ).join(' ')} fill="none" stroke="rgba(6,182,212,0.4)" strokeWidth={1} strokeDasharray="3 2" />
      {/* Historical actual */}
      <path d={historicalPath} fill="none" stroke="#7c3aed" strokeWidth={2.5} strokeLinecap="round" />
      {/* Forecast line */}
      <path d={forecastPath} fill="none" stroke="#06b6d4" strokeWidth={2.5} strokeLinecap="round" strokeDasharray="6 3" />
      {/* Today marker */}
      <circle cx={toX(histLen)} cy={toY(data[histLen - 1]?.actual || data[histLen]?.predicted || 0)} r={4}
        fill="#06b6d4" stroke="#ffffff" strokeWidth={2} />
    </svg>
  );
}

type ModelId = 'prophet' | 'lstm' | 'arima' | 'ensemble';

export default function ForecastPage() {
  const [horizon, setHorizon] = useState<Horizon>(30);
  const [model, setModel] = useState<ModelId>('ensemble');
  const data = useMemo(() => generateForecastData(horizon), [horizon]);

  const MODELS: { id: ModelId; label: string; desc: string; badge: string | null; color: string }[] = [
    { id: 'ensemble', label: 'Ensemble', desc: 'Best accuracy', badge: 'RECOMMENDED', color: '#6366f1' },
    { id: 'prophet', label: 'Prophet', desc: 'Meta / Seasonal', badge: null, color: '#3b82f6' },
    { id: 'lstm', label: 'LSTM', desc: 'Deep learning', badge: null, color: '#06b6d4' },
    { id: 'arima', label: 'ARIMA', desc: 'Statistical', badge: null, color: '#a855f7' },
  ];

  const futureData = data.filter(d => !d.actual);
  const lastPredicted = futureData[futureData.length - 1]?.predicted;
  const firstPredicted = futureData[0]?.predicted;
  const growth = firstPredicted ? ((lastPredicted - firstPredicted) / firstPredicted * 100) : 0;

  return (
    <div style={{ padding: '24px', maxWidth: 1600 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.5px', marginBottom: 4, color: '#0f172a' }}>
            Forecast Dashboard
          </h1>
          <p style={{ fontSize: 14, color: '#64748b' }}>
            AI-powered time-series forecasting · LSTM + Prophet + ARIMA ensemble
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {([7, 30, 90] as Horizon[]).map(h => (
            <button key={h} onClick={() => setHorizon(h)} style={{
              padding: '8px 18px', borderRadius: 999, fontSize: 13, fontWeight: 600,
              background: horizon === h ? '#ecfeff' : '#ffffff',
              border: horizon === h ? '1px solid #06b6d4' : '1px solid #e2e8f0',
              color: horizon === h ? '#0891b2' : '#64748b', cursor: 'pointer', transition: 'all 0.2s',
              boxShadow: horizon === h ? '0 2px 4px rgba(6,182,212,0.1)' : 'none',
            }}>+{h} days</button>
          ))}
        </div>
      </div>

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: `${horizon}-Day Forecast`, value: `+${Math.abs(growth).toFixed(1)}%`, desc: 'Revenue growth', color: growth >= 0 ? '#10b981' : '#ef4444', icon: growth >= 0 ? '↑' : '↓' },
          { label: 'Forecast Confidence', value: '87.6%', desc: 'Model ensemble', color: '#06b6d4', icon: '🎯' },
          { label: 'RMSE Score', value: '2.84%', desc: 'Historical accuracy', color: '#7c3aed', icon: '📐' },
          { label: 'Data Points', value: '4.2M', desc: 'Training samples', color: '#f97316', icon: '📊' },
        ].map(card => (
          <div key={card.label} className="card" style={{ padding: '20px' }}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>{card.icon}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: card.color, letterSpacing: '-0.5px', marginBottom: 4 }}>
              {card.value}
            </div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a', marginBottom: 2 }}>{card.label}</div>
            <div style={{ fontSize: 12, color: '#64748b' }}>{card.desc}</div>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="card" style={{ padding: '24px', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 2, color: '#0f172a' }}>Revenue Forecast — {horizon}-Day Horizon</h3>
            <p style={{ fontSize: 12, color: '#64748b' }}>Historical (solid) + Forecast (dashed) with 95% confidence interval</p>
          </div>
          <div style={{ display: 'flex', gap: 16 }}>
            {[
              { color: '#7c3aed', label: 'Historical Actual', dash: false },
              { color: '#06b6d4', label: `${horizon}-Day Forecast`, dash: true },
              { color: 'rgba(6,182,212,0.3)', label: '95% CI Band', dash: false, isArea: true },
            ].map(l => (
              <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{
                  width: 16, height: 16, border: l.dash ? `2px dashed ${l.color}` : 'none',
                  background: l.isArea ? l.color : (l.dash ? 'transparent' : l.color),
                  borderRadius: 2
                }} />
                <span style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>{l.label}</span>
              </div>
            ))}
          </div>
        </div>
        <ForecastChart data={data} height={300} />
      </div>

      {/* Model Selection */}
      <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, color: '#0f172a' }}>Forecasting Models</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        {MODELS.map(m => (
          <div
            key={m.id}
            onClick={() => setModel(m.id)}
            style={{
              padding: '20px', borderRadius: 16, cursor: 'pointer', transition: 'all 0.2s',
              background: model === m.id ? '#ffffff' : '#f8fafc',
              border: `2px solid ${model === m.id ? m.color : '#e2e8f0'}`,
              boxShadow: model === m.id ? `0 4px 12px ${m.color}20` : 'none',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{
                width: 36, height: 36, borderRadius: 10,
                background: `${m.color}15`, color: m.color,
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
                border: `1px solid ${m.color}30`
              }}>
                {m.id === 'ensemble' ? '🎯' : m.id === 'prophet' ? '📈' : m.id === 'lstm' ? '🧠' : '📉'}
              </div>
              {m.badge && (
                <span style={{ fontSize: 9, fontWeight: 800, padding: '2px 6px', borderRadius: 999, background: '#10b981', color: '#fff', height: 'fit-content' }}>
                  {m.badge}
                </span>
              )}
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', marginBottom: 2 }}>{m.label}</div>
            <div style={{ fontSize: 13, color: '#64748b' }}>{m.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

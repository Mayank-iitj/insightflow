'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { generateBenchmarkData } from '@/lib/data';

function AnimatedNumber({ target, duration = 2000, suffix = '', prefix = '', decimals = 1 }: {
  target: number; duration?: number; suffix?: string; prefix?: string; decimals?: number;
}) {
  const [value, setValue] = useState(0);
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    let raf: number;
    const animate = (timestamp: number) => {
      if (!startRef.current) startRef.current = timestamp;
      const progress = Math.min((timestamp - startRef.current) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      setValue(eased * target);
      if (progress < 1) raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return (
    <span>{prefix}{value.toFixed(decimals)}{suffix}</span>
  );
}

function SpeedometerGauge({ value, max, color, label }: { value: number; max: number; color: string; label: string }) {
  const radius = 56;
  const cx = 72, cy = 72;
  const startAngle = -220, endAngle = 40;
  const totalAngle = endAngle - startAngle;
  const valueAngle = startAngle + (value / max) * totalAngle;

  const polarToXY = (angle: number, r: number) => ({
    x: Number((cx + r * Math.cos((angle * Math.PI) / 180)).toFixed(2)),
    y: Number((cy + r * Math.sin((angle * Math.PI) / 180)).toFixed(2)),
  });

  const bgArc = () => {
    const start = polarToXY(startAngle, radius);
    const end = polarToXY(endAngle, radius);
    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 1 1 ${end.x} ${end.y}`;
  };

  const valueArc = () => {
    const start = polarToXY(startAngle, radius);
    const end = polarToXY(valueAngle, radius);
    const largeArc = (valueAngle - startAngle) > 180 ? 1 : 0;
    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y}`;
  };

  const needle = polarToXY(valueAngle, radius * 0.75);

  return (
    <div style={{ textAlign: 'center' }}>
      <svg width={144} height={100} viewBox="0 0 144 120">
        <path d={bgArc()} fill="none" stroke="#f1f5f9" strokeWidth={8} strokeLinecap="round" />
        <path d={valueArc()} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" />
        <line x1={cx} y1={cy} x2={needle.x} y2={needle.y}
          stroke={color} strokeWidth={2} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={4} fill={color} />
        <text x={cx} y={cy - 18} textAnchor="middle" fill="#0f172a" fontSize={20} fontWeight="bold">
          {value.toFixed(1)}
        </text>
        <text x={cx} y={cy - 4} textAnchor="middle" fill="#64748b" fontSize={9} fontWeight="600">
          {label}
        </text>
      </svg>
    </div>
  );
}

function ComparisonBar({ operation, cpuTime, gpuTime, speedup, animated }: {
  operation: string; cpuTime: number; gpuTime: number; speedup: number; animated: boolean;
}) {
  const maxTime = cpuTime;
  const cpuWidth = 100;
  const gpuWidth = (gpuTime / maxTime) * 100;

  return (
    <div style={{
      padding: '16px 20px', borderRadius: 12, marginBottom: 12,
      background: '#ffffff', border: '1px solid #e2e8f0',
      transition: 'all 0.3s', boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
    }}
    onMouseEnter={e => e.currentTarget.style.borderColor = '#cbd5e1'}
    onMouseLeave={e => e.currentTarget.style.borderColor = '#e2e8f0'}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, alignItems: 'center' }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>{operation}</span>
        <span style={{
          fontSize: 12, fontWeight: 700, padding: '4px 10px', borderRadius: 999,
          background: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0',
        }}>{speedup.toFixed(1)}× faster</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 8, height: 8, borderRadius: 2, background: '#94a3b8' }} />
              <span style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>CPU (Pandas / Spark)</span>
            </div>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#dc2626', fontFamily: 'JetBrains Mono, monospace' }}>
              {cpuTime.toFixed(1)}s
            </span>
          </div>
          <div style={{ height: 8, borderRadius: 4, background: '#f1f5f9', overflow: 'hidden' }}>
            <div style={{
              height: '100%', borderRadius: 4, background: '#94a3b8',
              width: animated ? `${cpuWidth}%` : '0%', transition: 'width 1.5s ease',
            }} />
          </div>
        </div>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 8, height: 8, borderRadius: 2, background: '#10b981' }} />
              <span style={{ fontSize: 11, color: '#10b981', fontWeight: 600 }}>GPU (RAPIDS / cuDF)</span>
            </div>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#059669', fontFamily: 'JetBrains Mono, monospace' }}>
              {gpuTime.toFixed(2)}s
            </span>
          </div>
          <div style={{ height: 8, borderRadius: 4, background: '#f1f5f9', overflow: 'hidden' }}>
            <div style={{
              height: '100%', borderRadius: 4,
              background: '#10b981',
              width: animated ? `${gpuWidth}%` : '0%', transition: 'width 1.5s ease 0.3s',
            }} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function GPUBenchmarkPage() {
  const benchmarks = useMemo(() => generateBenchmarkData(), []);
  const [animated, setAnimated] = useState(false);
  const [running, setRunning] = useState(false);
  const [gpuUtil, setGpuUtil] = useState(0);
  const [gpuTemp, setGpuTemp] = useState(52);
  const [gpuMem, setGpuMem] = useState(0);
  const [throughput, setThroughput] = useState(0);
  const [runProgress, setRunProgress] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setAnimated(true), 300);
    return () => clearTimeout(timer);
  }, []);

  const runBenchmark = () => {
    setRunning(true);
    setRunProgress(0);
    setGpuUtil(0);
    setGpuMem(0);
    setThroughput(0);

    const interval = setInterval(() => {
      setRunProgress(p => {
        const next = p + Math.random() * 3 + 1;
        if (next >= 100) {
          clearInterval(interval);
          setRunning(false);
          return 100;
        }
        return next;
      });
      setGpuUtil(p => Math.min(99, p + Math.random() * 8 + 2));
      setGpuMem(p => Math.min(38, p + Math.random() * 1.5));
      setThroughput(p => Math.min(2847, p + Math.random() * 120));
      setGpuTemp(52 + Math.random() * 20);
    }, 120);
  };

  const avgSpeedup = benchmarks.reduce((a, b) => a + b.speedup, 0) / benchmarks.length;
  const maxSpeedup = Math.max(...benchmarks.map(b => b.speedup));

  return (
    <div style={{ padding: '24px', maxWidth: 1600 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.5px', marginBottom: 4, color: '#0f172a' }}>
            GPU Acceleration Benchmark
          </h1>
          <p style={{ fontSize: 14, color: '#64748b' }}>
            NVIDIA A100 80GB × 8 vs. 96-core CPU cluster · RAPIDS v24.04
          </p>
        </div>
        <button
          onClick={runBenchmark}
          disabled={running}
          style={{
            background: running ? '#f8fafc' : '#10b981',
            color: running ? '#94a3b8' : 'white',
            border: running ? '1px solid #e2e8f0' : 'none',
            borderRadius: 999, padding: '10px 24px', fontWeight: 600, fontSize: 14,
            cursor: running ? 'not-allowed' : 'pointer',
            boxShadow: running ? 'none' : '0 4px 12px rgba(16, 185, 129, 0.2)',
          }}
        >
          {running ? 'Running Benchmark...' : '▶ Run Live Benchmark'}
        </button>
      </div>

      {running && (
        <div style={{ marginBottom: 24, background: '#f8fafc', padding: 12, borderRadius: 12, border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 8, color: '#475569', fontWeight: 600 }}>
            <span>Executing ETL Pipeline (cuDF + Dask)</span>
            <span>{Math.round(runProgress)}%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${runProgress}%`, background: '#10b981' }} />
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24, marginBottom: 24 }}>
        {[
          { label: 'Avg Speedup', val: <AnimatedNumber target={avgSpeedup} suffix="×" />, color: '#10b981', sub: 'Across all ops' },
          { label: 'Peak Speedup', val: <AnimatedNumber target={maxSpeedup} suffix="×" />, color: '#7c3aed', sub: 'Regex extraction' },
          { label: 'GPU Throughput', val: running ? `${Math.round(throughput)} GB/s` : '2,847 GB/s', color: '#0ea5e9', sub: 'Max memory b/w' },
          { label: 'Cost Savings', val: <AnimatedNumber target={82} suffix="%" />, color: '#f59e0b', sub: 'Compute cost reduction' },
        ].map((stat, i) => (
          <div key={i} className="card" style={{ padding: '24px' }}>
            <div style={{ fontSize: 13, color: '#64748b', fontWeight: 600, marginBottom: 8 }}>{stat.label}</div>
            <div style={{ fontSize: 32, fontWeight: 800, color: stat.color, marginBottom: 4, letterSpacing: '-1px' }}>
              {stat.val}
            </div>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>{stat.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
        {/* Left: Detailed Operations */}
        <div className="card" style={{ padding: '24px' }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20, color: '#0f172a' }}>Operation Breakdown (4.2M Rows)</h2>
          <div>
            {benchmarks.map((b, i) => (
              <ComparisonBar
                key={i}
                operation={b.operation}
                cpuTime={b.cpuTime}
                gpuTime={b.gpuTime}
                speedup={b.speedup}
                animated={animated}
              />
            ))}
          </div>
        </div>

        {/* Right: Live Telemetry */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div className="card" style={{ padding: '24px', background: '#f8fafc' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }}>Live Telemetry</h2>
              <div className={`status-dot ${running ? 'online' : 'warning'}`} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <SpeedometerGauge value={running ? gpuUtil : 94.7} max={100} color="#10b981" label="Utilization %" />
              <SpeedometerGauge value={running ? gpuTemp : 72} max={90} color="#f97316" label="Temp °C" />
            </div>

            <div style={{ marginTop: 24, padding: '16px', background: '#ffffff', borderRadius: 12, border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13, color: '#475569', fontWeight: 600 }}>
                <span>VRAM Usage</span>
                <span>{running ? gpuMem.toFixed(1) : '36.4'} GB / 80 GB</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: running ? `${(gpuMem / 80) * 100}%` : '45.5%', background: '#3b82f6' }} />
              </div>
            </div>
            
            <div style={{ marginTop: 16, fontSize: 12, color: '#64748b', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <span style={{ color: '#10b981' }}>⚡</span> Powered by NVIDIA RAPIDS
            </div>
          </div>
          
          {/* Explanation Box */}
          <div className="card" style={{ padding: '24px', background: '#f5f3ff', border: '1px solid #ddd6fe' }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#7c3aed', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
              <span>💡</span> Why GPU matters
            </h3>
            <p style={{ fontSize: 13, color: '#475569', lineHeight: 1.6 }}>
              Traditional CPU pipelines scale poorly with operations like String Regex Extraction and large group-bys.
              By pushing the entire ETL and inference layer to the GPU using <strong>cuDF</strong>, 
              InsightFlow achieves an average <strong>47.3× speedup</strong>, turning batch jobs into real-time interactive analytics.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

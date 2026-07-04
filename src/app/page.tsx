'use client';

import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import ParticleBackground from '@/components/ParticleBackground';
import SpotlightCard from '@/components/SpotlightCard';
import BorderGlow from '@/components/BorderGlow';
import LiquidEther from '@/components/LiquidEther';
import RotatingText from '@/components/RotatingText';
import BubbleMenu from '@/components/BubbleMenu';

// Animated counter hook
function useCounter(target: number, duration: number = 2000, start: boolean = false) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime: number | null = null;
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, start]);
  return value;
}

const STATS = [
  { label: 'Records/Second', value: 2847000, suffix: '+', format: (n: number) => (n / 1000000).toFixed(1) + 'M' },
  { label: 'GPU Speedup', value: 47, suffix: 'x', format: (n: number) => n + 'x' },
  { label: 'Cost Reduction', value: 73, suffix: '%', format: (n: number) => n + '%' },
  { label: 'Enterprises', value: 2400, suffix: '+', format: (n: number) => n.toLocaleString() + '+' },
];

const FEATURES = [
  {
    icon: '⚡',
    title: 'GPU-Accelerated Processing',
    description: 'NVIDIA RAPIDS + cuDF delivers up to 47x speedup over CPU-only analytics. Process billions of rows in seconds.',
    tags: ['NVIDIA RAPIDS', 'cuDF', 'CUDA'],
    color: '#76b900',
    glow: 'rgba(118, 185, 0, 0.2)',
  },
  {
    icon: '🧠',
    title: 'Gemini AI Decision Engine',
    description: 'Natural language queries, automated insights, executive summaries, and root cause analysis powered by Gemini Enterprise.',
    tags: ['Gemini Pro', 'NLP', 'AI Insights'],
    color: '#6366f1',
    glow: 'rgba(99, 102, 241, 0.2)',
  },
  {
    icon: '☁️',
    title: 'Google Cloud Native',
    description: 'BigQuery analytics warehouse, GCS data lake, GKE orchestration, and Spark RAPIDS acceleration — all cloud-native.',
    tags: ['BigQuery', 'GKE', 'Cloud Storage'],
    color: '#3b82f6',
    glow: 'rgba(59, 130, 246, 0.2)',
  },
  {
    icon: '📊',
    title: 'Real-time Analytics Pipeline',
    description: 'Apache Spark streaming + RAPIDS Accelerator enables continuous, GPU-accelerated ETL from hundreds of data sources.',
    tags: ['Apache Spark', 'RAPIDS', 'Streaming'],
    color: '#06b6d4',
    glow: 'rgba(6, 182, 212, 0.2)',
  },
  {
    icon: '🎯',
    title: 'Decision Intelligence',
    description: 'Automated AI recommendations ranked by ROI, risk scoring, and business impact — ready for executive action.',
    tags: ['Decision AI', 'Risk Engine', 'ROI'],
    color: '#a855f7',
    glow: 'rgba(168, 85, 247, 0.2)',
  },
  {
    icon: '🚨',
    title: 'Predictive Alert System',
    description: 'Anomaly detection models identify risks hours before they become crises — sent via Slack, SMS, email, or webhook.',
    tags: ['Isolation Forest', 'Alerts', 'Forecasting'],
    color: '#f97316',
    glow: 'rgba(249, 115, 22, 0.2)',
  },
];

const USE_CASES = [
  { emoji: '🏥', label: 'Healthcare' },
  { emoji: '🛒', label: 'Retail' },
  { emoji: '🚚', label: 'Logistics' },
  { emoji: '🏭', label: 'Manufacturing' },
  { emoji: '⚡', label: 'Energy' },
  { emoji: '🏙️', label: 'Smart Cities' },
  { emoji: '💰', label: 'Finance' },
  { emoji: '🌿', label: 'Environment' },
  { emoji: '📦', label: 'Supply Chain' },
  { emoji: '🔬', label: 'Research' },
];

const PIPELINE_STEPS = [
  { label: 'Data Sources', sub: 'CSV, APIs, IoT, ERP', color: '#3b82f6' },
  { label: 'Cloud Storage', sub: 'Google Cloud Storage', color: '#06b6d4' },
  { label: 'Spark RAPIDS', sub: 'GPU Accelerated ETL', color: '#76b900' },
  { label: 'BigQuery', sub: 'Analytics Warehouse', color: '#6366f1' },
  { label: 'Gemini AI', sub: 'Decision Engine', color: '#a855f7' },
  { label: 'Live Insights', sub: 'Executive Dashboard', color: '#f97316' },
];

const TECH_LOGOS = [
  { name: 'NVIDIA RAPIDS', short: 'RAPIDS', color: '#76b900' },
  { name: 'Google Cloud', short: 'GCloud', color: '#4285f4' },
  { name: 'BigQuery', short: 'BigQuery', color: '#1a73e8' },
  { name: 'Apache Spark', short: 'Spark', color: '#e25a1c' },
  { name: 'Gemini AI', short: 'Gemini', color: '#6366f1' },
  { name: 'Kubernetes', short: 'K8s', color: '#326ce5' },
  { name: 'cuDF', short: 'cuDF', color: '#06b6d4' },
  { name: 'Looker', short: 'Looker', color: '#a855f7' },
];

export default function LandingPage() {
  const [statsVisible, setStatsVisible] = useState(false);
  const statsRef = useRef<HTMLDivElement>(null);
  const [activeFeature, setActiveFeature] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setStatsVisible(true); },
      { threshold: 0.3 }
    );
    if (statsRef.current) observer.observe(statsRef.current);
    return () => observer.disconnect();
  }, []);

  // Rotate active feature
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveFeature(f => (f + 1) % FEATURES.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const c0 = useCounter(STATS[0].value, 2500, statsVisible);
  const c1 = useCounter(STATS[1].value, 2000, statsVisible);
  const c2 = useCounter(STATS[2].value, 2000, statsVisible);
  const c3 = useCounter(STATS[3].value, 2500, statsVisible);
  const counters = [c0, c1, c2, c3];

  return (
    <div style={{ background: '#040812', minHeight: '100vh', position: 'relative', overflow: 'hidden' }}>

      {/* LiquidEther — fixed full-viewport fluid simulation background */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
        <LiquidEther
          colors={['#1e1b4b', '#4f46e5', '#0ea5e9', '#7c3aed', '#06b6d4']}
          mouseForce={30}
          cursorSize={140}
          isViscous={false}
          viscous={30}
          iterationsViscous={32}
          iterationsPoisson={32}
          resolution={0.5}
          isBounce={false}
          autoDemo={true}
          autoSpeed={0.4}
          autoIntensity={2.5}
          takeoverDuration={0.25}
          autoResumeDelay={2000}
          autoRampDuration={0.8}
          style={{ width: '100%', height: '100%' }}
        />
      </div>

      {/* Dark overlay so content stays readable over the fluid */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: 1, pointerEvents: 'none',
        background: 'rgba(4, 8, 18, 0.72)',
      }} />

      <ParticleBackground />

      {/* Radial glows */}
      <div style={{
        position: 'fixed', top: '-20%', left: '50%', transform: 'translateX(-50%)',
        width: '80vw', height: '60vh',
        background: 'radial-gradient(ellipse, rgba(99,102,241,0.12) 0%, transparent 70%)',
        pointerEvents: 'none', zIndex: 2,
      }} />

      {/* Navbar */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        background: 'rgba(4, 8, 18, 0.8)', backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        padding: '0 32px', height: 64,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18, boxShadow: '0 0 20px rgba(99,102,241,0.4)',
          }}>⚡</div>
          <span style={{ fontWeight: 800, fontSize: 20, letterSpacing: '-0.5px' }}>
            <span className="gradient-text">InsightFlow</span>
            <span style={{ color: '#94a3b8', fontWeight: 400 }}> AI</span>
          </span>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ display: 'flex', gap: 2, marginRight: 16 }}>
            {['Features', 'Use Cases', 'Benchmarks', 'Docs'].map(item => (
              <a key={item} href={`#${item.toLowerCase().replace(' ', '-')}`} style={{
                padding: '6px 14px', borderRadius: 6, fontSize: 14, color: '#94a3b8',
                cursor: 'pointer', transition: 'all 0.2s', textDecoration: 'none',
              }}
              onMouseEnter={e => (e.currentTarget.style.color = '#f1f5f9')}
              onMouseLeave={e => (e.currentTarget.style.color = '#94a3b8')}
              >{item}</a>
            ))}
          </div>
          <Link href="/login" style={{
            padding: '8px 20px', borderRadius: 8, fontSize: 14,
            background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
            color: '#f1f5f9', textDecoration: 'none', fontWeight: 500,
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')}
          >Sign In</Link>
          <Link href="/dashboard" style={{
            padding: '8px 20px', borderRadius: 8, fontSize: 14,
            background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
            color: 'white', textDecoration: 'none', fontWeight: 600,
            boxShadow: '0 4px 20px rgba(99,102,241,0.3)',
            transition: 'all 0.2s',
          }}>Launch Platform →</Link>
        </div>
      </nav>

      {/* BubbleMenu — fixed hamburger toggle only, top-right corner */}
      <div style={{ position: 'fixed', top: 0, right: 0, zIndex: 200, pointerEvents: 'none' }}>
        <BubbleMenu
          useFixedPosition={true}
          menuBg="rgba(8, 12, 28, 0.96)"
          menuContentColor="#e2e8f0"
          menuAriaLabel="Toggle navigation"
          animationEase="back.out(1.7)"
          animationDuration={0.45}
          staggerDelay={0.1}
          logo={null}
          items={[
            { label: 'features',   href: '#features',   ariaLabel: 'Features',   rotation: -6, hoverStyles: { bgColor: '#6366f1', textColor: '#fff' } },
            { label: 'pipeline',   href: '#pipeline',   ariaLabel: 'Pipeline',   rotation:  6, hoverStyles: { bgColor: '#06b6d4', textColor: '#fff' } },
            { label: 'benchmarks', href: '#benchmarks', ariaLabel: 'Benchmarks', rotation: -6, hoverStyles: { bgColor: '#76b900', textColor: '#fff' } },
            { label: 'use cases',  href: '#use-cases',  ariaLabel: 'Use Cases',  rotation:  6, hoverStyles: { bgColor: '#a855f7', textColor: '#fff' } },
            { label: 'launch →',   href: '/dashboard',  ariaLabel: 'Launch',     rotation: -6, hoverStyles: { bgColor: '#3b82f6', textColor: '#fff' } },
          ]}
        />
      </div>

      {/* Hero */}
      <section style={{
        position: 'relative', zIndex: 10, paddingTop: '140px', paddingBottom: '100px',
        textAlign: 'center', padding: '140px 32px 100px',
      }}>
        {/* Badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'rgba(118, 185, 0, 0.1)', border: '1px solid rgba(118, 185, 0, 0.3)',
          borderRadius: 999, padding: '6px 16px', fontSize: 13, color: '#a3d900',
          fontWeight: 600, marginBottom: 32, letterSpacing: '0.5px',
        }}>
          <div className="status-dot online" />
          NVIDIA × Google Cloud Hackathon 2024 — Winner Track
        </div>

        <h1 style={{
          fontSize: 'clamp(40px, 6vw, 80px)', fontWeight: 900,
          lineHeight: 1.1, letterSpacing: '-2px',
          maxWidth: 900, margin: '0 auto 24px',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0,
        }}>
          <span style={{ color: '#e2e8f0' }}>The</span>
          {/* Word-level rotation avoids per-character overflow clipping issues */}
          <span style={{
            display: 'block', height: '1.15em', overflow: 'hidden',
            width: '100%', textAlign: 'center',
          }}>
            <RotatingText
              texts={['GPU-Powered', 'AI-Driven', 'Real-Time', 'Enterprise', 'Gemini-Native']}
              mainClassName="rotating-hero-text"
              splitLevelClassName="overflow-hidden"
              elementLevelClassName="rotating-hero-char"
              staggerFrom="first"
              staggerDuration={0.025}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '-100%' }}
              transition={{ type: 'spring', damping: 32, stiffness: 400 }}
              rotationInterval={2400}
              splitBy="words"
            />
          </span>
          <span style={{ color: '#e2e8f0' }}>Decision Intelligence Platform</span>
        </h1>

        <p style={{
          fontSize: 20, color: '#94a3b8', maxWidth: 620, margin: '0 auto 40px',
          lineHeight: 1.7, fontWeight: 400,
        }}>
          Transform millions of records into actionable decisions in seconds.
          Powered by NVIDIA RAPIDS, Google BigQuery, and Gemini AI.
        </p>

        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/dashboard" style={{
            padding: '16px 36px', borderRadius: 12, fontSize: 16, fontWeight: 700,
            background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
            color: 'white', textDecoration: 'none',
            boxShadow: '0 8px 40px rgba(99,102,241,0.4)',
            display: 'flex', alignItems: 'center', gap: 10,
            transition: 'all 0.3s',
          }}>
            🚀 Launch Platform
          </Link>
          <Link href="/dashboard/gpu-benchmark" style={{
            padding: '16px 36px', borderRadius: 12, fontSize: 16, fontWeight: 600,
            background: 'rgba(118, 185, 0, 0.1)', border: '1px solid rgba(118, 185, 0, 0.3)',
            color: '#a3d900', textDecoration: 'none',
            display: 'flex', alignItems: 'center', gap: 10,
            transition: 'all 0.3s',
          }}>
            ⚡ View GPU Benchmarks
          </Link>
        </div>

        {/* Floating chip badges */}
        <div style={{
          display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap',
          marginTop: 48,
        }}>
          {['47x Faster', 'BigQuery Native', 'Gemini AI', 'NVIDIA RAPIDS', 'Real-time', 'Enterprise'].map(tag => (
            <span key={tag} style={{
              padding: '5px 14px', borderRadius: 999, fontSize: 12, fontWeight: 600,
              background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
              color: '#64748b', letterSpacing: '0.3px',
            }}>{tag}</span>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section ref={statsRef} style={{
        position: 'relative', zIndex: 10, padding: '60px 32px',
        maxWidth: 1200, margin: '0 auto',
      }}>
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24,
        }}>
          {STATS.map((stat, i) => (
            <SpotlightCard
              key={stat.label}
              spotlightColor="rgba(99, 102, 241, 0.18)"
              className="glass"
              style={{
                borderRadius: 16, padding: '32px 24px', textAlign: 'center',
                transition: 'all 0.3s',
              }}
            >
              <div style={{
                fontSize: 44, fontWeight: 900, letterSpacing: '-1px',
                background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              }}>
                {stat.format(counters[i])}
              </div>
              <div style={{ fontSize: 14, color: '#64748b', marginTop: 8, fontWeight: 500 }}>
                {stat.label}
              </div>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" style={{
        position: 'relative', zIndex: 10, padding: '80px 32px',
        maxWidth: 1200, margin: '0 auto',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 64 }}>
          <div className="badge badge-blue" style={{ marginBottom: 16 }}>Platform Capabilities</div>
          <h2 style={{ fontSize: 44, fontWeight: 800, letterSpacing: '-1px', marginBottom: 16 }}>
            Enterprise-grade AI analytics
            <br /><span className="gradient-text">at GPU speed</span>
          </h2>
          <p style={{ fontSize: 18, color: '#64748b', maxWidth: 500, margin: '0 auto' }}>
            Every component is designed for scale, speed, and actionable intelligence.
          </p>
        </div>

        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24,
        }}>
          {FEATURES.map((f, i) => (
            <SpotlightCard
              key={f.title}
              spotlightColor={f.glow.replace('0.2)', '0.22)')}
              style={{
                cursor: 'pointer',
                borderColor: activeFeature === i ? `${f.color}40` : undefined,
                background: activeFeature === i
                  ? `rgba(${f.glow.replace('rgba(', '').replace(')', '').split(',').slice(0,3).join(',')}, 0.08)`
                  : undefined,
                transform: activeFeature === i ? 'translateY(-4px)' : 'none',
                boxShadow: activeFeature === i ? `0 20px 60px ${f.glow}` : 'none',
                transition: 'all 0.3s',
                padding: '32px 28px',
              }}
              onClick={() => setActiveFeature(i)}
            >
              <div style={{ fontSize: 36, marginBottom: 16 }}>{f.icon}</div>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12, color: activeFeature === i ? '#f1f5f9' : '#cbd5e1' }}>
                {f.title}
              </h3>
              <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.7, marginBottom: 20 }}>
                {f.description}
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {f.tags.map(tag => (
                  <span key={tag} style={{
                    padding: '3px 10px', borderRadius: 999, fontSize: 11, fontWeight: 600,
                    background: `${f.color}20`, color: f.color, border: `1px solid ${f.color}40`,
                    letterSpacing: '0.3px',
                  }}>{tag}</span>
                ))}
              </div>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* Pipeline Execution Graph */}
      <section style={{
        position: 'relative', zIndex: 10, padding: '100px 32px',
        maxWidth: 1300, margin: '0 auto',
      }}>
        {/* Section header */}
        <div style={{ textAlign: 'center', marginBottom: 80 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'rgba(6,182,212,0.08)', border: '1px solid rgba(6,182,212,0.25)',
            borderRadius: 999, padding: '6px 18px', fontSize: 12, color: '#22d3ee',
            fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 20,
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22d3ee', display: 'inline-block', animation: 'pulse-dot 1.5s ease-in-out infinite' }} />
            Live Execution Pipeline
          </div>
          <h2 style={{ fontSize: 48, fontWeight: 900, letterSpacing: '-1.5px', marginBottom: 16, lineHeight: 1.05 }}>
            From raw data to decisions
            <br /><span className="gradient-text-green">in seconds</span>
          </h2>
          <p style={{ fontSize: 17, color: '#475569', maxWidth: 520, margin: '0 auto' }}>
            Every byte flows through a GPU-accelerated, AI-augmented pipeline — continuously, in real time.
          </p>
        </div>

        {/* Pipeline graph */}
        <div style={{ position: 'relative' }}>

          {/* Background glow track */}
          <div style={{
            position: 'absolute', top: '50%', left: '5%', right: '5%', height: 2,
            transform: 'translateY(-50%)',
            background: 'linear-gradient(to right, #3b82f620, #06b6d420, #76b90020, #6366f120, #a855f720, #f9731620)',
            filter: 'blur(1px)',
          }} />

          {/* Nodes row */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            position: 'relative', gap: 0,
          }}>
            {PIPELINE_STEPS.map((step, i) => (
              <React.Fragment key={step.label}>

                {/* Node card */}
                <div style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  animation: `float-node ${2.4 + i * 0.3}s ease-in-out infinite`,
                  animationDelay: `${i * 0.18}s`,
                  flex: '0 0 auto',
                  zIndex: 2,
                }}>
                  {/* Step number */}
                  <div style={{
                    fontSize: 11, fontWeight: 700, color: step.color,
                    letterSpacing: '1px', marginBottom: 12,
                    opacity: 0.7,
                  }}>
                    STEP {String(i + 1).padStart(2, '0')}
                  </div>

                  {/* Orb wrapper */}
                  <div style={{ position: 'relative', marginBottom: 16 }}>
                    {/* Ping ring */}
                    <div style={{
                      position: 'absolute', inset: -10,
                      borderRadius: '50%',
                      border: `2px solid ${step.color}`,
                      animation: `ping-ring 2.5s ease-out infinite`,
                      animationDelay: `${i * 0.4}s`,
                    }} />
                    {/* Outer ring */}
                    <div style={{
                      position: 'absolute', inset: -5,
                      borderRadius: '50%',
                      border: `1px solid ${step.color}50`,
                    }} />

                    {/* Main orb */}
                    <div style={{
                      width: 76, height: 76, borderRadius: '50%',
                      background: `radial-gradient(circle at 35% 35%, ${step.color}40, ${step.color}10)`,
                      border: `2px solid ${step.color}80`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      boxShadow: `0 0 24px ${step.color}50, 0 0 60px ${step.color}20, inset 0 1px 1px rgba(255,255,255,0.1)`,
                      backdropFilter: 'blur(10px)',
                      position: 'relative',
                    }}>
                      {/* Icon */}
                      <span style={{ fontSize: 26 }}>
                        {['📥', '☁️', '⚡', '🗄️', '🧠', '📊'][i]}
                      </span>
                    </div>

                    {/* Live indicator */}
                    <div style={{
                      position: 'absolute', bottom: 2, right: 2,
                      width: 14, height: 14, borderRadius: '50%',
                      background: step.color,
                      boxShadow: `0 0 8px ${step.color}`,
                      border: '2px solid #040812',
                    }} />
                  </div>

                  {/* Label */}
                  <div style={{
                    fontSize: 13, fontWeight: 800, color: '#e2e8f0',
                    marginBottom: 4, whiteSpace: 'nowrap', letterSpacing: '-0.2px',
                  }}>
                    {step.label}
                  </div>
                  <div style={{ fontSize: 11, color: '#475569', whiteSpace: 'nowrap', marginBottom: 10 }}>
                    {step.sub}
                  </div>

                  {/* Throughput badge */}
                  <div style={{
                    padding: '3px 10px', borderRadius: 999, fontSize: 10, fontWeight: 700,
                    background: `${step.color}15`, border: `1px solid ${step.color}40`,
                    color: step.color, letterSpacing: '0.5px',
                    whiteSpace: 'nowrap',
                  }}>
                    {['2.8M/s', '99.9%', '47x GPU', 'PB scale', 'Gemini AI', 'Live'][i]}
                  </div>
                </div>

                {/* Connector */}
                {i < PIPELINE_STEPS.length - 1 && (
                  <div style={{
                    flex: 1, height: 3, position: 'relative',
                    overflow: 'hidden', minWidth: 24, zIndex: 1,
                    borderRadius: 999,
                    background: `linear-gradient(to right, ${step.color}25, ${PIPELINE_STEPS[i+1].color}25)`,
                    marginTop: -40, /* align with orb centers */
                  }}>
                    {/* Animated data packet */}
                    <div style={{
                      position: 'absolute', inset: 0,
                      background: `linear-gradient(to right, transparent 0%, ${step.color} 40%, ${PIPELINE_STEPS[i+1].color} 60%, transparent 100%)`,
                      animation: 'data-stream 1.8s ease-in-out infinite',
                      animationDelay: `${i * 0.28}s`,
                    }} />
                    {/* Second packet slightly behind */}
                    <div style={{
                      position: 'absolute', inset: 0,
                      background: `linear-gradient(to right, transparent 0%, ${step.color}80 40%, ${PIPELINE_STEPS[i+1].color}80 60%, transparent 100%)`,
                      animation: 'data-stream 1.8s ease-in-out infinite',
                      animationDelay: `${i * 0.28 + 0.9}s`,
                    }} />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Bottom stats bar */}
          <div style={{
            display: 'flex', justifyContent: 'center', gap: 48,
            marginTop: 64, flexWrap: 'wrap',
          }}>
            {[
              { label: 'Pipeline Latency', value: '< 120ms', color: '#22d3ee' },
              { label: 'Data Throughput', value: '2.8M rows/s', color: '#76b900' },
              { label: 'GPU Utilization', value: '94.7%', color: '#a855f7' },
              { label: 'Uptime SLA', value: '99.99%', color: '#3b82f6' },
            ].map(stat => (
              <div key={stat.label} style={{ textAlign: 'center' }}>
                <div style={{
                  fontSize: 22, fontWeight: 900, letterSpacing: '-0.5px',
                  color: stat.color, marginBottom: 4,
                  textShadow: `0 0 20px ${stat.color}60`,
                }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: 12, color: '#475569', fontWeight: 600, letterSpacing: '0.5px' }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* Use Cases */}
      <section id="use-cases" style={{
        position: 'relative', zIndex: 10, padding: '80px 32px',
        maxWidth: 1200, margin: '0 auto',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <h2 style={{ fontSize: 36, fontWeight: 800, letterSpacing: '-0.5px', marginBottom: 12 }}>
            Built for every industry
          </h2>
          <p style={{ color: '#64748b', fontSize: 16 }}>
            From hospital bed forecasting to smart city traffic — InsightFlow AI adapts to any domain.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
          {USE_CASES.map(uc => (
            <div key={uc.label} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '14px 24px', borderRadius: 999,
              background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
              fontSize: 15, color: '#94a3b8', fontWeight: 500,
              transition: 'all 0.3s', cursor: 'pointer',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = 'rgba(99,102,241,0.1)';
              e.currentTarget.style.borderColor = 'rgba(99,102,241,0.4)';
              e.currentTarget.style.color = '#c7d2fe';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
              e.currentTarget.style.color = '#94a3b8';
            }}
            >
              <span style={{ fontSize: 20 }}>{uc.emoji}</span>
              {uc.label}
            </div>
          ))}
        </div>
      </section>

      {/* Tech Stack */}
      <section style={{
        position: 'relative', zIndex: 10, padding: '60px 32px',
        borderTop: '1px solid rgba(255,255,255,0.05)',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        overflow: 'hidden',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <p style={{ fontSize: 13, color: '#475569', letterSpacing: '2px', textTransform: 'uppercase', fontWeight: 600 }}>
            Powered By
          </p>
        </div>
        <div style={{ display: 'flex', gap: 24, justifyContent: 'center', flexWrap: 'wrap' }}>
          {TECH_LOGOS.map(tech => (
            <div key={tech.name} style={{
              padding: '12px 24px', borderRadius: 10,
              background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
              fontSize: 14, fontWeight: 700, color: tech.color,
              letterSpacing: '0.5px', transition: 'all 0.3s',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = `${tech.color}15`;
              e.currentTarget.style.borderColor = `${tech.color}40`;
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
            >
              {tech.short}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{
        position: 'relative', zIndex: 10, padding: '100px 32px',
        textAlign: 'center',
      }}>
        <div style={{ maxWidth: 640, margin: '0 auto' }}>
          <BorderGlow
            borderRadius={24}
            backgroundColor="rgba(7,5,20,0.85)"
            glowColor="263 80 70"
            colors={['#6366f1', '#3b82f6', '#a855f7']}
            glowRadius={52}
            glowIntensity={1.3}
            edgeSensitivity={15}
            coneSpread={28}
            animated={true}
            style={{ boxShadow: '0 40px 120px rgba(99,102,241,0.18)' }}
          >
            <div style={{ padding: '64px 48px', textAlign: 'center' }}>
              <div style={{ fontSize: 48, marginBottom: 20 }}>⚡</div>
              <h2 style={{ fontSize: 36, fontWeight: 800, letterSpacing: '-1px', marginBottom: 16 }}>
                Start making faster decisions today
              </h2>
              <p style={{ fontSize: 16, color: '#64748b', marginBottom: 40, lineHeight: 1.7 }}>
                Upload your dataset and get GPU-accelerated insights in under 60 seconds.
                No setup required.
              </p>
              <Link href="/dashboard" style={{
                display: 'inline-flex', alignItems: 'center', gap: 10,
                padding: '18px 44px', borderRadius: 12, fontSize: 17, fontWeight: 700,
                background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                color: 'white', textDecoration: 'none',
                boxShadow: '0 8px 40px rgba(99,102,241,0.5)',
                transition: 'all 0.3s',
              }}>
                🚀 Launch InsightFlow AI
              </Link>
            </div>
          </BorderGlow>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        position: 'relative', zIndex: 10,
        borderTop: '1px solid rgba(255,255,255,0.05)',
        padding: '40px 32px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        color: '#475569', fontSize: 13,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span>⚡</span>
          <span style={{ fontWeight: 700, color: '#64748b' }}>InsightFlow AI</span>
          <span>— GPU-Powered Decision Intelligence</span>
        </div>
        <div>© 2024 InsightFlow AI. Built for the Google Cloud × NVIDIA Hackathon.</div>
      </footer>
    </div>
  );
}

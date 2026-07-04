'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useToast } from '@/components/toast';

type NodeStatus = 'done' | 'running' | 'pending' | 'error';

interface PipelineNode {
  id: string;
  label: string;
  sub: string;
  icon: string;
  color: string;
  status: NodeStatus;
  duration?: string;
  detail?: string;
  metrics?: Record<string, string>;
}

const INITIAL_NODES: PipelineNode[] = [
  {
    id: 'sources', label: 'Data Sources', sub: 'Multi-source ingestion',
    icon: '🗄️', color: '#3b82f6', status: 'done', duration: '0.2s',
    detail: 'CSV files, REST APIs, IoT devices, ERP/CRM systems, database connections',
    metrics: { 'Sources': '12', 'Records': '4.2M', 'Size': '2.8 GB' },
  },
  {
    id: 'gcs', label: 'Cloud Storage', sub: 'Google Cloud Storage',
    icon: '☁️', color: '#4285f4', status: 'done', duration: '1.4s',
    detail: 'Raw data landed in gs://insightflow-prod-us-central1/datasets/',
    metrics: { 'Bucket': 'us-central1', 'Replicas': '3', 'Encryption': 'AES-256' },
  },
  {
    id: 'spark', label: 'Apache Spark', sub: 'Distributed ETL',
    icon: '⚡', color: '#e25a1c', status: 'done', duration: '12.8s',
    detail: 'Dataproc cluster: 12 workers, 96 vCPUs. Partitioned across 200 shards.',
    metrics: { 'Workers': '12', 'Cores': '96', 'Memory': '768 GB' },
  },
  {
    id: 'rapids', label: 'Spark RAPIDS', sub: 'GPU Accelerator',
    icon: '🟢', color: '#10b981', status: 'done', duration: '0.28s',
    detail: 'NVIDIA Spark RAPIDS plugin replaces CPU operators with GPU equivalents. 45.7× faster.',
    metrics: { 'GPUs': '8× A100', 'Speedup': '45.7×', 'CUDA': '12.2' },
  },
  {
    id: 'cudf', label: 'cuDF Processing', sub: 'NVIDIA RAPIDS',
    icon: '🔬', color: '#06b6d4', status: 'done', duration: '0.09s',
    detail: 'GPU DataFrame operations: join, groupby, feature engineering, normalization.',
    metrics: { 'GPU Mem': '38.2 GB', 'Ops/sec': '847M', 'Utilization': '94.7%' },
  },
  {
    id: 'bigquery', label: 'BigQuery', sub: 'Analytics Warehouse',
    icon: '📊', color: '#1a73e8', status: 'running', 
    detail: 'Loading 4.2M rows into insightflow.hospital_analytics. Schema detected.',
    metrics: { 'Project': 'insightflow-prod', 'Dataset': 'hospital_analytics', 'Region': 'US' },
  },
  {
    id: 'ml', label: 'ML Pipeline', sub: 'Model Training',
    icon: '🧠', color: '#a855f7', status: 'pending',
    detail: 'XGBoost, LSTM, Prophet models will train on GPU after BigQuery load completes.',
    metrics: { 'Models': '5', 'Framework': 'cuML', 'AutoML': 'Enabled' },
  },
  {
    id: 'gemini', label: 'Groq LLaMA', sub: 'AI Insights',
    icon: '✦', color: '#6366f1', status: 'pending',
    detail: 'Groq LLaMA 3.3 70B will analyze results and generate executive insights + recommendations.',
    metrics: { 'Model': 'LLaMA 3.3 70B', 'Context': '128k tokens', 'Outputs': 'Insights + SQL' },
  },
  {
    id: 'dashboard', label: 'Live Dashboard', sub: 'Real-time Updates',
    icon: '📈', color: '#f97316', status: 'pending',
    detail: 'WebSocket push to dashboard. Charts, alerts, and recommendations auto-refresh.',
    metrics: { 'Latency': '<100ms', 'Protocol': 'WebSocket', 'Cache': 'Redis' },
  },
];

const LIVE_LOGS = [
  { time: '07:13:42', level: 'INFO', msg: 'DataSource connector initialized: hospital_records_v3.csv' },
  { time: '07:13:42', level: 'INFO', msg: 'GCS upload started: gs://insightflow-prod-us/hospital_records_v3.csv' },
  { time: '07:13:43', level: 'INFO', msg: 'GCS upload complete. MD5 verified. Starting Dataproc job.' },
  { time: '07:13:44', level: 'INFO', msg: 'Dataproc cluster insightflow-gpu-cluster initialized (12 nodes, 8×A100)' },
  { time: '07:13:45', level: 'INFO', msg: 'Spark application submitted: insightflow_etl_20240630_071344' },
  { time: '07:13:45', level: 'INFO', msg: 'RAPIDS Accelerator Plugin v24.04 loaded. GPU operators: 847/1024 enabled' },
  { time: '07:13:46', level: 'INFO', msg: 'Reading 4,200,000 rows from GCS. Partitioning into 200 shards.' },
  { time: '07:13:48', level: 'INFO', msg: 'Schema detected: 47 columns (12 numeric, 28 categorical, 7 datetime)' },
  { time: '07:13:52', level: 'INFO', msg: 'Spark ETL stage 1/4: Reading & parsing CSV — GPU accelerated' },
  { time: '07:13:55', level: 'INFO', msg: 'Spark ETL stage 2/4: Joining with patient_demographics — 45.7× GPU speedup' },
  { time: '07:13:57', level: 'INFO', msg: 'Spark ETL stage 3/4: Feature engineering with cuDF — 94.7% GPU utilization' },
  { time: '07:13:58', level: 'INFO', msg: 'Spark ETL stage 4/4: Writing to BigQuery staging table' },
  { time: '07:13:58', level: 'METRIC', msg: 'GPU processing time: 0.28s | CPU equivalent: 12.8s | Speedup: 45.7×' },
  { time: '07:13:59', level: 'INFO', msg: 'cuDF normalization complete. 4,200,000 rows processed in 0.09s' },
  { time: '07:14:00', level: 'INFO', msg: 'BigQuery load job started: bq://insightflow-prod.hospital_analytics.staging_20240630' },
  { time: '07:14:02', level: 'WARN', msg: 'BigQuery: Rate limit approaching (95%). Applying exponential backoff.' },
  { time: '07:14:08', level: 'INFO', msg: 'BigQuery: 2,847,123 / 4,200,000 rows loaded (67.8%)...' },
];

export default function PipelinePage() {
  const [nodes, setNodes] = useState(INITIAL_NODES);
  const [selectedNode, setSelectedNode] = useState<string | null>('bigquery');
  const [logCount, setLogCount] = useState(14);
  const [elapsed, setElapsed] = useState(0);
  const [bqProgress, setBqProgress] = useState(67.8);
  const [stopped, setStopped] = useState(false);
  const { toast } = useToast();
  const timersRef = useRef<ReturnType<typeof setInterval>[]>([]);

  useEffect(() => {
    const t = setInterval(() => setElapsed(e => e + 1), 1000);
    const b = setInterval(() => {
      setBqProgress(p => {
        if (p >= 100) {
          clearInterval(b);
          setNodes(prev => prev.map(n => n.id === 'bigquery' ? { ...n, status: 'done', duration: '8.4s' } : n));
          return 100;
        }
        return Math.min(100, p + Math.random() * 2 + 0.5);
      });
    }, 500);
    const l = setInterval(() => {
      setLogCount(prev => Math.min(prev + 1, LIVE_LOGS.length - 1));
    }, 1500);
    timersRef.current = [t, b, l];
    return () => { clearInterval(t); clearInterval(b); clearInterval(l); };
  }, []);

  const stopPipeline = () => {
    if (stopped) return;
    timersRef.current.forEach(clearInterval);
    setStopped(true);
    setNodes(prev => prev.map(n => n.status === 'running' ? { ...n, status: 'error' } : n));
    toast('Pipeline stopped', 'info');
  };

  const selected = nodes.find(n => n.id === selectedNode);

  const statusColor = (s: NodeStatus) => {
    switch(s) {
      case 'done': return '#10b981';
      case 'running': return '#3b82f6';
      case 'pending': return '#94a3b8';
      case 'error': return '#ef4444';
    }
  };

  // Position each node on a serpentine grid (row 0 → left-to-right, row 1 →
  // right-to-left, …) so consecutive nodes are always adjacent. Edges are
  // drawn from these same coordinates, guaranteeing they line up with nodes.
  const COLS = 5;
  const ROWS = Math.ceil(nodes.length / COLS);
  const nodePos = (i: number) => {
    const row = Math.floor(i / COLS);
    const posInRow = i % COLS;
    const col = row % 2 === 0 ? posInRow : COLS - 1 - posInRow;
    return {
      x: ((col + 0.5) / COLS) * 100,
      y: ROWS === 1 ? 50 : (0.28 + row * (0.44 / (ROWS - 1))) * 100,
    };
  };

  return (
    <div style={{ padding: '24px', maxWidth: 1600 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.5px', marginBottom: 4, color: '#0f172a' }}>
            Data Pipeline
          </h1>
          <p style={{ fontSize: 14, color: '#64748b' }}>
            Hospital Resource Analytics · Job ID: insightflow_etl_20240630_071344
          </p>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div style={{
            padding: '8px 16px', borderRadius: 999,
            background: '#eff6ff', border: '1px solid #bfdbfe',
            fontSize: 12, color: '#2563eb', fontWeight: 700, fontFamily: 'JetBrains Mono, monospace',
          }}>
            Elapsed: {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}
          </div>
          <button onClick={stopPipeline} disabled={stopped} className="btn-primary" style={{ padding: '8px 16px', fontSize: 13, background: stopped ? '#94a3b8' : '#ef4444', cursor: stopped ? 'default' : 'pointer' }}>
            {stopped ? '■ Stopped' : '■ Stop Pipeline'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2.5fr 1fr', gap: 24 }}>
        {/* DAG View */}
        <div className="card" style={{ padding: '24px' }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 24, color: '#0f172a' }}>Pipeline Execution Graph (DAG)</h2>
          <div style={{
            position: 'relative', height: 400, background: '#f8fafc',
            borderRadius: 16, border: '1px solid #e2e8f0', overflow: 'hidden',
          }}>
            {/* Edges (SVG) — coordinates derived from nodePos() so they always
                connect the actual node positions. */}
            <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0 }}>
              {nodes.slice(0, -1).map((node, i) => {
                const a = nodePos(i);
                const b = nodePos(i + 1);
                const stroke = node.status === 'done' ? '#10b981'
                  : node.status === 'running' ? '#3b82f6' : '#cbd5e1';
                return (
                  <line
                    key={node.id}
                    x1={`${a.x}%`} y1={`${a.y}%`}
                    x2={`${b.x}%`} y2={`${b.y}%`}
                    stroke={stroke} strokeWidth={2}
                    strokeDasharray={node.status === 'running' ? '5 5' : undefined}
                    fill="none"
                  />
                );
              })}
            </svg>

            {nodes.map((node, i) => {
              const pos = nodePos(i);
              return (
                <div
                  key={node.id}
                  onClick={() => setSelectedNode(node.id)}
                  style={{
                    position: 'absolute',
                    left: `${pos.x}%`, top: `${pos.y}%`,
                    transform: 'translate(-50%, -50%)',
                    width: 96,
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', zIndex: 1,
                  }}
                >
                  <div style={{
                    width: 56, height: 56, borderRadius: 16,
                    background: selectedNode === node.id ? '#ffffff' : '#f1f5f9',
                    border: `2px solid ${selectedNode === node.id ? node.color : '#e2e8f0'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 24, marginBottom: 8,
                    boxShadow: selectedNode === node.id ? `0 4px 12px ${node.color}30` : '0 1px 2px rgba(0,0,0,0.02)',
                    transition: 'all 0.2s',
                  }}>
                    {node.icon}
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#0f172a', textAlign: 'center' }}>{node.label}</div>
                  <div style={{ fontSize: 10, color: '#64748b', textAlign: 'center', marginTop: 2 }}>
                    {node.status === 'done' ? (
                      <span style={{ color: '#10b981' }}>✓ {node.duration}</span>
                    ) : node.status === 'running' ? (
                      <span style={{ color: '#3b82f6' }}>● Running</span>
                    ) : (
                      'Pending'
                    )}
                  </div>
                </div>
              );
            })}

            {nodes.find(n => n.id === 'bigquery')?.status === 'running' && (
               <div style={{ position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)', background: '#ffffff', padding: '12px 24px', borderRadius: 999, border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 6px rgba(0,0,0,0.02)' }}>
                 <span style={{ fontSize: 14, fontWeight: 700, color: '#3b82f6' }}>Loading BigQuery</span>
                 <div style={{ width: 150, height: 6, background: '#f1f5f9', borderRadius: 3, overflow: 'hidden' }}>
                   <div style={{ width: `${bqProgress}%`, height: '100%', background: '#3b82f6', transition: 'width 0.3s' }} />
                 </div>
                 <span style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>{bqProgress.toFixed(1)}%</span>
               </div>
            )}
          </div>

          <div style={{ marginTop: 24, background: '#0f172a', borderRadius: 12, border: '1px solid #1e293b', overflow: 'hidden' }}>
            <div style={{ padding: '8px 16px', background: '#1e293b', borderBottom: '1px solid #334155', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600, fontFamily: 'JetBrains Mono, monospace' }}>Pipeline Execution Logs</span>
              <span style={{ fontSize: 12, color: '#a3d900' }}>● Live</span>
            </div>
            <div style={{ padding: '16px', height: 200, overflowY: 'auto', fontFamily: 'JetBrains Mono, monospace', fontSize: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
              {LIVE_LOGS.slice(0, logCount).map((log, i) => (
                <div key={i} style={{ display: 'flex', gap: 12, opacity: i === logCount - 1 ? 1 : 0.7 }}>
                  <span style={{ color: '#64748b', flexShrink: 0 }}>[{log.time}]</span>
                  <span style={{ 
                    color: log.level === 'INFO' ? '#60a5fa' : log.level === 'WARN' ? '#fbbf24' : '#a3d900',
                    flexShrink: 0, width: 45
                  }}>{log.level}</span>
                  <span style={{ color: log.level === 'WARN' ? '#fbbf24' : '#e2e8f0' }}>{log.msg}</span>
                </div>
              ))}
              <div style={{ color: '#475569', marginTop: 4 }}>{'>'} _</div>
            </div>
          </div>
        </div>

        {/* Node Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {selected ? (
            <div className="card" style={{ padding: '24px', flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, background: `${selected.color}15`, color: selected.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, border: `1px solid ${selected.color}30` }}>
                  {selected.icon}
                </div>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a' }}>{selected.label}</h3>
                  <div style={{ fontSize: 13, color: '#64748b' }}>{selected.sub}</div>
                </div>
              </div>

              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 999, background: '#f8fafc', border: '1px solid #e2e8f0', marginBottom: 20 }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: statusColor(selected.status) }} />
                <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {selected.status} {selected.duration ? `(${selected.duration})` : ''}
                </span>
              </div>

              <div style={{ fontSize: 14, color: '#475569', lineHeight: 1.6, marginBottom: 24 }}>
                {selected.detail}
              </div>

              <h4 style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 12 }}>Metrics & Configuration</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {selected.metrics && Object.entries(selected.metrics).map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                    <span style={{ fontSize: 13, color: '#64748b', fontWeight: 600 }}>{k}</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>{v}</span>
                  </div>
                ))}
              </div>

              {selected.id === 'rapids' && (
                <div style={{ marginTop: 24, padding: '16px', background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: 12 }}>
                  <div style={{ fontSize: 13, color: '#059669', fontWeight: 700, marginBottom: 4 }}>🚀 GPU Acceleration Active</div>
                  <div style={{ fontSize: 12, color: '#10b981' }}>Falling back to CPU only for unsupported operations (0 detected).</div>
                </div>
              )}
            </div>
          ) : (
             <div className="card" style={{ padding: '24px', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}>
               Select a node to view details
             </div>
          )}
        </div>
      </div>
    </div>
  );
}

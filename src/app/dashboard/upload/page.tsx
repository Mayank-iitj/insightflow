'use client';

import React, { useState, useCallback, useRef } from 'react';
import Link from 'next/link';
import { SAMPLE_DATASETS } from '@/lib/data';

type Stage = 'select' | 'uploading' | 'profiling' | 'done';

function ProgressStep({ n, label, done, active }: { n: number; label: string; done: boolean; active: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{
        width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 12, fontWeight: 700,
        background: done ? '#10b981'
          : active ? '#f5f3ff'
          : '#f1f5f9',
        border: active ? '1px solid #7c3aed' : '1px solid transparent',
        color: done ? 'white' : active ? '#7c3aed' : '#94a3b8',
      }}>
        {done ? '✓' : n}
      </div>
      <span style={{
        fontSize: 13, fontWeight: 600,
        color: done ? '#10b981' : active ? '#0f172a' : '#94a3b8',
      }}>{label}</span>
    </div>
  );
}

export default function UploadPage() {
  const [stage, setStage] = useState<Stage>('select');
  const [progress, setProgress] = useState(0);
  const [selectedDataset, setSelectedDataset] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [activeTab, setActiveTab] = useState<'sample' | 'upload' | 'api'>('sample');
  const [profiling, setProfiling] = useState<Record<string, number>>({});
  const [logs, setLogs] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const simulateProfiling = useCallback(() => {
    const metrics = {
      'Schema Detection': 0,
      'Missing Values': 0,
      'Duplicate Check': 0,
      'Statistical Profiling': 0,
      'Feature Engineering': 0,
    };

    Object.keys(metrics).forEach((key, i) => {
      setTimeout(() => {
        let p = 0;
        const interval = setInterval(() => {
          p += Math.random() * 15 + 5;
          setProfiling(prev => ({ ...prev, [key]: Math.min(p, 100) }));
          if (p >= 100) {
            clearInterval(interval);
            if (i === Object.keys(metrics).length - 1) {
              setTimeout(() => setStage('done'), 600);
            }
          }
        }, 100);
      }, i * 800);
    });
  }, []);

  const simulateUpload = useCallback((datasetId: string) => {
    setSelectedDataset(datasetId);
    setStage('uploading');
    setProgress(0);
    setLogs([]);

    const logMessages = [
      '→ Initiating connection to Google Cloud Storage...',
      '→ Authenticating with service account...',
      '→ Creating staging bucket: insightflow-staging-us-central1',
      '→ Uploading dataset chunks [1/8]...',
      '→ Uploading dataset chunks [2/8]...',
      '→ Uploading dataset chunks [4/8]...',
      '→ Uploading dataset chunks [6/8]...',
      '→ Uploading dataset chunks [8/8]...',
      '✓ Upload complete. Starting Spark RAPIDS pipeline...',
      '→ Launching Dataproc cluster with RAPIDS Accelerator...',
      '→ Running GPU-accelerated schema detection...',
      '→ Running data quality checks...',
      '✓ Pipeline initiated. Starting profiling...',
    ];

    let i = 0;
    const logInterval = setInterval(() => {
      if (i < logMessages.length) {
        setLogs(prev => [...prev, logMessages[i]]);
        i++;
      }
    }, 400);

    let p = 0;
    const progressInterval = setInterval(() => {
      p += Math.random() * 8 + 3;
      setProgress(Math.min(p, 100));
      if (p >= 100) {
        clearInterval(progressInterval);
        clearInterval(logInterval);
        setTimeout(() => {
          setStage('profiling');
          simulateProfiling();
        }, 400);
      }
    }, 200);
  }, [simulateProfiling]);

  const dataset = SAMPLE_DATASETS.find(d => d.id === selectedDataset)
    ?? (selectedDataset === 'custom'
      ? ({ id: 'custom', name: 'Custom Upload', icon: '📁', rows: '4.2M', size: '2.8 GB', type: 'CSV', description: 'User-provided dataset', recommended: false } as (typeof SAMPLE_DATASETS)[number])
      : undefined);

  return (
    <div style={{ padding: '24px', maxWidth: 1200 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.5px', marginBottom: 4, color: '#0f172a' }}>
          Data Upload & Ingestion
        </h1>
        <p style={{ fontSize: 14, color: '#64748b' }}>
          Upload your data to start GPU-accelerated analysis via Apache Spark RAPIDS
        </p>
      </div>

      {/* Progress steps */}
      <div style={{
        display: 'flex', gap: 24, alignItems: 'center',
        marginBottom: 32, padding: '20px 24px', borderRadius: 12,
        background: '#ffffff', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
      }}>
        <ProgressStep n={1} label="Select Data" done={stage !== 'select'} active={stage === 'select'} />
        <div style={{ flex: 1, height: 1, background: stage !== 'select' ? '#10b981' : '#e2e8f0' }} />
        <ProgressStep n={2} label="Upload & Ingest" done={stage === 'profiling' || stage === 'done'} active={stage === 'uploading'} />
        <div style={{ flex: 1, height: 1, background: (stage === 'profiling' || stage === 'done') ? '#10b981' : '#e2e8f0' }} />
        <ProgressStep n={3} label="Profile & Validate" done={stage === 'done'} active={stage === 'profiling'} />
        <div style={{ flex: 1, height: 1, background: stage === 'done' ? '#10b981' : '#e2e8f0' }} />
        <ProgressStep n={4} label="Pipeline Ready" done={false} active={stage === 'done'} />
      </div>

      {stage === 'select' && (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
          {/* Left: Dataset selector */}
          <div>
            {/* Tabs */}
            <div style={{ display: 'flex', gap: 4, marginBottom: 20, padding: '4px', background: '#f1f5f9', borderRadius: 10, width: 'fit-content' }}>
              {(['sample', 'upload', 'api'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  style={{
                    padding: '8px 24px', borderRadius: 8, fontSize: 13, fontWeight: 600,
                    background: activeTab === tab ? '#ffffff' : 'transparent',
                    border: 'none', color: activeTab === tab ? '#0f172a' : '#64748b',
                    boxShadow: activeTab === tab ? '0 2px 4px rgba(0,0,0,0.05)' : 'none',
                    cursor: 'pointer', transition: 'all 0.2s', textTransform: 'capitalize'
                  }}
                >{tab === 'sample' ? 'Sample Datasets' : tab === 'upload' ? 'Upload CSV/Parquet' : 'API Connection'}</button>
              ))}
            </div>

            {activeTab === 'sample' && (
              <div style={{ display: 'grid', gap: 16 }}>
                {SAMPLE_DATASETS.map(d => (
                  <div key={d.id} className="card" style={{
                    padding: '20px', display: 'flex', gap: 20, alignItems: 'center',
                    cursor: 'pointer', transition: 'all 0.2s',
                  }}
                  onClick={() => simulateUpload(d.id)}
                  onMouseEnter={e => e.currentTarget.style.borderColor = '#7c3aed'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = '#e2e8f0'}
                  >
                    <div style={{ width: 48, height: 48, borderRadius: 12, background: '#f5f3ff', color: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0, border: '1px solid #ddd6fe' }}>
                      {d.icon}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
                        <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }}>{d.name}</h3>
                        {d.recommended && (
                          <span style={{ fontSize: 10, fontWeight: 800, padding: '2px 8px', borderRadius: 999, background: '#dcfce7', color: '#166534', border: '1px solid #bbf7d0' }}>RECOMMENDED</span>
                        )}
                      </div>
                      <p style={{ fontSize: 13, color: '#64748b', marginBottom: 8 }}>{d.description}</p>
                      <div style={{ display: 'flex', gap: 16, fontSize: 12, color: '#94a3b8' }}>
                        <span>📊 {d.rows} rows</span>
                        <span>💾 {d.size}</span>
                        <span>🏷️ {d.type}</span>
                      </div>
                    </div>
                    <button className="btn-primary" style={{ padding: '8px 16px', fontSize: 13, flexShrink: 0, pointerEvents: 'none' }}>
                      Use Dataset
                    </button>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'upload' && (
              <div
                style={{
                  border: `2px dashed ${dragOver ? '#7c3aed' : '#cbd5e1'}`, borderRadius: 16,
                  background: dragOver ? '#f5f3ff' : '#f8fafc',
                  padding: '60px 24px', textAlign: 'center', transition: 'all 0.3s',
                }}
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={e => { e.preventDefault(); setDragOver(false); simulateUpload('custom'); }}
              >
                <div style={{ fontSize: 48, marginBottom: 16 }}>📁</div>
                <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8, color: '#0f172a' }}>Drag & drop your files here</h3>
                <p style={{ fontSize: 14, color: '#64748b', marginBottom: 24 }}>Supports CSV, JSON, Parquet, or Avro up to 50GB</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.json,.parquet,.avro,.orc,.xlsx"
                  style={{ display: 'none' }}
                  onChange={() => simulateUpload('custom')}
                />
                <button onClick={() => fileInputRef.current?.click()} className="btn-secondary" style={{ padding: '10px 24px', fontSize: 14 }}>
                  Browse Files
                </button>
              </div>
            )}
          </div>

          {/* Right: Info */}
          <div>
            <div className="card" style={{ padding: '24px', marginBottom: 16 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: '#0f172a' }}>Supported Formats</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {['CSV', 'JSON', 'Parquet', 'Avro', 'ORC', 'Excel'].map(f => (
                  <span key={f} style={{ padding: '4px 10px', background: '#f1f5f9', borderRadius: 6, fontSize: 12, fontWeight: 600, color: '#475569', border: '1px solid #e2e8f0' }}>{f}</span>
                ))}
              </div>
            </div>
            
            <div className="card" style={{ padding: '24px', background: '#ecfdf5', border: '1px solid #a7f3d0' }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12, color: '#065f46', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>⚡</span> RAPIDS Acceleration
              </h3>
              <p style={{ fontSize: 13, color: '#065f46', lineHeight: 1.6 }}>
                Datasets over 1GB are automatically routed to our NVIDIA A100 GPU cluster. 
                Data loading and schema inference using <strong>cuDF</strong> is typically 40-50x faster than traditional Pandas/Spark on CPU.
              </p>
            </div>
          </div>
        </div>
      )}

      {(stage === 'uploading' || stage === 'profiling' || stage === 'done') && dataset && (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
          {/* Main Content */}
          <div className="card" style={{ padding: '32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 32 }}>
              <div style={{ width: 64, height: 64, borderRadius: 16, background: '#f5f3ff', color: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, border: '1px solid #ddd6fe' }}>
                {dataset.icon}
              </div>
              <div>
                <h2 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', marginBottom: 4 }}>{dataset.name}</h2>
                <div style={{ display: 'flex', gap: 16, fontSize: 13, color: '#64748b' }}>
                  <span>{dataset.rows} rows</span>
                  <span>{dataset.size}</span>
                  <span>{dataset.type}</span>
                </div>
              </div>
            </div>

            {stage === 'uploading' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14, fontWeight: 600, color: '#0f172a' }}>
                  <span>Uploading to Google Cloud Storage...</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <div className="progress-bar" style={{ height: 12, marginBottom: 24, background: '#f1f5f9' }}>
                  <div className="progress-fill" style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #3b82f6, #7c3aed)' }} />
                </div>

                <div style={{ background: '#0f172a', borderRadius: 12, padding: '16px', height: 200, overflowY: 'auto', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>
                  {logs.map((log, i) => (
                    <div key={i} style={{ color: log.includes('✓') ? '#10b981' : '#e2e8f0', marginBottom: 6, opacity: i === logs.length - 1 ? 1 : 0.7 }}>
                      {log}
                    </div>
                  ))}
                  {progress < 100 && (
                    <div style={{ color: '#64748b', marginTop: 4, animation: 'pulse 1.5s infinite' }}>_</div>
                  )}
                </div>
              </div>
            )}

            {(stage === 'profiling' || stage === 'done') && (
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20, color: '#0f172a' }}>GPU Profiling Progress</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {Object.entries(profiling).map(([task, prog]) => (
                    <div key={task}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13, fontWeight: 600, color: prog === 100 ? '#10b981' : '#0f172a' }}>
                        <span>{task}</span>
                        <span>{Math.round(prog)}%</span>
                      </div>
                      <div className="progress-bar" style={{ height: 6, background: '#f1f5f9' }}>
                        <div className="progress-fill" style={{ width: `${prog}%`, background: prog === 100 ? '#10b981' : '#3b82f6' }} />
                      </div>
                    </div>
                  ))}
                </div>

                {stage === 'done' && (
                  <div style={{ marginTop: 32, padding: '24px', background: '#ecfdf5', borderRadius: 12, border: '1px solid #a7f3d0', textAlign: 'center' }}>
                    <div style={{ fontSize: 40, marginBottom: 12 }}>🎉</div>
                    <h3 style={{ fontSize: 18, fontWeight: 700, color: '#065f46', marginBottom: 8 }}>Data Profiling Complete</h3>
                    <p style={{ fontSize: 14, color: '#065f46', marginBottom: 20 }}>
                      Successfully processed 4.2M rows. Schema inferred, anomalies detected, and baseline models trained.
                    </p>
                    <Link href="/dashboard/analytics">
                      <button className="btn-primary" style={{ padding: '12px 24px', fontSize: 14, background: '#10b981', border: 'none' }}>
                        Go to Analytics Dashboard
                      </button>
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Sidebar */}
          <div>
            <div className="card" style={{ padding: '24px', marginBottom: 16 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: '#0f172a' }}>Dataset Summary</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  { label: 'File Type', value: dataset.type },
                  { label: 'Total Rows', value: dataset.rows },
                  { label: 'Size', value: dataset.size },
                  { label: 'Columns', value: stage === 'done' ? '47 (Detected)' : 'Pending...' },
                  { label: 'Memory Req', value: '3.4 GB (GPU)' },
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, borderBottom: i === 4 ? 'none' : '1px solid #f1f5f9', paddingBottom: 8 }}>
                    <span style={{ color: '#64748b' }}>{item.label}</span>
                    <span style={{ fontWeight: 600, color: '#0f172a' }}>{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {stage === 'done' && (
              <div className="card" style={{ padding: '24px', background: '#f5f3ff', border: '1px solid #ddd6fe' }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12, color: '#7c3aed' }}>Schema Insights</h3>
                <ul style={{ margin: 0, paddingLeft: 16, fontSize: 13, color: '#475569', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <li>Found <strong style={{ color: '#0f172a' }}>12</strong> numeric columns.</li>
                  <li>Found <strong style={{ color: '#0f172a' }}>28</strong> categorical columns.</li>
                  <li>Imputed missing values in <strong style={{ color: '#0f172a' }}>patient_age</strong> using mean.</li>
                  <li>Detected <strong style={{ color: '#0f172a' }}>7</strong> datetime columns, extracted day/month/year features automatically.</li>
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

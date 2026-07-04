'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/toast';
import { downloadCSV } from '@/lib/download';

// Mock data based on the image
const KPIS = [
  { label: 'Clients', value: '14', change: '+4', isPositive: true, compare: 'Compare 10 (last month)' },
  { label: 'Revenue', value: '$3 552.00', change: '-8%', isPositive: false, compare: '$3 720.00 (last month)' },
  { label: 'Projects', value: '22', change: '+6', isPositive: true, compare: 'Compare 16 (last month)' },
];

const TASKS = [
  { title: 'Follow-ups', date: 'Apr 1', progress: '3/4 completed', desc: 'AI reminders for client follow-ups and check-ins.', type: 'purple' },
  { title: 'Contract Review', date: 'Apr 1', progress: '1/2 completed', desc: 'AI review and approval of contracts.', type: 'purple' },
  { title: 'Invoices', date: 'Apr 2', progress: '1/5 paid', desc: 'Notify customers about payment.', type: 'gray' },
  { title: 'View new offers', date: 'Apr 2', progress: '3/4 paid', desc: 'A quick response to an offer increases trust.', type: 'purple' },
];

const PROJECTS = [
  { client: 'Sophie T.', handle: '@sophie.turner', avatar: 'ST', task: 'Garden Grove Designs', desc: 'Mobile Application Design', date: 'Apr 2', price: '$25', status: 'Draft', sColor: 'gray' },
  { client: 'Sam S.', handle: '@sam.smith', avatar: 'SS', task: 'Flora & Fauna Studio', desc: 'Online Shopping Platform', date: 'Apr 1', price: '$50', status: 'In Progress', sColor: 'amber' },
  { client: 'Olivia P.', handle: '@olivia.peterson', avatar: 'OP', task: 'Vibrant Vases Studio', desc: 'Digital Commerce Platform', date: 'Apr 1', price: '$225', status: 'On review', sColor: 'blue' },
];

// Dot Chart Component mimicking the image
function DotChart() {
  // Generate random heights for dots resembling the image
  const [cols] = useState(() => Array.from({ length: 24 }).map((_, i) => {
    if (i === 12) return { count: 10, isHighlight: true }; // The tall purple one
    const h = Math.max(1, Math.floor(Math.random() * 8));
    return { count: h, isHighlight: false };
  }));

  return (
    <div style={{ position: 'relative', height: 220, marginTop: 20 }}>
      {/* Y Axis */}
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 20, width: 40, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontSize: 11, color: '#94a3b8' }}>
        <span>$300</span>
        <span style={{ background: '#7c3aed', color: 'white', padding: '2px 6px', borderRadius: 4, display: 'inline-block', width: 'fit-content' }}>$220</span>
        <span>$200</span>
        <span>$100</span>
        <span>0</span>
      </div>
      
      {/* Grid Lines */}
      <div style={{ position: 'absolute', left: 45, right: 0, top: 0, bottom: 20, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div style={{ borderTop: '1px dashed #e2e8f0', width: '100%' }}></div>
        <div style={{ borderTop: '1px dashed #e2e8f0', width: '100%', borderColor: '#7c3aed', opacity: 0.5 }}></div>
        <div style={{ borderTop: '1px dashed #e2e8f0', width: '100%' }}></div>
        <div style={{ borderTop: '1px dashed #e2e8f0', width: '100%' }}></div>
        <div style={{ borderTop: '1px solid #e2e8f0', width: '100%' }}></div>
      </div>

      {/* Dots */}
      <div style={{ position: 'absolute', left: 45, right: 0, top: 0, bottom: 20, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', padding: '0 10px' }}>
        {cols.map((col, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column-reverse', gap: 4 }}>
            {Array.from({ length: col.count }).map((_, j) => (
              <div key={j} style={{
                width: 12, height: 12, borderRadius: '50%',
                background: col.isHighlight ? '#7c3aed' : '#a7f3d0',
              }} />
            ))}
          </div>
        ))}
      </div>

      {/* X Axis */}
      <div style={{ position: 'absolute', left: 45, right: 0, bottom: -10, display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#94a3b8', padding: '0 10px' }}>
        <span>Mar 1</span>
        <span>Mar 5</span>
        <span>Mar 10</span>
        <span style={{ background: '#7c3aed', color: 'white', padding: '2px 6px', borderRadius: 4, marginLeft: -10 }}>Mar 14</span>
        <span>Mar 15</span>
        <span>Mar 20</span>
        <span>Mar 25</span>
        <span>Mar 31</span>
      </div>
    </div>
  );
}

export default function DashboardHome() {
  const router = useRouter();
  const { toast } = useToast();
  const [aiInput, setAiInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiResponse, setAiResponse] = useState('');
  const [aiModel, setAiModel] = useState('LoopAI');
  const [projectTab, setProjectTab] = useState(0);
  const [search, setSearch] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [metric, setMetric] = useState('Earnings');
  const [range, setRange] = useState('Last 30 Days');

  const METRIC_OPTIONS = ['Earnings', 'Revenue', 'Profit', 'Clients'];
  const RANGE_OPTIONS = ['Last 7 Days', 'Last 30 Days', 'Last 90 Days', 'Year to Date'];
  const cycle = (opts: string[], cur: string) => opts[(opts.indexOf(cur) + 1) % opts.length];

  const runAnalysis = () => {
    if (analyzing) return;
    setAnalyzing(true);
    toast('Running AI revenue analysis on GPU…', 'info');
    setTimeout(() => {
      setAnalyzing(false);
      toast('Analysis complete — revenue trending +18.4%', 'success');
    }, 1800);
  };

  const exportRevenue = () => {
    downloadCSV('insightflow-revenue.csv', [
      ['Metric', 'Value', 'Change', 'Compare'],
      ...KPIS.map(k => [k.label, k.value, k.change, k.compare]),
    ]);
    toast('Revenue data exported', 'success');
  };

  const QUICK_PROMPTS: Record<string, string> = {
    'Text Assistance': 'Draft a concise client follow-up email about their project status.',
    'Process Automation': 'Suggest 3 workflow automations to speed up my project pipeline.',
    'Schedule Optimization': 'Optimize my week given 4 active projects and 3 pending follow-ups.',
    'Smart Response': 'Write a friendly reply to a client asking for a project timeline update.',
  };

  const filteredProjects = PROJECTS.filter(p => {
    const byTab =
      projectTab === 1 ? p.status === 'In Progress' :
      projectTab === 2 ? p.status === 'Completed' :
      projectTab === 3 ? p.status === 'Canceled' :
      true;
    const bySearch = !search || `${p.client} ${p.task} ${p.desc}`.toLowerCase().includes(search.toLowerCase());
    return byTab && bySearch;
  });

  // Groq integration for the "Ask something" box
  const handleAskAI = async (promptArg?: string) => {
    const q = (promptArg ?? aiInput).trim();
    if (!q) return;
    setAiInput(q);
    setIsGenerating(true);
    setAiResponse('');
    
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stream: true,
          messages: [{ role: 'user', content: q }],
        }),
      });
      if (!res.ok || !res.body) throw new Error('API error');
      
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const lines = decoder.decode(value, { stream: true }).split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6).trim();
            if (data === '[DONE]') break;
            try {
              const p = JSON.parse(data);
              if (p.content) setAiResponse(prev => prev + p.content);
            } catch { /* skip */ }
          }
        }
      }
    } catch {
      setAiResponse('Sorry, I encountered an error connecting to Groq.');
    } finally {
      setIsGenerating(false);
      setAiInput('');
    }
  };

  return (
    <div style={{ padding: '0 0 40px', display: 'flex', flexDirection: 'column', gap: 24 }}>
      
      {/* Top KPIs Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
        {KPIS.map((kpi, i) => (
          <div key={i} className="card" style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <span style={{ fontSize: 16, fontWeight: 600, color: '#0f172a' }}>{kpi.label}</span>
              <span style={{ 
                padding: '4px 10px', borderRadius: 999, fontSize: 13, fontWeight: 600,
                background: kpi.isPositive ? '#ecfdf5' : '#fef2f2',
                color: kpi.isPositive ? '#059669' : '#dc2626',
                border: `1px solid ${kpi.isPositive ? '#a7f3d0' : '#fecaca'}`
              }}>
                {kpi.change}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 32, fontWeight: 800, color: '#0f172a', letterSpacing: '-1px' }}>{kpi.value}</span>
              <span style={{ fontSize: 12, color: '#94a3b8', paddingBottom: 6 }}>{kpi.compare}</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          
          {/* Revenue Analytics Chart */}
          <div className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a' }}>Revenue Analytics</h2>
              <div style={{ display: 'flex', gap: 16 }}>
                <span onClick={() => setMetric(m => cycle(METRIC_OPTIONS, m))} title="Change metric" style={{ fontSize: 14, fontWeight: 600, color: '#0f172a', cursor: 'pointer' }}>{metric} ▾</span>
                <span onClick={() => setRange(r => cycle(RANGE_OPTIONS, r))} title="Change range" style={{ fontSize: 14, fontWeight: 600, color: '#0f172a', cursor: 'pointer' }}>{range} ▾</span>
                <span onClick={exportRevenue} title="Export CSV" style={{ color: '#94a3b8', cursor: 'pointer' }}>📥</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 24 }}>
              <div style={{ width: '30%', display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981' }} />
                  <span style={{ fontSize: 14, fontWeight: 600, color: '#0f172a' }}>Actual</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#a7f3d0' }} />
                  <span style={{ fontSize: 14, color: '#64748b' }}>AI Projected</span>
                </div>
                
                <div style={{ 
                  marginTop: 20, padding: 16, borderRadius: 12, border: '1px solid #e2e8f0',
                  background: '#f8fafc' 
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, color: '#7c3aed', fontWeight: 600, fontSize: 13 }}>
                    <span>∞</span> Better client communication can
                  </div>
                  <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.5, margin: 0 }}>
                    boost tips and repeat work. Try faster responses and follow-ups!
                  </p>
                </div>
                
                <button onClick={runAnalysis} disabled={analyzing} className="btn-primary" style={{ marginTop: 'auto', width: '100%', opacity: analyzing ? 0.7 : 1, cursor: analyzing ? 'wait' : 'pointer' }}>
                  {analyzing ? 'Analyzing…' : 'Run Analysis'}
                </button>
              </div>
              
              <div style={{ flex: 1 }}>
                <DotChart />
              </div>
            </div>
          </div>

          {/* Manage Projects Table */}
          <div className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a' }}>Manage Projects</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {showSearch && (
                  <input
                    autoFocus
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search projects…"
                    style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13, outline: 'none', color: '#0f172a' }}
                  />
                )}
                <span onClick={() => { setShowSearch(s => !s); if (showSearch) setSearch(''); }} title="Search" style={{ color: '#94a3b8', cursor: 'pointer' }}>⌕</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
              {['Priority', 'Active', 'Completed', 'Canceled', 'Recommended'].map((tab, i) => (
                <div key={i} onClick={() => setProjectTab(i)} style={{
                  padding: '6px 16px', borderRadius: 999, fontSize: 13, fontWeight: projectTab === i ? 600 : 500, cursor: 'pointer',
                  border: projectTab === i ? '1px solid #7c3aed' : '1px solid transparent',
                  background: projectTab === i ? '#ffffff' : 'transparent',
                  boxShadow: projectTab === i ? '0 2px 4px rgba(124,58,237,0.1)' : 'none',
                  color: projectTab === i ? '#0f172a' : '#64748b'
                }}>
                  {tab}
                </div>
              ))}
            </div>

            <table className="data-table">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Task</th>
                  <th>Note</th>
                  <th>Due on</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>More</th>
                </tr>
              </thead>
              <tbody>
                {filteredProjects.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '32px 0', color: '#94a3b8', fontSize: 14 }}>
                      No projects match this filter.
                    </td>
                  </tr>
                )}
                {filteredProjects.map((p, i) => (
                  <tr key={i}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 600, color: '#64748b' }}>
                          {p.avatar}
                        </div>
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 600, color: '#0f172a' }}>{p.client}</div>
                          <div style={{ fontSize: 12, color: '#94a3b8' }}>{p.handle}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#0f172a' }}>{p.task}</div>
                      <div style={{ fontSize: 12, color: '#94a3b8' }}>{p.desc}</div>
                    </td>
                    <td><span style={{ color: '#cbd5e1' }}>📄</span></td>
                    <td style={{ fontSize: 13, color: '#64748b' }}>{p.date}</td>
                    <td style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>{p.price}</td>
                    <td>
                      <span style={{
                        padding: '4px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600,
                        background: p.sColor === 'gray' ? '#f1f5f9' : p.sColor === 'amber' ? '#fffbeb' : '#eff6ff',
                        color: p.sColor === 'gray' ? '#64748b' : p.sColor === 'amber' ? '#d97706' : '#2563eb',
                      }}>
                        {p.sColor === 'amber' ? '⏱ ' : p.sColor === 'blue' ? '✓ ' : '○ '}{p.status}
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => toast(`Options for “${p.task}” — view, edit, archive`, 'info')}
                        title="More options"
                        style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: 16 }}
                      >⋮</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          
          {/* Priority Tasks */}
          <div className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }}>Priority tasks</h2>
              <span onClick={() => router.push('/dashboard/pipeline')} style={{ fontSize: 13, fontWeight: 600, color: '#7c3aed', cursor: 'pointer' }}>See all</span>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {TASKS.map((task, i) => (
                <div key={i}
                  onClick={() => toast(`Opening “${task.title}”`, 'info')}
                  style={{
                  display: 'flex', alignItems: 'center', gap: 16, padding: '16px', cursor: 'pointer',
                  borderRadius: 12, background: i === 0 ? '#f5f3ff' : 'transparent',
                  borderBottom: i !== 0 ? '1px solid #f1f5f9' : 'none'
                }}>
                  <div style={{
                    width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
                    border: `2px solid ${task.type === 'purple' ? '#7c3aed' : '#cbd5e1'}`,
                    borderTopColor: 'transparent', transform: 'rotate(45deg)'
                  }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontSize: 14, fontWeight: 600, color: '#0f172a' }}>{task.title}</span>
                      <span style={{ fontSize: 12, color: '#94a3b8' }}>📅 {task.date}</span>
                      <span style={{ fontSize: 12, color: '#94a3b8' }}>⚙ {task.progress}</span>
                    </div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{task.desc}</div>
                  </div>
                  <span style={{ color: '#cbd5e1' }}>›</span>
                </div>
              ))}
            </div>
          </div>

          {/* AI Help Box */}
          <div className="card" style={{ 
            padding: '24px', flex: 1, display: 'flex', flexDirection: 'column',
            background: '#f5f3ff', border: 'none'
          }}>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#64748b', marginBottom: 4 }}>Hi, Adam 👋</div>
              <h2 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a' }}>How can I help you?</h2>
            </div>
            
            <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
              {['LoopAI', 'GPT Chat', 'Deep Seek'].map((m) => (
                <button
                  key={m}
                  onClick={() => { setAiModel(m); toast(`Switched to ${m}`, 'info'); }}
                  style={{
                    flex: 1, padding: '8px', borderRadius: 999, fontSize: 13, fontWeight: 600, cursor: 'pointer',
                    background: aiModel === m ? '#ffffff' : 'transparent',
                    border: aiModel === m ? '1px solid #7c3aed' : 'none',
                    color: aiModel === m ? '#7c3aed' : '#64748b',
                  }}
                >{m === 'LoopAI' ? '∞ LoopAI' : m}</button>
              ))}
            </div>

            {/* Quick Actions Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
              {[
                { icon: '📝', color: '#10b981', label: 'Text Assistance' },
                { icon: '🤖', color: '#f59e0b', label: 'Process Automation' },
                { icon: '⏱', color: '#eab308', label: 'Schedule Optimization' },
                { icon: '💬', color: '#ec4899', label: 'Smart Response' },
              ].map((btn, i) => (
                <div key={i}
                  onClick={() => handleAskAI(QUICK_PROMPTS[btn.label])}
                  style={{
                  background: '#ffffff', padding: '16px', borderRadius: 12,
                  display: 'flex', flexDirection: 'column', gap: 12, cursor: 'pointer',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                }}>
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: `${btn.color}15`, color: btn.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>
                    {btn.icon}
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#475569' }}>{btn.label}</div>
                </div>
              ))}
            </div>

            {aiResponse && (
              <div style={{ 
                background: '#ffffff', padding: '16px', borderRadius: 12, marginBottom: 16,
                fontSize: 13, color: '#475569', lineHeight: 1.6,
                boxShadow: '0 2px 4px rgba(0,0,0,0.02)', maxHeight: 200, overflowY: 'auto'
              }}>
                <div dangerouslySetInnerHTML={{ __html: aiResponse.replace(/\n/g, '<br/>') }} />
              </div>
            )}

            <div style={{ position: 'relative', marginTop: 'auto' }}>
              <input 
                type="text" 
                value={aiInput}
                onChange={e => setAiInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAskAI()}
                placeholder="Ask something..."
                disabled={isGenerating}
                style={{ 
                  width: '100%', padding: '14px 40px 14px 20px', borderRadius: 999,
                  border: 'none', outline: 'none', fontSize: 14,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.05)', color: '#0f172a'
                }}
              />
              <button
                onClick={() => handleAskAI()}
                disabled={isGenerating || !aiInput.trim()}
                style={{
                  position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
                  background: 'transparent', border: 'none', color: isGenerating ? '#cbd5e1' : '#7c3aed',
                  fontSize: 16, cursor: (isGenerating || !aiInput.trim()) ? 'default' : 'pointer'
                }}
              >
                {isGenerating ? '⋯' : '✎'}
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

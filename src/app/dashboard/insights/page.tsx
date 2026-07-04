'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { AI_INSIGHTS, formatTimeAgo } from '@/lib/data';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  streaming?: boolean;
  model?: string;
  error?: boolean;
}

const SUGGESTED_QUERIES = [
  'Why did ICU occupancy spike this week?',
  'Which hospitals are at highest risk of capacity overflow?',
  'Predict next week\'s patient admission volume',
  'Summarize today\'s most critical anomalies',
  'What are the top 3 cost-saving opportunities?',
  'Generate BigQuery SQL to find top anomalies',
  'What does the 30-day revenue forecast look like?',
  'How much faster is GPU processing vs CPU today?',
];

// Simple markdown renderer
function MarkdownContent({ content }: { content: string }) {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let inCodeBlock = false;
  let codeLines: string[] = [];
  let codeLang = '';

  const renderInline = (text: string, key: string | number) => {
    // Bold + inline code
    const parts = text.split(/(\*\*.*?\*\*|`[^`]+`)/g);
    return (
      <span key={key}>
        {parts.map((part, i) => {
          if (part.startsWith('**') && part.endsWith('**'))
            return <strong key={i} style={{ color: '#0f172a' }}>{part.slice(2, -2)}</strong>;
          if (part.startsWith('`') && part.endsWith('`'))
            return <code key={i} style={{
              fontFamily: 'JetBrains Mono, monospace', fontSize: 12,
              background: '#f1f5f9', color: '#6366f1',
              padding: '2px 6px', borderRadius: 4,
            }}>{part.slice(1, -1)}</code>;
          return part;
        })}
      </span>
    );
  };

  lines.forEach((line, i) => {
    if (line.startsWith('```')) {
      if (inCodeBlock) {
        // Close code block
        const code = codeLines.join('\n');
        elements.push(
          <div key={`code-${i}`} style={{ margin: '12px 0', borderRadius: 10, overflow: 'hidden', border: '1px solid #e2e8f0' }}>
            <div style={{
              padding: '8px 14px', background: '#f8fafc',
              fontSize: 11, color: '#64748b', fontWeight: 700,
              borderBottom: '1px solid #e2e8f0',
              display: 'flex', alignItems: 'center', gap: 6,
            }}>
              📊 {codeLang === 'sql' ? 'BigQuery SQL' : codeLang || 'Code'}
            </div>
            <pre style={{
              margin: 0, padding: '16px',
              background: '#ffffff', fontSize: 13,
              color: '#334155', fontFamily: 'JetBrains Mono, monospace',
              overflowX: 'auto', lineHeight: 1.6,
            }}>{code}</pre>
          </div>
        );
        inCodeBlock = false;
        codeLines = [];
        codeLang = '';
      } else {
        inCodeBlock = true;
        codeLang = line.slice(3).trim();
      }
      return;
    }
    if (inCodeBlock) { codeLines.push(line); return; }

    if (line.startsWith('## ')) {
      elements.push(<h3 key={i} style={{ fontSize: 16, fontWeight: 800, color: '#0f172a', margin: '16px 0 8px', letterSpacing: '-0.3px' }}>{line.slice(3)}</h3>);
    } else if (line.startsWith('### ')) {
      elements.push(<h4 key={i} style={{ fontSize: 14, fontWeight: 700, color: '#334155', margin: '12px 0 6px' }}>{line.slice(4)}</h4>);
    } else if (line.startsWith('#### ')) {
      elements.push(<h5 key={i} style={{ fontSize: 13, fontWeight: 700, color: '#475569', margin: '8px 0 4px' }}>{line.slice(5)}</h5>);
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      elements.push(
        <div key={i} style={{ display: 'flex', gap: 8, margin: '4px 0 4px 4px' }}>
          <span style={{ color: '#7c3aed', flexShrink: 0, marginTop: 2 }}>•</span>
          <span style={{ fontSize: 14, color: '#475569', lineHeight: 1.6 }}>{renderInline(line.slice(2), i)}</span>
        </div>
      );
    } else if (/^\d+\.\s/.test(line)) {
      const num = line.match(/^(\d+)\./)?.[1];
      elements.push(
        <div key={i} style={{ display: 'flex', gap: 10, margin: '4px 0 4px 4px', alignItems: 'flex-start' }}>
          <span style={{
            minWidth: 22, height: 22, borderRadius: '50%', flexShrink: 0,
            background: '#f5f3ff', color: '#7c3aed',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 11, fontWeight: 700, border: '1px solid #ddd6fe'
          }}>{num}</span>
          <span style={{ fontSize: 14, color: '#475569', lineHeight: 1.6, paddingTop: 2 }}>
            {renderInline(line.replace(/^\d+\.\s/, ''), i)}
          </span>
        </div>
      );
    } else if (line.startsWith('> ')) {
      elements.push(
        <div key={i} style={{
          margin: '12px 0', padding: '12px 16px', borderRadius: 8,
          background: '#f8fafc', borderLeft: '4px solid #7c3aed',
          fontSize: 14, color: '#475569', lineHeight: 1.6,
        }}>{renderInline(line.slice(2), i)}</div>
      );
    } else if (line.startsWith('---') || line.startsWith('===')) {
      elements.push(<div key={i} style={{ height: 1, background: '#e2e8f0', margin: '16px 0' }} />);
    } else if (line.trim() === '') {
      elements.push(<div key={i} style={{ height: 8 }} />);
    } else {
      elements.push(
        <p key={i} style={{ fontSize: 14, color: '#475569', lineHeight: 1.6, margin: '6px 0' }}>
          {renderInline(line, i)}
        </p>
      );
    }
  });

  return <div>{elements}</div>;
}

function ThinkingDots() {
  return (
    <div style={{ display: 'flex', gap: 6, alignItems: 'center', padding: '4px 0' }}>
      <span style={{ fontSize: 13, color: '#64748b' }}>LoopAI is thinking</span>
      {[0, 1, 2].map(i => (
        <div key={i} style={{
          width: 6, height: 6, borderRadius: '50%', background: '#7c3aed',
          animation: `bounce 1.2s ease-in-out ${i * 0.15}s infinite`,
        }} />
      ))}
    </div>
  );
}

export default function InsightsPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `## Welcome to InsightFlow AI ✦
      
I'm your real-time analytics assistant, powered by **Groq LLaMA 3.3 70B**.

I have live access to your **Hospital Resource Analytics** dataset:
- **4.2M records** across 24 hospitals in BigQuery
- **GPU Cluster**: 8× NVIDIA A100 — currently 94.7% utilized
- **47.3× GPU speedup** via RAPIDS cuDF over CPU baseline
- **3 hospitals** currently in critical ICU capacity range (>90%)

Ask me anything — I'll generate **real AI insights**, **BigQuery SQL**, **anomaly explanations**, and **executive recommendations** instantly.`,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeInsight, setActiveInsight] = useState(0);
  const [modelInfo, setModelInfo] = useState({ model: 'llama-3.3-70b-versatile', tokensIn: 0, tokensOut: 0 });
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const assistantId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, {
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      streaming: true,
    }]);

    const history = [...messages, userMsg].map(m => ({ role: m.role, content: m.content }));
    abortRef.current = new AbortController();

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history, stream: true }),
        signal: abortRef.current.signal,
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.details || err.error || 'API error');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullContent = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6).trim();
              if (data === '[DONE]') break;
              try {
                const parsed = JSON.parse(data);
                if (parsed.content) {
                  fullContent += parsed.content;
                  setMessages(prev => prev.map(m =>
                    m.id === assistantId ? { ...m, content: fullContent, streaming: true } : m
                  ));
                }
              } catch { /* skip */ }
            }
          }
        }
      }

      setMessages(prev => prev.map(m =>
        m.id === assistantId ? { ...m, content: fullContent, streaming: false, model: 'llama-3.3-70b-versatile' } : m
      ));
      setModelInfo(prev => ({ ...prev, tokensOut: prev.tokensOut + Math.floor(fullContent.length / 4) }));

    } catch (err: unknown) {
      if ((err as Error).name === 'AbortError') return;
      const errorMsg = err instanceof Error ? err.message : 'Unknown error';
      setMessages(prev => prev.map(m =>
        m.id === assistantId ? {
          ...m, content: `⚠️ **Connection Error**\n\n${errorMsg}\n\nPlease check your API connection and try again.`,
          streaming: false, error: true
        } : m
      ));
    } finally {
      setLoading(false);
      abortRef.current = null;
      inputRef.current?.focus();
    }
  }, [loading, messages]);

  const stopStreaming = () => {
    abortRef.current?.abort();
    setLoading(false);
    setMessages(prev => prev.map(m => m.streaming ? { ...m, streaming: false } : m));
  };

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 120px)', gap: 24 }}>
      
      {/* Left panel - Pre-generated insights & Prompts */}
      <div style={{
        width: 320, flexShrink: 0,
        display: 'flex', flexDirection: 'column', gap: 24,
      }}>
        {/* Model info */}
        <div className="card" style={{ padding: '20px' }}>
          <div style={{ fontSize: 11, color: '#64748b', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: 16, fontWeight: 700 }}>
            Model Status
          </div>
          {[
            { k: 'Engine', v: 'Groq Cloud', color: '#10b981' },
            { k: 'Model', v: 'LLaMA 3.3 70B', color: '#0f172a' },
            { k: 'Context', v: '128K tokens', color: '#3b82f6' },
            { k: 'Latency', v: '< 500ms TTFT', color: '#7c3aed' },
          ].map(({ k, v, color }) => (
            <div key={k} style={{
              display: 'flex', justifyContent: 'space-between', padding: '8px 0',
              borderBottom: '1px solid #f1f5f9', fontSize: 13,
            }}>
              <span style={{ color: '#64748b' }}>{k}</span>
              <span style={{ color, fontWeight: 600 }}>{v}</span>
            </div>
          ))}
        </div>

        {/* Pre-generated insights */}
        <div className="card" style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: 11, color: '#64748b', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: 4, fontWeight: 700 }}>
            Auto Insights
          </div>
          {AI_INSIGHTS.map((insight, i) => (
            <div
              key={insight.id}
              onClick={() => { setActiveInsight(i); sendMessage(insight.title); }}
              style={{
                padding: '16px', borderRadius: 12, cursor: 'pointer',
                background: activeInsight === i ? '#f5f3ff' : '#ffffff',
                border: activeInsight === i ? '1px solid #7c3aed' : '1px solid #e2e8f0',
                transition: 'all 0.2s', boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
              }}
            >
              <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>
                <span className={`badge badge-${insight.severity === 'critical' ? 'red' : insight.severity === 'high' ? 'amber' : 'blue'}`}>
                  {insight.severity}
                </span>
                <span style={{ fontSize: 11, color: '#64748b', fontWeight: 500 }}>{insight.category}</span>
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a', lineHeight: 1.4, marginBottom: 6 }}>
                {insight.title}
              </div>
              <div style={{ fontSize: 11, color: '#94a3b8' }}>
                {insight.confidence.toFixed(1)}% confidence · {formatTimeAgo(insight.timestamp)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        
        {/* Header */}
        <div style={{ 
          padding: '24px 32px', borderBottom: '1px solid #e2e8f0',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 
        }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', marginBottom: 4 }}>
              Insight Inbox
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="status-dot online" style={{ width: 6, height: 6 }} />
              <span style={{ fontSize: 12, color: '#10b981', fontWeight: 600 }}>Groq Live</span>
              <span style={{ color: '#cbd5e1' }}>|</span>
              <span style={{ fontSize: 12, color: '#64748b' }}>{modelInfo.tokensOut.toLocaleString()} tokens out</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            {loading && (
              <button onClick={stopStreaming} className="btn-secondary" style={{ color: '#ef4444', borderColor: '#fca5a5' }}>
                ⏹ Stop
              </button>
            )}
            <button onClick={() => setMessages([messages[0]])} className="btn-secondary">
              Clear Chat
            </button>
          </div>
        </div>

        {/* Messages */}
        <div style={{
          flex: 1, overflowY: 'auto', padding: '32px',
          display: 'flex', flexDirection: 'column', gap: 24,
        }}>
          {messages.map(msg => (
            <div key={msg.id} style={{
              display: 'flex',
              flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
              gap: 16, alignItems: 'flex-start',
            }}>
              {/* Avatar */}
              <div style={{
                width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
                background: msg.role === 'user'
                  ? 'linear-gradient(135deg, #3b82f6, #a855f7)'
                  : msg.error
                    ? '#fef2f2'
                    : 'linear-gradient(135deg, #7c3aed, #6366f1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: msg.role === 'user' ? 14 : 18, fontWeight: 700, color: msg.error ? '#dc2626' : 'white',
                border: msg.error ? '1px solid #fecaca' : 'none',
                boxShadow: msg.role === 'assistant' && !msg.error ? '0 4px 12px rgba(124, 58, 237, 0.2)' : 'none',
              }}>
                {msg.role === 'user' ? 'AM' : msg.error ? '⚠' : '∞'}
              </div>

              {/* Bubble */}
              <div style={{
                flex: 1,
                maxWidth: msg.role === 'user' ? '70%' : '85%',
                minWidth: 0,
              }}>
                <div style={{
                  padding: '20px 24px', 
                  borderRadius: msg.role === 'user' ? '20px 4px 20px 20px' : '4px 20px 20px 20px',
                  background: msg.role === 'user' ? '#7c3aed' : msg.error ? '#fef2f2' : '#f8fafc',
                  border: msg.role === 'user' ? 'none' : msg.error ? '1px solid #fecaca' : '1px solid #e2e8f0',
                  color: msg.role === 'user' ? 'white' : '#0f172a',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                }}>
                  {msg.role === 'user' ? (
                    <p style={{ fontSize: 15, margin: 0, lineHeight: 1.6 }}>{msg.content}</p>
                  ) : msg.content === '' && msg.streaming ? (
                    <ThinkingDots />
                  ) : (
                    <MarkdownContent content={msg.content} />
                  )}

                  {msg.streaming && msg.content && (
                    <span style={{
                      display: 'inline-block', width: 2, height: 16, background: '#7c3aed',
                      marginLeft: 4, animation: 'blink 0.8s step-end infinite',
                      verticalAlign: 'text-bottom',
                    }} />
                  )}
                </div>

                {/* Meta row */}
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 12, marginTop: 8, paddingLeft: 4,
                  flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
                }}>
                  <span style={{ fontSize: 11, color: '#94a3b8' }}>
                    {formatTimeAgo(msg.timestamp.toISOString())}
                  </span>
                  {msg.model && (
                    <span style={{
                      fontSize: 10, color: '#6366f1', fontWeight: 600,
                      padding: '2px 8px', borderRadius: 4,
                      background: '#f5f3ff', border: '1px solid #ddd6fe'
                    }}>⚡ Groq</span>
                  )}
                  {msg.role === 'assistant' && !msg.streaming && msg.content && (
                    <button
                      onClick={() => navigator.clipboard.writeText(msg.content)}
                      style={{
                        fontSize: 12, color: '#64748b', background: 'none', border: 'none',
                        cursor: 'pointer', padding: '2px', display: 'flex', alignItems: 'center'
                      }}
                      title="Copy response"
                    >📋</button>
                  )}
                </div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div style={{ padding: '24px 32px', borderTop: '1px solid #e2e8f0', background: '#f8fafc' }}>
          
          {messages.length <= 1 && (
            <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
              {SUGGESTED_QUERIES.slice(0, 3).map(q => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  disabled={loading}
                  style={{
                    padding: '8px 16px', borderRadius: 999, fontSize: 13, fontWeight: 500,
                    background: '#ffffff', border: '1px solid #cbd5e1',
                    color: '#475569', cursor: 'pointer', transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = '#7c3aed'; e.currentTarget.style.color = '#7c3aed'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = '#cbd5e1'; e.currentTarget.style.color = '#475569'; }}
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <input
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), sendMessage(input))}
                placeholder="Ask anything..."
                disabled={loading}
                style={{
                  width: '100%', height: 56, padding: '0 24px',
                  background: '#ffffff',
                  border: `1px solid ${loading ? '#a78bfa' : '#cbd5e1'}`,
                  borderRadius: 999, color: '#0f172a', fontSize: 15,
                  outline: 'none', transition: 'all 0.2s',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
                }}
                onFocus={e => e.target.style.borderColor = '#7c3aed'}
                onBlur={e => e.target.style.borderColor = loading ? '#a78bfa' : '#cbd5e1'}
              />
              <kbd style={{
                position: 'absolute', right: 20, top: '50%', transform: 'translateY(-50%)',
                padding: '4px 8px', borderRadius: 6, fontSize: 11, fontWeight: 600,
                background: '#f1f5f9', border: '1px solid #e2e8f0', color: '#64748b',
              }}>↵ Enter</kbd>
            </div>
            <button
              onClick={() => loading ? stopStreaming() : sendMessage(input)}
              className="btn-primary"
              style={{
                width: 56, height: 56, borderRadius: '50%', padding: 0,
                background: loading ? '#fef2f2' : input.trim() ? 'linear-gradient(135deg, #7c3aed, #6366f1)' : '#f1f5f9',
                color: loading ? '#ef4444' : input.trim() ? 'white' : '#94a3b8',
                boxShadow: input.trim() && !loading ? '0 4px 12px rgba(124, 58, 237, 0.3)' : 'none',
                cursor: !input.trim() && !loading ? 'not-allowed' : 'pointer',
              }}
            >
              {loading ? '⏹' : '↑'}
            </button>
          </div>
        </div>

      </div>

      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-4px); }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>
    </div>
  );
}

import { useState } from 'react';
import { sound } from '../../../utils/soundEngine';
import { MCP_TOOLS } from '../../../data/portfolioData';
import { Cpu, Terminal, Play, CheckCircle, Network, Layers, Sparkles } from 'lucide-react';

export default function AIFoundryChamber({ onExit }) {
  const [activeTool, setActiveTool] = useState(MCP_TOOLS[0]);
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionResult, setExecutionResult] = useState(MCP_TOOLS[0].sampleOutput);
  const [activeTab, setActiveTab] = useState('runner');

  const handleExecute = () => {
    sound.playClick();
    setIsExecuting(true);
    setExecutionResult(null);

    setTimeout(() => {
      sound.playSuccess();
      setIsExecuting(false);
      setExecutionResult({
        ...activeTool.sampleOutput,
        timestamp: new Date().toISOString(),
        executionLatencyMs: Math.floor(65 + Math.random() * 45)
      });
    }, 700);
  };

  return (
    <div className="chamber-viewport-overlay">
      {/* Header Bar */}
      <div className="chamber-header-bar">
        <div className="chamber-title-wrap">
          <span className="chamber-badge" style={{ color: 'var(--emerald)' }}>
            <Cpu size={14} />
            <span>AI AGENTS // MODEL CONTEXT PROTOCOL (MCP) & HIGH-THROUGHPUT PROXY</span>
          </span>
          <h1 className="chamber-main-heading">Autonomous AI Agents & MCP Execution Lab</h1>
        </div>
        <button
          className="chamber-exit-btn"
          onClick={() => {
            sound.playWarpTransition();
            onExit();
          }}
        >
          <span>FLY OUT TO CITY [ESC]</span>
        </button>
      </div>

      <div className="chamber-body">
        {/* Intro Banner */}
        <div className="chamber-card" style={{ borderLeft: '3px solid var(--emerald)' }}>
          <p style={{ color: 'var(--text-main)', fontSize: '14px', lineHeight: 1.6 }}>
            Pioneering the <strong>Model Context Protocol (MCP)</strong> open ecosystem. Author of official tools 
            connecting LLM reasoning loops to GIS vector map styling (<strong>maplibre_mcp</strong>) and dynamic design tokens 
            (<strong>material-3-mcp-plugin</strong>), alongside resilient multi-provider LLM failover proxies routing 
            <strong>1.7 Billion tokens/month</strong> across free and enterprise model tiers.
          </p>
        </div>

        {/* 2-Column Grid */}
        <div className="chamber-panel-grid">
          {/* Left Panel: MCP Tool Selector & Execution */}
          <div className="chamber-card">
            <div className="card-title">
              <Terminal size={18} color="var(--emerald)" />
              <span>Select Active Model Context Protocol Tool</span>
            </div>

            {/* Tool Selection Tabs */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {MCP_TOOLS.map(tool => (
                <button
                  key={tool.id}
                  onClick={() => {
                    sound.playClick();
                    setActiveTool(tool);
                    setExecutionResult(tool.sampleOutput);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    background: activeTool.id === tool.id ? 'rgba(0, 230, 118, 0.15)' : 'rgba(0, 0, 0, 0.35)',
                    border: `1px solid ${activeTool.id === tool.id ? 'var(--emerald)' : 'var(--border-subtle)'}`,
                    borderRadius: '6px',
                    color: 'var(--text-main)',
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '13px', color: activeTool.id === tool.id ? 'var(--emerald)' : 'var(--text-main)' }}>
                      {tool.name}
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--cyan)' }}>
                      tool: {tool.tool}
                    </div>
                  </div>
                  <span style={{ fontSize: '10px', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
                    {tool.domain}
                  </span>
                </button>
              ))}
            </div>

            {/* Tool Description & Payload */}
            <div style={{ marginTop: '12px' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                {activeTool.desc}
              </div>
              <div className="terminal-block">
                <div><span className="line-comment">// Agent Request Payload (JSON-RPC 2.0)</span></div>
                <div><span className="line-key">mcp_method:</span> <span className="line-val">"tools/call"</span></div>
                <div><span className="line-key">tool_name:</span> <span className="line-val">"{activeTool.tool}"</span></div>
                <div><span className="line-key">arguments:</span> <span className="line-val">{JSON.stringify(activeTool.sampleParams, null, 2)}</span></div>
              </div>
            </div>

            {/* Execute Button */}
            <button
              onClick={handleExecute}
              disabled={isExecuting}
              style={{
                marginTop: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                background: isExecuting ? 'rgba(0, 230, 118, 0.2)' : 'var(--emerald)',
                color: 'var(--bg-void)',
                border: 'none',
                padding: '12px 20px',
                borderRadius: '6px',
                fontFamily: 'var(--font-mono)',
                fontSize: '13px',
                fontWeight: 800,
                cursor: isExecuting ? 'not-allowed' : 'pointer',
                boxShadow: '0 0 20px var(--emerald-glow)'
              }}
            >
              <Play size={15} fill="currentColor" />
              <span>{isExecuting ? 'EXECUTING MCP TOOL VIA AGENT...' : `EXECUTE ${activeTool.tool.toUpperCase()}`}</span>
            </button>
          </div>

          {/* Right Panel: Execution Result & Proxy Architecture */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="chamber-card">
              <div className="card-title">
                <CheckCircle size={18} color="var(--emerald)" />
                <span>Live MCP JSON-RPC Output</span>
              </div>
              <div className="terminal-block" style={{ minHeight: '180px' }}>
                <div><span className="line-comment">// MCP Protocol Response Schema</span></div>
                {isExecuting ? (
                  <div style={{ color: 'var(--cyan)', padding: '20px 0' }}>
                    Agent reasoning loop in progress... resolving external schema...
                  </div>
                ) : (
                  <pre style={{ margin: 0, fontFamily: 'inherit', color: 'var(--cyan)' }}>
                    {JSON.stringify(executionResult, null, 2)}
                  </pre>
                )}
              </div>
            </div>

            <div className="chamber-card">
              <div className="card-title">
                <Network size={18} color="var(--cyan)" />
                <span>Multi-Provider LLM Proxy Network</span>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                Intelligent load balancing and token bucket routing across Gemini Flash, Groq Llama, DeepSeek,
                and Mistral. When upstream latency spikes past 800ms, the proxy seamlessly fails over to the next
                warm provider without dropping the active stream connection.
              </p>
              <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                <span style={{ background: 'rgba(0, 242, 254, 0.1)', border: '1px solid var(--border-cyan)', padding: '4px 10px', borderRadius: '4px', fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--cyan)' }}>
                  1.7B Tokens / Mo
                </span>
                <span style={{ background: 'rgba(0, 230, 118, 0.1)', border: '1px solid var(--border-subtle)', padding: '4px 10px', borderRadius: '4px', fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--emerald)' }}>
                  142ms Avg TTFT
                </span>
                <span style={{ background: 'rgba(255, 179, 0, 0.1)', border: '1px solid var(--border-subtle)', padding: '4px 10px', borderRadius: '4px', fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--amber)' }}>
                  99.98% Uptime
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

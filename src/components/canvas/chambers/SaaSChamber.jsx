import { useState } from 'react';
import { sound } from '../../../utils/soundEngine';
import { Server, Database, ShieldAlert, CheckCircle2, Lock, ArrowRight, RefreshCw } from 'lucide-react';

export default function SaaSChamber({ onExit }) {
  const [selectedTenant, setSelectedTenant] = useState('tenant_storm_01');
  const [attackSimState, setAttackSimState] = useState(null); // null, 'testing', 'blocked'
  const [activeTab, setActiveTab] = useState('isolation');

  const tenants = [
    { id: 'tenant_storm_01', name: 'StormCom Enterprise', schema: 'schema_storm01', db: 'PostgreSQL_16_Cluster_A', activeUsers: 1420 },
    { id: 'tenant_allora_02', name: 'Allora Fashion BD', schema: 'schema_allora02', db: 'PostgreSQL_16_Cluster_B', activeUsers: 840 },
    { id: 'tenant_pos_03', name: 'QuickPOS Micro-SaaS', schema: 'schema_qpos03', db: 'PostgreSQL_16_Cluster_A', activeUsers: 310 }
  ];

  const currentTenant = tenants.find(t => t.id === selectedTenant);

  const runPenetrationTest = () => {
    sound.playGlitch();
    setAttackSimState('testing');

    setTimeout(() => {
      sound.playMechanicalClick();
      setAttackSimState('blocked');
    }, 700);
  };

  return (
    <div className="chamber-viewport-overlay">
      {/* Header Bar */}
      <div className="chamber-header-bar">
        <div className="chamber-title-wrap">
          <span className="chamber-badge" style={{ color: 'var(--azure)' }}>
            <Server size={14} />
            <span>ARCHITECTURE // LARAVEL 12 + POSTGRESQL MULTI-TENANCY CLUSTER</span>
          </span>
          <h1 className="chamber-main-heading">Multi-Tenant Cloud Server Rack & Ledger Chamber</h1>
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
        <div className="chamber-card" style={{ borderLeft: '3px solid var(--azure)' }}>
          <p style={{ color: 'var(--text-main)', fontSize: '14px', lineHeight: 1.6 }}>
            Architecting enterprise multi-tenant systems (<strong>StormCom</strong>, <strong>Mini-SaaS POS Backend</strong>) 
            with zero cross-tenant data leakage. Utilizing dynamic connection routing, <code>X-Tenant-ID</code> token validation,
            transactional inventory ledgers, and atomic row-level security.
          </p>
        </div>

        {/* 2-Column Grid */}
        <div className="chamber-panel-grid">
          {/* Left Panel: Tenant Boundary Router */}
          <div className="chamber-card">
            <div className="card-title">
              <Database size={18} color="var(--azure)" />
              <span>Tenant Boundary & Connection Resolver</span>
            </div>
            <div className="card-subtitle">Select active tenant to inspect isolated database routing:</div>

            {/* Tenant Selector Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {tenants.map(t => (
                <button
                  key={t.id}
                  onClick={() => {
                    sound.playClick();
                    setSelectedTenant(t.id);
                    setAttackSimState(null);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    background: selectedTenant === t.id ? 'rgba(79, 172, 254, 0.15)' : 'rgba(0, 0, 0, 0.35)',
                    border: `1px solid ${selectedTenant === t.id ? 'var(--azure)' : 'var(--border-subtle)'}`,
                    borderRadius: '6px',
                    color: 'var(--text-main)',
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '13px', color: selectedTenant === t.id ? 'var(--azure)' : 'var(--text-main)' }}>
                      {t.name}
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-dim)' }}>
                      TENANT_ID: {t.id}
                    </div>
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--cyan)' }}>
                    {t.activeUsers} Active Conns
                  </div>
                </button>
              ))}
            </div>

            {/* Resolved Connection Telemetry */}
            <div className="terminal-block" style={{ marginTop: '12px' }}>
              <div><span className="line-comment">// Resolved Connection Descriptor</span></div>
              <div><span className="line-key">HTTP_HEADER:</span> <span className="line-val">X-Tenant-ID: {currentTenant.id}</span></div>
              <div><span className="line-key">AUTH_CONTEXT:</span> <span className="line-val">Sanctum::TokenValidated(tenant_scope)</span></div>
              <div><span className="line-key">SCHEMA_RESOLVED:</span> <span className="line-highlight">{currentTenant.schema}</span></div>
              <div><span className="line-key">CLUSTER_NODE:</span> <span className="line-val">{currentTenant.db}</span></div>
              <div><span className="line-key">TRANSACTION_ISOLATION:</span> <span className="line-val">READ COMMITTED + ROW-LOCK</span></div>
            </div>

            {/* Attack Simulation Trigger */}
            <button
              onClick={runPenetrationTest}
              style={{
                marginTop: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                background: attackSimState === 'blocked' ? 'rgba(255, 51, 102, 0.15)' : 'rgba(255, 179, 0, 0.15)',
                border: `1px solid ${attackSimState === 'blocked' ? 'var(--red)' : 'var(--amber)'}`,
                color: attackSimState === 'blocked' ? '#ff4d79' : 'var(--amber)',
                padding: '12px',
                borderRadius: '6px',
                fontFamily: 'var(--font-mono)',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              {attackSimState === 'testing' ? (
                <>
                  <RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} />
                  <span>SIMULATING CROSS-TENANT INJECTION ATTACK...</span>
                </>
              ) : (
                <>
                  <ShieldAlert size={15} />
                  <span>SIMULATE CROSS-TENANT DATA BREACH ATTEMPT</span>
                </>
              )}
            </button>

            {attackSimState === 'blocked' && (
              <div style={{
                background: 'rgba(255, 51, 102, 0.1)',
                border: '1px solid rgba(255, 51, 102, 0.4)',
                borderRadius: '6px',
                padding: '12px',
                marginTop: '10px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ff4d79', fontWeight: 700, fontSize: '13px' }}>
                  <Lock size={15} />
                  <span>403 FORBIDDEN: TENANT ISOLATION BREACH PREVENTED</span>
                </div>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px', fontFamily: 'var(--font-mono)' }}>
                  TenantBoundaryMiddleware intercepted mismatched token claims. Request rejected before database query compilation. Incident logged to central audit trail.
                </p>
              </div>
            )}
          </div>

          {/* Right Panel: Transactional Inventory Journal */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="chamber-card">
              <div className="card-title">
                <CheckCircle2 size={18} color="var(--emerald)" />
                <span>Idempotent Double-Entry Inventory Journal</span>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                Financial-grade inventory mutation ledger. Stock deductions never use simple <code>quantity = quantity - 1</code>;
                every item state change commits an immutable journal entry:
              </p>
              <div className="terminal-block">
                <div><span className="line-comment">// Immutable Inventory Journal Stream ({currentTenant.name})</span></div>
                <div><span className="line-key">[JRN-89410]</span> SKU: PRD-9042 <span className="line-val">TYPE: SALE_DEDUCTION</span> <span className="line-highlight">-2 UNITS</span></div>
                <div><span className="line-comment">  &gt; IDEMPOTENCY_KEY: 9f8a2b4e-128c-40ad</span></div>
                <div><span className="line-comment">  &gt; PREV_BALANCE: 48 // NEW_BALANCE: 46</span></div>
                <div><span className="line-key">[JRN-89411]</span> SKU: PRD-1102 <span className="line-val">TYPE: RESTOCK_INBOUND</span> <span className="line-highlight">+100 UNITS</span></div>
                <div><span className="line-comment">  &gt; WAREHOUSE_ZONE: DHK-CENTRAL-01</span></div>
                <div><span className="line-key">[JRN-89412]</span> SKU: PRD-9042 <span className="line-val">TYPE: AUDIT_LOCK</span> <span className="line-val">STATUS: VERIFIED_ZERO_DRIFT</span></div>
              </div>
            </div>

            <div className="chamber-card">
              <div className="card-title">
                <Server size={18} color="var(--cyan)" />
                <span>Laravel 12 Sanctum & Microservice Gateway</span>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                Central API Gateway orchestrating authentication, rate-limiting (Redis token bucket), and routing requests
                across discrete inventory, payment, and order dispatch microservices.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

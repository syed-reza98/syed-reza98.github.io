import { useState } from 'react';
import { sound } from '../../../utils/soundEngine';
import { ISO_8583_PACKET_SPEC } from '../../../data/portfolioData';
import { ShieldCheck, Binary, Send, CheckCircle2, AlertTriangle, RefreshCw, Terminal } from 'lucide-react';

export default function FinTechChamber({ onExit }) {
  const [selectedMti, setSelectedMti] = useState('0200');
  const [packetFields, setPacketFields] = useState(ISO_8583_PACKET_SPEC);
  const [isTransmitting, setIsTransmitting] = useState(false);
  const [transmissionLog, setTransmissionLog] = useState({
    status: 'IDLE',
    authCode: 'AUTH-942817',
    latencyMs: 42,
    macHash: 'SHA256: 8F2A9B...4C1E'
  });

  const handleMtiChange = (mti) => {
    sound.playClick();
    setSelectedMti(mti);
    setPacketFields(prev => prev.map(f => f.field === 'MTI' ? { ...f, value: mti } : f));
  };

  const handleFieldChange = (fieldKey, newVal) => {
    sound.playKeypress();
    setPacketFields(prev => prev.map(f => f.field === fieldKey ? { ...f, value: newVal } : f));
  };

  const handleTransmit = () => {
    sound.playTransmit();
    setIsTransmitting(true);
    setTransmissionLog(prev => ({ ...prev, status: 'TRANSMITTING...' }));

    setTimeout(() => {
      sound.playSuccess();
      setIsTransmitting(false);
      setTransmissionLog({
        status: 'APPROVED (00)',
        authCode: `AUTH-${Math.floor(100000 + Math.random() * 900000)}`,
        latencyMs: Math.floor(35 + Math.random() * 20),
        macHash: `SHA256: ${Math.random().toString(36).substring(2, 8).toUpperCase()}...${Math.random().toString(36).substring(2, 6).toUpperCase()}`
      });
    }, 600);
  };

  return (
    <div className="chamber-viewport-overlay">
      {/* Header Bar */}
      <div className="chamber-header-bar">
        <div className="chamber-title-wrap">
          <span className="chamber-badge">
            <ShieldCheck size={14} />
            <span>SEC_CLEARANCE: LEVEL-4 // ISO-8583:1987 INTERCHANGE SPEC</span>
          </span>
          <h1 className="chamber-main-heading">FinTech Vault & Banking Switch</h1>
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
        <div className="chamber-card" style={{ borderLeft: '3px solid var(--cyan)' }}>
          <p style={{ color: 'var(--text-main)', fontSize: '14px', lineHeight: 1.6 }}>
            Direct engineering experience building high-resilience financial transaction switches, ATM NDC
            electronic-journal extraction pipelines, and automated reconciliation engines. Zero tolerance for
            floating-point math or message drift.
          </p>
        </div>

        {/* 2-Column Grid */}
        <div className="chamber-panel-grid">
          {/* Left Panel: Packet Assembler */}
          <div className="chamber-card">
            <div className="card-title">
              <Binary size={18} color="var(--cyan)" />
              <span>ISO-8583 Packet Assembler & Bitmap Decoder</span>
            </div>
            <div className="card-subtitle">Select MTI and configure primary transaction bitmap fields:</div>

            {/* MTI Selector */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {[
                { mti: '0100', label: '0100 (Authorization Request)' },
                { mti: '0200', label: '0200 (Financial Purchase)' },
                { mti: '0800', label: '0800 (Network Echo/Sign-On)' }
              ].map(item => (
                <button
                  key={item.mti}
                  onClick={() => handleMtiChange(item.mti)}
                  style={{
                    background: selectedMti === item.mti ? 'rgba(0, 242, 254, 0.18)' : 'rgba(255, 255, 255, 0.05)',
                    border: `1px solid ${selectedMti === item.mti ? 'var(--cyan)' : 'var(--border-subtle)'}`,
                    color: selectedMti === item.mti ? 'var(--cyan)' : 'var(--text-muted)',
                    padding: '6px 12px',
                    borderRadius: '4px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Field Table */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '8px' }}>
              {packetFields.map(field => (
                <div
                  key={field.field}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: 'rgba(0, 0, 0, 0.4)',
                    padding: '8px 12px',
                    borderRadius: '4px',
                    border: '1px solid var(--border-subtle)'
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--cyan)', fontSize: '12px', fontWeight: 700 }}>
                        {field.field}
                      </span>
                      <span style={{ fontSize: '12px', color: 'var(--text-main)', fontWeight: 600 }}>
                        {field.name}
                      </span>
                    </div>
                    <span style={{ fontSize: '11px', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
                      {field.desc}
                    </span>
                  </div>
                  <input
                    type="text"
                    value={field.value}
                    onChange={(e) => handleFieldChange(field.field, e.target.value)}
                    style={{
                      background: 'rgba(0, 242, 254, 0.06)',
                      border: '1px solid var(--border-cyan)',
                      color: 'var(--cyan)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '12px',
                      padding: '4px 8px',
                      borderRadius: '3px',
                      width: '140px',
                      textAlign: 'right'
                    }}
                  />
                </div>
              ))}
            </div>

            {/* Transmit Action */}
            <button
              onClick={handleTransmit}
              disabled={isTransmitting}
              style={{
                marginTop: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                background: isTransmitting ? 'rgba(0, 242, 254, 0.2)' : 'var(--cyan)',
                color: 'var(--bg-void)',
                border: 'none',
                padding: '12px 20px',
                borderRadius: '6px',
                fontFamily: 'var(--font-mono)',
                fontSize: '13px',
                fontWeight: 800,
                cursor: isTransmitting ? 'not-allowed' : 'pointer',
                boxShadow: '0 0 20px var(--cyan-glow)'
              }}
            >
              {isTransmitting ? (
                <>
                  <RefreshCw size={15} style={{ animation: 'spin 1s linear infinite' }} />
                  <span>TRANSMITTING OVER SWITCHBOARD...</span>
                </>
              ) : (
                <>
                  <Send size={15} />
                  <span>TRANSMIT PACKET OVER SWITCH (0200)</span>
                </>
              )}
            </button>
          </div>

          {/* Right Panel: Switchboard Telemetry & Electronic Journal */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="chamber-card">
              <div className="card-title">
                <Terminal size={18} color="var(--amber)" />
                <span>Live Switchboard Transmission Response</span>
              </div>
              <div className="terminal-block">
                <div><span className="line-comment">// ISO-8583:1987 TCP/IP Switch Response Frame</span></div>
                <div><span className="line-key">STATUS:</span> <span className={transmissionLog.status.includes('APPROVED') ? 'line-highlight' : 'line-val'}>{transmissionLog.status}</span></div>
                <div><span className="line-key">AUTH_CODE:</span> <span className="line-val">{transmissionLog.authCode}</span></div>
                <div><span className="line-key">LATENCY_RTT:</span> <span className="line-val">{transmissionLog.latencyMs} ms</span></div>
                <div><span className="line-key">MAC_SIGNATURE:</span> <span className="line-val">{transmissionLog.macHash}</span></div>
                <div><span className="line-key">ENCRYPTION:</span> <span className="line-val">DUKPT / 3DES (PinBlock ISO-0)</span></div>
                <div><span className="line-key">SETTLEMENT_DEST:</span> <span className="line-val">NETWORLD_CENTRAL_CLEARING</span></div>
              </div>
            </div>

            <div className="chamber-card">
              <div className="card-title">
                <CheckCircle2 size={18} color="var(--emerald)" />
                <span>ATM NDC Electronic-Journal Extraction Engine</span>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                Production-grade stream parsers decoding raw binary and ASCII transaction logs extracted directly from
                ATM NDC/DDC disk partitions:
              </p>
              <div className="terminal-block">
                <div><span className="line-comment">04:12:08 ATM042 &gt; STATE_CHANGE: CARD_INSERTED (TRACK2_OK)</span></div>
                <div><span className="line-comment">04:12:09 ATM042 &gt; PIN_ENTERED: 4 DIGITS ENCRYPTED (ISO_FORMAT_0)</span></div>
                <div><span className="line-comment">04:12:10 ATM042 &gt; TX_REQ: BDT 1,500.00 FROM SAVINGS (ACCT: ***9412)</span></div>
                <div><span className="line-highlight">04:12:11 HOST &gt; APPROVED: AUTH 942817 DISPENSE CASSETTE 1 (3x500)</span></div>
                <div><span className="line-comment">04:12:13 ATM042 &gt; NOTES_TAKEN // EJ_RECORD_COMMITTED_TO_SQL</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

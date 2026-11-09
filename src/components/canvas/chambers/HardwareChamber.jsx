import { useState } from 'react';
import { sound } from '../../../utils/soundEngine';
import { HARDWARE_REGISTERS } from '../../../data/portfolioData';
import { Terminal, Cpu, Zap, Printer, CreditCard, RefreshCw, Layers } from 'lucide-react';

export default function HardwareChamber({ onExit }) {
  const [registers, setRegisters] = useState(HARDWARE_REGISTERS);
  const [selectedReg, setSelectedReg] = useState(HARDWARE_REGISTERS[0]);
  const [lastInterrupt, setLastInterrupt] = useState('IRQ_4 (KEYPAD_PRESS)');
  const [thermalBufferLines, setThermalBufferLines] = useState([
    '================================',
    '       NETWORLD TERMINAL        ',
    '       DHAKA - POS #0042        ',
    '================================',
    'DATE: 2026-11-06  TIME: 05:30:12',
    'CARD: ************4210  (VISA)  ',
    'AUTH: 942817      REF: 048291   ',
    'TOTAL AMOUNT:      BDT 1,500.00 ',
    '================================',
    '      TRANSACTION APPROVED      ',
    '================================'
  ]);

  const triggerInterrupt = (irqType) => {
    sound.playClick();
    setLastInterrupt(irqType);

    if (irqType === 'IRQ_4') {
      sound.playKeypress();
      setRegisters(prev => prev.map(r => r.reg === 'REG_KYBD_STATUS' ? {
        ...r,
        hex: '0x00000001',
        state: 'KEY_PRESSED (ENTER)'
      } : r));
    } else if (irqType === 'IRQ_7') {
      sound.playHover();
      setRegisters(prev => prev.map(r => r.reg === 'REG_MAG_TRACK2' ? {
        ...r,
        hex: `0x${Math.floor(10000000 + Math.random() * 90000000).toString(16).toUpperCase()}******4210`,
        state: 'PARSED_OK (TRACK2_SYNC)'
      } : r));
    } else if (irqType === 'DMA_2') {
      sound.playThruster();
      setRegisters(prev => prev.map(r => r.reg === 'REG_PRN_THERMAL' ? {
        ...r,
        hex: '0x0000FFFF',
        state: 'DMA_TRANSFER_ACTIVE (384 dots)'
      } : r));
      setTimeout(() => {
        setRegisters(prev => prev.map(r => r.reg === 'REG_PRN_THERMAL' ? {
          ...r,
          hex: '0x00000000',
          state: 'BUFFER_IDLE (PRINT_COMPLETE)'
        } : r));
      }, 800);
    }
  };

  return (
    <div className="chamber-viewport-overlay">
      {/* Header Bar */}
      <div className="chamber-header-bar">
        <div className="chamber-title-wrap">
          <span className="chamber-badge" style={{ color: 'var(--amber)' }}>
            <Terminal size={14} />
            <span>EMBEDDED C // SR600MINI HARDWARE POS FIRMWARE & INTERRUPT BUS</span>
          </span>
          <h1 className="chamber-main-heading">Embedded C Hardware Workbench & Memory Inspector</h1>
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
        <div className="chamber-card" style={{ borderLeft: '3px solid var(--amber)' }}>
          <p style={{ color: 'var(--text-main)', fontSize: '14px', lineHeight: 1.6 }}>
            Low-level hardware firmware engineering in C for the <strong>SR600Mini</strong> handheld POS terminal. 
            Writing interrupt-driven device drivers for magnetic card readers (Track 2), 384-dot high-speed thermal printers 
            utilizing Direct Memory Access (DMA), and battery-backed SRAM hardware cryptography modules.
          </p>
        </div>

        {/* 2-Column Grid */}
        <div className="chamber-panel-grid">
          {/* Left Panel: Register Table & Interrupt Controls */}
          <div className="chamber-card">
            <div className="card-title">
              <Cpu size={18} color="var(--amber)" />
              <span>Active Microcontroller Memory Registers</span>
            </div>
            <div className="card-subtitle">Direct memory-mapped I/O registers at base address 0x004A0000:</div>

            {/* Interrupt Buttons */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', margin: '8px 0' }}>
              <button
                onClick={() => triggerInterrupt('IRQ_4')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: 'rgba(255, 179, 0, 0.12)',
                  border: '1px solid var(--amber)',
                  color: 'var(--amber)',
                  padding: '6px 12px',
                  borderRadius: '4px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                <Zap size={13} />
                <span>Trigger IRQ_4 (Keypad)</span>
              </button>

              <button
                onClick={() => triggerInterrupt('IRQ_7')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: 'rgba(0, 242, 254, 0.12)',
                  border: '1px solid var(--border-cyan)',
                  color: 'var(--cyan)',
                  padding: '6px 12px',
                  borderRadius: '4px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                <CreditCard size={13} />
                <span>Trigger IRQ_7 (MagSwipe)</span>
              </button>

              <button
                onClick={() => triggerInterrupt('DMA_2')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: 'rgba(0, 230, 118, 0.12)',
                  border: '1px solid var(--emerald)',
                  color: 'var(--emerald)',
                  padding: '6px 12px',
                  borderRadius: '4px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                <Printer size={13} />
                <span>Trigger DMA_2 (Thermal Print)</span>
              </button>
            </div>

            {/* Register Rows */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '6px' }}>
              {registers.map(reg => (
                <div
                  key={reg.reg}
                  onClick={() => {
                    sound.playHover();
                    setSelectedReg(reg);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    background: selectedReg.reg === reg.reg ? 'rgba(255, 179, 0, 0.12)' : 'rgba(0, 0, 0, 0.4)',
                    border: `1px solid ${selectedReg.reg === reg.reg ? 'var(--amber)' : 'var(--border-subtle)'}`,
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--amber)', fontWeight: 700 }}>
                        {reg.reg}
                      </span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-dim)' }}>
                        {reg.address}
                      </span>
                    </div>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      {reg.desc}
                    </span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--cyan)', fontWeight: 700 }}>
                      {reg.hex}
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--emerald)' }}>
                      {reg.state}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Panel: Thermal Receipt & Firmware Source */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="chamber-card">
              <div className="card-title">
                <Printer size={18} color="var(--cyan)" />
                <span>384-Dot Thermal Print DMA Stream</span>
              </div>
              <div className="terminal-block" style={{ background: '#f5f7f8', color: '#1a1f2c', padding: '16px' }}>
                {thermalBufferLines.map((line, idx) => (
                  <div key={idx} style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 600 }}>
                    {line}
                  </div>
                ))}
              </div>
            </div>

            <div className="chamber-card">
              <div className="card-title">
                <Terminal size={18} color="var(--amber)" />
                <span>Interrupt Service Routine (ISR) Implementation</span>
              </div>
              <div className="terminal-block">
                <div><span className="line-comment">// void __attribute__((interrupt)) isr_keyboard_handler(void)</span></div>
                <div><span className="line-key">void</span> isr_irq4_entry(<span className="line-key">void</span>) &#123;</div>
                <div>  uint32_t status = *REG_KYBD_STATUS;</div>
                <div>  <span className="line-key">if</span> (status &amp; KYBD_ENTER_MASK) &#123;</div>
                <div>    fifo_push(&amp;g_tx_queue, CMD_SUBMIT_TRANSACTION);</div>
                <div>    dma_trigger_channel(DMA_CH_THERMAL_PRINT);</div>
                <div>  &#125;</div>
                <div>  *REG_SYS_ACK = IRQ_ACK_CLEAR; <span className="line-comment">// EOI to interrupt controller</span></div>
                <div>&#125;</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

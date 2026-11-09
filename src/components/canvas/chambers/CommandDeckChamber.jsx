import { useState } from 'react';
import { sound } from '../../../utils/soundEngine';
import { PROFILE } from '../../../data/portfolioData';
import { Radio, Mail, Send, CheckCircle2, MapPin, Globe, ShieldCheck, Terminal } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '../../icons/BrandIcons';

export default function CommandDeckChamber({ onExit }) {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;

    sound.playTransmit();
    setIsSubmitting(true);

    setTimeout(() => {
      sound.playSuccess();
      setIsSubmitting(false);
      setSubmitted(true);
    }, 700);
  };

  const philosophies = [
    {
      title: 'Deterministic Over Heuristic',
      desc: 'When financial ledger balances or enterprise inventory are on the line, systems must be mathematically deterministic. Double-entry accounting, atomic transactions, and strict data isolation are mandatory.'
    },
    {
      title: 'Protocols Over Ephemeral Frameworks',
      desc: 'Frontend frameworks fluctuate, but foundational protocols endure. Deep mastery of ISO-8583, Model Context Protocol (MCP), and REST/RPC architectures guarantees cross-decade longevity.'
    },
    {
      title: 'Open Source As Collective Leverage',
      desc: 'Founding CodeStorm Hub is about empowering developers worldwide through well-documented, reproducible, production-tested architectures.'
    }
  ];

  return (
    <div className="chamber-viewport-overlay">
      {/* Header Bar */}
      <div className="chamber-header-bar">
        <div className="chamber-title-wrap">
          <span className="chamber-badge" style={{ color: '#fff' }}>
            <Radio size={14} color="var(--cyan)" />
            <span>FOUNDER DOSSIER // {PROFILE.coordinates} // DHAKA CENTRAL COMMAND</span>
          </span>
          <h1 className="chamber-main-heading">Architect's Command Deck & Encrypted Dispatch</h1>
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
        {/* Profile Bio Card */}
        <div className="chamber-card" style={{ borderLeft: '3px solid var(--cyan)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--cyan)', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
                <MapPin size={14} />
                <span>{PROFILE.location} // {PROFILE.coordinates}</span>
              </div>
              <h2 style={{ fontSize: '28px', fontWeight: 900, color: 'var(--text-main)', marginTop: '4px' }}>
                {PROFILE.name}
              </h2>
              <div style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: 600 }}>
                {PROFILE.role} &bull; {PROFILE.title}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => sound.playClick()}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid var(--border-subtle)',
                  padding: '8px 14px',
                  borderRadius: '6px',
                  color: 'var(--text-main)',
                  textDecoration: 'none',
                  fontSize: '12px',
                  fontFamily: 'var(--font-mono)'
                }}
              >
                <GithubIcon size={15} />
                <span>GitHub Profile</span>
              </a>

              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => sound.playClick()}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: 'rgba(0, 242, 254, 0.12)',
                  border: '1px solid var(--border-cyan)',
                  padding: '8px 14px',
                  borderRadius: '6px',
                  color: 'var(--cyan)',
                  textDecoration: 'none',
                  fontSize: '12px',
                  fontFamily: 'var(--font-mono)'
                }}
              >
                <LinkedinIcon size={15} />
                <span>LinkedIn</span>
              </a>
            </div>
          </div>
          <p style={{ color: 'var(--text-main)', fontSize: '14px', lineHeight: 1.6, marginTop: '12px' }}>
            {PROFILE.bio}
          </p>
        </div>

        {/* 2-Column Grid: Philosophies & Encrypted Contact Dispatch */}
        <div className="chamber-panel-grid">
          {/* Left Panel: Engineering Philosophies */}
          <div className="chamber-card">
            <div className="card-title">
              <ShieldCheck size={18} color="var(--cyan)" />
              <span>Core Architectural Tenets</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {philosophies.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    background: 'rgba(0, 0, 0, 0.4)',
                    padding: '14px 16px',
                    borderRadius: '6px',
                    borderLeft: '2px solid var(--cyan)'
                  }}
                >
                  <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-main)' }}>
                    {item.title}
                  </h4>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.5, marginTop: '4px' }}>
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Panel: Encrypted Contact Transmission Form */}
          <div className="chamber-card">
            <div className="card-title">
              <Mail size={18} color="var(--cyan)" />
              <span>Encrypted Transmission Dispatch</span>
            </div>
            <div className="card-subtitle">
              Send an encrypted communication directly to <code>{PROFILE.email}</code>:
            </div>

            {submitted ? (
              <div style={{
                background: 'rgba(0, 230, 118, 0.1)',
                border: '1px solid var(--emerald)',
                borderRadius: '8px',
                padding: '24px',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '12px'
              }}>
                <CheckCircle2 size={32} color="var(--emerald)" />
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-main)' }}>
                  TRANSMISSION DISPATCHED TO DHAKA CENTRAL COMMAND
                </h3>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', maxWidth: '400px' }}>
                  Packet encrypted with 4096-bit key and queued for Syed Salman Reza's terminal.
                </p>
                <button
                  onClick={() => {
                    sound.playClick();
                    setSubmitted(false);
                    setFormData({ name: '', email: '', message: '' });
                  }}
                  style={{
                    background: 'transparent',
                    border: '1px solid var(--border-cyan)',
                    color: 'var(--cyan)',
                    padding: '6px 14px',
                    borderRadius: '4px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '11px',
                    cursor: 'pointer'
                  }}
                >
                  TRANSMIT ANOTHER MESSAGE
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', marginBottom: '4px' }}>
                    OPERATOR NAME
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Alex Mercer"
                    value={formData.name}
                    onChange={(e) => {
                      sound.playKeypress();
                      setFormData({ ...formData, name: e.target.value });
                    }}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      background: 'rgba(0, 0, 0, 0.5)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '6px',
                      color: 'var(--text-main)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '13px',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', marginBottom: '4px' }}>
                    RETURN SIGNAL (EMAIL)
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="alex@enterprise.com"
                    value={formData.email}
                    onChange={(e) => {
                      sound.playKeypress();
                      setFormData({ ...formData, email: e.target.value });
                    }}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      background: 'rgba(0, 0, 0, 0.5)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '6px',
                      color: 'var(--text-main)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '13px',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', marginBottom: '4px' }}>
                    TRANSMISSION PAYLOAD (MESSAGE)
                  </label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Discuss high-concurrency architecture, MCP integrations, or advisory roles..."
                    value={formData.message}
                    onChange={(e) => {
                      sound.playKeypress();
                      setFormData({ ...formData, message: e.target.value });
                    }}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      background: 'rgba(0, 0, 0, 0.5)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '6px',
                      color: 'var(--text-main)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '13px',
                      outline: 'none',
                      resize: 'none'
                    }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    background: 'var(--cyan)',
                    color: 'var(--bg-void)',
                    border: 'none',
                    padding: '12px',
                    borderRadius: '6px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '13px',
                    fontWeight: 800,
                    cursor: isSubmitting ? 'not-allowed' : 'pointer',
                    boxShadow: '0 0 20px var(--cyan-glow)'
                  }}
                >
                  <Send size={15} />
                  <span>{isSubmitting ? 'DISPATCHING PACKET...' : 'DISPATCH ENCRYPTED MESSAGE'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect, useRef } from 'react';
import { sound } from '../../utils/soundEngine';
import { PROFILE, SECTORS } from '../../data/portfolioData';
import { Volume2, VolumeX, ShieldCheck, Server, Cpu, Terminal, Layers, Radio } from 'lucide-react';

const ICON_MAP = {
  ShieldCheck: ShieldCheck,
  Server: Server,
  Cpu: Cpu,
  Terminal: Terminal,
  Layers: Layers,
  Radio: Radio
};

export default function CyberHUD({
  nearbySector,
  onEnterChamber,
  dronePosRef,
  droneSpeedRef,
  activeChamber,
  takenShards = [],
  totalShards = 12,
  visitedSectors = [],
  totalSectors = 6,
  elapsedSec = 0,
  won = false,
  onResetRun
}) {
  const [muted, setMuted] = useState(sound.isMuted());
  const droneBlipRef = useRef(null);
  const speedBarRef = useRef(null);

  const toggleSound = () => {
    const newMuteState = sound.toggleMute();
    setMuted(newMuteState);
  };

  // Keyboard shortcut listener: 'KeyE' (Dock/Enter), '1-6' (Teleport), 'KeyR' (Reset)
  useEffect(() => {
    if (activeChamber) return; // Don't trigger during chamber mode

    const handleKeyDown = (e) => {
      if (e.code === 'KeyE' && nearbySector) {
        sound.playWarpTransition();
        onEnterChamber(nearbySector);
      } else if (e.code === 'KeyR') {
        if (onResetRun) onResetRun();
      } else if (['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6'].includes(e.code)) {
        const sectorIndex = parseInt(e.code.replace('Digit', ''), 10) - 1;
        if (SECTORS[sectorIndex]) {
          sound.playWarpTransition();
          onEnterChamber(SECTORS[sectorIndex]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nearbySector, activeChamber, onEnterChamber, onResetRun]);

  // High-performance direct DOM RAF loop for blip and speed without React re-render churn
  useEffect(() => {
    let animId;
    const updateLoop = () => {
      if (dronePosRef && dronePosRef.current && droneBlipRef.current) {
        const [dx, , dz] = dronePosRef.current;
        const normX = ((dx + 60) / 120) * 80 + 10;
        const normY = ((dz + 60) / 120) * 80 + 10;
        droneBlipRef.current.style.left = `${normX}%`;
        droneBlipRef.current.style.top = `${normY}%`;
      }
      if (droneSpeedRef && droneSpeedRef.current !== undefined && speedBarRef.current) {
        const speedPct = Math.round(droneSpeedRef.current * 100);
        speedBarRef.current.style.width = `${speedPct}%`;
      }
      animId = requestAnimationFrame(updateLoop);
    };

    animId = requestAnimationFrame(updateLoop);
    return () => cancelAnimationFrame(animId);
  }, [dronePosRef, droneSpeedRef]);

  const mm = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
  const ss = String(elapsedSec % 60).padStart(2, '0');

  if (activeChamber) {
    // Top-level chamber has its own header and exit controls
    return null;
  }

  return (
    <div className="cyber-hud">
      {/* 1. Top Telemetry Header Bar */}
      <header className="hud-top-bar">
        <div className="hud-brand">
          <div className="pulse-dot"></div>
          <span className="brand-title">THE SPATIAL INFRASTRUCTURE GRID</span>
          <span className="brand-sep">//</span>
          <span className="brand-coords">{PROFILE.coordinates} — DHAKA KERNEL</span>
        </div>

        <div className="hud-top-actions">
          <button
            className={`hud-btn ${!muted ? 'active' : ''}`}
            onClick={toggleSound}
            title={muted ? 'Unmute Audio Synthesizer' : 'Mute Audio Synthesizer'}
          >
            {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            <span>{muted ? 'AUDIO: MUTED' : 'SYNTH: LIVE'}</span>
            <div className={`eq-bars ${muted ? 'muted' : ''}`}>
              <span></span><span></span><span></span><span></span>
            </div>
          </button>
        </div>
      </header>

      {/* 2. Center Proximity Docking Prompt (When near a building) */}
      {nearbySector && (
        <div className="docking-prompt-container">
          <button
            className="docking-pill"
            onClick={() => {
              sound.playWarpTransition();
              onEnterChamber(nearbySector);
            }}
          >
            <span className="key-badge">PRESS [E]</span>
            <span className="prompt-text">ENTER {nearbySector.shortName}</span>
          </button>
          <span className="prompt-desc">{nearbySector.tagline}</span>
        </div>
      )}

      {/* 3. Flight Controls Guide & Speed Gauge (Bottom Left) */}
      <div className="flight-guide-badge">
        <div className="key-group">
          <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>
        </div>
        <span>or Arrows to Drive • <kbd>E</kbd> Enter • <kbd>R</kbd> Reset</span>
        <div className="speed-gauge">
          <span>THRUST:</span>
          <div className="gauge-bar-wrap">
            <div ref={speedBarRef} className="gauge-bar" style={{ width: '0%' }}></div>
          </div>
        </div>
      </div>

      {/* Objective tracker: shards + sectors + timer (Top Left, under bar) */}
      <div className="objective-panel" aria-live="polite">
        <div className="obj-row">
          <span className="obj-ico">◆</span>
          <span>SHARDS {takenShards.length}/{totalShards}</span>
        </div>
        <div className="shard-pips">
          {Array.from({ length: totalShards }).map((_, i) => (
            <span key={i} className={`pip ${takenShards.includes(i) ? 'lit' : ''}`} />
          ))}
        </div>
        <div className="obj-row">
          <span className="obj-ico">◈</span>
          <span>SECTORS {visitedSectors.length}/{totalSectors}</span>
        </div>
        <div className="sector-pips">
          {SECTORS.map((s) => (
            <span
              key={s.id}
              className={`pip ${visitedSectors.includes(s.id) ? 'lit' : ''}`}
              style={visitedSectors.includes(s.id) ? { background: s.color, boxShadow: `0 0 6px ${s.color}` } : {}}
              title={s.name}
            />
          ))}
        </div>
        <div className="obj-row timer-row">
          <span className="obj-ico">⏱</span>
          <span>{mm}:{ss}</span>
          <button
            className="hud-mini-btn"
            onClick={() => { sound.playClick(); if (onResetRun) onResetRun(); }}
            title="Reset run (R)"
          >
            RESET
          </button>
        </div>
      </div>

      {/* Win banner */}
      {won && (
        <div className="win-banner" role="status">
          <div className="win-title">GRID MASTERED</div>
          <div className="win-sub">
            All {totalShards} shards secured • all {totalSectors} sectors charted • {mm}:{ss}
          </div>
          <button
            className="hud-mini-btn"
            onClick={() => { sound.playClick(); if (onResetRun) onResetRun(); }}
          >
            DRIVE AGAIN [R]
          </button>
        </div>
      )}

      {/* 4. Tactical Radar / Minimap (Bottom Right) */}
      <div className="minimap-radar">
        <div className="radar-ring r1"></div>
        <div className="radar-ring r2"></div>
        <div className="radar-ring r3"></div>
        <div className="radar-axis-x"></div>
        <div className="radar-axis-y"></div>
        <div className="radar-sweep"></div>

        {/* Drone Blip */}
        <div
          ref={droneBlipRef}
          className="radar-drone-blip"
          style={{ left: '50%', top: '50%' }}
        ></div>

        {/* 6 Sector Landmark Blips */}
        {SECTORS.map(s => {
          const sx = ((s.position[0] + 60) / 120) * 80 + 10;
          const sy = ((s.position[2] + 60) / 120) * 80 + 10;
          return (
            <div
              key={s.id}
              className="radar-sector-blip"
              style={{
                left: `${sx}%`,
                top: `${sy}%`,
                background: s.color,
                boxShadow: `0 0 6px ${s.color}`
              }}
              title={s.name}
              onClick={() => {
                sound.playWarpTransition();
                onEnterChamber(s);
              }}
            ></div>
          );
        })}

        <span className="radar-label">RADAR 360°</span>
      </div>

      {/* 5. Bottom Sector Quick-Teleport Dock */}
      <nav className="sector-dock" aria-label="Sector Teleport Navigation">
        <div className="dock-inner">
          {SECTORS.map((sector, idx) => {
            const Icon = ICON_MAP[sector.icon] || Server;
            const isNear = nearbySector && nearbySector.id === sector.id;
            return (
              <button
                key={sector.id}
                className={`dock-chip ${isNear ? 'active' : ''}`}
                onClick={() => {
                  sound.playWarpTransition();
                  onEnterChamber(sector);
                }}
                onMouseEnter={() => sound.playHover()}
                title={`Enter ${sector.name} (Hotkey: ${idx + 1})`}
              >
                <span className="chip-num">[{idx + 1}]</span>
                <span className="chip-icon"><Icon size={14} color={sector.color} /></span>
                <span>{sector.shortName}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

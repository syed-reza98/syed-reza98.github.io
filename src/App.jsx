import { useState, useRef, useCallback, useEffect } from 'react';
import CyberCityExperience from './components/canvas/CyberCityExperience';
import ChamberTransitionManager from './components/canvas/chambers/ChamberTransitionManager';
import CyberHUD from './components/hud/CyberHUD';
import MobileFlightStick from './components/hud/MobileFlightStick';
import ScreenReaderOverlay from './components/hud/ScreenReaderOverlay';
import { SHARD_POSITIONS } from './components/canvas/city/GameLayer';
import { SECTORS } from './data/portfolioData';
import { sound } from './utils/soundEngine';

import './styles/cyber-noir.scss';

const TOTAL_SHARDS = SHARD_POSITIONS.length;
const TOTAL_SECTORS = SECTORS.length;

export default function App() {
  const [activeChamber, setActiveChamber] = useState(null);
  const [nearbySector, setNearbySector] = useState(null);
  const [takenShards, setTakenShards] = useState([]);
  const [visitedSectors, setVisitedSectors] = useState([]);
  const [runStartedAt, setRunStartedAt] = useState(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [won, setWon] = useState(false);
  const [transitioning, setTransitioning] = useState(false);

  // High-frequency physics references (avoids unnecessary re-renders)
  const dronePosRef = useRef([0, 0.55, 14]);
  const droneHeadingRef = useRef(0); // south, down the open boulevard
  const droneSpeedRef = useRef(0);
  const touchInputRef = useRef({ x: 0, y: 0 });
  const teleportTargetRef = useRef(null);

  // Run timer
  useEffect(() => {
    if (!runStartedAt || won) return;
    const id = setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - runStartedAt) / 1000));
    }, 500);
    return () => clearInterval(id);
  }, [runStartedAt, won]);

  const startRunClock = useCallback(() => {
    setRunStartedAt((prev) => prev ?? Date.now());
  }, []);

  const handleEnterChamber = useCallback((sector) => {
    if (!sector) return;
    startRunClock();
    sound.playWarpTransition();
    // Park the car at this sector's dock pad so exit resumes spatially
    const dock = sector.dockPosition || sector.position;
    const dx = sector.position[0] - dock[0];
    const dz = sector.position[2] - dock[2];
    const faceYaw = Math.atan2(dx, dz);
    teleportTargetRef.current = [dock[0], dock[2], faceYaw];
    setTransitioning(true);
    setTimeout(() => {
      setActiveChamber(sector);
      setTransitioning(false);
    }, 320);
  }, [startRunClock]);

  const handleExitChamber = useCallback(() => {
    sound.playWarpTransition();
    setTransitioning(true);
    setTimeout(() => {
      setActiveChamber(null);
      setTransitioning(false);
    }, 320);
  }, []);

  const handleNearbySectorChange = useCallback((sector) => {
    setNearbySector(sector);
  }, []);

  const handleDiscover = useCallback((sectorId) => {
    startRunClock();
    setVisitedSectors((prev) => {
      if (prev.includes(sectorId)) return prev;
      const next = [...prev, sectorId];
      if (next.length === TOTAL_SECTORS && takenShards.length >= TOTAL_SHARDS) {
        sound.playSuccess();
        setWon(true);
      }
      return next;
    });
  }, [startRunClock, takenShards.length]);

  const handleCollect = useCallback((index) => {
    startRunClock();
    setTakenShards((prev) => {
      if (prev.includes(index)) return prev;
      const next = [...prev, index];
      if (next.length === TOTAL_SHARDS && visitedSectors.length >= TOTAL_SECTORS) {
        sound.playSuccess();
        setWon(true);
      }
      return next;
    });
  }, [startRunClock, visitedSectors.length]);

  const handleResetRun = useCallback(() => {
    sound.playWarpTransition();
    teleportTargetRef.current = [0, 14, 0, true];
    setTakenShards([]);
    setVisitedSectors([]);
    setWon(false);
    setRunStartedAt(null);
    setElapsedSec(0);
  }, []);

  return (
    <div className="spatial-infrastructure-app">
      {/* 1. 3D WebGL Cyber-City & Hover-Car Canvas */}
      <CyberCityExperience
        dronePosRef={dronePosRef}
        droneHeadingRef={droneHeadingRef}
        droneSpeedRef={droneSpeedRef}
        onNearbySectorChange={handleNearbySectorChange}
        onDiscover={handleDiscover}
        onCollect={handleCollect}
        takenShards={takenShards}
        onSectorSelect={handleEnterChamber}
        touchInputRef={touchInputRef}
        activeChamber={activeChamber}
        teleportTargetRef={teleportTargetRef}
      />

      {/* Warp fade between city and chambers */}
      <div className={`warp-veil ${transitioning ? 'on' : ''}`} aria-hidden="true" />

      {/* 2. Seamless 3D Interior Chamber Overlays */}
      <ChamberTransitionManager
        activeChamber={activeChamber}
        onExitChamber={handleExitChamber}
      />

      {/* 3. 2D Cybernetic Heads-Up Display (Radar, Telemetry, Teleport Dock) */}
      <CyberHUD
        nearbySector={nearbySector}
        onEnterChamber={handleEnterChamber}
        dronePosRef={dronePosRef}
        droneSpeedRef={droneSpeedRef}
        activeChamber={activeChamber}
        takenShards={takenShards}
        totalShards={TOTAL_SHARDS}
        visitedSectors={visitedSectors}
        totalSectors={TOTAL_SECTORS}
        elapsedSec={elapsedSec}
        won={won}
        onResetRun={handleResetRun}
      />

      {/* 4. Mobile Responsive Virtual Flight Stick */}
      {!activeChamber && (
        <MobileFlightStick touchInputRef={touchInputRef} />
      )}

      {/* 5. Accessible Hidden Semantic SEO Mirror */}
      <ScreenReaderOverlay />
    </div>
  );
}

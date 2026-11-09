import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { sound } from '../../../utils/soundEngine';
import { SECTORS } from '../../../data/portfolioData';

export default function CyberDrone({
  dronePosRef,
  droneHeadingRef,
  droneSpeedRef,
  onNearbySectorChange,
  onDiscover,
  touchInputRef,
  activeChamber,
  teleportTargetRef
}) {
  const groupRef = useRef();
  const bodyRef = useRef();
  const brakeRef = useRef();
  const leftFrontThruster = useRef();
  const rightFrontThruster = useRef();
  const leftRearThruster = useRef();
  const rightRearThruster = useRef();
  const lastNearbySectorId = useRef(null);
  const visitedRef = useRef(new Set());

  // Physics state — street-level hover-car tune: grippier, faster, lower
  const physics = useRef({
    x: 0,
    y: 0.55,
    z: 14,
    vx: 0,
    vz: 0,
    yaw: 0, // Facing south down the open boulevard (shards + Command Deck ahead)
    pitch: 0,
    roll: 0,
    speed: 0,
    maxSpeed: 0.16,
    accel: 0.006,
    turnSpeed: 0.052,
    drag: 0.945
  });

  // Building footprint colliders (x, z, radius) — mirrors SectorBuilding bases
  const COLLIDERS = SECTORS.map((s) => ({
    id: s.id,
    x: s.position[0],
    z: s.position[2],
    r: s.id === 'constellation' ? 7.5 : s.id === 'command' ? 9.0 : 8.0
  }));

  // Track active keys
  const keys = useRef({});

  useEffect(() => {
    const handleKeyDown = (e) => {
      keys.current[e.code] = true;
      if (['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        sound.init();
      }
    };
    const handleKeyUp = (e) => {
      keys.current[e.code] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Frame update
  useFrame((state, delta) => {
    const p = physics.current;
    // Frame-rate independent: normalize per-frame forces to 60fps units
    const k = Math.min(delta, 0.05) * 60;

    // Snap to teleport target (dock warp / reset) even while chamber is open
    if (teleportTargetRef && teleportTargetRef.current) {
      const [tx, tz, tyaw, clearVisited] = teleportTargetRef.current;
      if (clearVisited) visitedRef.current = new Set();
      p.x = tx; p.z = tz;
      p.vx = 0; p.vz = 0; p.speed = 0;
      if (typeof tyaw === 'number') p.yaw = tyaw;
      teleportTargetRef.current = null;
      if (dronePosRef) dronePosRef.current = [p.x, p.y, p.z];
      if (droneHeadingRef) droneHeadingRef.current = p.yaw;
    }

    if (activeChamber) {
      // Drone is parked during chamber interior view
      sound.setDroneVelocity(0);
      return;
    }

    const time = state.clock.getElapsedTime();

    // Read input (Keyboard + Touch Joystick)
    let moveForward = 0;
    let turn = 0;

    if (keys.current['KeyW'] || keys.current['ArrowUp']) moveForward += 1;
    if (keys.current['KeyS'] || keys.current['ArrowDown']) moveForward -= 0.6;
    if (keys.current['KeyA'] || keys.current['ArrowLeft']) turn += 1;
    if (keys.current['KeyD'] || keys.current['ArrowRight']) turn -= 1;

    // Mobile touch joystick blending
    if (touchInputRef && touchInputRef.current) {
      const { x, y } = touchInputRef.current;
      if (Math.abs(y) > 0.1) moveForward -= y; // Y is inverted on touch stick
      if (Math.abs(x) > 0.1) turn -= x;
    }

    // Steering & Yaw
    p.yaw += turn * p.turnSpeed * k;

    // Thrust acceleration in forward vector
    if (moveForward !== 0) {
      const thrustX = Math.sin(p.yaw) * moveForward * p.accel * k;
      const thrustZ = Math.cos(p.yaw) * moveForward * p.accel * k;
      p.vx += thrustX;
      p.vz += thrustZ;
    }

    // Apply aerodynamic drag (frame-rate independent)
    const dragK = Math.pow(p.drag, k);
    p.vx *= dragK;
    p.vz *= dragK;

    // Hard cap so high-refresh screens can't outrun the collider tuning
    const rawSpeed = Math.sqrt(p.vx * p.vx + p.vz * p.vz);
    if (rawSpeed > p.maxSpeed * k) {
      const s = (p.maxSpeed * k) / rawSpeed;
      p.vx *= s;
      p.vz *= s;
    }

    // Calculate current speed
    p.speed = Math.sqrt(p.vx * p.vx + p.vz * p.vz);
    const speedNorm = Math.min(1, p.speed / p.maxSpeed);

    // Audio frequency update
    sound.setDroneVelocity(speedNorm);

    // Update position
    p.x += p.vx;
    p.z += p.vz;

    // Building collision: slide around circular footprints, bleed speed
    for (const c of COLLIDERS) {
      const ox = p.x - c.x;
      const oz = p.z - c.z;
      const dist = Math.sqrt(ox * ox + oz * oz);
      if (dist < c.r && dist > 0.001) {
        const push = (c.r - dist);
        p.x += (ox / dist) * push;
        p.z += (oz / dist) * push;
        // Kill inward velocity (slide), keep tangential for drift feel
        const nx = ox / dist;
        const nz = oz / dist;
        const dot = p.vx * nx + p.vz * nz;
        if (dot < 0) {
          p.vx -= nx * dot * 1.6;
          p.vz -= nz * dot * 1.6;
          p.vx *= 0.82;
          p.vz *= 0.82;
        }
      }
    }

    // Clamp inside city perimeter bounds
    p.x = Math.max(-58, Math.min(58, p.x));
    p.z = Math.max(-58, Math.min(58, p.z));

    // Low street hover with subtle bob (tighter than before: car, not drone)
    p.y = 0.55 + Math.sin(time * 3.5) * 0.04;

    // Target Banking (Roll) into turns & Pitch under acceleration
    const targetRoll = -turn * 0.3;
    const targetPitch = moveForward * 0.12;
    p.roll = THREE.MathUtils.lerp(p.roll, targetRoll, 0.12);
    p.pitch = THREE.MathUtils.lerp(p.pitch, targetPitch, 0.12);

    // Apply transforms to Three.js group
    if (groupRef.current) {
      groupRef.current.position.set(p.x, p.y, p.z);
      groupRef.current.rotation.y = p.yaw;
    }

    if (bodyRef.current) {
      bodyRef.current.rotation.z = p.roll;
      bodyRef.current.rotation.x = p.pitch;
    }

    // Thruster pulsation
    const thrusterScale = 1.0 + Math.sin(time * 15) * 0.15 + speedNorm * 0.5;
    [leftFrontThruster, rightFrontThruster, leftRearThruster, rightRearThruster].forEach((ref) => {
      if (ref.current) {
        ref.current.scale.set(1, thrusterScale, 1);
      }
    });

    // Brake glow when reversing / stopped after speed
    if (brakeRef.current) {
      const braking = moveForward < 0 ? 2.2 : 0.4 + speedNorm * 0.6;
      brakeRef.current.material.emissiveIntensity = braking;
    }

    // Share state with parent references for Camera & HUD
    if (dronePosRef) dronePosRef.current = [p.x, p.y, p.z];
    if (droneHeadingRef) droneHeadingRef.current = p.yaw;
    if (droneSpeedRef) droneSpeedRef.current = speedNorm;

    // Proximity detection to Sector entrance docking zones
    let closestSector = null;
    let minDistance = 11.0; // Proximity threshold radius (outside collider ring)

    for (const sector of SECTORS) {
      const dx = p.x - sector.position[0];
      const dz = p.z - sector.position[2];
      const dist = Math.sqrt(dx * dx + dz * dz);
      // Sector discovery: first visit inside the ring marks it found
      if (dist < 12 && !visitedRef.current.has(sector.id)) {
        visitedRef.current.add(sector.id);
        sound.playDiscover();
        if (onDiscover) onDiscover(sector.id);
      }
      if (dist < minDistance) {
        minDistance = dist;
        closestSector = sector;
      }
    }

    const closestSectorId = closestSector ? closestSector.id : null;
    if (closestSectorId !== lastNearbySectorId.current) {
      lastNearbySectorId.current = closestSectorId;
      if (onNearbySectorChange) {
        onNearbySectorChange(closestSector);
      }
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.8, 14]}>
      <group ref={bodyRef}>
        {/* Main Central Aerodynamic Hull */}
        <mesh castShadow receiveShadow position={[0, 0, 0]}>
          <boxGeometry args={[1.2, 0.28, 1.8]} />
          <meshStandardMaterial
            color="#0b0e17"
            metalness={0.85}
            roughness={0.2}
            envMapIntensity={1.5}
          />
        </mesh>

        {/* Angular Nose Cone */}
        <mesh position={[0, -0.02, 1.05]} rotation={[0, Math.PI, 0]}>
          <coneGeometry args={[0.6, 0.7, 4]} />
          <meshStandardMaterial
            color="#141a29"
            metalness={0.9}
            roughness={0.15}
          />
        </mesh>

        {/* Glowing Cyan Pilot Cockpit Canopy */}
        <mesh position={[0, 0.18, 0.15]}>
          <boxGeometry args={[0.6, 0.18, 0.9]} />
          <meshStandardMaterial
            color="#00f2fe"
            emissive="#00f2fe"
            emissiveIntensity={1.8}
            roughness={0.1}
            metalness={0.5}
            transparent
            opacity={0.88}
          />
        </mesh>

        {/* Rear brake light bar */}
        <mesh ref={brakeRef} position={[0, 0.02, -0.92]}>
          <boxGeometry args={[0.9, 0.08, 0.06]} />
          <meshStandardMaterial color="#ff2d2d" emissive="#ff2d2d" emissiveIntensity={0.6} />
        </mesh>

        {/* Street underglow */}
        <mesh position={[0, -0.28, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.4, 3.0]} />
          <meshBasicMaterial color="#00f2fe" transparent opacity={0.18} />
        </mesh>

        {/* Swept Outrigger Wings */}
        <mesh position={[-0.95, 0.02, -0.1]} rotation={[0, 0, -0.08]}>
          <boxGeometry args={[0.9, 0.08, 0.7]} />
          <meshStandardMaterial color="#0e1322" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0.95, 0.02, -0.1]} rotation={[0, 0, 0.08]}>
          <boxGeometry args={[0.9, 0.08, 0.7]} />
          <meshStandardMaterial color="#0e1322" metalness={0.8} roughness={0.3} />
        </mesh>

        {/* 4 Glowing Anti-Gravity Thruster Pods */}
        {/* Front Left */}
        <group position={[-0.8, -0.05, 0.6]}>
          <mesh>
            <cylinderGeometry args={[0.16, 0.16, 0.22, 16]} />
            <meshStandardMaterial color="#1a2236" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh ref={leftFrontThruster} position={[0, -0.14, 0]}>
            <coneGeometry args={[0.12, 0.3, 16]} />
            <meshBasicMaterial color="#00f2fe" />
          </mesh>
        </group>

        {/* Front Right */}
        <group position={[0.8, -0.05, 0.6]}>
          <mesh>
            <cylinderGeometry args={[0.16, 0.16, 0.22, 16]} />
            <meshStandardMaterial color="#1a2236" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh ref={rightFrontThruster} position={[0, -0.14, 0]}>
            <coneGeometry args={[0.12, 0.3, 16]} />
            <meshBasicMaterial color="#00f2fe" />
          </mesh>
        </group>

        {/* Rear Left */}
        <group position={[-0.8, -0.05, -0.7]}>
          <mesh>
            <cylinderGeometry args={[0.18, 0.18, 0.25, 16]} />
            <meshStandardMaterial color="#1a2236" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh ref={leftRearThruster} position={[0, -0.16, 0]}>
            <coneGeometry args={[0.14, 0.38, 16]} />
            <meshBasicMaterial color="#00f2fe" />
          </mesh>
        </group>

        {/* Rear Right */}
        <group position={[0.8, -0.05, -0.7]}>
          <mesh>
            <cylinderGeometry args={[0.18, 0.18, 0.25, 16]} />
            <meshStandardMaterial color="#1a2236" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh ref={rightRearThruster} position={[0, -0.16, 0]}>
            <coneGeometry args={[0.14, 0.38, 16]} />
            <meshBasicMaterial color="#00f2fe" />
          </mesh>
        </group>

        {/* Forward Headlight Beams */}
        <spotLight
          position={[0, 0.3, 1.2]}
          target-position={[0, -0.5, 9]}
          angle={0.5}
          penumbra={0.6}
          intensity={2}
          color="#bfe9ff"
          distance={14}
        />
        <pointLight position={[0, 0.3, 0]} intensity={1.5} color="#00f2fe" distance={5} />
      </group>
    </group>
  );
}

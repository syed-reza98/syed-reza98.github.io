import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { sound } from '../../../utils/soundEngine';

// 12 data shards placed along the boulevards (kept clear of buildings)
export const SHARD_POSITIONS = [
  [0, 0.9, -48], [0, 0.9, -24], [0, 0.9, 24], [0, 0.9, 48],
  [-48, 0.9, 0], [-24, 0.9, 0], [24, 0.9, 0], [48, 0.9, 0],
  [-20, 0.9, -44], [20, 0.9, 44], [-44, 0.9, 20], [44, 0.9, -20]
];

// Slow ambient traffic looping the two main boulevards
const TRAFFIC = [
  { axis: 'z', lane: -3.2, speed: 0.09, offset: 0, color: '#00f2fe' },
  { axis: 'z', lane: 3.2, speed: -0.07, offset: 40, color: '#ffb300' },
  { axis: 'x', lane: -3.2, speed: 0.08, offset: 20, color: '#00e676' },
  { axis: 'x', lane: 3.2, speed: -0.06, offset: 70, color: '#00f2fe' },
  { axis: 'z', lane: -3.2, speed: 0.05, offset: 90, color: '#ff5d5d' }
];

function TrafficCar({ spec }) {
  const ref = useRef();
  const t = useRef(spec.offset);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    t.current += spec.speed * dt * 60 * 0.16;
    let pos = ((t.current % 120) + 120) % 120 - 60;
    if (!ref.current) return;
    if (spec.axis === 'z') {
      ref.current.position.set(spec.lane, 0.45, pos);
      ref.current.rotation.y = spec.speed > 0 ? 0 : Math.PI;
    } else {
      ref.current.position.set(pos, 0.45, spec.lane);
      ref.current.rotation.y = spec.speed > 0 ? Math.PI / 2 : -Math.PI / 2;
    }
  });

  return (
    <group ref={ref} position={[spec.lane, 0.45, 0]}>
      <mesh castShadow>
        <boxGeometry args={[1.1, 0.4, 2.2]} />
        <meshStandardMaterial color="#0b0e17" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.28, -0.2]}>
        <boxGeometry args={[0.8, 0.18, 1.0]} />
        <meshStandardMaterial
          color={spec.color}
          emissive={spec.color}
          emissiveIntensity={1.4}
          transparent
          opacity={0.9}
        />
      </mesh>
      {/* tail lights */}
      <mesh position={[0, 0.05, -1.12]}>
        <boxGeometry args={[0.9, 0.1, 0.05]} />
        <meshBasicMaterial color="#ff2d2d" />
      </mesh>
      {/* headlights */}
      <mesh position={[0, 0.05, 1.12]}>
        <boxGeometry args={[0.9, 0.1, 0.05]} />
        <meshBasicMaterial color="#fff6c9" />
      </mesh>
    </group>
  );
}

function Shard({ position, taken, index }) {
  const ref = useRef();

  useFrame((state) => {
    if (!ref.current || taken) return;
    const time = state.clock.getElapsedTime();
    ref.current.rotation.y = time * 1.6 + index;
    ref.current.position.y = position[1] + Math.sin(time * 2 + index) * 0.12;
  });

  if (taken) return null;
  return (
    <group position={position}>
      <mesh ref={ref}>
        <octahedronGeometry args={[0.55, 0]} />
        <meshStandardMaterial
          color="#00f2fe"
          emissive="#00f2fe"
          emissiveIntensity={2.2}
          metalness={0.4}
          roughness={0.15}
        />
      </mesh>
      <pointLight color="#00f2fe" intensity={1.6} distance={6} />
      {/* ground ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.75, 0]}>
        <ringGeometry args={[0.7, 0.85, 24]} />
        <meshBasicMaterial color="#00f2fe" transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export default function GameLayer({ dronePosRef, takenShards, onCollect, activeChamber }) {
  const takenSet = useMemo(() => new Set(takenShards), [takenShards]);

  useFrame(() => {
    if (activeChamber || !dronePosRef?.current) return;
    const [px, , pz] = dronePosRef.current;
    for (let i = 0; i < SHARD_POSITIONS.length; i++) {
      if (takenSet.has(i)) continue;
      const s = SHARD_POSITIONS[i];
      const dx = px - s[0];
      const dz = pz - s[2];
      if (dx * dx + dz * dz < 4.2) {
        sound.playCollect();
        onCollect?.(i);
        break; // one per frame; parent state update re-renders
      }
    }
  });

  return (
    <group>
      {SHARD_POSITIONS.map((pos, i) => (
        <Shard key={i} index={i} position={pos} taken={takenSet.has(i)} />
      ))}
      {TRAFFIC.map((spec, i) => (
        <TrafficCar key={i} spec={spec} />
      ))}
    </group>
  );
}

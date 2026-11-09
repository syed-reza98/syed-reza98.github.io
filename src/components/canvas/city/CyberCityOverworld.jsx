import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SECTORS } from '../../../data/portfolioData';

// Zero-suspension procedural holographic sign
function HolographicSign({ title, subtitle, color }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    // Dark cyber backing
    ctx.fillStyle = 'rgba(6, 8, 15, 0.9)';
    ctx.fillRect(0, 0, 512, 128);

    // Neon laser border
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, 504, 120);

    // Title
    ctx.fillStyle = color;
    ctx.font = 'bold 36px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(title.toUpperCase(), 256, 54);

    // Subtitle
    ctx.fillStyle = '#a0aec0';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(subtitle, 256, 96);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, [title, subtitle, color]);

  // Two planes back-to-back so the sign reads correctly from both approaches
  return (
    <group>
      <mesh>
        <planeGeometry args={[7.2, 1.8]} />
        <meshBasicMaterial map={texture} transparent opacity={0.95} />
      </mesh>
      <mesh rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[7.2, 1.8]} />
        <meshBasicMaterial map={texture} transparent opacity={0.95} />
      </mesh>
    </group>
  );
}

// Lit window bands: thin emissive strips that keep facades from reading black
function WindowStrips({ width, levels = [-2, 0, 2], color, inset = 0.06 }) {
  return (
    <group>
      {levels.map((y, i) => (
        <group key={i} position={[0, y, 0]}>
          <mesh position={[0, 0, width / 2 + inset]}>
            <planeGeometry args={[width * 0.8, 0.22]} />
            <meshBasicMaterial color={color} transparent opacity={0.9} />
          </mesh>
          <mesh position={[0, 0, -width / 2 - inset]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[width * 0.8, 0.22]} />
            <meshBasicMaterial color={color} transparent opacity={0.9} />
          </mesh>
          <mesh position={[width / 2 + inset, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[width * 0.8, 0.22]} />
            <meshBasicMaterial color={color} transparent opacity={0.9} />
          </mesh>
          <mesh position={[-width / 2 - inset, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[width * 0.8, 0.22]} />
            <meshBasicMaterial color={color} transparent opacity={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// Sector Landmark Component
function SectorBuilding({ sector, onDockClick }) {
  const ringsRef = useRef();
  const beaconRef = useRef();

  useFrame((state, delta) => {
    if (ringsRef.current) {
      ringsRef.current.rotation.y += delta * 0.4;
      ringsRef.current.rotation.z += delta * 0.2;
    }
    if (beaconRef.current) {
      const pulse = 1 + Math.sin(state.clock.getElapsedTime() * 4) * 0.15;
      beaconRef.current.scale.set(pulse, 1, pulse);
    }
  });

  const { id, position, color, shortName, tagline } = sector;

  return (
    <group position={position}>
      {/* Base Foundation Platform */}
      <mesh receiveShadow position={[0, 0.4, 0]}>
        <cylinderGeometry args={[8.5, 9.5, 0.8, 8]} />
        <meshStandardMaterial color="#0b0e17" metalness={0.9} roughness={0.3} />
      </mesh>

      {/* Primary Architectural Structure based on Sector */}
      {id === 'fintech' && (
        <group position={[0, 4.5, 0]}>
          {/* Heavy Armored Vault Box */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[10, 8, 10]} />
            <meshStandardMaterial color="#070a12" metalness={0.95} roughness={0.15} />
          </mesh>
          {/* Titanium Wall Trims */}
          <mesh position={[0, 0, 5.05]}>
            <boxGeometry args={[8, 6, 0.2]} />
            <meshStandardMaterial color="#141a29" metalness={0.8} roughness={0.2} />
          </mesh>
          <WindowStrips width={10} levels={[-2.5, 0, 2.5]} color={color} />
          {/* Rotating Cryptographic Rings */}
          <group ref={ringsRef} position={[0, 6, 0]}>
            <mesh>
              <torusGeometry args={[3.2, 0.12, 16, 64]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[2.4, 0.1, 16, 64]} />
              <meshStandardMaterial color="#ffb300" emissive="#ffb300" emissiveIntensity={1.5} />
            </mesh>
          </group>
        </group>
      )}

      {id === 'saas' && (
        <group position={[0, 7.5, 0]}>
          {/* Tiered Server Blade Monolith */}
          <mesh castShadow receiveShadow position={[0, 0, 0]}>
            <boxGeometry args={[9, 14, 9]} />
            <meshStandardMaterial color="#080c18" metalness={0.9} roughness={0.2} />
          </mesh>
          {/* Secondary Higher Blade Tower */}
          <mesh castShadow receiveShadow position={[1, 5, -1]}>
            <boxGeometry args={[5, 6, 5]} />
            <meshStandardMaterial color="#0d1424" metalness={0.85} roughness={0.25} />
          </mesh>
          <WindowStrips width={9} levels={[-4, -1, 2, 5]} color={color} />
          {/* Glowing Server Status Stripes */}
          <mesh position={[0, 0, 4.55]}>
            <planeGeometry args={[7, 11]} />
            <meshStandardMaterial
              color="#0051ff"
              emissive={color}
              emissiveIntensity={1.2}
              roughness={0.4}
            />
          </mesh>
        </group>
      )}

      {id === 'ai' && (
        <group position={[0, 6, 0]}>
          {/* Geodesic Neural Lattice Lab */}
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[6, 7, 10, 6]} />
            <meshStandardMaterial color="#080e14" metalness={0.9} roughness={0.2} />
          </mesh>
          {/* Hovering Neural Core Sphere */}
          <mesh ref={ringsRef} position={[0, 7.5, 0]}>
            <icosahedronGeometry args={[2.5, 2]} />
            <meshStandardMaterial
              color="#00e676"
              emissive="#00e676"
              emissiveIntensity={2.5}
              wireframe
            />
          </mesh>
        </group>
      )}

      {id === 'hardware' && (
        <group position={[0, 4, 0]}>
          {/* Industrial Semiconductor Fab with Exposed Heat Pipes */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[11, 7, 11]} />
            <meshStandardMaterial color="#120e06" metalness={0.95} roughness={0.2} />
          </mesh>
          {/* Exposed Copper Heat Pipes */}
          <mesh position={[0, 4, 0]}>
            <boxGeometry args={[9, 1.2, 9]} />
            <meshStandardMaterial color="#ffb300" metalness={0.9} roughness={0.1} />
          </mesh>
          <WindowStrips width={11} levels={[-2, 0.5, 2.5]} color={color} />
          {/* Amber Indicator Array */}
          <mesh position={[0, 0, 5.55]}>
            <planeGeometry args={[8, 4]} />
            <meshStandardMaterial
              color="#ff6d00"
              emissive="#ffb300"
              emissiveIntensity={1.5}
            />
          </mesh>
        </group>
      )}

      {id === 'constellation' && (
        <group position={[0, 15, 0]}>
          {/* Central Hyper-Spire Monolith */}
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[2.5, 5.5, 28, 8]} />
            <meshStandardMaterial color="#080914" metalness={0.9} roughness={0.15} />
          </mesh>
          {/* Vertical Sky Laser Beam */}
          <mesh position={[0, 20, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 30, 16]} />
            <meshBasicMaterial color="#00f2fe" transparent opacity={0.7} />
          </mesh>
          {/* Facade light bars so the spire never reads as a black column */}
          {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((a, i) => (
            <mesh
              key={`spire-bar-${i}`}
              position={[Math.sin(a) * 4.2, 2, Math.cos(a) * 4.2]}
              rotation={[0, a, 0]}
            >
              <planeGeometry args={[0.5, 22]} />
              <meshBasicMaterial color={color} transparent opacity={0.85} />
            </mesh>
          ))}
          {/* Orbiting Constellation Ring */}
          <mesh ref={ringsRef} position={[0, 6, 0]}>
            <torusGeometry args={[6.5, 0.15, 16, 64]} />
            <meshStandardMaterial color="#a855f7" emissive="#a855f7" emissiveIntensity={2.5} />
          </mesh>
        </group>
      )}

      {id === 'command' && (
        <group position={[0, 5.5, 0]}>
          {/* Elevated Cantilevered Observation Deck */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[16, 5, 8]} />
            <meshStandardMaterial color="#0c0e18" metalness={0.9} roughness={0.2} />
          </mesh>
          <WindowStrips width={16} levels={[-1, 1]} color={color} />
          {/* Glass Panoramic Bridge */}
          <mesh position={[0, 0, 4.05]}>
            <boxGeometry args={[14, 3, 0.2]} />
            <meshStandardMaterial
              color="#00f2fe"
              emissive="#00f2fe"
              emissiveIntensity={1.2}
              transparent
              opacity={0.7}
            />
          </mesh>
          {/* Communications Radar Dish */}
          <mesh ref={ringsRef} position={[5, 3.8, -1]} rotation={[0.4, 0, 0]}>
            <cylinderGeometry args={[2, 0.2, 0.4, 16]} />
            <meshStandardMaterial color="#1a2236" metalness={0.8} roughness={0.2} />
          </mesh>
        </group>
      )}

      {/* 3D Holographic Signboard */}
      <group position={[0, id === 'constellation' ? 8.5 : 8.8, 0]}>
        <HolographicSign
          title={shortName}
          subtitle={tagline}
          color={color}
        />
      </group>

      {/* Docking Entrance Pad (Floor Target Ring) */}
      <group position={[0, 0.85, 0]}>
        <mesh ref={beaconRef} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[6.5, 7.2, 32]} />
          <meshBasicMaterial color={color} transparent opacity={0.65} side={THREE.DoubleSide} />
        </mesh>
        <pointLight position={[0, 2, 0]} color={color} intensity={3} distance={14} />
      </group>
    </group>
  );
}

// Street Grid, Reflective Wet Roads & Boundary Beacons
export default function CyberCityOverworld({ onSectorSelect }) {
  // Generate light poles along primary boulevards
  const lightPoles = useMemo(() => {
    const poles = [];
    // North-South main boulevard (-50 to +50 on Z)
    for (let z = -45; z <= 45; z += 15) {
      if (Math.abs(z) > 4) { // keep center plaza open
        poles.push({ pos: [-8, 0, z], rot: 0 });
        poles.push({ pos: [8, 0, z], rot: Math.PI });
      }
    }
    // East-West cross boulevard (-50 to +50 on X)
    for (let x = -45; x <= 45; x += 15) {
      if (Math.abs(x) > 6) {
        poles.push({ pos: [x, 0, -8], rot: -Math.PI / 2 });
        poles.push({ pos: [x, 0, 8], rot: Math.PI / 2 });
      }
    }
    return poles;
  }, []);

  return (
    <group>
      {/* City Ground: Wet Asphalt Surface (dielectric, not metal: env wash fix) */}
      <mesh receiveShadow position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial
          color="#0d111d"
          metalness={0.1}
          roughness={0.75}
          envMapIntensity={0.25}
        />
      </mesh>

      {/* Main North-South Boulevard (Z-axis) */}
      <mesh receiveShadow position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 130]} />
        <meshStandardMaterial color="#141a2e" metalness={0.15} roughness={0.6} envMapIntensity={0.3} />
      </mesh>

      {/* Main East-West Boulevard (X-axis) */}
      <mesh receiveShadow position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[130, 14]} />
        <meshStandardMaterial color="#141a2e" metalness={0.15} roughness={0.6} envMapIntensity={0.3} />
      </mesh>

      {/* Center Cyan Boulevard Divider Lines (Z-axis) */}
      {[-45, -30, -15, 15, 30, 45].map((zVal) => (
        <mesh key={`div-z-${zVal}`} position={[0, 0.03, zVal]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.3, 7]} />
          <meshBasicMaterial color="#00f2fe" transparent opacity={0.6} />
        </mesh>
      ))}

      {/* Center Cyan Boulevard Divider Lines (X-axis) */}
      {[-45, -30, -15, 15, 30, 45].map((xVal) => (
        <mesh key={`div-x-${xVal}`} position={[xVal, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[7, 0.3]} />
          <meshBasicMaterial color="#00f2fe" transparent opacity={0.6} />
        </mesh>
      ))}

      {/* Central roundabout plaza */}
      <mesh receiveShadow position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[10.5, 40]} />
        <meshStandardMaterial color="#101728" metalness={0.15} roughness={0.6} envMapIntensity={0.3} />
      </mesh>
      <mesh position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[9.6, 10.2, 48]} />
        <meshBasicMaterial color="#ffb300" transparent opacity={0.75} side={THREE.DoubleSide} />
      </mesh>

      {/* Crosswalk zebra stripes at the four plaza entries */}
      {[
        { pos: [0, 0.03, 12.5], rot: 0 },
        { pos: [0, 0.03, -12.5], rot: 0 },
        { pos: [12.5, 0.03, 0], rot: Math.PI / 2 },
        { pos: [-12.5, 0.03, 0], rot: Math.PI / 2 }
      ].map((c, ci) => (
        <group key={`cross-${ci}`} position={c.pos} rotation={[0, c.rot, 0]}>
          {[-2.4, -1.2, 0, 1.2, 2.4].map((off, oi) => (
            <mesh key={oi} position={[off, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.7, 2.6]} />
              <meshBasicMaterial color="#e8eef4" transparent opacity={0.55} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Start pad: glowing launch ring where the run begins */}
      <mesh position={[0, 0.04, 14]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.6, 2.0, 32]} />
        <meshBasicMaterial color="#00e676" transparent opacity={0.8} side={THREE.DoubleSide} />
      </mesh>

      {/* Street Light Poles */}
      {lightPoles.map((pole, idx) => (
        <group key={`pole-${idx}`} position={pole.pos} rotation={[0, pole.rot, 0]}>
          {/* Vertical Pole */}
          <mesh position={[0, 2.5, 0]}>
            <cylinderGeometry args={[0.1, 0.12, 5, 8]} />
            <meshStandardMaterial color="#1a2236" metalness={0.9} roughness={0.2} />
          </mesh>
          {/* Overhanging Arm */}
          <mesh position={[0.6, 4.8, 0]} rotation={[0, 0, -0.4]}>
            <cylinderGeometry args={[0.07, 0.07, 1.4, 8]} />
            <meshStandardMaterial color="#1a2236" metalness={0.9} roughness={0.2} />
          </mesh>
          {/* Glowing Street Light Fixture */}
          <mesh position={[1.1, 4.5, 0]}>
            <boxGeometry args={[0.5, 0.15, 0.3]} />
            <meshBasicMaterial color="#00f2fe" />
          </mesh>
        </group>
      ))}

      {/* Perimeter Boundary Warning Beacons */}
      {[-58, 58].map((edgeX) =>
        [-58, -29, 0, 29, 58].map((edgeZ) => (
          <group key={`pyl-x-${edgeX}-${edgeZ}`} position={[edgeX, 0, edgeZ]}>
            <mesh position={[0, 1.5, 0]}>
              <cylinderGeometry args={[0.2, 0.3, 3, 8]} />
              <meshStandardMaterial color="#141a29" metalness={0.8} roughness={0.2} />
            </mesh>
            <mesh position={[0, 3.1, 0]}>
              <sphereGeometry args={[0.25, 16, 16]} />
              <meshBasicMaterial color="#ffb300" />
            </mesh>
          </group>
        ))
      )}

      {/* The 6 Signature Sector Landmark Buildings */}
      {SECTORS.map((sector) => (
        <SectorBuilding
          key={sector.id}
          sector={sector}
          onDockClick={() => onSectorSelect(sector)}
        />
      ))}
    </group>
  );
}

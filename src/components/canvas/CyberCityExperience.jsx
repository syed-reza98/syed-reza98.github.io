import { useRef, Suspense, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import CyberDrone from './drone/CyberDrone';
import CyberCityOverworld from './city/CyberCityOverworld';
import GameLayer from './city/GameLayer';

// Gives metal facades something to reflect so they stop rendering black
function EnvironmentSetter() {
  const { gl, scene } = useThree();
  useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.06).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.35;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

// Cheap night-sky starfield so the horizon never reads as void
function Starfield({ count = 700 }) {
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 160 + Math.random() * 100;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.45; // upper hemisphere
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.cos(phi) * 0.6 + 8;
      arr[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    return arr;
  }, [count]);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#9fd8ff" size={0.7} sizeAttenuation transparent opacity={0.8} />
    </points>
  );
}

function SmoothCameraController({ dronePosRef, droneHeadingRef, droneSpeedRef, activeChamber }) {
  const { camera } = useThree();
  const currentLookAt = useRef(new THREE.Vector3(0, 1.2, 14));

  useFrame((state, delta) => {
    if (activeChamber) {
      // Park camera during chamber view
      return;
    }

    if (!dronePosRef.current) return;

    const [dx, dy, dz] = dronePosRef.current;
    const heading = droneHeadingRef.current || 0;
    const speed = droneSpeedRef?.current || 0;

    // Low street-chase camera: closer + lower than the old drone view
    const camDist = 9.5 + speed * 2.0;
    const camHeight = 5.4 + speed * 1.2;
    const targetCamX = dx - Math.sin(heading) * camDist;
    const targetCamY = dy + camHeight;
    const targetCamZ = dz - Math.cos(heading) * camDist;

    // Smooth lerp camera position
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, 0.09);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, 0.09);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, 0.09);

    // Speed FOV kick for driving feel
    const cam = camera;
    if (cam.isPerspectiveCamera) {
      const targetFov = 52 + speed * 10;
      if (Math.abs(cam.fov - targetFov) > 0.05) {
        cam.fov = THREE.MathUtils.lerp(cam.fov, targetFov, 0.06);
        cam.updateProjectionMatrix();
      }
    }

    // Smooth look-at target slightly ahead of car
    const targetLookX = dx + Math.sin(heading) * 3;
    const targetLookY = dy + 0.9;
    const targetLookZ = dz + Math.cos(heading) * 3;

    currentLookAt.current.x = THREE.MathUtils.lerp(currentLookAt.current.x, targetLookX, 0.12);
    currentLookAt.current.y = THREE.MathUtils.lerp(currentLookAt.current.y, targetLookY, 0.12);
    currentLookAt.current.z = THREE.MathUtils.lerp(currentLookAt.current.z, targetLookZ, 0.12);

    camera.lookAt(currentLookAt.current);
  });

  return null;
}

export default function CyberCityExperience({
  dronePosRef,
  droneHeadingRef,
  droneSpeedRef,
  onNearbySectorChange,
  onDiscover,
  onCollect,
  takenShards,
  onSectorSelect,
  touchInputRef,
  activeChamber,
  teleportTargetRef
}) {
  return (
    <div className="webgl-container">
      <Canvas
        camera={{ position: [0, 7, 2], fov: 52, near: 0.1, far: 300 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <Suspense fallback={null}>
          {/* Night-city atmosphere: deep sky + distance haze */}
          <color attach="background" args={['#04060d']} />
          <fog attach="fog" args={['#04060d', 55, 160]} />
          <EnvironmentSetter />
          <Starfield />

          {/* Cyberpunk Lighting Environment */}
          <ambientLight color="#22304d" intensity={1.8} />
          <directionalLight
            position={[-35, 65, 40]}
            color="#00f2fe"
            intensity={2.8}
            castShadow
          />
          <directionalLight
            position={[40, 50, -35]}
            color="#ffb300"
            intensity={1.8}
          />
          <hemisphereLight
            args={['#00f2fe', '#0e1424', 1.2]}
          />

          {/* 3D Cyber City Overworld */}
          <CyberCityOverworld onSectorSelect={onSectorSelect} />

          {/* Playable layer: traffic + collectible data shards */}
          <GameLayer
            dronePosRef={dronePosRef}
            takenShards={takenShards}
            onCollect={onCollect}
            activeChamber={activeChamber}
          />

          {/* Street-level hover-car (retuned anti-gravity drone) */}
          <CyberDrone
            dronePosRef={dronePosRef}
            droneHeadingRef={droneHeadingRef}
            droneSpeedRef={droneSpeedRef}
            onNearbySectorChange={onNearbySectorChange}
            onDiscover={onDiscover}
            touchInputRef={touchInputRef}
            activeChamber={activeChamber}
            teleportTargetRef={teleportTargetRef}
          />

          {/* Smooth Following Camera Controller */}
          <SmoothCameraController
            dronePosRef={dronePosRef}
            droneHeadingRef={droneHeadingRef}
            droneSpeedRef={droneSpeedRef}
            activeChamber={activeChamber}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}

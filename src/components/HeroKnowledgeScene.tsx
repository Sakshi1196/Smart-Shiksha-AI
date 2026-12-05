import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

const ORBIT_NODES: Array<{
  radius: number;
  speed: number;
  phase: number;
  tiltX: number;
  tiltZ: number;
  color: string;
}> = [
  { radius: 1.85, speed: 0.55, phase: 0.2, tiltX: 0.45, tiltZ: 0.2, color: '#D97706' },
  { radius: 1.85, speed: 0.55, phase: 3.3, tiltX: 0.45, tiltZ: 0.2, color: '#059669' },
  { radius: 2.25, speed: -0.4, phase: 1.1, tiltX: -0.55, tiltZ: 0.45, color: '#2563EB' },
  { radius: 2.25, speed: -0.4, phase: 4.2, tiltX: -0.55, tiltZ: 0.45, color: '#D97706' },
  { radius: 2.55, speed: 0.32, phase: 2.4, tiltX: 0.15, tiltZ: -0.65, color: '#0284C7' },
  { radius: 2.55, speed: 0.32, phase: 5.5, tiltX: 0.15, tiltZ: -0.65, color: '#059669' },
];

const KnowledgeOrbAssembly: React.FC<{ isSoftwareGl: boolean }> = ({ isSoftwareGl }) => {
  const rootRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const nodeRefs = useRef<Array<THREE.Group | null>>([]);

  const nodeGeometries = useMemo(
    () => ({
      sphere: new THREE.SphereGeometry(0.14, 24, 24),
      collar: new THREE.TorusGeometry(0.2, 0.025, 12, 32),
    }),
    [],
  );

  useEffect(() => {
    return () => {
      nodeGeometries.sphere.dispose();
      nodeGeometries.collar.dispose();
    };
  }, [nodeGeometries]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (rootRef.current) {
      const targetRotY = state.pointer.x * 0.28 + t * 0.12;
      const targetRotX = -state.pointer.y * 0.18;
      rootRef.current.rotation.y = THREE.MathUtils.damp(
        rootRef.current.rotation.y,
        targetRotY,
        4,
        dt,
      );
      rootRef.current.rotation.x = THREE.MathUtils.damp(
        rootRef.current.rotation.x,
        targetRotX,
        4,
        dt,
      );
    }

    if (coreRef.current) {
      coreRef.current.rotation.y += dt * 0.35;
      coreRef.current.rotation.z = Math.sin(t * 0.6) * 0.12;
    }

    if (innerRingRef.current) {
      innerRingRef.current.rotation.x += dt * 0.28;
      innerRingRef.current.rotation.y -= dt * 0.2;
    }

    ORBIT_NODES.forEach((cfg, idx) => {
      const grp = nodeRefs.current[idx];
      if (!grp) return;
      const angle = t * cfg.speed + cfg.phase;
      const x = Math.cos(angle) * cfg.radius;
      const z = Math.sin(angle) * cfg.radius;
      const v = new THREE.Vector3(x, 0, z).applyEuler(new THREE.Euler(cfg.tiltX, 0, cfg.tiltZ));
      grp.position.copy(v);
      grp.rotation.y = -angle;
    });
  });

  return (
    <group ref={rootRef} position={[0, 0.1, 0]}>
      {/* Primary Silhouette: Faceted Sapphire-Cobalt Memory Core */}
      <mesh ref={coreRef} castShadow={!isSoftwareGl}>
        <icosahedronGeometry args={[0.88, 0]} />
        <meshPhysicalMaterial
          color="#1D4ED8"
          roughness={0.18}
          metalness={0.25}
          clearcoat={0.9}
          clearcoatRoughness={0.12}
        />
      </mesh>

      {/* Secondary Detail: Brushed Brass Inner Gimbal Ring */}
      <mesh ref={innerRingRef}>
        <torusGeometry args={[1.28, 0.045, 20, 72]} />
        <meshStandardMaterial color="#D97706" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Three Inclined Orbital Pathways */}
      <mesh rotation={[0.45, 0, 0.2]}>
        <torusGeometry args={[1.85, 0.02, 16, 96]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.85} roughness={0.28} />
      </mesh>
      <mesh rotation={[-0.55, 0, 0.45]}>
        <torusGeometry args={[2.25, 0.018, 16, 96]} />
        <meshStandardMaterial color="#64748B" metalness={0.85} roughness={0.3} />
      </mesh>
      <mesh rotation={[0.15, 0, -0.65]}>
        <torusGeometry args={[2.55, 0.016, 16, 96]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.8} roughness={0.35} />
      </mesh>

      {/* Accent Nodes: Orbiting Concept Anchors (Analogy, Diagram, Flashcard) */}
      {ORBIT_NODES.map((cfg, idx) => (
        <group
          key={idx}
          ref={(el) => {
            nodeRefs.current[idx] = el;
          }}
        >
          <mesh geometry={nodeGeometries.sphere}>
            <meshStandardMaterial color={cfg.color} roughness={0.25} metalness={0.35} />
          </mesh>
          <mesh geometry={nodeGeometries.collar} rotation={[Math.PI / 2, 0, 0]}>
            <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export const HeroKnowledgeScene: React.FC = () => {
  const [isSoftwareGl] = useState(() => detectSoftwareWebGL());
  const envTexRef = useRef<THREE.Texture | null>(null);

  useEffect(() => {
    return () => {
      envTexRef.current?.dispose();
    };
  }, []);

  return (
    <div className="relative h-[320px] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-900 sm:h-[380px] lg:h-full lg:min-h-[430px]">
      <Canvas
        dpr={isSoftwareGl ? 1 : [1, 2]}
        camera={{ position: [0, 0.6, 6.2], fov: 42 }}
        gl={{
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
        }}
        onCreated={({ gl, scene }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.1;
          const pmrem = new THREE.PMREMGenerator(gl);
          const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
          scene.environment = env;
          envTexRef.current = env;
          pmrem.dispose();
        }}
      >
        <color attach="background" args={['#0F172A']} />
        <fog attach="fog" args={['#0F172A', 7, 15]} />
        <hemisphereLight args={['#DBEAFE', '#1E293B', 0.7]} />
        <directionalLight position={[5, 6, 5]} intensity={1.8} color="#FFF7ED" />
        <directionalLight position={[-4, -3, 4]} intensity={0.75} color="#60A5FA" />
        <KnowledgeOrbAssembly isSoftwareGl={isSoftwareGl} />
      </Canvas>

      {/* Clean Solid Label Bar (No backdrop-blur over WebGL) */}
      <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-center justify-between rounded-lg border border-slate-700 bg-slate-900/95 px-4 py-2.5 text-xs text-slate-200">
        <span className="font-medium text-white">Interactive 3D Concept Core</span>
        <span className="text-slate-400">Move cursor to orbit · Analogies · Diagrams · Cards</span>
      </div>
    </div>
  );
};

export default HeroKnowledgeScene;

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { SquishyToyMesh } from './SquishyToyMesh';
import { CrispyCrustLayer } from './CrispyCrustLayer';
import { useGameStore } from '../../store/useGameStore';
import { TOY_MAP } from '../../data/toys';

/**
 * Handcrafted scalloped Japanese-bakery porcelain dessert saucer with subtle speckled ceramic glaze.
 */
const CeramicDisplayDish: React.FC<{ tint: string }> = ({ tint }) => {
  const { saucerGeo, speckleTex } = useMemo(() => {
    // Lathe profile for a softly cupped artisanal dessert saucer
    const pts = [
      new THREE.Vector2(0.0, -0.095),
      new THREE.Vector2(1.85, -0.095),
      new THREE.Vector2(2.26, -0.075),
      new THREE.Vector2(2.58, 0.045),
      new THREE.Vector2(2.64, 0.078),
      new THREE.Vector2(2.56, 0.092),
      new THREE.Vector2(2.28, 0.025),
      new THREE.Vector2(1.82, 0.0),
      new THREE.Vector2(0.0, 0.0),
    ];
    const geo = new THREE.LatheGeometry(pts, 96);

    // Sculpt 18 delicate scalloped flower-petal flutes around the outer porcelain rim!
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const r = Math.hypot(x, z);
      if (r > 2.0) {
        const theta = Math.atan2(z, x);
        const rimT = THREE.MathUtils.smoothstep(r, 2.0, 2.64);
        const scallop = Math.cos(theta * 18) * 0.048 * rimT;
        const scaleR = (r + scallop) / r;
        pos.setXYZ(i, x * scaleR, y + Math.cos(theta * 18) * 0.012 * rimT, z * scaleR);
      }
    }
    geo.computeVertexNormals();

    // Subtle artisanal stoneware ceramic speckle texture
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 420; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const rad = 0.6 + Math.random() * 1.3;
      ctx.fillStyle = `rgba(150, 114, 92, ${0.06 + Math.random() * 0.12})`;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);

    return { saucerGeo: geo, speckleTex: tex };
  }, []);

  useEffect(() => {
    return () => {
      saucerGeo.dispose();
      speckleTex.dispose();
    };
  }, [saucerGeo, speckleTex]);

  return (
    <group position={[0, -0.005, 0]}>
      <mesh geometry={saucerGeo} receiveShadow castShadow>
        <meshPhysicalMaterial
          color={tint}
          map={speckleTex}
          roughness={0.34}
          metalness={0.0}
          clearcoat={0.55}
          clearcoatRoughness={0.24}
        />
      </mesh>
      {/* Delicate hand-painted warm caramel gold inner hairline ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <ringGeometry args={[1.88, 1.915, 72]} />
        <meshStandardMaterial
          color="#D8A778"
          roughness={0.45}
          transparent
          opacity={0.42}
        />
      </mesh>
      {/* Cozy studio linen table backdrop */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
        <circleGeometry args={[9.5, 48]} />
        <meshStandardMaterial color="#F6EBE0" roughness={0.96} metalness={0} />
      </mesh>
    </group>
  );
};

/**
 * Dreamy ultra-subtle warm sunlit air motes floating softly in the miniature studio background.
 */
const StudioAmbientMotes: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const motes = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        x: (Math.sin(i * 2.4) * 0.5 + (Math.random() - 0.5) * 0.5) * 5.2,
        y: 0.6 + ((i * 0.37) % 2.8),
        z: -1.4 - (i % 5) * 0.65,
        r: 0.018 + (i % 3) * 0.01,
        speed: 0.35 + (i % 4) * 0.14,
        phase: i * 1.3,
      })),
    [],
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (!groupRef.current) return;
    groupRef.current.children.forEach((child, idx) => {
      const m = motes[idx];
      child.position.y = m.y + Math.sin(t * m.speed + m.phase) * 0.18;
      child.position.x = m.x + Math.cos(t * m.speed * 0.7 + m.phase) * 0.12;
    });
  });

  return (
    <group ref={groupRef}>
      {motes.map((m, i) => (
        <mesh key={i} position={[m.x, m.y, m.z]}>
          <sphereGeometry args={[m.r, 8, 8]} />
          <meshBasicMaterial color="#FFF7E8" transparent opacity={0.48} />
        </mesh>
      ))}
    </group>
  );
};

interface StageRigProps {
  onInteractingChange: (active: boolean) => void;
  orbitEnabled: boolean;
}

const StageRig: React.FC<StageRigProps> = ({ onInteractingChange, orbitEnabled }) => {
  const currentToyId = useGameStore((s) => s.currentToyId);
  const physics = useGameStore((s) => s.physicsOverrides[s.currentToyId]);
  const crustPhase = useGameStore((s) => s.crustPhase);

  const toyDef = TOY_MAP[currentToyId];
  const stageGroupRef = useRef<THREE.Group>(null);
  const controlsRef = useRef<OrbitControlsImpl>(null);

  const shakeAmountRef = useRef(0);
  const [shatterPopCount, setShatterPopCount] = useState(0);

  const triggerShake = useCallback((strength: number) => {
    shakeAmountRef.current = Math.min(1, shakeAmountRef.current + strength * 0.72);
  }, []);

  const triggerCoreShatterPop = useCallback(() => {
    setShatterPopCount((c) => c + 1);
  }, []);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    if (stageGroupRef.current && shakeAmountRef.current > 0.002) {
      const mag = shakeAmountRef.current * 0.055;
      stageGroupRef.current.position.set(
        (Math.random() - 0.5) * mag,
        (Math.random() - 0.5) * mag * 0.6,
        (Math.random() - 0.5) * mag,
      );
      shakeAmountRef.current *= Math.exp(-15 * dt);
    } else if (stageGroupRef.current) {
      stageGroupRef.current.position.set(0, 0, 0);
      shakeAmountRef.current = 0;
    }
  });

  const isCoveredByCrust = toyDef.hasCrispyShell && crustPhase !== 'shattered';

  return (
    <>
      {/* Warm golden-hour miniature studio lighting */}
      <ambientLight intensity={0.65} color="#FFF7EE" />
      <hemisphereLight args={['#FFFDF9', '#EBD3BE', 0.7]} />

      <directionalLight
        position={[3.4, 5.6, 4.4]}
        intensity={1.45}
        color="#FFF3E2"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={16}
        shadow-camera-left={-3.5}
        shadow-camera-right={3.5}
        shadow-camera-top={3.5}
        shadow-camera-bottom={-3.5}
        shadow-bias={-0.0004}
      />

      {/* Soft blush fill light */}
      <directionalLight position={[-4.2, 2.6, 2.4]} intensity={0.62} color="#FFE4E2" />

      {/* Warm honey backlight for lush translucent rim glow */}
      <directionalLight position={[0.2, 3.0, -4.5]} intensity={0.85} color="#FFF5E4" />

      {/* Procedural Studio Softbox Environment (100% offline-safe crisp catchlights) */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#FFF9F0"
          position={[0, 6, 2]}
          rotation={[Math.PI / 2.2, 0, 0]}
          scale={[8, 6, 1]}
        />
        <Lightformer
          form="circle"
          intensity={1.8}
          color="#FFE7D1"
          position={[4.8, 3.2, 4.2]}
          rotation={[0, -Math.PI / 4, 0]}
          scale={5}
        />
        <Lightformer
          form="circle"
          intensity={1.35}
          color="#FCE2EC"
          position={[-4.8, 2.6, 3.2]}
          rotation={[0, Math.PI / 4, 0]}
          scale={5}
        />
        <Lightformer
          form="rect"
          intensity={1.0}
          color="#FFFDF9"
          position={[0, 2.2, -5.8]}
          scale={[10, 4, 1]}
        />
      </Environment>

      <StudioAmbientMotes />

      <group ref={stageGroupRef}>
        <CeramicDisplayDish tint={toyDef.palette.plateTint} />

        <SquishyToyMesh
          key={currentToyId}
          toyId={currentToyId}
          physics={physics}
          coveredByCrust={isCoveredByCrust}
          shatterPopCount={shatterPopCount}
          onToyDragStateChange={onInteractingChange}
        />

        {toyDef.hasCrispyShell && (
          <CrispyCrustLayer
            physics={physics}
            onCameraShake={triggerShake}
            onCoreShatterImpulse={triggerCoreShatterPop}
            onInteractingChange={onInteractingChange}
          />
        )}

        <ContactShadows
          position={[0, 0.003, 0]}
          opacity={0.36}
          scale={6.2}
          blur={2.0}
          far={2.6}
          color="#784A32"
          resolution={256}
        />
      </group>

      <OrbitControls
        ref={controlsRef}
        enabled={orbitEnabled}
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.075}
        target={[0, 0.72, 0]}
        minDistance={2.5}
        maxDistance={6.2}
        minPolarAngle={0.28}
        maxPolarAngle={Math.PI / 2 - 0.08}
      />
    </>
  );
};

export const StudioScene: React.FC = () => {
  const currentToyId = useGameStore((s) => s.currentToyId);
  const interactionMode = useGameStore((s) => s.interactionMode);
  const toyDef = TOY_MAP[currentToyId];

  const [isInteractingWithToy, setIsInteractingWithToy] = useState(false);

  const handleInteractingChange = useCallback((active: boolean) => {
    setIsInteractingWithToy(active);
  }, []);

  const orbitEnabled = interactionMode === 'orbit' || !isInteractingWithToy;

  return (
    <div
      className="studio-canvas-wrap"
      style={{
        background: `radial-gradient(circle at 50% 36%, ${toyDef.palette.studioBgTop} 0%, ${toyDef.palette.studioBgBottom} 100%)`,
      }}
    >
      <Canvas
        shadows="percentage"
        dpr={[1, 2]}
        camera={{ position: [0.22, 1.84, 3.68], fov: 34, near: 0.1, far: 40 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
          powerPreference: 'high-performance',
        }}
      >
        <StageRig
          onInteractingChange={handleInteractingChange}
          orbitEnabled={orbitEnabled}
        />
      </Canvas>
    </div>
  );
};

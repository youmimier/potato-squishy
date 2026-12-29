import React, { useCallback, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { SquishyToyMesh } from './SquishyToyMesh';
import { CrispyCrustLayer } from './CrispyCrustLayer';
import { useGameStore } from '../../store/useGameStore';
import { TOY_MAP } from '../../data/toys';

/**
 * Handcrafted warm-cream ceramic saucer/coaster giving the miniature toy
 * scale, soft grounding shadows, and a cozy surface for crispy wax shards to clatter onto.
 */
const CeramicDisplayDish: React.FC<{ tint: string }> = ({ tint }) => {
  return (
    <group position={[0, -0.055, 0]}>
      {/* Main smooth porcelain plate body */}
      <mesh receiveShadow castShadow position={[0, 0, 0]}>
        <cylinderGeometry args={[2.55, 2.28, 0.11, 64]} />
        <meshPhysicalMaterial
          color={tint}
          roughness={0.46}
          metalness={0.0}
          clearcoat={0.35}
          clearcoatRoughness={0.32}
        />
      </mesh>
      {/* Delicate softly rounded raised ceramic rim */}
      <mesh receiveShadow castShadow position={[0, 0.052, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.52, 0.075, 20, 72]} />
        <meshPhysicalMaterial
          color={tint}
          roughness={0.4}
          clearcoat={0.42}
          clearcoatRoughness={0.28}
        />
      </mesh>
      {/* Subtle warm caramel studio mat underneath the dish */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]}>
        <circleGeometry args={[7.5, 48]} />
        <meshStandardMaterial color="#F7EDE2" roughness={0.95} metalness={0} />
      </mesh>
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
    shakeAmountRef.current = Math.min(1, shakeAmountRef.current + strength * 0.7);
  }, []);

  const triggerCoreShatterPop = useCallback(() => {
    setShatterPopCount((c) => c + 1);
  }, []);

  // Micro tactile shake feedback on crust crack & shatter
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
      {/* Cozy warm miniature-studio lighting */}
      <ambientLight intensity={0.62} color="#FFF6EC" />
      <hemisphereLight args={['#FFFDF9', '#EED8C5', 0.65]} />

      {/* Main warm key softbox light */}
      <directionalLight
        position={[3.6, 5.8, 4.2]}
        intensity={1.38}
        color="#FFF3E4"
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

      {/* Soft peach fill light from left */}
      <directionalLight position={[-4.2, 2.8, 2.2]} intensity={0.55} color="#FFE5E2" />

      {/* Gentle rim light for crisp 3D volume separation */}
      <directionalLight position={[0.4, 3.2, -4.6]} intensity={0.68} color="#FFF9F0" />

      {/* 100% Procedural Studio Softbox Environment (no external HDRI network dependency!) */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#FFF8EE"
          position={[0, 6, 2]}
          rotation={[Math.PI / 2.2, 0, 0]}
          scale={[8, 6, 1]}
        />
        <Lightformer
          form="circle"
          intensity={1.5}
          color="#FFE8D6"
          position={[5, 3, 4]}
          rotation={[0, -Math.PI / 4, 0]}
          scale={5}
        />
        <Lightformer
          form="circle"
          intensity={1.2}
          color="#FCE4EC"
          position={[-5, 2.5, 3]}
          rotation={[0, Math.PI / 4, 0]}
          scale={5}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#FFFDF9"
          position={[0, 2, -6]}
          scale={[10, 4, 1]}
        />
      </Environment>

      {/* Main Miniature Display Stage */}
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
          position={[0, 0.002, 0]}
          opacity={0.34}
          scale={6.4}
          blur={2.1}
          far={2.6}
          color="#7A4C35"
          resolution={256}
        />
      </group>

      {/* Smooth Camera Controls: drag empty space or switch to Orbit mode to inspect every angle */}
      <OrbitControls
        ref={controlsRef}
        enabled={orbitEnabled}
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.075}
        target={[0, 0.72, 0]}
        minDistance={2.8}
        maxDistance={6.6}
        minPolarAngle={0.28}
        maxPolarAngle={Math.PI / 2 - 0.1}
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
        background: `radial-gradient(circle at 50% 38%, ${toyDef.palette.studioBgTop} 0%, ${toyDef.palette.studioBgBottom} 100%)`,
      }}
    >
      <Canvas
        shadows="percentage"
        dpr={[1, 2]}
        camera={{ position: [0.35, 2.05, 4.15], fov: 36, near: 0.1, far: 40 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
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

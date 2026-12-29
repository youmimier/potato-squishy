import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { SquishyToyMesh } from './SquishyToyMesh';
import { CrispyCrustLayer } from './CrispyCrustLayer';
import { PlasticBagMesh, createPouchTouchBridge } from './PlasticBagMesh';
import { SweetPotatoSurfaceField } from '../../engine/plasticBagEngine';
import { useGameStore } from '../../store/useGameStore';
import { TOY_MAP } from '../../data/toys';

/**
 * Subtle warm cream studio paper/linen tabletop texture (NO harsh graph-paper grid!).
 */
function createTabletopTextures() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#F3EBE0';
  ctx.fillRect(0, 0, size, size);

  // Ultra-fine matte paper/cotton studio sweep micro-grain (invisible as grid, adds warmth & tactile depth)
  for (let i = 0; i < 6000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const shade = Math.random() > 0.5 ? 'rgba(255,252,246,0.28)' : 'rgba(196,176,154,0.14)';
    ctx.fillStyle = shade;
    ctx.fillRect(x, y, 2, 2);
  }

  const studioSurfaceMap = new THREE.CanvasTexture(canvas);
  studioSurfaceMap.colorSpace = THREE.SRGBColorSpace;
  studioSurfaceMap.wrapS = THREE.RepeatWrapping;
  studioSurfaceMap.wrapT = THREE.RepeatWrapping;
  studioSurfaceMap.repeat.set(4, 4);

  const cSize = 256;
  const cerCanvas = document.createElement('canvas');
  cerCanvas.width = cSize;
  cerCanvas.height = cSize;
  const cCtx = cerCanvas.getContext('2d')!;
  cCtx.fillStyle = '#3B3633';
  cCtx.fillRect(0, 0, cSize, cSize);
  for (let i = 0; i < 700; i++) {
    const x = Math.random() * cSize;
    const y = Math.random() * cSize;
    const v = Math.random() > 0.45 ? 74 : 38;
    cCtx.fillStyle = `rgba(${v + 6}, ${v + 2}, ${v}, 0.18)`;
    cCtx.fillRect(x, y, 2, 2);
  }
  const ceramicMap = new THREE.CanvasTexture(cerCanvas);
  ceramicMap.colorSpace = THREE.SRGBColorSpace;

  return { studioSurfaceMap, ceramicMap };
}

const StudioTabletopStage: React.FC<{ showDessertPlate: boolean }> = ({ showDessertPlate }) => {
  const { plateGeo, studioSurfaceMap, ceramicMap } = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -0.09),
      new THREE.Vector2(1.55, -0.09),
      new THREE.Vector2(1.96, -0.055),
      new THREE.Vector2(2.24, 0.052),
      new THREE.Vector2(2.28, 0.08),
      new THREE.Vector2(2.2, 0.088),
      new THREE.Vector2(1.95, 0.02),
      new THREE.Vector2(1.6, -0.002),
      new THREE.Vector2(0.0, -0.002),
    ];
    const pGeo = new THREE.LatheGeometry(pts, 72);
    pGeo.computeVertexNormals();
    const maps = createTabletopTextures();
    return { plateGeo: pGeo, ...maps };
  }, []);

  useEffect(() => {
    return () => {
      plateGeo.dispose();
      studioSurfaceMap.dispose();
      ceramicMap.dispose();
    };
  }, [plateGeo, studioSurfaceMap, ceramicMap]);

  return (
    <group position={[0, -0.002, 0]}>
      {showDessertPlate && (
        <mesh geometry={plateGeo} receiveShadow castShadow>
          <meshStandardMaterial map={ceramicMap} roughness={0.74} metalness={0.04} />
        </mesh>
      )}

      {/* Clean matte warm cream food-photography tabletop */}
      <mesh
        receiveShadow
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, showDessertPlate ? -0.092 : -0.002, 0]}
      >
        <circleGeometry args={[14, 64]} />
        <meshStandardMaterial map={studioSurfaceMap} roughness={0.96} metalness={0.0} />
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
  const bagged = useGameStore((s) => s.bagged);

  const toyDef = TOY_MAP[currentToyId];
  const stageGroupRef = useRef<THREE.Group>(null);
  const controlsRef = useRef<OrbitControlsImpl>(null);

  // Shared real-time communication channels between SweetPotatoMesh and PlasticBagMesh
  const pouchBridgeRef = useRef(createPouchTouchBridge());
  const surfaceFieldRef = useRef(new SweetPotatoSurfaceField());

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
      const mag = shakeAmountRef.current * 0.05;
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

  const isSweetPotato =
    currentToyId === 'roasted-sweet-potato' || currentToyId === 'crispy-sweet-potato';
  const showPouch = isSweetPotato && bagged;
  const showDessertPlate = !isSweetPotato;
  const isCoveredByCrust = toyDef.hasCrispyShell && crustPhase !== 'shattered';

  // Gentle natural diagonal rest angle inside the square pouch
  const potatoRotY = isSweetPotato ? 0.52 : 0;

  return (
    <>
      {/* Soft Natural Food-Photography Studio Lighting (raking key for skin micro-relief + slim elongated reflections for clear film!) */}
      <ambientLight intensity={0.46} color="#FFFBF4" />
      <hemisphereLight args={['#FFFDF8', '#CEB9A2', 0.48]} />

      {/* Main soft side-window daylight key */}
      <directionalLight
        position={[-3.6, 4.8, 3.4]}
        intensity={1.75}
        color="#FFF8EE"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={16}
        shadow-camera-left={-3.2}
        shadow-camera-right={3.2}
        shadow-camera-top={3.2}
        shadow-camera-bottom={-3.2}
        shadow-bias={-0.0003}
      />

      {/* Subtle warm bounce fill from opposite side */}
      <directionalLight position={[4.2, 3.2, 2.0]} intensity={0.62} color="#F7EBDD" />

      {/* Slender rear-top studio strip light to produce soft elongated film highlights on wrinkles */}
      <directionalLight position={[0.4, 3.8, -4.4]} intensity={0.95} color="#FFFDF9" />

      {/* Slender Strip-Softbox Studio Environment (produces realistic slender irregular film glints, NOT blinding white squares!) */}
      <Environment resolution={256} frames={1}>
        {/* Narrow vertical window strip left-front */}
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#FFFFFF"
          position={[-4.6, 3.8, 3.0]}
          rotation={[0, Math.PI / 3.2, 0]}
          scale={[1.4, 5.8, 1]}
        />
        {/* Slender overhead hair/rim strip */}
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#FFFDF7"
          position={[0.5, 5.8, -2.6]}
          rotation={[Math.PI / 2.4, 0, 0.25]}
          scale={[6.2, 1.1, 1]}
        />
        {/* Warm soft side bounce card right */}
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#FBF2E6"
          position={[5.2, 2.6, 1.8]}
          rotation={[0, -Math.PI / 2.6, 0]}
          scale={[3.2, 3.8, 1]}
        />
      </Environment>

      <group ref={stageGroupRef}>
        <StudioTabletopStage showDessertPlate={showDessertPlate} />

        {/* Sweet Potato / Core */}
        <group rotation={[0, potatoRotY, 0]}>
          <SquishyToyMesh
            key={currentToyId}
            toyId={currentToyId}
            physics={physics}
            bagged={showPouch}
            pouchBridgeRef={pouchBridgeRef}
            surfaceFieldRef={surfaceFieldRef}
            coveredByCrust={isCoveredByCrust}
            shatterPopCount={shatterPopCount}
            onToyDragStateChange={onInteractingChange}
          />

          {toyDef.hasCrispyShell && (
            <CrispyCrustLayer
              physics={physics}
              bagged={showPouch}
              pouchBridgeRef={pouchBridgeRef}
              onCameraShake={triggerShake}
              onCoreShatterImpulse={triggerCoreShatterPop}
              onInteractingChange={onInteractingChange}
            />
          )}
        </group>

        {/* Independent 3D Soft Thin-Film Plastic Bag draped live over the sweet potato's deformed surface! */}
        <PlasticBagMesh
          visible={showPouch}
          bridgeRef={pouchBridgeRef}
          surfaceFieldRef={surfaceFieldRef}
        />

        <ContactShadows
          key={currentToyId}
          frames={2}
          position={[0, 0.004, 0]}
          opacity={0.44}
          scale={5.4}
          blur={1.65}
          far={2.2}
          color="#4A3424"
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
        target={[0, 0.36, 0]}
        minDistance={2.5}
        maxDistance={6.6}
        minPolarAngle={0.22}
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
        background: `radial-gradient(circle at 50% 38%, ${toyDef.palette.studioBgTop} 0%, ${toyDef.palette.studioBgBottom} 100%)`,
      }}
    >
      <Canvas
        shadows="percentage"
        dpr={[1, 2]}
        camera={{ position: [0.14, 2.22, 3.28], fov: 32, near: 0.1, far: 40 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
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

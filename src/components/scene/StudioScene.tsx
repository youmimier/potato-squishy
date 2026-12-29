import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { SquishyToyMesh } from './SquishyToyMesh';
import { CrispyCrustLayer } from './CrispyCrustLayer';
import { PlasticPouchMesh, createPouchTouchBridge } from './PlasticPouchMesh';
import { useGameStore } from '../../store/useGameStore';
import { TOY_MAP } from '../../data/toys';

/**
 * Generates a realistic warm beige woven linen table-mat texture (matching the exact linen cloth
 * under the square plastic pouch in the user's reference photo!) + dark stoneware ceramic glaze.
 */
function createTabletopTextures() {
  // 1. Warm Beige Woven Linen Cloth (512x512 seamless cross-hatch fabric weave)
  const lSize = 512;
  const linenCanvas = document.createElement('canvas');
  linenCanvas.width = lSize;
  linenCanvas.height = lSize;
  const lCtx = linenCanvas.getContext('2d')!;

  lCtx.fillStyle = '#D9C3A8';
  lCtx.fillRect(0, 0, lSize, lSize);

  const threadStep = 8;
  // Warp & weft woven linen threads
  for (let y = 0; y < lSize; y += threadStep) {
    const shade = (y / threadStep) % 2 === 0 ? 'rgba(182, 148, 114, 0.24)' : 'rgba(238, 222, 202, 0.24)';
    lCtx.fillStyle = shade;
    lCtx.fillRect(0, y, lSize, threadStep * 0.55);
  }
  for (let x = 0; x < lSize; x += threadStep) {
    const shade = (x / threadStep) % 2 === 0 ? 'rgba(176, 142, 108, 0.22)' : 'rgba(242, 228, 208, 0.2)';
    lCtx.fillStyle = shade;
    lCtx.fillRect(x, 0, threadStep * 0.55, lSize);
  }
  // Subtle natural slub texture
  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * lSize;
    const y = Math.random() * lSize;
    lCtx.fillStyle = Math.random() > 0.5 ? 'rgba(148,116,84,0.12)' : 'rgba(248,236,220,0.12)';
    lCtx.fillRect(x, y, 2, 2);
  }

  const linenMap = new THREE.CanvasTexture(linenCanvas);
  linenMap.colorSpace = THREE.SRGBColorSpace;
  linenMap.wrapS = THREE.RepeatWrapping;
  linenMap.wrapT = THREE.RepeatWrapping;
  linenMap.repeat.set(7, 7);
  linenMap.anisotropy = 8;

  // 2. Dark matte stoneware ceramic glaze (for Mont Blanc & Peach Jelly)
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

  return { linenMap, ceramicMap };
}

/**
 * Clean real-world tabletop matching the reference photo's warm beige woven linen cloth,
 * plus an optional stoneware dessert dish when viewing unbagged desserts.
 */
const WovenLinenTableStage: React.FC<{ showDessertPlate: boolean }> = ({ showDessertPlate }) => {
  const { plateGeo, linenMap, ceramicMap } = useMemo(() => {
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
      linenMap.dispose();
      ceramicMap.dispose();
    };
  }, [plateGeo, linenMap, ceramicMap]);

  return (
    <group position={[0, -0.002, 0]}>
      {showDessertPlate && (
        <mesh geometry={plateGeo} receiveShadow castShadow>
          <meshStandardMaterial map={ceramicMap} roughness={0.74} metalness={0.04} />
        </mesh>
      )}

      {/* Warm beige woven linen cloth mat (1:1 match to reference photo!) */}
      <mesh
        receiveShadow
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, showDessertPlate ? -0.092 : -0.002, 0]}
      >
        <circleGeometry args={[12, 64]} />
        <meshStandardMaterial map={linenMap} roughness={0.92} metalness={0.0} />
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
  const pouchBridgeRef = useRef(createPouchTouchBridge());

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

  // Align the roasted/crispy sweet potato diagonally (~33°) inside the square pouch, matching the photo 1:1!
  const potatoRotY = isSweetPotato ? 0.58 : 0;

  return (
    <>
      {/* Bright, Clean Natural Daylight Tabletop Photography Lighting (crisp white glints on clear plastic pouch!) */}
      <ambientLight intensity={0.62} color="#FFFBF5" />
      <hemisphereLight args={['#FFFFFF', '#D5BFA5', 0.58]} />

      {/* Main soft window daylight from upper-left-front */}
      <directionalLight
        position={[-3.2, 5.4, 3.8]}
        intensity={1.75}
        color="#FFF9F2"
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

      {/* Soft warm fill from right */}
      <directionalLight position={[4.0, 3.6, 2.2]} intensity={0.75} color="#FFF2E4" />

      {/* Crisp rear-top rim strip light to make clear OPP plastic creases shine dynamically on orbit! */}
      <directionalLight position={[0.5, 4.5, -4.2]} intensity={0.95} color="#FFFFFF" />

      {/* High-Contrast Bright Window Softbox Reflections (essential for unmistakable transparent plastic pouch look!) */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={3.2}
          color="#FFFFFF"
          position={[-3.8, 4.8, 3.2]}
          rotation={[Math.PI / 3.2, Math.PI / 4.5, 0]}
          scale={[4.5, 6.2, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#FFFDF8"
          position={[4.2, 5.2, -2.5]}
          rotation={[Math.PI / 3.0, -Math.PI / 3.0, 0]}
          scale={[5.0, 4.5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.8}
          color="#FFF8EE"
          position={[0, 6.5, 0.5]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[7.5, 7.5, 1]}
        />
      </Environment>

      <group ref={stageGroupRef}>
        <WovenLinenTableStage showDessertPlate={showDessertPlate} />

        {/* Sweet Potato / Inner Core rotated diagonally inside the square pouch just like the photo! */}
        <group rotation={[0, potatoRotY, 0]}>
          <SquishyToyMesh
            key={currentToyId}
            toyId={currentToyId}
            physics={physics}
            bagged={showPouch}
            pouchBridgeRef={pouchBridgeRef}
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

        {/* Independent 3D Soft Square Clear Heat-Sealed Plastic Pouch (separate physics + delayed drag follow!) */}
        <PlasticPouchMesh visible={showPouch} bridgeRef={pouchBridgeRef} />

        <ContactShadows
          position={[0, 0.004, 0]}
          opacity={0.34}
          scale={5.4}
          blur={1.85}
          far={2.4}
          color="#5C4430"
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
        target={[0, 0.42, 0]}
        minDistance={2.6}
        maxDistance={6.6}
        minPolarAngle={0.18}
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
        background: `radial-gradient(circle at 50% 35%, ${toyDef.palette.studioBgTop} 0%, ${toyDef.palette.studioBgBottom} 100%)`,
      }}
    >
      <Canvas
        shadows="percentage"
        dpr={[1, 2]}
        camera={{ position: [0.06, 2.75, 2.95], fov: 32, near: 0.1, far: 40 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.04,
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

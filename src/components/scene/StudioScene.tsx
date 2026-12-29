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
 * Generates procedural natural oak/walnut wood tabletop & stoneware clay ceramic maps
 * for authentic editorial food photography (zero flat plastic/cartoon surfaces).
 */
function createTableAndStonewareTextures() {
  // 1. Warm Dark Roasted-Walnut Rustic Wood Board (1024x1024)
  const wSize = 1024;
  const woodCanvas = document.createElement('canvas');
  woodCanvas.width = wSize;
  woodCanvas.height = wSize;
  const wCtx = woodCanvas.getContext('2d')!;

  wCtx.fillStyle = '#4E3828';
  wCtx.fillRect(0, 0, wSize, wSize);

  for (let y = 0; y < wSize; y += 2) {
    const wave = Math.sin(y * 0.032) * 14 + Math.sin(y * 0.11) * 4;
    const tone = Math.sin((y + wave) * 0.18) * 11;
    const r = Math.round(78 + tone);
    const g = Math.round(56 + tone * 0.8);
    const b = Math.round(40 + tone * 0.65);
    wCtx.fillStyle = `rgb(${r},${g},${b})`;
    wCtx.fillRect(0, y, wSize, 2);
  }
  for (let i = 0; i < 480; i++) {
    const y = Math.random() * wSize;
    const x = Math.random() * wSize;
    const len = 80 + Math.random() * 360;
    wCtx.strokeStyle =
      Math.random() > 0.45 ? 'rgba(28, 18, 12, 0.28)' : 'rgba(128, 94, 66, 0.16)';
    wCtx.lineWidth = 0.8 + Math.random() * 2.4;
    wCtx.beginPath();
    wCtx.moveTo(x, y);
    wCtx.lineTo(x + len, y + (Math.random() - 0.5) * 4);
    wCtx.stroke();
  }

  const woodMap = new THREE.CanvasTexture(woodCanvas);
  woodMap.colorSpace = THREE.SRGBColorSpace;
  woodMap.wrapS = THREE.RepeatWrapping;
  woodMap.wrapT = THREE.RepeatWrapping;
  woodMap.repeat.set(2.5, 2.5);
  woodMap.anisotropy = 8;

  // 2. Hand-thrown Japanese dark stoneware ceramic glaze texture (512x512)
  const cSize = 512;
  const cerCanvas = document.createElement('canvas');
  cerCanvas.width = cSize;
  cerCanvas.height = cSize;
  const cCtx = cerCanvas.getContext('2d')!;
  cCtx.fillStyle = '#383431';
  cCtx.fillRect(0, 0, cSize, cSize);

  // Subtle iron-fleck ceramic speckles & wheel-thrown kiln streaks
  for (let i = 0; i < 1800; i++) {
    const x = Math.random() * cSize;
    const y = Math.random() * cSize;
    const rad = 0.6 + Math.random() * 1.8;
    const v = Math.random() > 0.45 ? 74 : 36;
    cCtx.fillStyle = `rgba(${v + 8}, ${v + 3}, ${v}, ${0.14 + Math.random() * 0.2})`;
    cCtx.beginPath();
    cCtx.arc(x, y, rad, 0, Math.PI * 2);
    cCtx.fill();
  }
  for (let y = 0; y < cSize; y += 3) {
    cCtx.strokeStyle = `rgba(88, 78, 70, ${0.06 + (y % 9 === 0 ? 0.08 : 0)})`;
    cCtx.lineWidth = 1.2;
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    cCtx.lineTo(cSize, y);
    cCtx.stroke();
  }

  const ceramicMap = new THREE.CanvasTexture(cerCanvas);
  ceramicMap.colorSpace = THREE.SRGBColorSpace;
  ceramicMap.wrapS = THREE.RepeatWrapping;
  ceramicMap.wrapT = THREE.RepeatWrapping;
  ceramicMap.anisotropy = 4;

  // 3. Unbleached rustic kraft baking-paper liner texture (for authentic street/oven roasted sweet potato!)
  const pCanvas = document.createElement('canvas');
  pCanvas.width = 512;
  pCanvas.height = 512;
  const pCtx = pCanvas.getContext('2d')!;
  pCtx.fillStyle = '#C9AD88';
  pCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const dark = Math.random() > 0.5;
    pCtx.fillStyle = dark ? 'rgba(130, 98, 62, 0.12)' : 'rgba(232, 212, 184, 0.12)';
    pCtx.fillRect(x, y, 2 + Math.random() * 4, 1.5);
  }
  // Subtle warm caramel oil stain right in the center where the hot sweet potato sits!
  const oilG = pCtx.createRadialGradient(256, 256, 18, 256, 256, 165);
  oilG.addColorStop(0, 'rgba(128, 76, 32, 0.36)');
  oilG.addColorStop(0.6, 'rgba(150, 98, 46, 0.16)');
  oilG.addColorStop(1, 'rgba(150, 98, 46, 0)');
  pCtx.fillStyle = oilG;
  pCtx.fillRect(0, 0, 512, 512);

  const paperMap = new THREE.CanvasTexture(pCanvas);
  paperMap.colorSpace = THREE.SRGBColorSpace;

  return { woodMap, ceramicMap, paperMap };
}

/**
 * Hand-thrown Japanese dark matte stoneware plate resting on natural oak wood tabletop,
 * with an authentic crinkled unbleached kraft baking-paper liner for roasted sweet potatoes.
 */
const ArtisanalStonewareStage: React.FC<{
  showPlate: boolean;
  showKraftPaper: boolean;
}> = ({ showPlate, showKraftPaper }) => {
  const { plateGeo, paperGeo, woodMap, ceramicMap, paperMap } = useMemo(() => {
    // Organic slightly-uneven hand-thrown stoneware ceramic plate profile
    const pts = [
      new THREE.Vector2(0.0, -0.11),
      new THREE.Vector2(1.75, -0.11),
      new THREE.Vector2(2.22, -0.07),
      new THREE.Vector2(2.6, 0.065),
      new THREE.Vector2(2.65, 0.095),
      new THREE.Vector2(2.56, 0.105),
      new THREE.Vector2(2.26, 0.024),
      new THREE.Vector2(1.85, -0.004),
      new THREE.Vector2(0.0, -0.004),
    ];
    const pGeo = new THREE.LatheGeometry(pts, 96);
    // Subtle hand-thrown pottery rim organic undulation
    const pPos = pGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pPos.count; i++) {
      const x = pPos.getX(i);
      const y = pPos.getY(i);
      const z = pPos.getZ(i);
      const r = Math.hypot(x, z);
      if (r > 1.9) {
        const theta = Math.atan2(z, x);
        const handWave = Math.sin(theta * 3 + 0.5) * 0.009 + Math.cos(theta * 5) * 0.005;
        pPos.setY(i, y + handWave);
      }
    }
    pGeo.computeVertexNormals();

    // Organically crinkled square kraft baking parchment sheet
    const kGeo = new THREE.PlaneGeometry(3.05, 2.35, 36, 28);
    kGeo.rotateX(-Math.PI / 2);
    const kPos = kGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < kPos.count; i++) {
      const x = kPos.getX(i);
      const z = kPos.getZ(i);
      const dist = Math.hypot(x * 0.72, z * 0.92);
      // Flat under the potato, gently curling up along the plate edge with realistic paper creases
      const edgeCurl = THREE.MathUtils.smoothstep(dist, 0.95, 1.55) * 0.075;
      const crinkle =
        (Math.sin(x * 6.5 + z * 4.2) * 0.008 + Math.cos(x * 11 - z * 8.5) * 0.005) *
        THREE.MathUtils.smoothstep(dist, 0.55, 1.35);
      kPos.setY(i, 0.002 + edgeCurl + crinkle);
    }
    kGeo.computeVertexNormals();

    const maps = createTableAndStonewareTextures();
    return { plateGeo: pGeo, paperGeo: kGeo, ...maps };
  }, []);

  useEffect(() => {
    return () => {
      plateGeo.dispose();
      paperGeo.dispose();
      woodMap.dispose();
      ceramicMap.dispose();
      paperMap.dispose();
    };
  }, [plateGeo, paperGeo, woodMap, ceramicMap, paperMap]);

  return (
    <group position={[0, -0.002, 0]}>
      {/* Hand-thrown dark matte charcoal stoneware plate (used for Crispy, Mont Blanc & Jelly) */}
      {showPlate && (
        <mesh geometry={plateGeo} scale={[0.88, 0.88, 0.88]} receiveShadow castShadow>
          <meshStandardMaterial
            map={ceramicMap}
            color="#4A433F"
            roughness={0.76}
            metalness={0.04}
          />
        </mesh>
      )}

      {/* Unbleached rustic kraft baking parchment liner (for crispy sweet potato) */}
      {showKraftPaper && (
        <mesh geometry={paperGeo} scale={[0.86, 0.86, 0.86]} rotation={[0, 0.14, 0]} receiveShadow>
          <meshStandardMaterial
            map={paperMap}
            roughness={0.92}
            metalness={0.0}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Natural rustic dark-walnut wooden cutting board / tabletop (matches reference photo directly!) */}
      <mesh
        receiveShadow
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, showPlate ? -0.1 : -0.002, 0]}
      >
        <circleGeometry args={[12, 64]} />
        <meshStandardMaterial map={woodMap} roughness={0.78} metalness={0.02} />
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
  const showPlate = currentToyId !== 'roasted-sweet-potato';
  const showKraftPaper = currentToyId === 'crispy-sweet-potato';

  return (
    <>
      {/* Cozy Hearth & Side-Window Food Photography Lighting (bright crisp highlights on wet caramel glaze!) */}
      <ambientLight intensity={0.32} color="#F7EBDD" />
      <hemisphereLight args={['#FFF5E8', '#543824', 0.48]} />

      {/* Main crisp window key light from upper-left-front (catches wet honey reflection on left flank!) */}
      <directionalLight
        position={[-3.2, 4.6, 4.0]}
        intensity={2.25}
        color="#FFF6EA"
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

      {/* Warm hearth firelight glow from right-rear (exact golden warmth from reference photo!) */}
      <directionalLight position={[4.2, 2.4, -2.2]} intensity={1.45} color="#FFB86B" />

      {/* Crisp overhead rim light to illuminate the craggy broken golden flesh */}
      <directionalLight position={[0.4, 4.4, 1.2]} intensity={0.85} color="#FFEBD0" />

      {/* Realistic Studio Softbox Window Environment */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#FFFBF5"
          position={[-4.5, 3.2, 3.8]}
          rotation={[0, Math.PI / 3.5, 0]}
          scale={[3.8, 5.2, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#FFF2DC"
          position={[0, 6.2, 1.8]}
          rotation={[Math.PI / 2.2, 0, 0]}
          scale={[6.5, 4.5, 1]}
        />
        <Lightformer
          form="circle"
          intensity={2.2}
          color="#FFAE52"
          position={[5.2, 2.0, -3.5]}
          rotation={[0, -Math.PI / 1.6, 0]}
          scale={4.5}
        />
      </Environment>

      <group ref={stageGroupRef}>
        <ArtisanalStonewareStage showPlate={showPlate} showKraftPaper={showKraftPaper} />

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
          position={[0, 0.005, 0]}
          opacity={0.48}
          scale={5.8}
          blur={1.7}
          far={2.4}
          color="#241710"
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
        target={[0, 0.52, 0]}
        minDistance={2.8}
        maxDistance={6.8}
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
        background: `radial-gradient(circle at 64% 30%, ${toyDef.palette.studioBgTop} 0%, ${toyDef.palette.studioBgBottom} 100%)`,
      }}
    >
      <Canvas
        shadows="percentage"
        dpr={[1, 2]}
        camera={{ position: [0.12, 1.62, 4.45], fov: 31, near: 0.1, far: 40 }}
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

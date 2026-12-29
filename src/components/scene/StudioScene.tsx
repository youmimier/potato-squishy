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
  // 1. Warm Natural Oak/Walnut Wood Grain (1024x1024)
  const wSize = 1024;
  const woodCanvas = document.createElement('canvas');
  woodCanvas.width = wSize;
  woodCanvas.height = wSize;
  const wCtx = woodCanvas.getContext('2d')!;

  wCtx.fillStyle = '#B89B7C';
  wCtx.fillRect(0, 0, wSize, wSize);

  for (let y = 0; y < wSize; y += 2) {
    const wave = Math.sin(y * 0.032) * 14 + Math.sin(y * 0.11) * 4;
    const tone = Math.sin((y + wave) * 0.18) * 12;
    const r = Math.round(176 + tone);
    const g = Math.round(146 + tone * 0.85);
    const b = Math.round(115 + tone * 0.7);
    wCtx.fillStyle = `rgb(${r},${g},${b})`;
    wCtx.fillRect(0, y, wSize, 2);
  }
  for (let i = 0; i < 420; i++) {
    const y = Math.random() * wSize;
    const x = Math.random() * wSize;
    const len = 80 + Math.random() * 340;
    wCtx.strokeStyle =
      Math.random() > 0.45 ? 'rgba(92, 64, 42, 0.14)' : 'rgba(218, 196, 168, 0.11)';
    wCtx.lineWidth = 0.8 + Math.random() * 2.2;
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
const ArtisanalStonewareStage: React.FC<{ showKraftPaper: boolean }> = ({ showKraftPaper }) => {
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
      {/* Hand-thrown dark matte charcoal stoneware plate */}
      <mesh geometry={plateGeo} receiveShadow castShadow>
        <meshStandardMaterial
          map={ceramicMap}
          color="#4A433F"
          roughness={0.76}
          metalness={0.04}
        />
      </mesh>

      {/* Unbleached rustic kraft baking parchment liner (for roasted & crispy sweet potato) */}
      {showKraftPaper && (
        <mesh geometry={paperGeo} rotation={[0, 0.14, 0]} receiveShadow>
          <meshStandardMaterial
            map={paperMap}
            roughness={0.92}
            metalness={0.0}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Natural warm oak/walnut wooden tabletop */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.112, 0]}>
        <circleGeometry args={[12, 64]} />
        <meshStandardMaterial map={woodMap} roughness={0.82} metalness={0.02} />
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
  const showKraftPaper =
    currentToyId === 'roasted-sweet-potato' || currentToyId === 'crispy-sweet-potato';

  return (
    <>
      {/* Editorial Natural-Window Food Photography Lighting (raking contrast for papery skin & wet honey!) */}
      <ambientLight intensity={0.34} color="#F7EFE4" />
      <hemisphereLight args={['#F5F2EB', '#8A735C', 0.45]} />

      {/* Main natural side-window raking key light */}
      <directionalLight
        position={[4.2, 4.8, 3.6]}
        intensity={2.15}
        color="#FFF5E6"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={16}
        shadow-camera-left={-3.5}
        shadow-camera-right={3.5}
        shadow-camera-top={3.5}
        shadow-camera-bottom={-3.5}
        shadow-bias={-0.0003}
      />

      {/* Subtle cool natural daylight window bounce fill from left */}
      <directionalLight position={[-4.5, 2.4, 2.2]} intensity={0.48} color="#DCE6F2" />

      {/* Crisp culinary rim light to make wet caramelized syrup & peach jelly shimmer realistically */}
      <directionalLight position={[-0.6, 3.2, -4.4]} intensity={1.05} color="#FFF0D8" />

      {/* Realistic Studio Softbox Window Environment (crisp wet specular reflections, zero external HDRI fetch) */}
      <Environment resolution={256} frames={1}>
        {/* Overhead natural skylight diffuser */}
        <Lightformer
          form="rect"
          intensity={1.65}
          color="#F8F5EE"
          position={[0, 6.5, 1.5]}
          rotation={[Math.PI / 2.2, 0, 0]}
          scale={[7, 5, 1]}
        />
        {/* Main bright photography window right-front */}
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#FFF8EB"
          position={[5.5, 3.0, 3.5]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={[4.5, 5.5, 1]}
        />
        {/* Subtle cool fill card left */}
        <Lightformer
          form="rect"
          intensity={0.7}
          color="#E2EAF4"
          position={[-5.5, 2.4, 2.5]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[4, 4, 1]}
        />
        {/* Warm backlight strip */}
        <Lightformer
          form="rect"
          intensity={1.25}
          color="#FFEED6"
          position={[0, 2.6, -5.8]}
          scale={[8, 2.2, 1]}
        />
      </Environment>

      <group ref={stageGroupRef}>
        <ArtisanalStonewareStage showKraftPaper={showKraftPaper} />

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
        target={[0, 0.62, 0]}
        minDistance={2.35}
        maxDistance={5.8}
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
        background: `radial-gradient(circle at 50% 34%, ${toyDef.palette.studioBgTop} 0%, ${toyDef.palette.studioBgBottom} 100%)`,
      }}
    >
      <Canvas
        shadows="percentage"
        dpr={[1, 2]}
        camera={{ position: [0.32, 1.72, 3.52], fov: 32, near: 0.1, far: 40 }}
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

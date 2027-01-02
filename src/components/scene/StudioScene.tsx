import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { SquishyToyMesh } from './SquishyToyMesh';
import { CrispyCrustLayer } from './CrispyCrustLayer';
import { PackageWrapper, createPouchTouchBridge } from './PackageWrapper';
import { SweetPotatoSurfaceField } from '../../engine/plasticBagEngine';
import { getDevicePerfProfile, type DevicePerfProfile } from '../../engine/devicePerf';
import { useGameStore } from '../../store/useGameStore';
import { useDebugStore } from '../../store/useDebugStore';
import { TOY_MAP } from '../../data/toys';
import { DEFAULT_VARIANT_ID, getVariant } from '../../data/variants';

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

  // Seamless studio cyclorama radial alpha fade so low camera angles NEVER expose a hard horizon line!
  const alphaSize = 256;
  const alphaCanvas = document.createElement('canvas');
  alphaCanvas.width = alphaSize;
  alphaCanvas.height = alphaSize;
  const actx = alphaCanvas.getContext('2d')!;
  const cx = alphaSize / 2;
  const grad = actx.createRadialGradient(cx, cx, alphaSize * 0.16, cx, cx, alphaSize * 0.5);
  grad.addColorStop(0.0, '#FFFFFF');
  grad.addColorStop(0.46, '#FFFFFF');
  grad.addColorStop(0.76, '#666666');
  grad.addColorStop(1.0, '#000000');
  actx.fillStyle = grad;
  actx.fillRect(0, 0, alphaSize, alphaSize);

  const edgeFadeAlphaMap = new THREE.CanvasTexture(alphaCanvas);

  return { studioSurfaceMap, edgeFadeAlphaMap };
}

const StudioTabletopStage: React.FC<{ tint?: string }> = ({ tint = '#FFFFFF' }) => {
  const { studioSurfaceMap, edgeFadeAlphaMap } = useMemo(() => createTabletopTextures(), []);

  useEffect(() => {
    return () => {
      studioSurfaceMap.dispose();
      edgeFadeAlphaMap.dispose();
    };
  }, [studioSurfaceMap, edgeFadeAlphaMap]);

  return (
    <group position={[0, -0.002, 0]}>
      {/* Seamless warm cream food-photography cyclorama tabletop (soft radial feather eliminates horizon edge!) */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}>
        <circleGeometry args={[12, 64]} />
        <meshStandardMaterial
          map={studioSurfaceMap}
          alphaMap={edgeFadeAlphaMap}
          transparent
          color={tint}
          roughness={0.96}
          metalness={0.0}
        />
      </mesh>
    </group>
  );
};

interface StageRigProps {
  onInteractingChange: (active: boolean) => void;
  orbitEnabled: boolean;
  perf: DevicePerfProfile;
}

const CAMERA_PRESET_POS: Record<'default' | 'closeup' | 'angle', THREE.Vector3> = {
  default: new THREE.Vector3(0.14, 1.98, 2.84),
  closeup: new THREE.Vector3(0.1, 1.16, 1.72),
  angle: new THREE.Vector3(1.92, 1.62, 1.98),
};
const CAMERA_TARGET = new THREE.Vector3(0, 0.32, 0);

const StageRig: React.FC<StageRigProps> = ({ onInteractingChange, orbitEnabled, perf }) => {
  const { camera, size } = useThree();
  const currentToyId = useGameStore((s) => s.currentToyId);
  const physics = useGameStore((s) => s.physicsOverrides[s.currentToyId]);
  const crustPhase = useGameStore((s) => s.crustPhase);
  const bagged = useGameStore((s) => s.bagged);
  const resetSignal = useGameStore((s) => s.resetSignal);

  const lightingMode = useDebugStore((s) => (import.meta.env.DEV ? s.lightingMode : 'normal'));
  const cameraPreset = useDebugStore((s) => (import.meta.env.DEV ? s.cameraPreset : 'default'));

  const toyDef = TOY_MAP[currentToyId];
  const variantId = useGameStore(
    (s) => s.variantByToy[s.currentToyId] ?? DEFAULT_VARIANT_ID[s.currentToyId],
  );
  const variant = getVariant(currentToyId, variantId);
  const stageGroupRef = useRef<THREE.Group>(null);
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const cameraLerpGoalRef = useRef<THREE.Vector3 | null>(null);

  // Adapt camera framing cleanly for portrait phones so the full sweet potato & square bag fit with margins!
  const aspect = size.width / Math.max(1, size.height);
  const portraitScale = aspect < 1.0 ? Math.min(2.25, Math.max(1.0, 1.05 / aspect)) : 1.0;

  useEffect(() => {
    const base = CAMERA_PRESET_POS.default;
    const offset = base.clone().sub(CAMERA_TARGET).multiplyScalar(portraitScale);
    camera.position.copy(CAMERA_TARGET).add(offset);
    camera.lookAt(CAMERA_TARGET);
    if (controlsRef.current) {
      controlsRef.current.target.copy(CAMERA_TARGET);
      controlsRef.current.update();
    }
  }, [camera, portraitScale]);

  // Smoothly glide camera back to hero framing on 「重捏」 (yields immediately on manual orbit)
  const prevResetRef = useRef(resetSignal);
  useEffect(() => {
    if (resetSignal === prevResetRef.current) return;
    prevResetRef.current = resetSignal;
    const base = CAMERA_PRESET_POS.default;
    cameraLerpGoalRef.current = CAMERA_TARGET.clone().add(
      base.clone().sub(CAMERA_TARGET).multiplyScalar(portraitScale),
    );
  }, [resetSignal, portraitScale]);

  // Smoothly animate camera when Dev Inspector switches preset (and yield immediately on manual orbit)
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const base = CAMERA_PRESET_POS[cameraPreset];
    cameraLerpGoalRef.current = CAMERA_TARGET.clone().add(
      base.clone().sub(CAMERA_TARGET).multiplyScalar(portraitScale),
    );
  }, [cameraPreset, portraitScale]);

  // Shared real-time communication channels between active FoodModel / CrispyCrustLayer and PackageWrapper
  const pouchBridgeRef = useRef(createPouchTouchBridge());
  const surfaceFieldRef = useRef(new SweetPotatoSurfaceField());
  const crispyShellMeshRef = useRef<THREE.Mesh | null>(null);

  const shakeAmountRef = useRef(0);
  const [shatterPopCount, setShatterPopCount] = useState(0);

  // Reset shatterPopCount when switching toys so shatter impulse/honey particles NEVER leak to Purple Yam or Peach Jelly!
  useEffect(() => {
    setShatterPopCount(0);
  }, [currentToyId]);

  const triggerShake = useCallback((strength: number) => {
    shakeAmountRef.current = Math.min(1, shakeAmountRef.current + strength * 0.72);
  }, []);

  const triggerCoreShatterPop = useCallback(() => {
    setShatterPopCount((c) => c + 1);
  }, []);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);

    // Smooth preset camera glide (yields immediately if user manually drags OrbitControls)
    if (cameraLerpGoalRef.current && controlsRef.current) {
      camera.position.lerp(cameraLerpGoalRef.current, Math.min(1, dt * 6.5));
      controlsRef.current.target.lerp(CAMERA_TARGET, Math.min(1, dt * 6.5));
      controlsRef.current.update();
      if (camera.position.distanceToSquared(cameraLerpGoalRef.current) < 0.0004) {
        camera.position.copy(cameraLerpGoalRef.current);
        cameraLerpGoalRef.current = null;
      }
    }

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
  const isCoveredByCrust = toyDef.hasCrispyShell && crustPhase !== 'shattered';

  // Gentle natural diagonal rest angle inside the compact square bag (~34° like the reference photos!)
  const potatoRotY = isSweetPotato ? 0.58 : 0;
  const isSideLight = lightingMode === 'side';

  return (
    <>
      {/* Unified Soft Food-Photography Studio Lighting (consistent across ALL 4 toys — zero overexposure, zero dead-black shadows!) */}
      <ambientLight intensity={isSideLight ? 0.24 : 0.48} color="#FFFBF5" />
      <hemisphereLight args={['#FFFDF9', '#D6C2AC', isSideLight ? 0.26 : 0.5]} />

      {/* Large soft studio daylight key light */}
      <directionalLight
        position={isSideLight ? [-5.4, 2.0, 1.5] : [-3.8, 5.2, 3.6]}
        intensity={isSideLight ? 1.9 : 1.48}
        color="#FFF9F0"
        castShadow={perf.enableDirectionalShadows}
        shadow-mapSize={[perf.shadowMapSize, perf.shadowMapSize]}
        shadow-radius={4}
        shadow-camera-near={1}
        shadow-camera-far={16}
        shadow-camera-left={-3.0}
        shadow-camera-right={3.0}
        shadow-camera-top={3.0}
        shadow-camera-bottom={-3.0}
        shadow-bias={-0.00025}
      />

      {/* Warm soft bounce fill from opposite studio reflector */}
      <directionalLight
        position={[4.4, 3.0, 2.4]}
        intensity={isSideLight ? 0.2 : 0.56}
        color="#F8EDE0"
      />

      {/* Soft rear contour rim light for crisp 3D depth & translucent peach/sugar glow */}
      <directionalLight
        position={[0.6, 3.4, -4.5]}
        intensity={isSideLight ? 0.65 : 0.84}
        color="#FFFDF8"
      />

      {/* Slender Strip-Softbox Studio Environment (authentic soft elongated reflections on transparent film & candy!) */}
      <Environment resolution={perf.envResolution} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.45}
          color="#FFFFFF"
          position={[-4.6, 3.8, 3.0]}
          rotation={[0, Math.PI / 3.2, 0]}
          scale={[1.4, 5.8, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.95}
          color="#FFFDF7"
          position={[0.5, 5.8, -2.6]}
          rotation={[Math.PI / 2.4, 0, 0.25]}
          scale={[6.2, 1.1, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.05}
          color="#FBF2E6"
          position={[5.2, 2.6, 1.8]}
          rotation={[0, -Math.PI / 2.6, 0]}
          scale={[3.2, 3.8, 1]}
        />
      </Environment>

      <group ref={stageGroupRef}>
        <StudioTabletopStage tint={variant.palette.studioBgTop} />

        {/* Unified Transparent Square Plastic Bag wrapping ALL 4 toys by default! */}
        <PackageWrapper
          bagged={bagged}
          bridgeRef={pouchBridgeRef}
          surfaceFieldRef={surfaceFieldRef}
        >
          <group rotation={[0, potatoRotY, 0]}>
            <SquishyToyMesh
              key={currentToyId}
              toyId={currentToyId}
              physics={physics}
              bagged={bagged}
              potatoRotY={potatoRotY}
              pouchBridgeRef={pouchBridgeRef}
              surfaceFieldRef={surfaceFieldRef}
              crispyShellMeshRef={crispyShellMeshRef}
              coveredByCrust={isCoveredByCrust}
              shatterPopCount={currentToyId === 'crispy-sweet-potato' ? shatterPopCount : 0}
              onToyDragStateChange={onInteractingChange}
            />

            {toyDef.hasCrispyShell && (
              <CrispyCrustLayer
                physics={physics}
                bagged={bagged}
                potatoRotY={potatoRotY}
                pouchBridgeRef={pouchBridgeRef}
                surfaceFieldRef={surfaceFieldRef}
                shellMeshOutRef={crispyShellMeshRef}
                onCameraShake={triggerShake}
                onCoreShatterImpulse={triggerCoreShatterPop}
                onInteractingChange={onInteractingChange}
              />
            )}
          </group>
        </PackageWrapper>

        <ContactShadows
          key={currentToyId}
          frames={perf.tier === 'low' ? 1 : 2}
          position={[0, 0.004, 0]}
          opacity={0.44}
          scale={5.4}
          blur={1.65}
          far={2.2}
          color="#4A3424"
          resolution={perf.contactShadowResolution}
        />
      </group>

      <OrbitControls
        ref={controlsRef}
        enabled={orbitEnabled}
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.068}
        rotateSpeed={0.72}
        zoomSpeed={0.72}
        touches={{
          ONE: THREE.TOUCH.ROTATE,
          TWO: THREE.TOUCH.DOLLY_ROTATE,
        }}
        target={[0, 0.32, 0]}
        minDistance={1.52}
        maxDistance={Math.max(4.8, 4.8 * portraitScale)}
        minPolarAngle={0.24}
        maxPolarAngle={Math.PI / 2 - 0.14}
        onStart={() => {
          cameraLerpGoalRef.current = null;
        }}
      />
    </>
  );
};

export const StudioScene: React.FC = () => {
  const interactionMode = useGameStore((s) => s.interactionMode);
  const currentToyId = useGameStore((s) => s.currentToyId);
  const variantId = useGameStore(
    (s) => s.variantByToy[s.currentToyId] ?? DEFAULT_VARIANT_ID[s.currentToyId],
  );
  const variant = getVariant(currentToyId, variantId);

  const perf = useMemo(() => getDevicePerfProfile(), []);
  const [isInteractingWithToy, setIsInteractingWithToy] = useState(false);
  const [isMultiTouch, setIsMultiTouch] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [canvasEl, setCanvasEl] = useState<HTMLCanvasElement | null>(null);

  // Instant two-finger rotate/zoom on mobile: 1 finger squishes, 2 fingers rotate & pinch-zoom!
  useEffect(() => {
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length >= 2) {
        setIsMultiTouch(true);
        setIsInteractingWithToy(false);
      }
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) {
        setIsMultiTouch(false);
      }
    };
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
    };
  }, []);

  // Guard WebGL context loss/restoration (prevents permanent black screen after mobile app switching)
  useEffect(() => {
    if (!canvasEl) return;
    const handleLost = (ev: Event) => {
      ev.preventDefault();
      setContextLost(true);
    };
    const handleRestored = () => {
      setContextLost(false);
    };
    canvasEl.addEventListener('webglcontextlost', handleLost, false);
    canvasEl.addEventListener('webglcontextrestored', handleRestored, false);
    return () => {
      canvasEl.removeEventListener('webglcontextlost', handleLost, false);
      canvasEl.removeEventListener('webglcontextrestored', handleRestored, false);
    };
  }, [canvasEl]);

  const handleInteractingChange = useCallback((active: boolean) => {
    setIsInteractingWithToy(active);
  }, []);

  const orbitEnabled = interactionMode === 'orbit' || isMultiTouch || !isInteractingWithToy;

  return (
    <div
      className="studio-canvas-wrap"
      style={{
        background: `radial-gradient(circle at 50% 38%, ${variant.palette.studioBgTop} 0%, ${variant.palette.studioBgBottom} 100%)`,
      }}
    >
      <Canvas
        shadows={perf.enableDirectionalShadows}
        dpr={perf.dpr}
        camera={{ position: [0.14, 1.98, 2.84], fov: 31, near: 0.1, far: 40 }}
        gl={{
          antialias: perf.tier !== 'low',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
          powerPreference: 'high-performance',
        }}
        onCreated={({ gl }) => {
          setCanvasEl(gl.domElement);
        }}
      >
        <StageRig
          onInteractingChange={handleInteractingChange}
          orbitEnabled={orbitEnabled}
          perf={perf}
        />
      </Canvas>
      {contextLost && (
        <div className="webgl-recover-overlay" role="status">
          <span>正在恢复 3D 画面…</span>
        </div>
      )}
    </div>
  );
};

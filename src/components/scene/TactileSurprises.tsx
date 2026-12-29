import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { SoftBodyDeformer } from '../../engine/softBodyDeformer';
import type { ToyId } from '../../types/toy';

interface ToyKawaiiFaceProps {
  toyId: ToyId;
  deformer: SoftBodyDeformer;
  /** Hidden underneath the crispy shell until shattered! */
  visible?: boolean;
}

/**
 * Refined designer-toy minimalist kawaii face (tiny glossy cocoa-bean eyes + catchlights + soft blush).
 * Dynamically glued to live deformed surface vertices and reacts in real time to
 * compression (happy squint), stretch (surprised O), wobble, and natural idle blinking.
 */
export const ToyKawaiiFace: React.FC<ToyKawaiiFaceProps> = ({
  toyId,
  deformer,
  visible = true,
}) => {
  // Bespoke front-surface rest coordinates tuned per toy silhouette
  const anchors = useMemo(() => {
    if (toyId === 'roasted-sweet-potato' || toyId === 'crispy-sweet-potato') {
      return {
        leftEye: new THREE.Vector3(-0.26, 0.78, 0.72),
        rightEye: new THREE.Vector3(0.26, 0.78, 0.72),
        leftCheek: new THREE.Vector3(-0.44, 0.65, 0.68),
        rightCheek: new THREE.Vector3(0.44, 0.65, 0.68),
        mouth: new THREE.Vector3(0.0, 0.68, 0.77),
        cheekColor: toyId === 'crispy-sweet-potato' ? '#FF946E' : '#F48B7E',
        eyeRadius: 0.056,
      };
    }
    if (toyId === 'purple-yam-cream') {
      return {
        leftEye: new THREE.Vector3(-0.24, 0.66, 0.84),
        rightEye: new THREE.Vector3(0.24, 0.66, 0.84),
        leftCheek: new THREE.Vector3(-0.41, 0.54, 0.77),
        rightCheek: new THREE.Vector3(0.41, 0.54, 0.77),
        mouth: new THREE.Vector3(0.0, 0.57, 0.89),
        cheekColor: '#F59BB8',
        eyeRadius: 0.052,
      };
    }
    // Peach Jelly: cute eyes tucked delicately on either side of the peach cleft
    return {
      leftEye: new THREE.Vector3(-0.3, 0.94, 0.84),
      rightEye: new THREE.Vector3(0.3, 0.94, 0.84),
      leftCheek: new THREE.Vector3(-0.48, 0.78, 0.75),
      rightCheek: new THREE.Vector3(0.48, 0.78, 0.75),
      mouth: new THREE.Vector3(0.0, 0.82, 0.82),
      cheekColor: '#F26F82',
      eyeRadius: 0.052,
    };
  }, [toyId]);

  const idx = useMemo(
    () => ({
      leftEye: deformer.findNearestVertex(anchors.leftEye),
      rightEye: deformer.findNearestVertex(anchors.rightEye),
      leftCheek: deformer.findNearestVertex(anchors.leftCheek),
      rightCheek: deformer.findNearestVertex(anchors.rightCheek),
      mouth: deformer.findNearestVertex(anchors.mouth),
    }),
    [anchors, deformer],
  );

  const leftEyeRef = useRef<THREE.Group>(null);
  const rightEyeRef = useRef<THREE.Group>(null);
  const leftCheekRef = useRef<THREE.Mesh>(null);
  const rightCheekRef = useRef<THREE.Mesh>(null);
  const mouthSmileRef = useRef<THREE.Mesh>(null);
  const mouthORef = useRef<THREE.Mesh>(null);

  const blinkTimerRef = useRef(2.2 + Math.random() * 2.5);
  const blinkProgressRef = useRef(0);

  const posScratch = useMemo(() => new THREE.Vector3(), []);
  const normScratch = useMemo(() => new THREE.Vector3(), []);
  const zAxis = useMemo(() => new THREE.Vector3(0, 0, 1), []);
  const quatScratch = useMemo(() => new THREE.Quaternion(), []);

  useFrame((_, rawDelta) => {
    if (!visible) return;
    const dt = Math.min(rawDelta, 0.05);

    // Natural unscripted idle blink
    blinkTimerRef.current -= dt;
    if (blinkTimerRef.current <= 0) {
      blinkProgressRef.current = 1;
      blinkTimerRef.current = 2.8 + Math.random() * 3.8;
    }
    if (blinkProgressRef.current > 0) {
      blinkProgressRef.current = Math.max(0, blinkProgressRef.current - dt * 6.5);
    }
    const blinkSquash = 1 - Math.sin(blinkProgressRef.current * Math.PI) * 0.84;

    // Live physics reaction (squeeze -> adorable happy squint; stretch -> surprised wide eyes + O mouth)
    const comp = deformer.currentCompression;
    const stretch = deformer.currentStretch;
    const wobble = deformer.currentWobble;

    const squintFactor = Math.min(0.76, comp * 0.85 + wobble * 0.32);
    const eyeScaleY = Math.max(0.2, blinkSquash * (1 - squintFactor) + stretch * 0.25);
    const eyeScaleX = 1 + squintFactor * 0.36;

    const placeOnSurface = (
      obj: THREE.Object3D | null,
      vIdx: number,
      lift: number,
    ) => {
      if (!obj) return;
      deformer.getLiveVertexPosition(vIdx, posScratch);
      deformer.getLiveVertexNormal(vIdx, normScratch);
      obj.position.copy(posScratch).addScaledVector(normScratch, lift);
      quatScratch.setFromUnitVectors(zAxis, normScratch);
      obj.quaternion.copy(quatScratch);
    };

    placeOnSurface(leftEyeRef.current, idx.leftEye, 0.022);
    placeOnSurface(rightEyeRef.current, idx.rightEye, 0.022);
    placeOnSurface(leftCheekRef.current, idx.leftCheek, 0.012);
    placeOnSurface(rightCheekRef.current, idx.rightCheek, 0.012);
    placeOnSurface(mouthSmileRef.current, idx.mouth, 0.018);
    placeOnSurface(mouthORef.current, idx.mouth, 0.02);

    if (leftEyeRef.current) leftEyeRef.current.scale.set(eyeScaleX, eyeScaleY, 0.72);
    if (rightEyeRef.current) rightEyeRef.current.scale.set(eyeScaleX, eyeScaleY, 0.72);

    // Rosy cheeks swell subtly when squished!
    const cheekBoost = 1 + comp * 0.35 + wobble * 0.15;
    if (leftCheekRef.current) leftCheekRef.current.scale.set(cheekBoost, cheekBoost * 0.64, 0.3);
    if (rightCheekRef.current) rightCheekRef.current.scale.set(cheekBoost, cheekBoost * 0.64, 0.3);

    const isSurprised = stretch > 0.22;
    if (mouthSmileRef.current) mouthSmileRef.current.visible = !isSurprised;
    if (mouthORef.current) {
      mouthORef.current.visible = isSurprised;
      mouthORef.current.scale.setScalar(0.85 + Math.min(0.45, stretch * 0.9));
    }
  });

  if (!visible) return null;

  const r = anchors.eyeRadius;

  return (
    <group>
      {/* Left glossy cocoa-bean eye + white catchlight */}
      <group ref={leftEyeRef}>
        <mesh>
          <sphereGeometry args={[r, 16, 14]} />
          <meshPhysicalMaterial color="#3A2218" roughness={0.08} clearcoat={1} />
        </mesh>
        <mesh position={[-r * 0.28, r * 0.32, r * 0.76]}>
          <sphereGeometry args={[r * 0.26, 10, 8]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
      </group>

      {/* Right glossy cocoa-bean eye + white catchlight */}
      <group ref={rightEyeRef}>
        <mesh>
          <sphereGeometry args={[r, 16, 14]} />
          <meshPhysicalMaterial color="#3A2218" roughness={0.08} clearcoat={1} />
        </mesh>
        <mesh position={[-r * 0.28, r * 0.32, r * 0.76]}>
          <sphereGeometry args={[r * 0.26, 10, 8]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
      </group>

      {/* Soft pastel rosy cheeks */}
      <mesh ref={leftCheekRef}>
        <sphereGeometry args={[0.072, 14, 10]} />
        <meshStandardMaterial
          color={anchors.cheekColor}
          roughness={0.85}
          transparent
          opacity={0.44}
        />
      </mesh>
      <mesh ref={rightCheekRef}>
        <sphereGeometry args={[0.072, 14, 10]} />
        <meshStandardMaterial
          color={anchors.cheekColor}
          roughness={0.85}
          transparent
          opacity={0.44}
        />
      </mesh>

      {/* Delicate tiny smile arc */}
      <mesh ref={mouthSmileRef}>
        <torusGeometry args={[0.048, 0.011, 10, 18, Math.PI]} />
        <meshStandardMaterial color="#4C2B1E" roughness={0.35} />
      </mesh>

      {/* Tiny surprised 'o' mouth when pulled/stretched! */}
      <mesh ref={mouthORef} visible={false}>
        <torusGeometry args={[0.032, 0.011, 10, 18]} />
        <meshStandardMaterial color="#4C2B1E" roughness={0.35} />
      </mesh>
    </group>
  );
};

/**
 * Translucent warm melting pat of butter nestled right into the Roasted Sweet Potato's
 * golden split shoulder — rides organically along with the soft-body dough!
 */
export const WarmButterPatAccent: React.FC<{ deformer: SoftBodyDeformer }> = ({ deformer }) => {
  const butterRef = useRef<THREE.Group>(null);
  const restPt = useMemo(() => new THREE.Vector3(0.12, 1.38, 0.14), []);
  const anchorIdx = useMemo(() => deformer.findNearestVertex(restPt), [deformer, restPt]);
  const posScratch = useMemo(() => new THREE.Vector3(), []);
  const normScratch = useMemo(() => new THREE.Vector3(), []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const quatScratch = useMemo(() => new THREE.Quaternion(), []);

  useFrame(() => {
    if (!butterRef.current) return;
    deformer.getLiveVertexPosition(anchorIdx, posScratch);
    deformer.getLiveVertexNormal(anchorIdx, normScratch);
    butterRef.current.position.copy(posScratch).addScaledVector(normScratch, 0.045);
    quatScratch.setFromUnitVectors(up, normScratch);
    butterRef.current.quaternion.copy(quatScratch);
  });

  return (
    <group ref={butterRef}>
      {/* Soft rounded melting butter square */}
      <mesh castShadow rotation={[0, 0.38, 0]} scale={[1, 0.34, 1]}>
        <boxGeometry args={[0.32, 0.28, 0.32, 4, 2, 4]} />
        <meshPhysicalMaterial
          color="#FFF2B8"
          roughness={0.18}
          clearcoat={0.85}
          clearcoatRoughness={0.14}
          transmission={0.18}
          thickness={0.5}
        />
      </mesh>
      {/* Glossy melted butter puddle rim */}
      <mesh position={[0, -0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.28, 24]} />
        <meshPhysicalMaterial
          color="#FCE08B"
          roughness={0.08}
          clearcoat={1}
          transparent
          opacity={0.72}
        />
      </mesh>
    </group>
  );
};

export interface SurpriseBurstRequest {
  id: number;
  kind: 'steam' | 'bubble' | 'droplet' | 'honey';
  origin: THREE.Vector3;
  normal: THREE.Vector3;
  intensity: number;
}

/**
 * Generates a delicate feathered curling vapor wisp texture (matches real steaming hot sweet potato!).
 */
function createWispySteamTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  // Soft layered feathered S-curve vapor tendrils
  const wisps = [
    { x0: 128, y0: 240, cx1: 88, cy1: 170, cx2: 168, cy2: 100, x1: 120, y1: 18, w: 38, a: 0.24 },
    { x0: 138, y0: 235, cx1: 170, cy1: 165, cx2: 96, cy2: 95, x1: 142, y1: 26, w: 28, a: 0.2 },
    { x0: 118, y0: 225, cx1: 96, cy1: 150, cx2: 148, cy2: 88, x1: 112, y1: 36, w: 20, a: 0.22 },
  ];

  ctx.filter = 'blur(14px)';
  for (const w of wisps) {
    const grad = ctx.createLinearGradient(0, 245, 0, 14);
    grad.addColorStop(0.0, 'rgba(255, 247, 236, 0)');
    grad.addColorStop(0.24, `rgba(255, 247, 236, ${w.a})`);
    grad.addColorStop(0.62, `rgba(250, 242, 232, ${w.a * 0.72})`);
    grad.addColorStop(1.0, 'rgba(250, 242, 232, 0)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = w.w;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(w.x0, w.y0);
    ctx.bezierCurveTo(w.cx1, w.cy1, w.cx2, w.cy2, w.x1, w.y1);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Delicate translucent curling hot steam wisps rising gently out of the broken V-cleft,
 * intensifying smoothly when the player squishes the warm sweet potato!
 */
export const WispyHotSteam: React.FC<{ deformer: SoftBodyDeformer }> = ({ deformer }) => {
  const texture = useMemo(() => createWispySteamTexture(), []);
  const spriteRefs = useRef<Array<THREE.Sprite | null>>([]);
  const matRefs = useRef<Array<THREE.SpriteMaterial | null>>([]);

  const plumes = useMemo(
    () =>
      Array.from({ length: 6 }, (_, i) => ({
        phase: i / 6,
        offsetX: (i - 2.5) * 0.08,
        offsetZ: ((i % 3) - 1) * 0.07,
        speed: 0.21 + (i % 3) * 0.045,
        drift: (i % 2 === 0 ? 1 : -1) * (0.07 + (i % 3) * 0.03),
      })),
    [],
  );

  React.useEffect(() => {
    return () => texture.dispose();
  }, [texture]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const squeezeBoost = 1 + deformer.currentCompression * 0.75;

    for (let i = 0; i < plumes.length; i++) {
      const sp = spriteRefs.current[i];
      const mat = matRefs.current[i];
      if (!sp || !mat) continue;

      const p = plumes[i];
      const cycle = (t * p.speed + p.phase) % 1;
      const y = 0.56 + cycle * 1.18;
      const sway = Math.sin(cycle * Math.PI * 2 + i * 1.4) * p.drift;

      sp.position.set(p.offsetX + sway, y, p.offsetZ + Math.cos(cycle * 4 + i) * 0.05);
      const scaleW = (0.48 + cycle * 0.72) * squeezeBoost;
      const scaleH = (0.72 + cycle * 0.95) * squeezeBoost;
      sp.scale.set(scaleW, scaleH, 1);

      // Gentle fade in & feather out
      const alpha = Math.sin(cycle * Math.PI) * 0.34 * Math.min(1.45, squeezeBoost);
      mat.opacity = alpha;
    }
  });

  return (
    <group>
      {plumes.map((_, i) => (
        <sprite
          key={i}
          ref={(el) => {
            spriteRefs.current[i] = el;
          }}
          position={[0, 0.7, 0]}
        >
          <spriteMaterial
            ref={(el) => {
              matRefs.current[i] = el;
            }}
            map={texture}
            transparent
            depthWrite={false}
            opacity={0.22}
          />
        </sprite>
      ))}
    </group>
  );
};

/**
 * Glistening translucent amber caramel-honey teardrop hanging right from the bottom V-cleft
 * plus two realistic wet syrup droplets pooled on the dark rustic wooden surface below!
 */
export const DrippingCleftHoney: React.FC<{ deformer: SoftBodyDeformer }> = ({ deformer }) => {
  const dropRef = useRef<THREE.Mesh>(null);
  const hingeIdx = useMemo(() => deformer.findNearestVertex(new THREE.Vector3(0, 0.24, 0.28)), [deformer]);
  const livePos = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    if (!dropRef.current) return;
    deformer.getLiveVertexPosition(hingeIdx, livePos);
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.6) * 0.06 + deformer.currentCompression * 0.32;
    dropRef.current.position.set(livePos.x * 0.6, Math.max(0.08, livePos.y - 0.08), livePos.z + 0.06);
    dropRef.current.scale.set(0.036, 0.088 * pulse, 0.036);
  });

  return (
    <group>
      {/* Hanging viscous golden-amber caramel drop right at the V-break bottom */}
      <mesh ref={dropRef} position={[0, 0.16, 0.32]} castShadow>
        <sphereGeometry args={[1, 16, 14]} />
        <meshPhysicalMaterial
          color="#C96A0C"
          roughness={0.03}
          clearcoat={1}
          clearcoatRoughness={0.02}
          transmission={0.55}
          thickness={0.4}
          ior={1.48}
        />
      </mesh>

      {/* Two tiny glossy golden syrup puddles pooled on the rustic wood directly beneath */}
      <mesh position={[-0.44, 0.004, 0.56]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.15, 0.78, 1]}>
        <circleGeometry args={[0.075, 24]} />
        <meshPhysicalMaterial
          color="#B55B0A"
          roughness={0.04}
          clearcoat={1}
          transparent
          opacity={0.86}
        />
      </mesh>
      <mesh position={[0.02, 0.004, 0.44]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.35, 0.92, 1]}>
        <circleGeometry args={[0.11, 28]} />
        <meshPhysicalMaterial
          color="#A64E08"
          roughness={0.04}
          clearcoat={1}
          transparent
          opacity={0.82}
        />
      </mesh>
    </group>
  );
};

interface LiveParticle {
  kind: SurpriseBurstRequest['kind'];
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  baseScale: number;
}

const MAX_PARTICLES = 36;

/**
 * Physics-driven real-time tactile surprise particles (zero canned looping animations!).
 * - Roasted Sweet Potato: warm curling steam wisps
 * - Crispy Core: glistening golden honey droplets
 * - Purple Yam Cream: iridescent floating micro-bubbles
 * - Peach Jelly: crystal ballistic water/juice dewdrops that bounce on the saucer!
 */
export const SurpriseParticleSystem: React.FC<{
  burstQueueRef: React.MutableRefObject<SurpriseBurstRequest[]>;
}> = ({ burstQueueRef }) => {
  const particlesRef = useRef<LiveParticle[]>([]);
  const meshRefs = useRef<Array<THREE.Mesh | null>>([]);
  const matRefs = useRef<Array<THREE.MeshPhysicalMaterial | null>>([]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.045);

    // Consume new physics-triggered surprise bursts
    while (burstQueueRef.current.length > 0) {
      const req = burstQueueRef.current.shift()!;
      const count = req.kind === 'steam' ? 3 : req.kind === 'droplet' ? 5 : 4;

      for (let i = 0; i < count; i++) {
        if (particlesRef.current.length >= MAX_PARTICLES) {
          particlesRef.current.shift();
        }
        const spread = 0.25 + req.intensity * 0.45;
        const vel = req.normal.clone().multiplyScalar(0.55 + Math.random() * 0.85);

        if (req.kind === 'steam') {
          vel.set((Math.random() - 0.5) * 0.35, 0.55 + Math.random() * 0.5, (Math.random() - 0.5) * 0.35);
        } else if (req.kind === 'bubble') {
          vel.add(new THREE.Vector3((Math.random() - 0.5) * 0.7, 0.65 + Math.random() * 0.6, (Math.random() - 0.5) * 0.7));
        } else {
          // Droplets & honey pop briskly outward in ballistic arcs
          vel.multiplyScalar(1.35 + req.intensity * 0.9);
          vel.x += (Math.random() - 0.5) * spread * 2.2;
          vel.y = Math.max(0.95, vel.y + 0.85 + Math.random() * 0.7);
          vel.z += (Math.random() - 0.5) * spread * 2.2;
        }

        particlesRef.current.push({
          kind: req.kind,
          pos: req.origin.clone().add(
            new THREE.Vector3(
              (Math.random() - 0.5) * 0.16,
              (Math.random() - 0.5) * 0.12,
              (Math.random() - 0.5) * 0.16,
            ),
          ),
          vel,
          life: 0,
          maxLife: req.kind === 'steam' ? 1.15 : req.kind === 'bubble' ? 0.95 : 0.78,
          baseScale:
            req.kind === 'steam'
              ? 0.08 + Math.random() * 0.05
              : req.kind === 'bubble'
                ? 0.036 + Math.random() * 0.034
                : 0.028 + Math.random() * 0.022,
        });
      }
    }

    // Update live particle trajectories
    const alive: LiveParticle[] = [];
    for (const p of particlesRef.current) {
      p.life += dt;
      if (p.life >= p.maxLife) continue;

      if (p.kind === 'steam') {
        p.vel.y += 0.15 * dt;
        p.vel.x += Math.sin(p.life * 7 + p.baseScale * 40) * 0.28 * dt;
        p.pos.addScaledVector(p.vel, dt);
      } else if (p.kind === 'bubble') {
        p.vel.multiplyScalar(Math.exp(-2.2 * dt));
        p.vel.y += 0.45 * dt;
        p.pos.addScaledVector(p.vel, dt);
      } else {
        // Ballistic dewdrop / honey arc bouncing softly on the porcelain saucer
        p.vel.y -= 6.8 * dt;
        p.pos.addScaledVector(p.vel, dt);
        if (p.pos.y < 0.035) {
          p.pos.y = 0.035;
          p.vel.y = -p.vel.y * 0.34;
          p.vel.x *= 0.65;
          p.vel.z *= 0.65;
        }
      }
      alive.push(p);
    }
    particlesRef.current = alive;

    // Sync pool meshes without React re-renders
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const m = meshRefs.current[i];
      const mat = matRefs.current[i];
      if (!m || !mat) continue;

      const p = alive[i];
      if (!p) {
        m.visible = false;
        continue;
      }

      const t = p.life / p.maxLife;
      m.visible = true;
      m.position.copy(p.pos);

      if (p.kind === 'steam') {
        const s = p.baseScale * (0.75 + t * 2.1);
        m.scale.set(s * 0.9, s * 1.4, s * 0.9);
        mat.color.set('#F5F0E8');
        mat.opacity = Math.sin(t * Math.PI) * 0.2;
        mat.roughness = 0.95;
        mat.clearcoat = 0;
      } else if (p.kind === 'bubble') {
        const popScale = t > 0.85 ? 1 + (t - 0.85) * 3 : Math.min(1, t * 5);
        m.scale.setScalar(p.baseScale * popScale);
        mat.color.set('#EFE8F5');
        mat.opacity = (1 - t) * 0.56;
        mat.roughness = 0.05;
        mat.clearcoat = 1;
      } else if (p.kind === 'honey') {
        m.scale.setScalar(p.baseScale * (1 - t * 0.45));
        mat.color.set('#C46710');
        mat.opacity = (1 - t * 0.7) * 0.88;
        mat.roughness = 0.05;
        mat.clearcoat = 1;
      } else {
        // Peach translucent dewdrop
        m.scale.set(p.baseScale * 0.85, p.baseScale * 1.15, p.baseScale * 0.85);
        mat.color.set('#F2D8DA');
        mat.opacity = (1 - t * 0.6) * 0.76;
        mat.roughness = 0.03;
        mat.clearcoat = 1;
      }
    }
  });

  return (
    <group>
      {Array.from({ length: MAX_PARTICLES }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            meshRefs.current[i] = el;
          }}
          visible={false}
        >
          <sphereGeometry args={[1, 12, 10]} />
          <meshPhysicalMaterial
            ref={(el) => {
              matRefs.current[i] = el;
            }}
            transparent
            depthWrite={false}
            roughness={0.1}
            clearcoat={0.9}
          />
        </mesh>
      ))}
    </group>
  );
};

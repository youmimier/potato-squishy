import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { SoftBodyDeformer } from '../../engine/softBodyDeformer';
import type { ToyId } from '../../types/toy';

interface SecretRevealsProps {
  toyId: ToyId;
  deformer: SoftBodyDeformer;
  /** 已发现的秘密 secretId -> ISO 时间 */
  discovered: Record<string, string>;
  /** 切面是否正在展示（发现后短暂显示） */
  cutActive: boolean;
}

/**
 * 秘密发现后的 3D 揭示物：
 * - 剥：焦皮剥开露出的金黄薯肉 / 抹平后的奶油面
 * - 夹：挤出的流心蜜 / 切开后的三层夹心与爆珠
 * - 塑：重新挤出的奶油花
 * - 藏：浮在玩具上方的爱心彩蛋
 */
export const SecretReveals: React.FC<SecretRevealsProps> = ({
  toyId,
  deformer,
  discovered,
  cutActive,
}) => {
  const has = (id: string) => Boolean(discovered[id]);

  return (
    <group>
      {/* ==================== 原味烤红薯 ==================== */}
      {toyId === 'roasted-sweet-potato' && (
        <>
          <PeelPatch deformer={deformer} active={has('rsp-peel')} />
          <HoneyBlob deformer={deformer} active={has('rsp-core')} anchor={[0, 0.74, 0.6]} />
          <HeartSprite active={has('rsp-hidden')} color="#FFB347" />
        </>
      )}

      {/* ==================== 脆皮红薯 ==================== */}
      {toyId === 'crispy-sweet-potato' && (
        <>
          <HoneyBlob deformer={deformer} active={has('csp-core')} anchor={[0, 0.8, 0.58]} />
          <HeartSprite active={has('csp-hidden')} color="#FFD36B" />
        </>
      )}

      {/* ==================== 紫薯奶油 ==================== */}
      {toyId === 'purple-yam-cream' && (
        <>
          <SmoothCreamCap deformer={deformer} active={has('pyc-peel')} />
          <CreamSwirl deformer={deformer} active={has('pyc-shape')} />
          <CutPlane toyId={toyId} active={cutActive} bobaPopped={has('pyc-core')} />
          <HeartSprite active={has('pyc-hidden')} color="#F59BB8" />
        </>
      )}

      {/* ==================== 蜜桃果冻 ==================== */}
      {toyId === 'peach-jelly' && (
        <>
          <CutPlane toyId={toyId} active={cutActive} bobaPopped={has('pj-core')} />
          <HeartSprite active={has('pj-hidden')} color="#F26F82" />
        </>
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* 通用：贴合软体表面的锚点 + 生长动画                                  */
/* ------------------------------------------------------------------ */

function useSurfaceAnchor(deformer: SoftBodyDeformer, restPoint: [number, number, number]) {
  const ref = useRef<THREE.Group>(null);
  const rest = useMemo(() => new THREE.Vector3(...restPoint), [restPoint]);
  const idx = useMemo(() => deformer.findNearestVertex(rest), [deformer, rest]);
  const pos = useMemo(() => new THREE.Vector3(), []);
  const norm = useMemo(() => new THREE.Vector3(), []);
  const quat = useMemo(() => new THREE.Quaternion(), []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  useFrame(() => {
    if (!ref.current) return;
    deformer.getLiveVertexPosition(idx, pos);
    deformer.getLiveVertexNormal(idx, norm);
    ref.current.position.copy(pos).addScaledVector(norm, 0.015);
    quat.setFromUnitVectors(up, norm);
    ref.current.quaternion.copy(quat);
  });

  return ref;
}

function useGrow(active: boolean, speed = 9) {
  const ref = useRef<THREE.Group>(null);
  const scaleRef = useRef(0);

  useEffect(() => {
    if (active) scaleRef.current = 0.001;
  }, [active]);

  useFrame((_, rawDelta) => {
    if (!ref.current) return;
    const dt = Math.min(rawDelta, 0.05);
    const target = active ? 1 : 0;
    scaleRef.current += (target - scaleRef.current) * Math.min(1, dt * speed);
    const s = Math.max(0.0001, scaleRef.current);
    ref.current.scale.setScalar(s);
    ref.current.visible = scaleRef.current > 0.01;
  });

  return ref;
}

/* ------------------------------------------------------------------ */
/* 剥：焦皮剥开露出的金黄薯肉                                           */
/* ------------------------------------------------------------------ */

const PeelPatch: React.FC<{ deformer: SoftBodyDeformer; active: boolean }> = ({
  deformer,
  active,
}) => {
  const anchorRef = useSurfaceAnchor(deformer, [0.1, 0.98, 0.55]);
  const growRef = useGrow(active, 7);

  return (
    <group ref={anchorRef}>
      <group ref={growRef}>
        {/* 深色焦皮边缘 */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
          <torusGeometry args={[0.33, 0.045, 12, 32]} />
          <meshStandardMaterial color="#7A3A24" roughness={0.85} />
        </mesh>
        {/* 金黄流蜜薯肉 */}
        <mesh scale={[0.36, 0.1, 0.3]} position={[0, 0.02, 0]}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshPhysicalMaterial
            color="#FFD27A"
            roughness={0.22}
            clearcoat={0.9}
            clearcoatRoughness={0.12}
            emissive="#F2A93B"
            emissiveIntensity={0.16}
          />
        </mesh>
        {/* 蜜汁高光小滴 */}
        <mesh position={[0.12, 0.075, 0.08]} scale={[0.07, 0.035, 0.07]}>
          <sphereGeometry args={[1, 12, 10]} />
          <meshPhysicalMaterial color="#FFE9A8" roughness={0.05} clearcoat={1} />
        </mesh>
        <mesh position={[-0.1, 0.07, -0.05]} scale={[0.05, 0.03, 0.05]}>
          <sphereGeometry args={[1, 12, 10]} />
          <meshPhysicalMaterial color="#FFE9A8" roughness={0.05} clearcoat={1} />
        </mesh>
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* 夹：挤出的流心蜜 / 蜂蜜馅                                            */
/* ------------------------------------------------------------------ */

const HoneyBlob: React.FC<{
  deformer: SoftBodyDeformer;
  active: boolean;
  anchor: [number, number, number];
}> = ({ deformer, active, anchor }) => {
  const anchorRef = useSurfaceAnchor(deformer, anchor);
  const growRef = useGrow(active, 6);

  return (
    <group ref={anchorRef}>
      <group ref={growRef}>
        <mesh scale={[0.2, 0.15, 0.13]} position={[0, 0.02, 0]}>
          <sphereGeometry args={[1, 20, 16]} />
          <meshPhysicalMaterial
            color="#FFC24D"
            roughness={0.06}
            clearcoat={1}
            clearcoatRoughness={0.04}
            emissive="#F09A2A"
            emissiveIntensity={0.18}
          />
        </mesh>
        {/* 缓缓垂下的蜜滴 */}
        <mesh position={[0.02, -0.14, 0.02]} scale={[0.065, 0.12, 0.065]}>
          <sphereGeometry args={[1, 14, 12]} />
          <meshPhysicalMaterial color="#FFB93E" roughness={0.06} clearcoat={1} />
        </mesh>
        <mesh position={[-0.1, -0.07, 0.03]} scale={[0.04, 0.075, 0.04]}>
          <sphereGeometry args={[1, 12, 10]} />
          <meshPhysicalMaterial color="#FFD06A" roughness={0.06} clearcoat={1} />
        </mesh>
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* 剥：抹平后的奶油面                                                   */
/* ------------------------------------------------------------------ */

const SmoothCreamCap: React.FC<{ deformer: SoftBodyDeformer; active: boolean }> = ({
  deformer,
  active,
}) => {
  const anchorRef = useSurfaceAnchor(deformer, [0, 1.22, 0.08]);
  const growRef = useGrow(active, 7);

  return (
    <group ref={anchorRef}>
      <group ref={growRef}>
        <mesh scale={[0.5, 0.16, 0.46]} position={[0, 0.02, 0]}>
          <sphereGeometry args={[1, 28, 18]} />
          <meshPhysicalMaterial
            color="#FFF6EC"
            roughness={0.34}
            clearcoat={0.45}
            clearcoatRoughness={0.3}
            sheen={0.8}
            sheenColor="#FFFFFF"
          />
        </mesh>
        {/* 抹刀留下的柔和弧痕 */}
        <mesh rotation={[Math.PI / 2, 0, 0.4]} position={[0, 0.11, 0]}>
          <torusGeometry args={[0.26, 0.022, 8, 28, Math.PI * 1.2]} />
          <meshStandardMaterial color="#F3E4D6" roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* 塑：重新挤出的奶油花                                                 */
/* ------------------------------------------------------------------ */

const CreamSwirl: React.FC<{ deformer: SoftBodyDeformer; active: boolean }> = ({
  deformer,
  active,
}) => {
  const anchorRef = useSurfaceAnchor(deformer, [0, 1.4, 0.02]);
  const growRef = useGrow(active, 6);

  return (
    <group ref={anchorRef}>
      <group ref={growRef}>
        <mesh position={[0, 0.14, 0]}>
          <coneGeometry args={[0.22, 0.34, 20]} />
          <meshPhysicalMaterial
            color="#FFF6EC"
            roughness={0.36}
            clearcoat={0.4}
            sheen={0.85}
            sheenColor="#FFFFFF"
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
          <torusGeometry args={[0.17, 0.055, 10, 24]} />
          <meshPhysicalMaterial color="#FFF1E4" roughness={0.38} clearcoat={0.35} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0.6]} position={[0, 0.17, 0]}>
          <torusGeometry args={[0.11, 0.045, 10, 22]} />
          <meshPhysicalMaterial color="#FFF8F0" roughness={0.36} clearcoat={0.4} />
        </mesh>
        <mesh position={[0.02, 0.33, 0]}>
          <sphereGeometry args={[0.055, 12, 10]} />
          <meshPhysicalMaterial color="#FFFDF8" roughness={0.3} clearcoat={0.5} />
        </mesh>
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* 夹：切开后的三层夹心 / 果肉爆珠                                       */
/* ------------------------------------------------------------------ */

const CutPlane: React.FC<{
  toyId: ToyId;
  active: boolean;
  bobaPopped: boolean;
}> = ({ toyId, active, bobaPopped }) => {
  const growRef = useGrow(active, 10);
  const isPurple = toyId === 'purple-yam-cream';

  const boba = useMemo(
    () => [
      { x: -0.3, y: 0.18 },
      { x: 0.26, y: 0.24 },
      { x: 0.05, y: -0.06 },
      { x: -0.22, y: -0.26 },
      { x: 0.3, y: -0.2 },
    ],
    [],
  );

  return (
    <group ref={growRef} position={[0, 0.72, 0.42]}>
      {isPurple ? (
        <>
          {/* 外层：紫薯泥 */}
          <mesh>
            <circleGeometry args={[0.82, 40]} />
            <meshStandardMaterial color="#B796DC" roughness={0.6} />
          </mesh>
          {/* 中层：香草奶油 */}
          <mesh position={[0, 0, 0.006]}>
            <circleGeometry args={[0.58, 36]} />
            <meshStandardMaterial color="#FFF6EC" roughness={0.5} />
          </mesh>
          {/* 内层：麻薯芯 */}
          <mesh position={[0, 0, 0.012]}>
            <circleGeometry args={[0.32, 30]} />
            <meshStandardMaterial color="#F7E3B5" roughness={0.55} />
          </mesh>
          {/* 切面外圈 */}
          <mesh position={[0, 0, 0.004]}>
            <torusGeometry args={[0.82, 0.035, 10, 40]} />
            <meshStandardMaterial color="#8D69B8" roughness={0.5} />
          </mesh>
        </>
      ) : (
        <>
          {/* 外层：透亮果冻 */}
          <mesh>
            <circleGeometry args={[0.78, 40]} />
            <meshPhysicalMaterial
              color="#FFD9D2"
              roughness={0.12}
              clearcoat={0.9}
              transparent
              opacity={0.92}
            />
          </mesh>
          {/* 内层：粉嫩果肉 */}
          <mesh position={[0, 0, 0.006]}>
            <circleGeometry args={[0.56, 36]} />
            <meshPhysicalMaterial color="#FFB3B8" roughness={0.2} clearcoat={0.7} />
          </mesh>
          {/* 切面外圈 */}
          <mesh position={[0, 0, 0.004]}>
            <torusGeometry args={[0.78, 0.03, 10, 40]} />
            <meshStandardMaterial color="#F18E93" roughness={0.4} />
          </mesh>
          {/* 爆珠：戳破后消失 */}
          {!bobaPopped &&
            boba.map((b, i) => (
              <mesh key={i} position={[b.x, b.y, 0.03]}>
                <sphereGeometry args={[0.075, 14, 12]} />
                <meshPhysicalMaterial
                  color="#5A3A2E"
                  roughness={0.12}
                  clearcoat={1}
                  clearcoatRoughness={0.08}
                />
              </mesh>
            ))}
        </>
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* 藏：浮在玩具上方的爱心彩蛋                                           */
/* ------------------------------------------------------------------ */

function createHeartTexture(color: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 128, 128);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(64, 112);
  ctx.bezierCurveTo(20, 80, 12, 52, 30, 36);
  ctx.bezierCurveTo(44, 24, 60, 30, 64, 46);
  ctx.bezierCurveTo(68, 30, 84, 24, 98, 36);
  ctx.bezierCurveTo(116, 52, 108, 80, 64, 112);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.ellipse(46, 48, 10, 6, -0.5, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const HeartSprite: React.FC<{ active: boolean; color: string }> = ({ active, color }) => {
  const spriteRef = useRef<THREE.Sprite>(null);
  const texture = useMemo(() => createHeartTexture(color), [color]);
  const growRef = useGrow(active, 6);

  useEffect(() => {
    return () => texture.dispose();
  }, [texture]);

  useFrame((state) => {
    if (!spriteRef.current) return;
    const t = state.clock.elapsedTime;
    spriteRef.current.position.y = 2.05 + Math.sin(t * 2.2) * 0.07;
  });

  return (
    <group ref={growRef}>
      <sprite ref={spriteRef} position={[0, 2.05, 0]} scale={[0.52, 0.52, 0.52]}>
        <spriteMaterial map={texture} transparent depthWrite={false} />
      </sprite>
    </group>
  );
};

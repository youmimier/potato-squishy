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
          <HoneyBlob deformer={deformer} active={has('rsp-core')} anchor={[0.05, 0.72, 0.58]} />
        </>
      )}

      {/* ==================== 脆皮红薯 ==================== */}
      {toyId === 'crispy-sweet-potato' && (
        <>
          <HoneyBlob deformer={deformer} active={has('csp-core')} anchor={[0.05, 0.76, 0.56]} />
        </>
      )}

      {/* ==================== 紫薯奶油 ==================== */}
      {toyId === 'purple-yam-cream' && (
        <>
          <SmoothCreamCap deformer={deformer} active={has('pyc-peel')} />
          <CreamSwirl deformer={deformer} active={has('pyc-shape')} />
          <CutPlane toyId={toyId} active={cutActive} bobaPopped={has('pyc-core')} />
        </>
      )}

      {/* ==================== 蜜桃果冻 ==================== */}
      {toyId === 'peach-jelly' && (
        <>
          <CutPlane toyId={toyId} active={cutActive} bobaPopped={has('pj-core')} />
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
        {/* 深紫焦皮翻卷边缘 */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
          <torusGeometry args={[0.31, 0.036, 12, 32]} />
          <meshStandardMaterial color="#3F1916" roughness={0.92} />
        </mesh>
        {/* 真实深金橙湿润窑烤薯肉 */}
        <mesh scale={[0.34, 0.085, 0.28]} position={[0, 0.018, 0]}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshPhysicalMaterial
            color="#E3891E"
            roughness={0.28}
            clearcoat={0.78}
            clearcoatRoughness={0.16}
          />
        </mesh>
        {/* 焦糖流油亮滴 */}
        <mesh position={[0.11, 0.068, 0.07]} scale={[0.065, 0.028, 0.065]}>
          <sphereGeometry args={[1, 12, 10]} />
          <meshPhysicalMaterial color="#B95C10" roughness={0.05} clearcoat={1} />
        </mesh>
        <mesh position={[-0.09, 0.062, -0.05]} scale={[0.045, 0.024, 0.045]}>
          <sphereGeometry args={[1, 12, 10]} />
          <meshPhysicalMaterial color="#C96B16" roughness={0.05} clearcoat={1} />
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
        <mesh scale={[0.17, 0.12, 0.11]} position={[0, 0.015, 0]}>
          <sphereGeometry args={[1, 20, 16]} />
          <meshPhysicalMaterial
            color="#C96A12"
            roughness={0.05}
            clearcoat={1}
            clearcoatRoughness={0.03}
            transmission={0.35}
            thickness={0.4}
          />
        </mesh>
        {/* 缓缓垂下的深琥珀焦糖蜜油 */}
        <mesh position={[0.02, -0.12, 0.02]} scale={[0.052, 0.105, 0.052]}>
          <sphereGeometry args={[1, 14, 12]} />
          <meshPhysicalMaterial color="#B5580C" roughness={0.04} clearcoat={1} />
        </mesh>
        <mesh position={[-0.085, -0.06, 0.025]} scale={[0.034, 0.068, 0.034]}>
          <sphereGeometry args={[1, 12, 10]} />
          <meshPhysicalMaterial color="#D47A1C" roughness={0.04} clearcoat={1} />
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
      { x: -0.22, y: 0.14 },
      { x: 0.2, y: 0.18 },
      { x: 0.04, y: -0.04 },
      { x: -0.16, y: -0.2 },
      { x: 0.22, y: -0.15 },
    ],
    [],
  );

  return (
    <group ref={growRef} position={[0, 0.72, 1.02]}>
      {isPurple ? (
        <>
          {/* 外层：紫薯泥 */}
          <mesh>
            <circleGeometry args={[0.62, 40]} />
            <meshStandardMaterial color="#B796DC" roughness={0.6} />
          </mesh>
          {/* 中层：香草奶油 */}
          <mesh position={[0, 0, 0.006]}>
            <circleGeometry args={[0.44, 36]} />
            <meshStandardMaterial color="#FFF6EC" roughness={0.5} />
          </mesh>
          {/* 内层：麻薯芯 */}
          <mesh position={[0, 0, 0.012]}>
            <circleGeometry args={[0.24, 30]} />
            <meshStandardMaterial color="#F7E3B5" roughness={0.55} />
          </mesh>
          {/* 切面外圈 */}
          <mesh position={[0, 0, 0.004]}>
            <torusGeometry args={[0.62, 0.03, 10, 40]} />
            <meshStandardMaterial color="#8D69B8" roughness={0.5} />
          </mesh>
        </>
      ) : (
        <>
          {/* 外层：透亮果冻 */}
          <mesh>
            <circleGeometry args={[0.62, 40]} />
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
            <circleGeometry args={[0.44, 36]} />
            <meshPhysicalMaterial color="#FFB3B8" roughness={0.2} clearcoat={0.7} />
          </mesh>
          {/* 切面外圈 */}
          <mesh position={[0, 0, 0.004]}>
            <torusGeometry args={[0.62, 0.028, 10, 40]} />
            <meshStandardMaterial color="#F18E93" roughness={0.4} />
          </mesh>
          {/* 爆珠：戳破后消失 */}
          {!bobaPopped &&
            boba.map((b, i) => (
              <mesh key={i} position={[b.x, b.y, 0.03]}>
                <sphereGeometry args={[0.06, 14, 12]} />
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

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
 * 秘密发现后的 3D 揭示物（仅保留贴合自然、不穿袋的短暂切面揭示；移除突兀顶盖/奶油锥）。
 */
export const SecretReveals: React.FC<SecretRevealsProps> = ({
  toyId,
  discovered,
  cutActive,
}) => {
  const has = (id: string) => Boolean(discovered[id]);

  return (
    <group>
      {toyId === 'purple-yam-cream' && (
        <CutPlane toyId={toyId} active={cutActive} bobaPopped={has('pyc-core')} />
      )}
      {toyId === 'peach-jelly' && (
        <CutPlane toyId={toyId} active={cutActive} bobaPopped={has('pj-core')} />
      )}
    </group>
  );
};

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

const CutPlane: React.FC<{
  toyId: ToyId;
  active: boolean;
  bobaPopped: boolean;
}> = ({ toyId, active, bobaPopped }) => {
  const growRef = useGrow(active, 10);
  const isPurple = toyId === 'purple-yam-cream';

  const boba = useMemo(
    () => [
      { x: -0.18, y: 0.11 },
      { x: 0.16, y: 0.14 },
      { x: 0.03, y: -0.03 },
      { x: -0.13, y: -0.15 },
      { x: 0.17, y: -0.12 },
    ],
    [],
  );

  return (
    <group ref={growRef} position={[0, 0.34, 0.46]}>
      <group scale={0.62}>
      {isPurple ? (
        <>
          <mesh>
            <circleGeometry args={[0.42, 36]} />
            <meshStandardMaterial color="#B796DC" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0, 0.006]}>
            <circleGeometry args={[0.3, 32]} />
            <meshStandardMaterial color="#FFF6EC" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.012]}>
            <circleGeometry args={[0.16, 28]} />
            <meshStandardMaterial color="#F7E3B5" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.004]}>
            <torusGeometry args={[0.42, 0.022, 10, 36]} />
            <meshStandardMaterial color="#8D69B8" roughness={0.5} />
          </mesh>
        </>
      ) : (
        <>
          <mesh>
            <circleGeometry args={[0.42, 36]} />
            <meshPhysicalMaterial
              color="#FFD9D2"
              roughness={0.12}
              clearcoat={0.9}
              transparent
              opacity={0.92}
            />
          </mesh>
          <mesh position={[0, 0, 0.006]}>
            <circleGeometry args={[0.3, 32]} />
            <meshPhysicalMaterial color="#FFB3B8" roughness={0.2} clearcoat={0.7} />
          </mesh>
          <mesh position={[0, 0, 0.004]}>
            <torusGeometry args={[0.42, 0.02, 10, 36]} />
            <meshStandardMaterial color="#F18E93" roughness={0.4} />
          </mesh>
          {!bobaPopped &&
            boba.map((b, i) => (
              <mesh key={i} position={[b.x, b.y, 0.024]}>
                <sphereGeometry args={[0.045, 14, 12]} />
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
    </group>
  );
};

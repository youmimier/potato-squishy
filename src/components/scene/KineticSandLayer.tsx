import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGameStore } from '../../store/useGameStore';
import type { SweetPotatoSurfaceField } from '../../engine/plasticBagEngine';

export interface SandBurstRequest {
  localPoint: THREE.Vector3;
  localNormal: THREE.Vector3;
  amount: number;
}

interface SandGrain {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rot: THREE.Euler;
  scale: THREE.Vector3;
  color: THREE.Color;
  settled: boolean;
}

interface KineticSandLayerProps {
  active: boolean;
  bagged: boolean;
  potatoRotY: number;
  baseColorHex: string;
  highlightColorHex: string;
  burstQueueRef: React.MutableRefObject<SandBurstRequest[]>;
  surfaceFieldRef?: React.MutableRefObject<SweetPotatoSurfaceField>;
}

const MAX_SAND_GRAINS = 460;
const BAG_FLOOR_Y = 0.018;
const BAG_INNER_HALF_X = 0.98;
const BAG_INNER_HALF_Z = 0.92;

/**
 * Real Crushable Kinetic Sand Particle Layer (`动力流沙 · 可压成沙`):
 * Pressing or kneading any toy in `kinetic-sand` mode actively crumbles fine sparkling
 * sand grains off the contact zone, pouring & piling into a realistic shifting sand mound
 * strictly inside the snug square plastic bag! Clicking 「重捏 / 复原」 packs it back solid!
 */
export const KineticSandLayer: React.FC<KineticSandLayerProps> = ({
  active,
  bagged,
  potatoRotY,
  baseColorHex,
  highlightColorHex,
  burstQueueRef,
  surfaceFieldRef,
}) => {
  const resetSignal = useGameStore((s) => s.resetSignal);
  const currentToyId = useGameStore((s) => s.currentToyId);

  const meshRef = useRef<THREE.InstancedMesh>(null);
  const grainsRef = useRef<SandGrain[]>([]);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const zeroMat = useMemo(() => new THREE.Matrix4().makeScale(0, 0, 0), []);

  const cosRot = Math.cos(potatoRotY);
  const sinRot = Math.sin(potatoRotY);

  const grainGeo = useMemo(() => {
    const geo = new THREE.DodecahedronGeometry(0.018, 0);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const j = 0.8 + ((i * 29) % 100) * 0.004;
      pos.setXYZ(i, x * j * 1.08, y * j * 0.82, z * j);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const palette = useMemo(() => {
    const base = new THREE.Color(baseColorHex);
    const hi = new THREE.Color(highlightColorHex);
    const warmSand = new THREE.Color('#E3BE86');
    return [
      base.clone().lerp(warmSand, 0.35),
      base.clone().lerp(hi, 0.45),
      hi.clone().lerp(warmSand, 0.4),
      base.clone().multiplyScalar(0.84),
      warmSand.clone().lerp(hi, 0.35),
    ];
  }, [baseColorHex, highlightColorHex]);

  useEffect(() => {
    return () => {
      grainGeo.dispose();
    };
  }, [grainGeo]);

  // Pre-init instanceColor on mount & clear on reset/toy/mode change
  useEffect(() => {
    grainsRef.current = [];
    burstQueueRef.current = [];
    const m = meshRef.current;
    if (m) {
      const c = palette[0];
      for (let i = 0; i < MAX_SAND_GRAINS; i++) {
        m.setMatrixAt(i, zeroMat);
        m.setColorAt(i, c);
      }
      m.count = 0;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }, [active, resetSignal, currentToyId, palette, zeroMat, burstQueueRef]);

  useFrame((_, rawDelta) => {
    const m = meshRef.current;
    if (!active || !m) return;

    const dt = Math.min(rawDelta, 0.045);

    // Drain incoming crumble bursts from finger presses / drags!
    if (burstQueueRef.current.length > 0) {
      const bursts = burstQueueRef.current.splice(0, burstQueueRef.current.length);
      for (const b of bursts) {
        for (let i = 0; i < b.amount; i++) {
          const angle = Math.random() * Math.PI * 2;
          const radialOffset = 0.08 + Math.random() * 0.24;
          const pos = b.localPoint.clone().add(
            new THREE.Vector3(
              Math.cos(angle) * radialOffset,
              0.01 + Math.random() * 0.07,
              Math.sin(angle) * radialOffset,
            ),
          );
          const spd = 0.36 + Math.random() * 0.88;
          const vel = new THREE.Vector3(
            Math.cos(angle) * spd + b.localNormal.x * 0.28,
            0.15 + Math.random() * 0.42,
            Math.sin(angle) * spd + b.localNormal.z * 0.28,
          );
          const s = 0.6 + Math.random() * 1.15;
          grainsRef.current.push({
            pos,
            vel,
            rot: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
            scale: new THREE.Vector3(s, s * 0.78, s * (0.82 + Math.random() * 0.32)),
            color: palette[Math.floor(Math.random() * palette.length)],
            settled: false,
          });
        }
      }
      if (grainsRef.current.length > MAX_SAND_GRAINS) {
        grainsRef.current = grainsRef.current.slice(-MAX_SAND_GRAINS);
      }
    }

    const list = grainsRef.current;
    if (list.length === 0) return;

    let anyMoved = false;
    const gravity = -9.2;

    for (let i = 0; i < list.length; i++) {
      const g = list[i];
      if (!g.settled) {
        anyMoved = true;
        g.vel.y += gravity * dt;
        g.pos.addScaledVector(g.vel, dt);

        // Gentle radial sand-pile height near center so grains form a soft natural mound!
        const rCenter = Math.hypot(g.pos.x, g.pos.z);
        const moundLift = Math.max(0, 1 - rCenter / 0.85) * 0.055 * (i / MAX_SAND_GRAINS);
        const floorY = BAG_FLOOR_Y + moundLift;

        if (g.pos.y <= floorY) {
          g.pos.y = floorY;
          if (Math.abs(g.vel.y) > 0.35) {
            g.vel.y = -g.vel.y * 0.14;
            g.vel.x *= 0.52;
            g.vel.z *= 0.52;
          } else {
            g.vel.y = 0;
            const drag = Math.exp(-10 * dt);
            g.vel.x *= drag;
            g.vel.z *= drag;
          }
        }

        // Strict world-space containment inside snug square plastic bag!
        if (bagged) {
          let wx = g.pos.x * cosRot + g.pos.z * sinRot;
          let wz = -g.pos.x * sinRot + g.pos.z * cosRot;
          if (Math.abs(wx) > BAG_INNER_HALF_X) {
            wx = Math.sign(wx) * BAG_INNER_HALF_X;
            g.vel.x *= -0.2;
          }
          if (Math.abs(wz) > BAG_INNER_HALF_Z) {
            wz = Math.sign(wz) * BAG_INNER_HALF_Z;
            g.vel.z *= -0.2;
          }
          g.pos.x = wx * cosRot - wz * sinRot;
          g.pos.z = wx * sinRot + wz * cosRot;

          if (surfaceFieldRef) {
            const ceilY = Math.max(0.22, surfaceFieldRef.current.sampleDrapeY(wx, wz) - 0.03);
            if (g.pos.y > ceilY) g.pos.y = ceilY;
          }
        }

        if (g.pos.y <= floorY + 0.008 && g.vel.lengthSq() < 0.0005) {
          g.settled = true;
        }
      }

      dummy.position.copy(g.pos);
      dummy.rotation.copy(g.rot);
      dummy.scale.copy(g.scale);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
      m.setColorAt(i, g.color);
    }

    if (m.count !== list.length || anyMoved) {
      m.count = list.length;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[grainGeo, undefined, MAX_SAND_GRAINS]}
      count={0}
      frustumCulled={false}
      raycast={() => null}
      renderOrder={5}
    >
      <meshStandardMaterial color="#FFFFFF" roughness={0.88} metalness={0.05} />
    </instancedMesh>
  );
};

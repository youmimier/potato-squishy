import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

export interface SurpriseBurstRequest {
  id: number;
  kind: 'steam' | 'bubble' | 'droplet' | 'honey';
  origin: THREE.Vector3;
  normal: THREE.Vector3;
  intensity: number;
}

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
 * Physics-driven real-time tactile surprise particles (shared geometry, zero canned loops).
 * - Roasted Sweet Potato: warm curling steam wisps
 * - Crispy Core: glistening golden honey droplets
 * - Purple Yam Cream: soft floating micro-bubbles
 * - Peach Jelly: crystal ballistic water/juice dewdrops
 */
export const SurpriseParticleSystem: React.FC<{
  burstQueueRef: React.MutableRefObject<SurpriseBurstRequest[]>;
}> = ({ burstQueueRef }) => {
  const particlesRef = useRef<LiveParticle[]>([]);
  const meshRefs = useRef<Array<THREE.Mesh | null>>([]);
  const matRefs = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const sharedGeo = useMemo(() => new THREE.SphereGeometry(1, 10, 8), []);

  useEffect(() => {
    return () => {
      sharedGeo.dispose();
    };
  }, [sharedGeo]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.045);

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
          vel.set(
            (Math.random() - 0.5) * 0.35,
            0.55 + Math.random() * 0.5,
            (Math.random() - 0.5) * 0.35,
          );
        } else if (req.kind === 'bubble') {
          vel.x += (Math.random() - 0.5) * 0.7;
          vel.y += 0.65 + Math.random() * 0.6;
          vel.z += (Math.random() - 0.5) * 0.7;
        } else {
          vel.multiplyScalar(1.35 + req.intensity * 0.9);
          vel.x += (Math.random() - 0.5) * spread * 2.2;
          vel.y = Math.max(0.95, vel.y + 0.85 + Math.random() * 0.7);
          vel.z += (Math.random() - 0.5) * spread * 2.2;
        }

        const pos = req.origin.clone();
        pos.x += (Math.random() - 0.5) * 0.16;
        pos.y += (Math.random() - 0.5) * 0.12;
        pos.z += (Math.random() - 0.5) * 0.16;

        particlesRef.current.push({
          kind: req.kind,
          pos,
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

    if (particlesRef.current.length === 0) return;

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
      } else if (p.kind === 'bubble') {
        const popScale = t > 0.85 ? 1 + (t - 0.85) * 3 : Math.min(1, t * 5);
        m.scale.setScalar(p.baseScale * popScale);
        mat.color.set('#EFE8F5');
        mat.opacity = (1 - t) * 0.56;
        mat.roughness = 0.12;
      } else if (p.kind === 'honey') {
        m.scale.setScalar(p.baseScale * (1 - t * 0.45));
        mat.color.set('#C46710');
        mat.opacity = (1 - t * 0.7) * 0.88;
        mat.roughness = 0.12;
      } else {
        m.scale.set(p.baseScale * 0.85, p.baseScale * 1.15, p.baseScale * 0.85);
        mat.color.set('#F2D8DA');
        mat.opacity = (1 - t * 0.6) * 0.76;
        mat.roughness = 0.08;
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
          geometry={sharedGeo}
          visible={false}
        >
          <meshStandardMaterial
            ref={(el) => {
              matRefs.current[i] = el;
            }}
            transparent
            depthWrite={false}
            roughness={0.14}
            metalness={0}
          />
        </mesh>
      ))}
    </group>
  );
};

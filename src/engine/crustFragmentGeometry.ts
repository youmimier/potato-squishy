import * as THREE from 'three';

/**
 * Module 3 (P0-2): CrustFragmentGeometry
 * Dedicated 3D shard geometry builder for candied amber sugar-glass fragments:
 * - Preserves authentic 3D shell curvature for Tier 0 large plates
 * - True physical thin-shell thickness (0.018..0.024 for Tier 0, 0.012..0.016 for Tier 1)
 * - Uses ExtrudeGeometry's dual material groups:
 *     Group 0 = glossy glazed amber top/bottom shell surfaces
 *     Group 1 = translucent frosted crystallized sugar fractured cross-section edge!
 * - Plus sharp thin Tier 2 chips & irregular faceted Tier 3 sugar crumbs.
 */
export function createRealisticShardVariantGeometries(): THREE.BufferGeometry[] {
  const outlines: Array<{ pts: Array<[number, number]>; depth: number; curve: number }> = [
    // 0..5: Tier 0 Curved Large Shell Plates (authentic sweet-potato curvature + noticeable crystal thickness!)
    {
      pts: [
        [-0.27, -0.11],
        [-0.04, -0.17],
        [0.2, -0.12],
        [0.28, 0.03],
        [0.14, 0.14],
        [-0.02, 0.1],
        [-0.2, 0.16],
      ],
      depth: 0.022,
      curve: 0.5,
    },
    {
      pts: [
        [-0.25, -0.14],
        [0.05, -0.16],
        [0.27, -0.06],
        [0.21, 0.09],
        [0.04, 0.16],
        [-0.16, 0.12],
        [-0.26, 0.01],
      ],
      depth: 0.02,
      curve: 0.46,
    },
    {
      pts: [
        [-0.3, -0.08],
        [-0.08, -0.15],
        [0.17, -0.11],
        [0.29, 0.02],
        [0.12, 0.12],
        [-0.11, 0.15],
        [-0.24, 0.06],
      ],
      depth: 0.024,
      curve: 0.54,
    },
    {
      pts: [
        [-0.24, -0.12],
        [0.02, -0.18],
        [0.24, -0.08],
        [0.19, 0.11],
        [-0.05, 0.15],
        [-0.23, 0.04],
      ],
      depth: 0.021,
      curve: 0.44,
    },
    {
      pts: [
        [-0.28, -0.06],
        [-0.03, -0.14],
        [0.22, -0.13],
        [0.26, 0.04],
        [0.06, 0.08],
        [0.09, 0.17],
        [-0.18, 0.12],
      ],
      depth: 0.022,
      curve: 0.48,
    },
    {
      pts: [
        [-0.26, -0.1],
        [0.09, -0.15],
        [0.28, -0.02],
        [0.15, 0.14],
        [-0.1, 0.13],
        [-0.25, 0.02],
      ],
      depth: 0.019,
      curve: 0.42,
    },
    // 6..13: Tier 1 Irregular Fractured Medium Polygons (sharp conchoidal snaps & varied thickness)
    {
      pts: [
        [-0.22, -0.09],
        [0.04, -0.13],
        [0.25, -0.03],
        [0.11, 0.08],
        [-0.08, 0.14],
        [-0.19, 0.03],
      ],
      depth: 0.015,
      curve: 0.25,
    },
    {
      pts: [
        [-0.28, -0.05],
        [0.02, -0.09],
        [0.27, -0.01],
        [0.14, 0.07],
        [-0.12, 0.08],
      ],
      depth: 0.013,
      curve: 0.22,
    },
    {
      pts: [
        [-0.2, -0.12],
        [0.06, -0.1],
        [0.22, -0.02],
        [0.14, 0.13],
        [-0.04, 0.09],
        [-0.18, 0.05],
      ],
      depth: 0.016,
      curve: 0.28,
    },
    {
      pts: [
        [-0.17, -0.09],
        [0.08, -0.12],
        [0.19, 0.02],
        [0.02, 0.13],
        [-0.15, 0.06],
      ],
      depth: 0.012,
      curve: 0.19,
    },
    {
      pts: [
        [-0.24, -0.04],
        [0.01, -0.13],
        [0.22, -0.06],
        [0.12, 0.06],
        [0.18, 0.13],
        [-0.09, 0.09],
      ],
      depth: 0.015,
      curve: 0.27,
    },
    {
      pts: [
        [-0.25, -0.03],
        [-0.04, -0.08],
        [0.19, -0.11],
        [0.23, 0.01],
        [0.04, 0.04],
        [-0.16, 0.09],
      ],
      depth: 0.013,
      curve: 0.21,
    },
    {
      pts: [
        [-0.19, -0.13],
        [0.11, -0.14],
        [0.21, 0.05],
        [0.03, 0.12],
        [-0.12, 0.08],
        [-0.21, -0.02],
      ],
      depth: 0.016,
      curve: 0.31,
    },
    {
      pts: [
        [-0.21, -0.06],
        [0.12, -0.11],
        [0.25, 0.03],
        [-0.04, 0.11],
      ],
      depth: 0.012,
      curve: 0.19,
    },
  ];

  return outlines.map((spec, v) => {
    const shape = new THREE.Shape();
    shape.moveTo(spec.pts[0][0], spec.pts[0][1]);
    for (let i = 1; i < spec.pts.length; i++) {
      shape.lineTo(spec.pts[i][0], spec.pts[i][1]);
    }
    shape.closePath();

    // ExtrudeGeometry automatically assigns Group 0 = top/bottom glazed faces, Group 1 = fractured rim sides!
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: spec.depth * 0.84,
      bevelEnabled: true,
      bevelThickness: spec.depth * 0.16,
      bevelSize: 0.0026,
      bevelSegments: 2,
    });

    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      // Organic shell curvature + slight conchoidal ripple along fractured rim
      const curve = -(x * x + y * y) * spec.curve + x * y * 0.095 * (v % 2 === 0 ? 1 : -1);
      pos.setZ(i, z + curve);
    }

    geo.center();
    geo.computeVertexNormals();
    return geo;
  });
}

/**
 * Thin jagged irregular amber splinter geometry shared by Tier 2 InstancedMesh (30–50 small chips).
 */
export function createRealisticSmallChipGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.085, -0.038);
  shape.lineTo(0.018, -0.055);
  shape.lineTo(0.095, -0.012);
  shape.lineTo(0.045, 0.048);
  shape.lineTo(-0.035, 0.056);
  shape.lineTo(-0.078, 0.015);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.008,
    bevelEnabled: true,
    bevelThickness: 0.0024,
    bevelSize: 0.0028,
    bevelSegments: 1,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/**
 * Faceted irregular crystalline sugar crumb geometry shared by Tier 3 InstancedMesh (40–80+ fine grains).
 */
export function createRealisticSugarCrumbGeometry(): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(0.02, 0);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const jitter = 0.72 + ((i * 37) % 100) * 0.0055;
    pos.setXYZ(i, x * jitter * 1.15, y * jitter * 0.72, z * jitter * 0.95);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Computes lighter frosted crystallized sugar-edge tint for Group 1 fractured cross-sections!
 */
export function computeFrostedEdgeColor(baseColor: THREE.Color): THREE.Color {
  return baseColor.clone().lerp(new THREE.Color('#FFD99B'), 0.26);
}

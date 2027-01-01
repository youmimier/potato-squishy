import * as THREE from 'three';
import { SoftBodyDeformer } from '../engine/softBodyDeformer';
import {
  createCrispyShellGeometry,
  createMicroSurfaceTextures,
  createToyGeometry,
  type PhotorealTextureSet,
} from '../engine/proceduralGeometries';
import { MaterialVisualController } from '../engine/materialVisualController';
import { MaterialPhysicsController } from '../engine/materialPhysicsController';
import { prewarmMaterialMicroTextures } from '../engine/materialMicroTextures';
import {
  lerpBagInteractionProfile,
  getParticleTierScale,
} from '../engine/materialPresetRegistry';
import {
  PlasticBagDeformer,
  SweetPotatoSurfaceField,
  createPlasticFilmMaps,
  type PlasticFilmMaps,
} from '../engine/plasticBagEngine';
import {
  CrustCrackCanvas,
  createShardVariantGeometries,
  createSmallChipGeometry,
  createSugarCrumbGeometry,
  spawnFourTierShatter,
  spawnProgressiveImpactPieces,
  splitShardIntoCrumbs,
  type CrispyShardData,
  type InstancedCrumbData,
} from '../engine/crustFractureSystem';
import { asmrAudio } from '../engine/asmrAudioEngine';
import { TOY_MAP } from '../data/toys';
import {
  DEFAULT_TOY_MATERIAL_PRESET,
  MATERIAL_PRESETS,
  MATERIAL_PRESET_MAP,
  type BagInteractionProfile,
} from '../data/materialPresets';
import { DEFAULT_VARIANT_ID, getVariant } from '../data/variants';
import { useGameStore } from '../store/useGameStore';
import type { MaterialPresetId, ToyId } from '../types/toy';

interface BubbleSeed {
  anchorVertex: number;
  inwardDepth: number;
  radius: number;
  phase: number;
  elongation: number;
}

interface SandGrain {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rot: THREE.Euler;
  scale: THREE.Vector3;
  color: THREE.Color;
  settled: boolean;
}

const MAX_BUBBLES = 36;
const MAX_SLIME_SEGS = 35;
const MOUND_SEGS = 42;
const MOUND_COUNT = (MOUND_SEGS + 1) * (MOUND_SEGS + 1);
const BAG_FLOOR_Y = 0.016;
const BAG_INNER_X = 0.96;
const BAG_INNER_Z = 0.9;

function hash2(x: number, z: number): number {
  const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function vnoise2(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

/**
 * Pure Three.js Studio Scene Host for Douyin Mini Game (ZERO React / R3F / Drei).
 * Preserves 100% of the Web edition's visual fidelity, 8-material tactile physics,
 * dynamic transparent plastic bag, crispy sugar-crust fracturing, and 0%–100% kinetic sand!
 */
export class MinigameScene {
  public readonly renderer: THREE.WebGLRenderer;
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;

  // Orthographic HUD overlay scene (single-canvas Douyin compatible!)
  private readonly hudScene: THREE.Scene;
  private readonly hudCamera: THREE.OrthographicCamera;
  private hudTexture: THREE.CanvasTexture;
  private readonly hudQuadMat: THREE.MeshBasicMaterial;
  private readonly hudCanvasRef: HTMLCanvasElement;

  private width: number;
  private height: number;
  private readonly dpr: number;

  // Spherical damped camera orbit (replaces drei OrbitControls cleanly)
  private readonly target = new THREE.Vector3(0, 0.14, 0);
  private spherical = new THREE.Spherical(3.6, 1.0, 0.05);
  private targetSpherical = new THREE.Spherical(3.6, 1.0, 0.05);
  private minRadius = 1.65;
  private maxRadius = 6.2;

  // Tabletop & soft contact shadow
  private tabletopMat: THREE.MeshStandardMaterial;
  private stageGroup = new THREE.Group();

  // Unified transparent square plastic bag
  private readonly bagDeformer = new PlasticBagDeformer();
  private readonly surfaceField = new SweetPotatoSurfaceField();
  private readonly filmMaps: PlasticFilmMaps;
  private readonly frontFilmMat: THREE.MeshPhysicalMaterial;
  private readonly backFilmMat: THREE.MeshPhysicalMaterial;
  private readonly heatSealMat: THREE.MeshPhysicalMaterial;
  private readonly frontFilmMesh: THREE.Mesh;
  private readonly backFilmMesh: THREE.Mesh;
  private readonly sealMesh: THREE.Mesh;
  private readonly opacityUniform = { value: 1.0 };
  private unbagProgress = 0;
  private liveBagProfile: BagInteractionProfile;
  private bagTouchActive = false;
  private bagTouchPoint = new THREE.Vector3();
  private bagPendingDrag = new THREE.Vector3();
  private bagLaggedDrag = new THREE.Vector3();
  private bagHoldTime = 0;

  // Active toy assembly
  private readonly toyRotGroup = new THREE.Group();
  private readonly toyScaleGroup = new THREE.Group();
  private currentToyId: ToyId = 'roasted-sweet-potato';
  private currentVariantId = 'classic';
  private currentMaterialId: MaterialPresetId = 'slow-foam';
  private lastResetSignal = 0;
  private potatoRotY = 0.58;

  private toyGeo: THREE.BufferGeometry | null = null;
  private toyTextures: PhotorealTextureSet | null = null;
  private deformer: SoftBodyDeformer | null = null;
  private visualController: MaterialVisualController | null = null;
  private physicsController: MaterialPhysicsController | null = null;
  private toyMesh: THREE.Mesh | null = null;
  private mintGroup: THREE.Group | null = null;
  private entranceScale = 0.88;
  private fieldSyncedFrames = 0;
  private idleClock = 0;

  // Internal structures (bubbles, jelly core, 5-strand slime)
  private bubbleSeeds: BubbleSeed[] = [];
  private readonly bubbleGeo = new THREE.IcosahedronGeometry(1, 1);
  private readonly bubbleMat = new THREE.MeshPhysicalMaterial({
    color: '#EBF7FF',
    roughness: 0.06,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
  });
  private readonly bubbleInst: THREE.InstancedMesh;
  private readonly jellyCoreGeo = new THREE.SphereGeometry(0.32, 20, 16);
  private readonly jellyCoreMat = new THREE.MeshPhysicalMaterial({
    color: '#F8A9B2',
    emissive: '#FFDCE2',
    emissiveIntensity: 0.18,
    roughness: 0.16,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  private readonly jellyCoreMesh: THREE.Mesh;
  private readonly slimeSegGeo = new THREE.SphereGeometry(1, 10, 8);
  private readonly slimeMat = new THREE.MeshPhysicalMaterial({
    color: '#E49A42',
    roughness: 0.05,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.78,
  });
  private readonly slimeInst: THREE.InstancedMesh;

  // Full 0%-100% Kinetic Sand Mound & cascading grains
  private readonly sandGroup = new THREE.Group();
  private readonly sandMoundGeo: THREE.BufferGeometry;
  private readonly sandMoundMat: THREE.MeshStandardMaterial;
  private readonly sandMoundMesh: THREE.Mesh;
  private readonly moundBaseX = new Float32Array(MOUND_COUNT);
  private readonly moundBaseZ = new Float32Array(MOUND_COUNT);
  private readonly moundBaseH = new Float32Array(MOUND_COUNT);
  private readonly moundEdge = new Float32Array(MOUND_COUNT);
  private readonly moundSculpt = new Float32Array(MOUND_COUNT);
  private moundDirty = true;
  private prevCompactionRendered = -1;
  private sandGatherAnim = 0;

  private readonly maxSandPrimary: number;
  private readonly maxSandSecondary: number;
  private readonly sandPrimaryGeo = new THREE.DodecahedronGeometry(0.015, 0);
  private readonly sandSecondaryGeo = new THREE.OctahedronGeometry(0.0085, 0);
  private readonly sandGrainMat = new THREE.MeshStandardMaterial({
    color: '#FFFFFF',
    roughness: 0.92,
    metalness: 0.03,
  });
  private readonly sandPrimaryInst: THREE.InstancedMesh;
  private readonly sandSecondaryInst: THREE.InstancedMesh;
  private sandPrimaryList: SandGrain[] = [];
  private sandSecondaryList: SandGrain[] = [];
  private sandPalette: THREE.Color[] = [];
  private lastSandEmitMs = 0;

  // Crispy Sugar Crust + Shards (`crispy-sweet-potato`)
  private readonly crispyGroup = new THREE.Group();
  private readonly shellGeo: THREE.BufferGeometry;
  private readonly shellDeformer: SoftBodyDeformer;
  private readonly crackCanvas = new CrustCrackCanvas();
  private readonly shellMat: THREE.MeshPhysicalMaterial;
  private readonly shellMesh: THREE.Mesh;
  private readonly shardVariantGeos: THREE.BufferGeometry[];
  private readonly shardMat: THREE.MeshPhysicalMaterial;
  private readonly chipMat: THREE.MeshPhysicalMaterial;
  private readonly crumbMat: THREE.MeshPhysicalMaterial;
  private readonly smallChipGeo: THREE.BufferGeometry;
  private readonly sugarCrumbGeo: THREE.BufferGeometry;
  private readonly chipInst: THREE.InstancedMesh;
  private readonly crumbInst: THREE.InstancedMesh;
  private shardMeshes: Array<{ data: CrispyShardData; mesh: THREE.Mesh }> = [];
  private crumbList: InstancedCrumbData[] = [];
  private crustIntegrity = 1.0;
  private crustShattered = false;
  private cameraShake = 0;

  // Touch & Raycast interaction state
  private readonly raycaster = new THREE.Raycaster();
  private readonly ndc = new THREE.Vector2();
  private readonly dragPlane = new THREE.Plane();
  private readonly lastWorldDrag = new THREE.Vector3();
  private readonly pendingDragWorld = new THREE.Vector3();
  private readonly localHitPoint = new THREE.Vector3();
  private readonly localHitNormal = new THREE.Vector3(0, 1, 0);
  private readonly scratchVec = new THREE.Vector3();
  private readonly scratchVec2 = new THREE.Vector3();
  private readonly scratchVec3 = new THREE.Vector3();
  private readonly scratchInvMat = new THREE.Matrix4();
  private readonly scratchQuat = new THREE.Quaternion();
  private readonly scratchDummy = new THREE.Object3D();
  private readonly upVec = new THREE.Vector3(0, 1, 0);

  private activeTouchMode: 'none' | 'toy' | 'crust' | 'sand' | 'orbit' = 'none';
  private activeTouchId: number | null = null;
  private orbitLastX = 0;
  private orbitLastY = 0;
  private pinchStartDist = 0;
  private pinchStartRadius = 3.6;
  private holdTime = 0;
  private lastAudioMs = 0;

  constructor(
    mainCanvas: HTMLCanvasElement,
    hudCanvas: HTMLCanvasElement,
    width: number,
    height: number,
    dpr: number,
  ) {
    this.width = width;
    this.height = height;
    this.dpr = Math.min(2, dpr);
    this.hudCanvasRef = hudCanvas;

    // 1. WebGLRenderer directly bound to Douyin main onscreen canvas (100% Web Studio quality!)
    this.renderer = new THREE.WebGLRenderer({
      canvas: mainCanvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(width, height, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.autoClear = false;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#EFE5D8');

    // 2. Portrait-adapted studio camera (matches Web StudioScene fov=31!)
    this.camera = new THREE.PerspectiveCamera(31, width / Math.max(1, height), 0.1, 40);
    this.setupPortraitCamera();

    // 3. Studio lights + baked procedural PMREM softbox reflections (100% Web Lightformer parity!)
    this.setupStudioLighting();

    // 4. Warm cream paper-linen studio tabletop + silky feathered contact shadow (zero hard ring!)
    const tabletopMap = this.createTabletopTexture();
    this.tabletopMat = new THREE.MeshStandardMaterial({
      map: tabletopMap,
      color: '#FFFFFF',
      roughness: 0.96,
      metalness: 0.0,
    });
    const table = new THREE.Mesh(new THREE.CircleGeometry(14, 64), this.tabletopMat);
    table.rotation.x = -Math.PI / 2;
    table.position.y = -0.004;
    table.receiveShadow = true;
    this.stageGroup.add(table);

    // Feathered radial soft contact shadow beneath food & bag (replaces harsh flat circle!)
    const contactShadowMap = this.createSoftContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.5, 3.1),
      new THREE.MeshBasicMaterial({
        map: contactShadowMap,
        transparent: true,
        opacity: 0.44,
        depthWrite: false,
      }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.002;
    this.stageGroup.add(shadowPlane);

    // 5. Unified Transparent Square Plastic Bag
    this.filmMaps = createPlasticFilmMaps();
    this.liveBagProfile = { ...MATERIAL_PRESET_MAP['slow-foam'].bagInteractionProfile };
    const { frontMat, backMat, sealMat } = this.createBagMaterials();
    this.frontFilmMat = frontMat;
    this.backFilmMat = backMat;
    this.heatSealMat = sealMat;

    this.backFilmMesh = new THREE.Mesh(this.bagDeformer.backGeometry, this.backFilmMat);
    this.backFilmMesh.renderOrder = 1;
    this.frontFilmMesh = new THREE.Mesh(this.bagDeformer.frontGeometry, this.frontFilmMat);
    this.frontFilmMesh.renderOrder = 10;
    this.sealMesh = new THREE.Mesh(this.bagDeformer.sealEdgesGeometry, this.heatSealMat);
    this.sealMesh.renderOrder = 11;

    this.stageGroup.add(this.backFilmMesh);
    this.stageGroup.add(this.toyRotGroup);
    this.stageGroup.add(this.sandGroup);
    this.stageGroup.add(this.frontFilmMesh);
    this.stageGroup.add(this.sealMesh);
    this.scene.add(this.stageGroup);

    // 6. Internal structures mounted inside toyScaleGroup
    const tierScale = getParticleTierScale();
    this.bubbleInst = new THREE.InstancedMesh(this.bubbleGeo, this.bubbleMat, MAX_BUBBLES);
    this.bubbleInst.count = 0;
    this.bubbleInst.visible = false;
    this.bubbleInst.frustumCulled = false;
    this.bubbleInst.renderOrder = 4;

    this.jellyCoreMesh = new THREE.Mesh(this.jellyCoreGeo, this.jellyCoreMat);
    this.jellyCoreMesh.visible = false;
    this.jellyCoreMesh.renderOrder = 3;

    this.slimeInst = new THREE.InstancedMesh(this.slimeSegGeo, this.slimeMat, MAX_SLIME_SEGS);
    this.slimeInst.count = 0;
    this.slimeInst.visible = false;
    this.slimeInst.frustumCulled = false;
    this.slimeInst.renderOrder = 6;

    this.toyScaleGroup.add(this.bubbleInst, this.jellyCoreMesh, this.slimeInst);
    this.toyRotGroup.add(this.toyScaleGroup);

    // 7. Kinetic Sand Sculptable Mound + 2-tier fine grains
    this.maxSandPrimary = Math.round(280 * tierScale);
    this.maxSandSecondary = Math.round(420 * tierScale);
    this.sandMoundGeo = this.buildSandMoundGeometry();
    this.sandMoundMat = new THREE.MeshStandardMaterial({
      color: '#D8A86C',
      roughness: 0.96,
      metalness: 0.01,
      vertexColors: true,
    });
    this.sandMoundMesh = new THREE.Mesh(this.sandMoundGeo, this.sandMoundMat);
    this.sandMoundMesh.visible = false;
    this.sandMoundMesh.receiveShadow = true;
    this.sandMoundMesh.renderOrder = 3;

    this.sandPrimaryInst = new THREE.InstancedMesh(
      this.sandPrimaryGeo,
      this.sandGrainMat,
      this.maxSandPrimary,
    );
    this.sandPrimaryInst.count = 0;
    this.sandPrimaryInst.frustumCulled = false;
    this.sandPrimaryInst.renderOrder = 5;

    this.sandSecondaryInst = new THREE.InstancedMesh(
      this.sandSecondaryGeo,
      this.sandGrainMat,
      this.maxSandSecondary,
    );
    this.sandSecondaryInst.count = 0;
    this.sandSecondaryInst.frustumCulled = false;
    this.sandSecondaryInst.renderOrder = 5;

    this.sandGroup.add(this.sandMoundMesh, this.sandPrimaryInst, this.sandSecondaryInst);

    // 8. Crispy Sugar Shell & Shards
    this.shellGeo = createCrispyShellGeometry();
    this.shellDeformer = new SoftBodyDeformer(this.shellGeo, 0.015, { maxAllowedIndent: 0.036 });
    this.shellMat = new THREE.MeshPhysicalMaterial({
      map: this.crackCanvas.colorTexture,
      bumpMap: this.crackCanvas.bumpTexture,
      bumpScale: 0.058,
      roughness: 0.05,
      metalness: 0.0,
      ior: 1.54,
      reflectivity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.025,
      envMapIntensity: 2.05,
      transparent: true,
      opacity: 0.76,
      side: THREE.DoubleSide,
    });
    this.shellMesh = new THREE.Mesh(this.shellGeo, this.shellMat);
    this.shellMesh.castShadow = true;
    this.shellMesh.receiveShadow = true;
    this.shellMesh.renderOrder = 4;

    this.shardVariantGeos = createShardVariantGeometries();
    this.shardMat = new THREE.MeshPhysicalMaterial({
      color: '#D87A20',
      emissive: '#A84208',
      emissiveIntensity: 0.16,
      roughness: 0.04,
      metalness: 0.0,
      ior: 1.54,
      reflectivity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      envMapIntensity: 2.5,
      transparent: true,
      opacity: 0.74,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.chipMat = new THREE.MeshPhysicalMaterial({
      color: '#DF8A2E',
      emissive: '#A84208',
      emissiveIntensity: 0.18,
      roughness: 0.05,
      metalness: 0.0,
      ior: 1.54,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      envMapIntensity: 2.4,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.crumbMat = new THREE.MeshPhysicalMaterial({
      color: '#E59D44',
      emissive: '#B8520E',
      emissiveIntensity: 0.22,
      roughness: 0.1,
      metalness: 0.0,
      ior: 1.52,
      clearcoat: 0.95,
      clearcoatRoughness: 0.04,
      envMapIntensity: 2.2,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
    });
    this.smallChipGeo = createSmallChipGeometry();
    this.sugarCrumbGeo = createSugarCrumbGeometry();
    this.chipInst = new THREE.InstancedMesh(this.smallChipGeo, this.chipMat, 96);
    this.chipInst.count = 0;
    this.chipInst.frustumCulled = false;
    this.chipInst.renderOrder = 5;
    this.crumbInst = new THREE.InstancedMesh(this.sugarCrumbGeo, this.crumbMat, 140);
    this.crumbInst.count = 0;
    this.crumbInst.frustumCulled = false;
    this.crumbInst.renderOrder = 5;

    this.crispyGroup.add(this.shellMesh, this.chipInst, this.crumbInst);
    this.toyRotGroup.add(this.crispyGroup);

    // 9. Screen-aligned Orthographic 2D HUD Overlay (renders HUD canvas over 3D in 1 draw call!)
    this.hudScene = new THREE.Scene();
    this.hudCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 10);
    this.hudTexture = new THREE.CanvasTexture(hudCanvas);
    this.hudTexture.colorSpace = THREE.SRGBColorSpace;
    this.hudTexture.minFilter = THREE.LinearFilter;
    this.hudTexture.magFilter = THREE.LinearFilter;
    this.hudQuadMat = new THREE.MeshBasicMaterial({
      map: this.hudTexture,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    const hudQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.hudQuadMat);
    hudQuad.renderOrder = 999;
    this.hudScene.add(hudQuad);

    // Stagger micro-texture prewarm so Frame 0 cold start stays super fast on mobile!
    const s = useGameStore.getState();
    const initialMat = s.materialPresets[s.currentToyId] ?? DEFAULT_TOY_MATERIAL_PRESET[s.currentToyId];
    prewarmMaterialMicroTextures([initialMat]);
    const remainingMats = MATERIAL_PRESETS.map((p) => p.materialId).filter((id) => id !== initialMat);
    remainingMats.forEach((id, idx) => {
      setTimeout(() => {
        prewarmMaterialMicroTextures([id]);
      }, 450 + idx * 280);
    });

    // Mount initial toy from store
    this.lastResetSignal = s.resetSignal;
    this.rebuildToy(
      s.currentToyId,
      s.variantByToy[s.currentToyId] ?? DEFAULT_VARIANT_ID[s.currentToyId],
      s.materialPresets[s.currentToyId] ?? DEFAULT_TOY_MATERIAL_PRESET[s.currentToyId],
    );
  }

  private setupPortraitCamera(): void {
    const aspect = this.width / Math.max(1, this.height);
    const portraitScale = aspect < 1.0 ? Math.min(2.38, Math.max(1.05, 1.12 / aspect)) : 1.0;
    const baseOffset = new THREE.Vector3(0.12, 1.98, 2.86).multiplyScalar(portraitScale);
    this.spherical.setFromVector3(baseOffset);
    this.targetSpherical.copy(this.spherical);
    this.maxRadius = Math.max(5.2, 4.8 * portraitScale);
    this.applyCameraFromSpherical();
  }

  private applyCameraFromSpherical(): void {
    const pos = new THREE.Vector3().setFromSpherical(this.spherical).add(this.target);
    this.camera.position.copy(pos);
    this.camera.lookAt(this.target);
  }

  private createTabletopTexture(): THREE.CanvasTexture {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#F3EBE0';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 6000; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,252,246,0.28)' : 'rgba(196,176,154,0.14)';
      ctx.fillRect(x, y, 2, 2);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    return tex;
  }

  private createSoftContactShadowTexture(): THREE.CanvasTexture {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const cx = size / 2;
    const cy = size / 2;
    const grad = ctx.createRadialGradient(cx, cy, 18, cx, cy, size * 0.46);
    grad.addColorStop(0.0, 'rgba(74, 52, 36, 0.82)');
    grad.addColorStop(0.38, 'rgba(74, 52, 36, 0.44)');
    grad.addColorStop(0.72, 'rgba(74, 52, 36, 0.12)');
    grad.addColorStop(1.0, 'rgba(74, 52, 36, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private setupStudioLighting(): void {
    // 100% matched with Web StudioScene.tsx food-photography lighting!
    this.scene.add(new THREE.AmbientLight('#FFFBF5', 0.48));
    this.scene.add(new THREE.HemisphereLight('#FFFDF9', '#D6C2AC', 0.5));

    const key = new THREE.DirectionalLight('#FFF9F0', 1.48);
    key.position.set(-3.8, 5.2, 3.6);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.radius = 4;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 16;
    key.shadow.camera.left = -3.0;
    key.shadow.camera.right = 3.0;
    key.shadow.camera.top = 3.0;
    key.shadow.camera.bottom = -3.0;
    key.shadow.bias = -0.00025;
    this.scene.add(key);

    const fill = new THREE.DirectionalLight('#F8EDE0', 0.56);
    fill.position.set(4.4, 3.0, 2.4);
    this.scene.add(fill);

    const rim = new THREE.DirectionalLight('#FFFDF8', 0.84);
    rim.position.set(0.6, 3.4, -4.5);
    this.scene.add(rim);

    // Exact Web <Environment resolution={256}><Lightformer ... /></Environment> equivalent:
    // Dark studio surround + 3 slender HDR strip-softboxes for crisp specular highlights & deep 3D contrast!
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color('#14100D');

    const mat1 = new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide });
    mat1.color.setRGB(2.45, 2.45, 2.45);
    const p1 = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 5.8), mat1);
    p1.position.set(-4.6, 3.8, 3.0);
    p1.rotation.set(0, Math.PI / 3.2, 0);

    const mat2 = new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide });
    mat2.color.setRGB(1.95, 1.93, 1.88);
    const p2 = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 1.1), mat2);
    p2.position.set(0.5, 5.8, -2.6);
    p2.rotation.set(Math.PI / 2.4, 0, 0.25);

    const mat3 = new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide });
    mat3.color.setRGB(1.05, 1.0, 0.94);
    const p3 = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.8), mat3);
    p3.position.set(5.2, 2.6, 1.8);
    p3.rotation.set(0, -Math.PI / 2.6, 0);

    envScene.add(p1, p2, p3);
    const envRT = pmrem.fromScene(envScene, 0.04);
    this.scene.environment = envRT.texture;
    p1.geometry.dispose();
    p2.geometry.dispose();
    p3.geometry.dispose();
    mat1.dispose();
    mat2.dispose();
    mat3.dispose();
    pmrem.dispose();
  }

  private createBagMaterials(): {
    frontMat: THREE.MeshPhysicalMaterial;
    backMat: THREE.MeshPhysicalMaterial;
    sealMat: THREE.MeshPhysicalMaterial;
  } {
    const opacityRef = this.opacityUniform;
    const maps = this.filmMaps;

    const frontMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#0E1012'),
      normalMap: maps.normalMap,
      normalScale: new THREE.Vector2(0.72, 0.72),
      roughnessMap: maps.roughnessMap,
      roughness: 0.18,
      metalness: 0.0,
      ior: 1.48,
      reflectivity: 0.95,
      clearcoat: 0.95,
      clearcoatRoughness: 0.11,
      envMapIntensity: 2.1,
      transparent: true,
      opacity: 1.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    frontMat.onBeforeCompile = (shader) => {
      shader.uniforms.uSealMask = { value: maps.sealMaskMap };
      shader.uniforms.uOpacityScale = opacityRef;
      shader.fragmentShader =
        `uniform sampler2D uSealMask;\nuniform float uOpacityScale;\n` + shader.fragmentShader;
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        `
        {
          vec3 N = normalize(vNormal);
          vec3 V = normalize(vViewPosition);
          float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
          float fresnel = pow(1.0 - ndotv, 2.75);
          float seal = texture2D(uSealMask, vNormalMapUv).r;
          float specLum = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b));
          float crispGlint = smoothstep(0.18, 0.94, specLum);
          vec3 grazingShift = mix(vec3(0.955, 0.962, 0.975), vec3(0.985, 0.965, 0.942), smoothstep(0.18, 0.85, fresnel));
          vec3 outRgb = mix(grazingShift, vec3(1.0), crispGlint * 0.88);
          outRgb = mix(outRgb, vec3(0.988, 0.978, 0.96), seal * 0.48);
          float filmAlpha = clamp(0.025 + fresnel * 0.32 + crispGlint * 0.46 + seal * 0.20, 0.02, 0.68);
          gl_FragColor = vec4(outRgb, filmAlpha * uOpacityScale);
        }
        #include <dithering_fragment>
        `,
      );
    };

    const backMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#0E1012'),
      normalMap: maps.normalMap,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughness: 0.22,
      metalness: 0.0,
      ior: 1.48,
      clearcoat: 0.8,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.4,
      transparent: true,
      opacity: 1.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    backMat.onBeforeCompile = (shader) => {
      shader.uniforms.uOpacityScale = opacityRef;
      shader.fragmentShader = `uniform float uOpacityScale;\n` + shader.fragmentShader;
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        `
        {
          vec3 N = normalize(vNormal);
          vec3 V = normalize(vViewPosition);
          float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
          float fresnel = pow(1.0 - ndotv, 2.5);
          float specLum = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b));
          float glint = smoothstep(0.28, 0.85, specLum);
          vec3 outRgb = mix(vec3(0.955, 0.94, 0.92), vec3(1.0), glint);
          float alpha = clamp(0.045 + fresnel * 0.14 + glint * 0.28, 0.03, 0.38);
          gl_FragColor = vec4(outRgb, alpha * uOpacityScale);
        }
        #include <dithering_fragment>
        `,
      );
    };

    const sealMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#F7F1E8'),
      normalMap: maps.normalMap,
      normalScale: new THREE.Vector2(1.25, 1.25),
      roughnessMap: maps.roughnessMap,
      roughness: 0.36,
      metalness: 0.0,
      ior: 1.48,
      clearcoat: 0.75,
      clearcoatRoughness: 0.22,
      envMapIntensity: 1.5,
      transparent: true,
      opacity: 1.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    sealMat.onBeforeCompile = (shader) => {
      shader.uniforms.uSealMask = { value: maps.sealMaskMap };
      shader.uniforms.uOpacityScale = opacityRef;
      shader.fragmentShader =
        `uniform sampler2D uSealMask;\nuniform float uOpacityScale;\n` + shader.fragmentShader;
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        `
        {
          float seal = texture2D(uSealMask, vNormalMapUv).r;
          vec3 N = normalize(vNormal);
          vec3 V = normalize(vViewPosition);
          float fresnel = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.2);
          vec3 outRgb = mix(vec3(0.96, 0.945, 0.925), vec3(1.0), seal * 0.65 + fresnel * 0.3);
          float alpha = clamp(seal * 0.36 + fresnel * 0.12, 0.0, 0.56);
          gl_FragColor = vec4(outRgb, alpha * uOpacityScale);
        }
        #include <dithering_fragment>
        `,
      );
    };

    return { frontMat, backMat, sealMat };
  }

  private buildSandMoundGeometry(): THREE.BufferGeometry {
    const pos = new Float32Array(MOUND_COUNT * 3);
    const col = new Float32Array(MOUND_COUNT * 3);
    const uvs = new Float32Array(MOUND_COUNT * 2);
    const cornerRad = 0.22;

    for (let iz = 0; iz <= MOUND_SEGS; iz++) {
      const vz = iz / MOUND_SEGS;
      const nz = vz * 2 - 1;
      for (let ix = 0; ix <= MOUND_SEGS; ix++) {
        const vx = ix / MOUND_SEGS;
        const nx = vx * 2 - 1;
        const idx = iz * (MOUND_SEGS + 1) + ix;

        let x = nx * BAG_INNER_X;
        let z = nz * BAG_INNER_Z;
        const rx = Math.max(0, Math.abs(x) - (BAG_INNER_X - cornerRad));
        const rz = Math.max(0, Math.abs(z) - (BAG_INNER_Z - cornerRad));
        const cDist = Math.hypot(rx, rz);
        if (cDist > cornerRad) {
          const pull = cornerRad / cDist;
          x = Math.sign(x) * (BAG_INNER_X - cornerRad + rx * pull);
          z = Math.sign(z) * (BAG_INNER_Z - cornerRad + rz * pull);
        }

        this.moundBaseX[idx] = x;
        this.moundBaseZ[idx] = z;

        const rNorm = Math.hypot(x / BAG_INNER_X, z / BAG_INNER_Z);
        const edge = THREE.MathUtils.smoothstep(1.02, 0.24, rNorm);
        this.moundEdge[idx] = edge;

        const n1 = vnoise2(x * 3.8 + 2.1, z * 3.8 - 1.7);
        const n2 = vnoise2(x * 11.5 - 4.2, z * 11.5 + 3.1);
        this.moundBaseH[idx] = Math.pow(edge, 0.72) * (0.24 + (n1 - 0.5) * 0.06) + (n2 - 0.5) * 0.015 * edge;

        pos[idx * 3] = x;
        pos[idx * 3 + 1] = BAG_FLOOR_Y;
        pos[idx * 3 + 2] = z;

        const tone = 0.88 + (n2 - 0.5) * 0.22;
        col[idx * 3] = tone;
        col[idx * 3 + 1] = tone * 0.96;
        col[idx * 3 + 2] = tone * 0.9;

        uvs[idx * 2] = vx;
        uvs[idx * 2 + 1] = vz;
      }
    }

    const indices: number[] = [];
    for (let iz = 0; iz < MOUND_SEGS; iz++) {
      for (let ix = 0; ix < MOUND_SEGS; ix++) {
        const a = iz * (MOUND_SEGS + 1) + ix;
        const b = a + 1;
        const c = a + (MOUND_SEGS + 1);
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  private rebuildToy(toyId: ToyId, variantId: string, materialId: MaterialPresetId): void {
    this.currentToyId = toyId;
    this.currentVariantId = variantId;
    this.currentMaterialId = materialId;

    // Dispose previous toy GPU buffers cleanly
    if (this.toyMesh) {
      this.toyScaleGroup.remove(this.toyMesh);
      this.toyMesh = null;
    }
    if (this.mintGroup) {
      this.mintGroup.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material.dispose();
          }
        }
      });
      this.toyScaleGroup.remove(this.mintGroup);
      this.mintGroup = null;
    }
    this.toyGeo?.dispose();
    this.toyTextures?.map?.dispose();
    this.toyTextures?.normalMap.dispose();
    this.toyTextures?.roughnessMap.dispose();
    this.toyTextures?.aoMap?.dispose();
    this.visualController?.dispose();

    const variant = getVariant(toyId, variantId);
    const preset = MATERIAL_PRESET_MAP[materialId];
    const isDefault = materialId === DEFAULT_TOY_MATERIAL_PRESET[toyId];
    const storeState = useGameStore.getState();

    // Update studio backdrop & tabletop tint (matches Web StudioTabletopStage tint=studioBgTop!)
    this.scene.background = new THREE.Color(variant.palette.studioBgTop);
    this.tabletopMat.color.set(variant.palette.studioBgTop);

    this.potatoRotY =
      toyId === 'roasted-sweet-potato' || toyId === 'crispy-sweet-potato' ? 0.58 : 0;
    this.toyRotGroup.rotation.set(0, this.potatoRotY, 0);

    // Build toy geometry, PBR maps, soft-body deformer, visual & physics controllers
    this.toyGeo = createToyGeometry(toyId, variant);
    this.toyTextures = createMicroSurfaceTextures(toyId, variant);
    this.deformer = new SoftBodyDeformer(this.toyGeo, 0.016);
    this.visualController = new MaterialVisualController(
      toyId,
      this.toyTextures,
      preset,
      variant,
      isDefault,
    );
    this.physicsController = new MaterialPhysicsController(storeState.physicsOverrides[toyId]);

    this.toyMesh = new THREE.Mesh(this.toyGeo, this.visualController.material);
    this.toyMesh.castShadow = true;
    this.toyMesh.receiveShadow = true;
    this.toyScaleGroup.add(this.toyMesh);

    // Mint garnish on White Peach Jelly
    if (toyId === 'peach-jelly') {
      const mint = new THREE.Group();
      const l1 = new THREE.Mesh(
        new THREE.SphereGeometry(1, 12, 10),
        new THREE.MeshStandardMaterial({ color: '#456E40', roughness: 0.62 }),
      );
      l1.position.set(0.09, 0.01, 0.03);
      l1.rotation.set(0.3, 0.2, -0.45);
      l1.scale.set(0.14, 0.016, 0.072);
      const l2 = new THREE.Mesh(
        new THREE.SphereGeometry(1, 12, 10),
        new THREE.MeshStandardMaterial({ color: '#557F4E', roughness: 0.64 }),
      );
      l2.position.set(-0.08, 0.004, -0.02);
      l2.rotation.set(0.2, -0.4, 0.5);
      l2.scale.set(0.105, 0.014, 0.056);
      mint.add(l1, l2);
      mint.position.set(0.03, 0.62, -0.03);
      this.mintGroup = mint;
      this.toyScaleGroup.add(mint);
    }

    // Seed internal bubbles anchored inside the new geometry
    this.bubbleSeeds = [];
    const sample = new THREE.Vector3();
    for (let i = 0; i < MAX_BUBBLES; i++) {
      const u = (i + 0.5) / MAX_BUBBLES;
      const theta = i * 2.3999632 + Math.sin(i * 1.7) * 0.45;
      const phi = Math.acos(1 - 2 * u);
      const rJ = 0.52 + ((i * 37) % 100) * 0.0034;
      sample.set(
        this.deformer.center.x + Math.sin(phi) * Math.cos(theta) * this.deformer.approxRadius * rJ,
        Math.max(
          this.deformer.floorY + 0.06,
          this.deformer.center.y + Math.cos(phi) * this.deformer.approxRadius * 0.45 * rJ,
        ),
        this.deformer.center.z + Math.sin(phi) * Math.sin(theta) * this.deformer.approxRadius * 0.65 * rJ,
      );
      const sizeRand = ((i * 73 + 19) % 100) / 100;
      this.bubbleSeeds.push({
        anchorVertex: this.deformer.findNearestVertex(sample),
        inwardDepth: 0.08 + ((i * 41) % 100) * 0.0038,
        radius: 0.011 + Math.pow(sizeRand, 1.8) * 0.034,
        phase: i * 1.17,
        elongation: 0.85 + ((i * 29) % 100) * 0.004,
      });
    }

    // Update sand & internal colors to match variant
    this.updateInternalColors(variant.palette.primary, variant.palette.highlight);

    // Reset crispy shell visibility
    this.resetCrispyCrust(toyId === 'crispy-sweet-potato', variant.shellTint ?? '#FFFFFF');

    // Reset sand & plastic bag
    this.clearSandState();
    this.bagDeformer.reset();
    this.surfaceField.clear();
    this.fieldSyncedFrames = 0;
    this.entranceScale = 0.86;
    this.deformer.reset(true);
    asmrAudio.setActiveMaterialProfile(materialId);
  }

  private updateInternalColors(primaryHex: string, highlightHex: string): void {
    this.jellyCoreMat.color.set(primaryHex);
    this.jellyCoreMat.emissive.set(highlightHex);
    this.slimeMat.color.set(primaryHex);
    this.slimeMat.emissive.set(highlightHex);

    const base = new THREE.Color(primaryHex);
    const hi = new THREE.Color(highlightHex);
    const warmSand = new THREE.Color('#E3BE86');
    const darkQuartz = new THREE.Color('#A87B49');
    this.sandMoundMat.color.copy(base).lerp(warmSand, 0.52);
    this.sandPalette = [
      base.clone().lerp(warmSand, 0.36),
      base.clone().lerp(hi, 0.42),
      hi.clone().lerp(warmSand, 0.46),
      base.clone().lerp(darkQuartz, 0.45),
      warmSand.clone().lerp(hi, 0.38),
    ];
  }

  private clearSandState(): void {
    this.sandPrimaryList = [];
    this.sandSecondaryList = [];
    this.moundSculpt.fill(0);
    this.moundDirty = true;
    this.prevCompactionRendered = -1;
    this.sandGatherAnim = 0;
    this.sandMoundMesh.visible = false;
    this.sandPrimaryInst.count = 0;
    this.sandSecondaryInst.count = 0;
    this.sandPrimaryInst.instanceMatrix.needsUpdate = true;
    this.sandSecondaryInst.instanceMatrix.needsUpdate = true;
  }

  private resetCrispyCrust(enabled: boolean, tintHex: string): void {
    for (const item of this.shardMeshes) {
      this.crispyGroup.remove(item.mesh);
    }
    this.shardMeshes = [];
    this.crumbList = [];
    this.chipInst.count = 0;
    this.crumbInst.count = 0;
    this.chipInst.instanceMatrix.needsUpdate = true;
    this.crumbInst.instanceMatrix.needsUpdate = true;

    this.crispyGroup.visible = enabled;
    this.crustIntegrity = 1.0;
    this.crustShattered = false;
    this.shellMesh.visible = enabled;
    this.shellMat.color.set(tintHex);
    const tintCol = new THREE.Color(tintHex);
    this.shardMat.color.set('#D87A20').multiply(tintCol);
    this.chipMat.color.set('#DF8A2E').multiply(tintCol);
    this.crumbMat.color.set('#E59D44').multiply(tintCol);
    this.crackCanvas.clear();
    this.shellDeformer.reset(false);
    if (enabled) {
      asmrAudio.setCrispyAudioStage('intact');
    }
  }

  private spawnSandGrains(localPt: THREE.Vector3, localNorm: THREE.Vector3, amount: number): void {
    const pCount = Math.max(4, Math.round(amount * 0.45));
    const sCount = Math.max(6, Math.round(amount * 0.7));
    const pushInto = (list: SandGrain[], cap: number, count: number, spdBase: number) => {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const rad = 0.05 + Math.random() * 0.22;
        const pos = localPt
          .clone()
          .add(new THREE.Vector3(Math.cos(ang) * rad, 0.02 + Math.random() * 0.06, Math.sin(ang) * rad));
        const spd = spdBase + Math.random() * 0.65;
        const vel = new THREE.Vector3(
          Math.cos(ang) * spd + localNorm.x * 0.22,
          0.12 + Math.random() * 0.34,
          Math.sin(ang) * spd + localNorm.z * 0.22,
        );
        const s = 0.7 + Math.random() * 0.85;
        list.push({
          pos,
          vel,
          rot: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
          scale: new THREE.Vector3(s, s * 0.78, s),
          color: this.sandPalette[Math.floor(Math.random() * this.sandPalette.length)] ?? new THREE.Color('#D8A86C'),
          settled: false,
        });
      }
      if (list.length > cap) {
        list.splice(0, list.length - cap);
      }
    };
    pushInto(this.sandPrimaryList, this.maxSandPrimary, pCount, 0.28);
    pushInto(this.sandSecondaryList, this.maxSandSecondary, sCount, 0.42);
  }

  private sculptSandAtWorld(worldPt: THREE.Vector3, dragDelta?: THREE.Vector3): void {
    const wx = THREE.MathUtils.clamp(worldPt.x, -BAG_INNER_X + 0.05, BAG_INNER_X - 0.05);
    const wz = THREE.MathUtils.clamp(worldPt.z, -BAG_INNER_Z + 0.05, BAG_INNER_Z - 0.05);
    const carveRad = 0.22;
    const ridgeOuter = 0.44;
    const pushX = dragDelta ? THREE.MathUtils.clamp(dragDelta.x, -0.12, 0.12) : 0;
    const pushZ = dragDelta ? THREE.MathUtils.clamp(dragDelta.z, -0.12, 0.12) : 0;

    for (let i = 0; i < MOUND_COUNT; i++) {
      const em = this.moundEdge[i];
      if (em <= 0.005) continue;
      const dx = this.moundBaseX[i] - wx;
      const dz = this.moundBaseZ[i] - wz;
      const dSq = dx * dx + dz * dz;
      if (dSq > ridgeOuter * ridgeOuter) continue;
      const d = Math.sqrt(dSq);
      if (d < carveRad) {
        const w = Math.exp(-dSq / (2 * 0.105 * 0.105));
        this.moundSculpt[i] = Math.max(-0.2, this.moundSculpt[i] - 0.045 * w * em);
      } else {
        const t = (d - carveRad) / (ridgeOuter - carveRad);
        const dirBias =
          pushX !== 0 || pushZ !== 0
            ? 1.0 + THREE.MathUtils.clamp((dx * pushX + dz * pushZ) * 4.5, -0.35, 0.75)
            : 1.0;
        this.moundSculpt[i] = Math.min(0.16, this.moundSculpt[i] + Math.sin(t * Math.PI) * 0.022 * dirBias * em);
      }
    }
    this.moundDirty = true;

    const cosR = Math.cos(this.potatoRotY);
    const sinR = Math.sin(this.potatoRotY);
    const lx = wx * cosR - wz * sinR;
    const lz = wx * sinR + wz * cosR;
    this.spawnSandGrains(new THREE.Vector3(lx, Math.max(0.06, worldPt.y), lz), this.upVec, 12);
  }

  private handleCrispyImpact(worldPt: THREE.Vector3, worldNorm: THREE.Vector3, uv: THREE.Vector2): void {
    const state = useGameStore.getState();
    const localPt = this.crispyGroup.worldToLocal(worldPt.clone());
    const localNorm = worldNorm
      .clone()
      .transformDirection(this.scratchInvMat.copy(this.crispyGroup.matrixWorld).invert())
      .normalize();

    this.shellDeformer.applyTapImpulse(localPt, localNorm, 0.42, state.physicsOverrides['crispy-sweet-potato']);
    const damage = 0.18 + state.physicsOverrides['crispy-sweet-potato'].brittleness * 0.16;
    this.crustIntegrity = Math.max(0, this.crustIntegrity - damage);
    this.crackCanvas.addCrackAtUV(uv.x, uv.y, 0.75, 1 - this.crustIntegrity);
    asmrAudio.playCrustCrack(0.75, state.bagged);
    asmrAudio.triggerHaptic([12, 16]);
    this.cameraShake = Math.min(1, this.cameraShake + 0.32);
    state.recordCrustCrack();

    if (this.crustIntegrity <= 0.06) {
      // Full 4-tier shatter!
      this.crustShattered = true;
      this.shellMesh.visible = false;
      asmrAudio.playCrustShatter(state.bagged);
      asmrAudio.setCrispyAudioStage('falling');
      this.cameraShake = 0.9;
      this.deformer?.applyGlobalWobble(new THREE.Vector3(0, 1, 0), 2.1);

      const { shards, crumbs } = spawnFourTierShatter(localPt, 0.018, 0.36);
      this.appendShardsAndCrumbs(shards, crumbs);
      state.setCrustState('shattered', 0, this.shardMeshes.length);
    } else {
      const { shards, crumbs } = spawnProgressiveImpactPieces(localPt, localNorm, false);
      this.appendShardsAndCrumbs(shards, crumbs);
      const phase = this.crustIntegrity <= 0.55 ? 'lifting' : 'cracking';
      asmrAudio.setCrispyAudioStage('cracking');
      state.setCrustState(phase, this.crustIntegrity, this.shardMeshes.length);
    }
  }

  private appendShardsAndCrumbs(shards: CrispyShardData[], crumbs: InstancedCrumbData[]): void {
    for (const s of shards) {
      if (this.shardMeshes.length >= 42) break;
      const geo = this.shardVariantGeos[s.variant % this.shardVariantGeos.length];
      const mesh = new THREE.Mesh(geo, this.shardMat);
      mesh.position.copy(s.position);
      mesh.rotation.copy(s.rotation);
      mesh.scale.setScalar(s.scale);
      mesh.castShadow = true;
      mesh.renderOrder = 5;
      mesh.userData = { shardId: s.id };
      this.crispyGroup.add(mesh);
      this.shardMeshes.push({ data: s, mesh });
    }
    this.crumbList.push(...crumbs);
    if (this.crumbList.length > 220) {
      this.crumbList = this.crumbList.slice(-220);
    }
  }

  /**
   * Public touch handlers invoked by `main.ts` AFTER HUD hit-testing yields to 3D stage.
   */
  public onTouchStart(x: number, y: number, id: number, touchCount: number, secondX?: number, secondY?: number): void {
    if (touchCount >= 2 && secondX !== undefined && secondY !== undefined) {
      this.activeTouchMode = 'orbit';
      this.pinchStartDist = Math.hypot(x - secondX, y - secondY);
      this.pinchStartRadius = this.targetSpherical.radius;
      return;
    }

    const state = useGameStore.getState();
    this.ndc.set((x / this.width) * 2 - 1, -(y / this.height) * 2 + 1);
    this.raycaster.setFromCamera(this.ndc, this.camera);

    if (state.interactionMode === 'orbit') {
      this.startOrbit(x, y, id);
      return;
    }

    // 1. Check crispy shards / intact sugar shell
    if (this.currentToyId === 'crispy-sweet-potato') {
      if (!this.crustShattered && this.shellMesh.visible) {
        const shellHits = this.raycaster.intersectObject(this.shellMesh, false);
        if (shellHits.length > 0) {
          const hit = shellHits[0];
          const wNorm = hit.face
            ? hit.face.normal.clone().transformDirection(this.shellMesh.matrixWorld).normalize()
            : this.upVec.clone();
          this.handleCrispyImpact(hit.point, wNorm, hit.uv ?? new THREE.Vector2(0.5, 0.5));
          this.triggerBagPress(hit.point, wNorm, state.bagged);
          this.activeTouchMode = 'crust';
          this.activeTouchId = id;
          return;
        }
      } else if (this.shardMeshes.length > 0) {
        const sHits = this.raycaster.intersectObjects(
          this.shardMeshes.map((s) => s.mesh),
          false,
        );
        if (sHits.length > 0) {
          const hitObj = sHits[0].object as THREE.Mesh;
          const idx = this.shardMeshes.findIndex((s) => s.mesh === hitObj);
          if (idx >= 0) {
            const target = this.shardMeshes[idx];
            const { children, crumbs } = splitShardIntoCrumbs(target.data);
            this.crispyGroup.remove(target.mesh);
            this.shardMeshes.splice(idx, 1);
            this.appendShardsAndCrumbs(children, crumbs);
            asmrAudio.playShardCrush(target.data.tier, 0.78, state.bagged);
            asmrAudio.triggerHaptic(10);
            state.recordShardCrush();
            this.triggerBagPress(sHits[0].point, this.upVec, state.bagged);
            return;
          }
        }
      }
    }

    // 2. Check main squishy toy mesh
    if (this.toyMesh && this.toyMesh.visible && this.deformer && this.physicsController) {
      const hits = this.raycaster.intersectObject(this.toyMesh, false);
      if (hits.length > 0) {
        const hit = hits[0];
        const preset = MATERIAL_PRESET_MAP[this.currentMaterialId];
        const phys = state.physicsOverrides[this.currentToyId];
        const localPt = this.toyMesh.worldToLocal(hit.point.clone());
        const wNorm = hit.face
          ? hit.face.normal.clone().transformDirection(this.toyMesh.matrixWorld).normalize()
          : this.upVec.clone();
        const lNorm = wNorm
          .clone()
          .transformDirection(this.scratchInvMat.copy(this.toyMesh.matrixWorld).invert())
          .normalize();

        this.localHitPoint.copy(localPt);
        this.localHitNormal.copy(lNorm);
        const camDir = new THREE.Vector3();
        this.camera.getWorldDirection(camDir);
        this.dragPlane.setFromNormalAndCoplanarPoint(camDir.negate(), hit.point);
        this.lastWorldDrag.copy(hit.point);
        this.pendingDragWorld.set(0, 0, 0);

        const energy = this.deformer.applyTapImpulse(localPt, lNorm, 0.52, phys, preset);
        this.physicsController.onPressStart(localPt, preset);
        if (this.currentMaterialId === 'kinetic-sand') {
          this.physicsController.sandCompaction = Math.min(
            1.0,
            this.physicsController.sandCompaction + 0.042,
          );
          this.spawnSandGrains(localPt, lNorm, 12);
        }

        asmrAudio.playSquish(preset.materialId, Math.min(0.48, Math.max(0.24, energy + 0.14)));
        this.triggerBagPress(hit.point, wNorm, state.bagged);
        asmrAudio.triggerHaptic(this.currentMaterialId === 'bouncy-jelly' ? 12 : 8);
        state.recordSquish(this.currentToyId);
        state.setPackagePressed(true);
        state.setActivelyPlaying(true);

        this.activeTouchMode = 'toy';
        this.activeTouchId = id;
        this.holdTime = 0;
        return;
      }
    }

    // 3. Check 100% sculptable kinetic sand mound
    if (this.currentMaterialId === 'kinetic-sand' && this.sandMoundMesh.visible) {
      const sandHits = this.raycaster.intersectObject(this.sandMoundMesh, false);
      if (sandHits.length > 0) {
        const hit = sandHits[0];
        this.dragPlane.setFromNormalAndCoplanarPoint(this.upVec, hit.point);
        this.lastWorldDrag.copy(hit.point);
        this.sculptSandAtWorld(hit.point);
        if (this.physicsController) {
          this.physicsController.sandCompaction = Math.min(
            1.0,
            this.physicsController.sandCompaction + 0.018,
          );
        }
        asmrAudio.playSquish('kinetic-sand', 0.62);
        this.triggerBagPress(hit.point, this.upVec, state.bagged);
        asmrAudio.triggerHaptic(9);
        state.recordSquish(this.currentToyId);
        state.setPackagePressed(true);
        state.setActivelyPlaying(true);

        this.activeTouchMode = 'sand';
        this.activeTouchId = id;
        return;
      }
    }

    // 4. Touch on studio background -> smooth orbit camera!
    this.startOrbit(x, y, id);
  }

  private startOrbit(x: number, y: number, id: number): void {
    this.activeTouchMode = 'orbit';
    this.activeTouchId = id;
    this.orbitLastX = x;
    this.orbitLastY = y;
  }

  private triggerBagPress(worldPt: THREE.Vector3, _worldNorm: THREE.Vector3, bagged: boolean): void {
    if (!bagged) return;
    asmrAudio.playPlasticCrinkle(0.48);
    this.bagTouchActive = true;
    this.bagTouchPoint.copy(worldPt);
    this.bagHoldTime = 0;
    this.bagDeformer.applyTapPulse(worldPt, 0.62);
  }

  public onTouchMove(x: number, y: number, id: number, touchCount: number, secondX?: number, secondY?: number): void {
    if (touchCount >= 2 && secondX !== undefined && secondY !== undefined && this.pinchStartDist > 0) {
      const dist = Math.hypot(x - secondX, y - secondY);
      const scale = this.pinchStartDist / Math.max(20, dist);
      this.targetSpherical.radius = THREE.MathUtils.clamp(
        this.pinchStartRadius * scale,
        this.minRadius,
        this.maxRadius,
      );
      return;
    }

    if (this.activeTouchId !== null && id !== this.activeTouchId) return;

    if (this.activeTouchMode === 'orbit') {
      const dx = x - this.orbitLastX;
      const dy = y - this.orbitLastY;
      this.orbitLastX = x;
      this.orbitLastY = y;
      this.targetSpherical.theta -= dx * 0.0075;
      this.targetSpherical.phi = THREE.MathUtils.clamp(
        this.targetSpherical.phi - dy * 0.0065,
        0.26,
        Math.PI / 2 - 0.14,
      );
      return;
    }

    if (this.activeTouchMode === 'toy' || this.activeTouchMode === 'sand') {
      this.ndc.set((x / this.width) * 2 - 1, -(y / this.height) * 2 + 1);
      this.raycaster.setFromCamera(this.ndc, this.camera);
      if (this.raycaster.ray.intersectPlane(this.dragPlane, this.scratchVec)) {
        const delta = this.scratchVec.clone().sub(this.lastWorldDrag);
        if (delta.length() < 1.2) {
          if (this.activeTouchMode === 'toy') {
            this.pendingDragWorld.add(delta);
          } else {
            this.sculptSandAtWorld(this.scratchVec, delta);
            if (this.physicsController) {
              this.physicsController.sandCompaction = Math.min(
                1.0,
                this.physicsController.sandCompaction + 0.006,
              );
            }
            const now = performance.now();
            if (now - this.lastAudioMs > 115) {
              this.lastAudioMs = now;
              asmrAudio.playStretch('kinetic-sand', Math.min(1, delta.length() * 6.5));
              if (useGameStore.getState().bagged) asmrAudio.playPlasticRub(0.55);
            }
          }
          if (useGameStore.getState().bagged) {
            this.bagTouchPoint.copy(this.scratchVec);
            this.bagPendingDrag.add(delta);
          }
        }
        this.lastWorldDrag.copy(this.scratchVec);
      }
    }
  }

  public onTouchEnd(id: number): void {
    if (this.activeTouchId !== null && id !== this.activeTouchId) return;

    const prevMode = this.activeTouchMode;
    this.activeTouchMode = 'none';
    this.activeTouchId = null;
    this.pinchStartDist = 0;
    this.bagTouchActive = false;

    const state = useGameStore.getState();
    if (prevMode === 'toy' || prevMode === 'sand' || prevMode === 'crust') {
      state.setPackagePressed(false);
      state.setActivelyPlaying(false);
    }
    if (prevMode === 'toy' && this.deformer) {
      const preset = MATERIAL_PRESET_MAP[this.currentMaterialId];
      const energy = this.deformer.applyReleaseBounce(
        state.physicsOverrides[this.currentToyId],
        preset,
      );
      asmrAudio.playRelease(preset.materialId, Math.max(0.24, energy));
    }
  }

  public markHudDirty(): void {
    this.hudTexture.needsUpdate = true;
  }

  public resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
    this.camera.aspect = width / Math.max(1, height);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    this.setupPortraitCamera();
    // Rebuild HUD texture after canvas resize so WebGL never stretches stale dimensions!
    this.hudTexture.dispose();
    this.hudTexture = new THREE.CanvasTexture(this.hudCanvasRef);
    this.hudTexture.colorSpace = THREE.SRGBColorSpace;
    this.hudTexture.minFilter = THREE.LinearFilter;
    this.hudTexture.magFilter = THREE.LinearFilter;
    this.hudQuadMat.map = this.hudTexture;
    this.hudQuadMat.needsUpdate = true;
  }

  /**
   * Synchronize reactive Zustand store changes (toy, variant, material, reset) without React!
   */
  private syncStoreState(): void {
    const s = useGameStore.getState();
    const targetToy = s.currentToyId;
    const targetVar = s.variantByToy[targetToy] ?? DEFAULT_VARIANT_ID[targetToy];
    const targetMat = s.materialPresets[targetToy] ?? DEFAULT_TOY_MATERIAL_PRESET[targetToy];

    if (targetToy !== this.currentToyId || targetVar !== this.currentVariantId) {
      this.lastResetSignal = s.resetSignal;
      this.rebuildToy(targetToy, targetVar, targetMat);
      return;
    }

    if (targetMat !== this.currentMaterialId) {
      this.currentMaterialId = targetMat;
      const preset = MATERIAL_PRESET_MAP[targetMat];
      const variant = getVariant(targetToy, targetVar);
      this.visualController?.applyPreset(
        preset,
        variant,
        targetMat === DEFAULT_TOY_MATERIAL_PRESET[targetToy],
        false,
      );
      asmrAudio.setActiveMaterialProfile(targetMat);
      this.deformer?.clearRetainedShape();
      this.physicsController?.clearSlimeStrands();
      if (this.physicsController) this.physicsController.sandCompaction = 0;
      this.clearSandState();
      if (this.toyMesh) this.toyMesh.visible = true;
    }

    if (s.resetSignal !== this.lastResetSignal) {
      this.lastResetSignal = s.resetSignal;
      if (this.currentMaterialId === 'kinetic-sand' || this.currentMaterialId === 'whipped-cream') {
        this.deformer?.beginSmoothReshape();
        this.physicsController?.triggerSandReshape();
        if (this.currentMaterialId === 'kinetic-sand') {
          this.sandGatherAnim = 1.0;
          asmrAudio.playSandReshape();
        }
      } else {
        this.deformer?.reset(true);
        this.physicsController?.clearSlimeStrands();
        this.clearSandState();
      }
      if (this.toyMesh) this.toyMesh.visible = true;
      const variant = getVariant(targetToy, targetVar);
      this.resetCrispyCrust(targetToy === 'crispy-sweet-potato', variant.shellTint ?? '#FFFFFF');
      this.bagDeformer.reset();
    }
  }

  public stepAndRender(rawDelta: number): void {
    const dt = Math.min(0.045, Math.max(0.001, rawDelta));
    this.syncStoreState();

    const state = useGameStore.getState();
    const preset = MATERIAL_PRESET_MAP[this.currentMaterialId];
    const phys = state.physicsOverrides[this.currentToyId];
    const bagged = state.bagged;

    // 1. Damped camera orbit
    const camLerp = Math.min(1, dt * 8.5);
    this.spherical.radius = THREE.MathUtils.lerp(this.spherical.radius, this.targetSpherical.radius, camLerp);
    this.spherical.theta = THREE.MathUtils.lerp(this.spherical.theta, this.targetSpherical.theta, camLerp);
    this.spherical.phi = THREE.MathUtils.lerp(this.spherical.phi, this.targetSpherical.phi, camLerp);
    this.applyCameraFromSpherical();

    // Camera shake decay
    if (this.cameraShake > 0.003) {
      const m = this.cameraShake * 0.045;
      this.stageGroup.position.set((Math.random() - 0.5) * m, (Math.random() - 0.5) * m * 0.5, (Math.random() - 0.5) * m);
      this.cameraShake *= Math.exp(-14 * dt);
    } else {
      this.stageGroup.position.set(0, 0, 0);
      this.cameraShake = 0;
    }

    // 2. Step soft-body toy & material controllers
    let activeEnergy = 0;
    let compaction = 0;
    if (this.deformer && this.physicsController && this.toyMesh && this.visualController) {
      const effPhys = this.physicsController.getEffectivePhysics(phys, dt);
      const isCovered = TOY_MAP[this.currentToyId].hasCrispyShell && !this.crustShattered;
      const targetScale = isCovered ? 0.95 : 1.0;
      this.entranceScale += (targetScale - this.entranceScale) * Math.min(1, dt * 10);

      compaction =
        this.currentMaterialId === 'kinetic-sand'
          ? this.physicsController.stepSandCompaction(dt)
          : 0;
      const fullyCrumbled = this.currentMaterialId === 'kinetic-sand' && compaction >= 0.94;
      this.toyMesh.visible = !fullyCrumbled;
      if (fullyCrumbled && this.activeTouchMode === 'toy') {
        this.activeTouchMode = 'none';
        this.activeTouchId = null;
        state.setPackagePressed(false);
        state.setActivelyPlaying(false);
      }

      const remain = Math.max(0.01, 1 - compaction / 0.94);
      const sy =
        this.currentMaterialId === 'kinetic-sand'
          ? this.entranceScale * Math.pow(remain, 1.18)
          : this.entranceScale;
      const sxz =
        this.currentMaterialId === 'kinetic-sand'
          ? this.entranceScale *
            (1 + Math.sin(Math.min(1, compaction * 1.08) * Math.PI * 0.72) * 0.24) *
            (0.45 + 0.55 * Math.pow(remain, 0.35))
          : this.entranceScale;
      this.toyScaleGroup.scale.set(sxz, sy, sxz);

      this.scratchVec2.set(0, 0, 0);
      if (this.activeTouchMode === 'toy') {
        this.holdTime += dt;
        this.bagHoldTime = this.holdTime;
        if (this.pendingDragWorld.lengthSq() > 1e-8) {
          this.scratchInvMat.copy(this.toyMesh.matrixWorld).invert();
          this.scratchVec2
            .copy(this.pendingDragWorld)
            .transformDirection(this.scratchInvMat)
            .multiplyScalar(this.pendingDragWorld.length());
          this.localHitPoint.addScaledVector(this.scratchVec2, 0.34);
          this.pendingDragWorld.set(0, 0, 0);
        }

        const { indentEnergy, stretchEnergy } = this.deformer.applyPressAndDrag(
          this.localHitPoint,
          this.localHitNormal,
          this.scratchVec2,
          this.holdTime,
          effPhys,
          dt,
          preset,
        );

        const now = performance.now();
        if (this.currentMaterialId === 'kinetic-sand' && now - this.lastSandEmitMs > 145) {
          this.lastSandEmitMs = now;
          this.physicsController.sandCompaction = Math.min(1.0, this.physicsController.sandCompaction + 0.022);
          this.spawnSandGrains(
            this.localHitPoint.clone().multiply(new THREE.Vector3(sxz, sy, sxz)),
            this.localHitNormal,
            14,
          );
        }
        if (stretchEnergy > 0.07 && now - this.lastAudioMs > 120) {
          asmrAudio.playStretch(preset.materialId, Math.min(1, stretchEnergy * 2.4 * preset.audioProfile.stretchGain));
          if (bagged) asmrAudio.playPlasticRub(Math.min(1, stretchEnergy * 2.2));
          this.lastAudioMs = now;
        } else if (this.holdTime > 0.24 && indentEnergy > 0.045 && now - this.lastAudioMs > 240) {
          const force = THREE.MathUtils.clamp(0.58 + this.holdTime * 0.36, 0.58, 0.96);
          asmrAudio.playSquish(preset.materialId, force);
          if (bagged) asmrAudio.playPlasticCrinkle(force * 0.65);
          this.lastAudioMs = now;
        }
      }

      const { snappedCount } = this.physicsController.stepSlimeStrands(
        dt,
        this.activeTouchMode === 'toy',
        this.localHitPoint,
        this.scratchVec2,
        preset,
        bagged,
        this.potatoRotY,
        this.surfaceField,
      );
      if (snappedCount > 0) asmrAudio.playSlimeSnap(0.76);

      activeEnergy = this.deformer.step(dt, effPhys, this.activeTouchMode === 'toy', preset);
      this.visualController.update(dt, this.deformer.currentCompression);
      this.stepInternalStructures(dt, preset);

      if (this.activeTouchMode !== 'toy' && activeEnergy < 0.02 && this.currentMaterialId !== 'kinetic-sand') {
        this.idleClock += dt;
        const b = Math.sin(this.idleClock * 1.85) * 0.009;
        this.toyScaleGroup.scale.set(sxz * (1 + b * 0.42), sy * (1 - b * 0.52), sxz * (1 + b * 0.42));
      }
    }

    // 3. Step Kinetic Sand Mound & cascading grains
    if (this.currentMaterialId === 'kinetic-sand') {
      this.stepKineticSand(dt, compaction, bagged);
    }

    // 4. Step Crispy Sugar Shell & Shards
    if (this.currentToyId === 'crispy-sweet-potato') {
      this.stepCrispyShards(dt, bagged);
    }

    // 5. Step Transparent Square Plastic Bag
    this.stepPlasticBag(dt, bagged, preset.bagInteractionProfile, activeEnergy, compaction);

    // 6. Render 3D scene + 2D HUD overlay quad
    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);
    this.renderer.clearDepth();
    this.renderer.render(this.hudScene, this.hudCamera);
  }

  private stepInternalStructures(dt: number, preset: (typeof MATERIAL_PRESETS)[number]): void {
    if (!this.deformer || !this.physicsController) return;
    const kind = preset.internalProfile.structureKind;
    const t = this.idleClock + dt;

    // A. Suspended internal bubbles (strictly center-interpolated inside toy!)
    const targetBub = Math.min(MAX_BUBBLES, Math.round(preset.internalProfile.bubbleCount * getParticleTierScale()));
    const showBub =
      (kind === 'crystal-bubbles' || kind === 'jelly-flow' || kind === 'slime-strands') && targetBub > 0;
    this.bubbleInst.visible = showBub;
    if (showBub) {
      this.bubbleMat.opacity = kind === 'crystal-bubbles' ? 0.54 : 0.32;
      const mob = preset.internalProfile.internalMobility;
      const wob = this.deformer.currentWobble;
      const comp = this.deformer.currentCompression;
      for (let i = 0; i < targetBub; i++) {
        const seed = this.bubbleSeeds[i];
        this.deformer.getLiveVertexPosition(seed.anchorVertex, this.scratchVec);
        this.deformer.getVertexDisplacement(seed.anchorVertex, this.scratchVec2);
        const frac = 0.36 + seed.inwardDepth * 0.78;
        const drift = Math.sin(t * (1.2 + mob * 1.4) + seed.phase) * (0.005 + wob * 0.018) * mob;
        this.scratchDummy.position.set(
          THREE.MathUtils.lerp(this.deformer.center.x, this.scratchVec.x, frac) + this.scratchVec2.x * 0.25 * mob + drift,
          Math.max(
            this.deformer.floorY + 0.06,
            THREE.MathUtils.lerp(this.deformer.center.y, this.scratchVec.y, frac) + this.scratchVec2.y * 0.2 * mob,
          ),
          THREE.MathUtils.lerp(this.deformer.center.z, this.scratchVec.z, frac) + this.scratchVec2.z * 0.25 * mob - drift * 0.7,
        );
        const sq = 1 - comp * 0.22;
        const st = 1 / Math.sqrt(Math.max(0.6, sq));
        this.scratchDummy.scale.set(seed.radius * st, seed.radius * seed.elongation * sq, seed.radius * st);
        this.scratchDummy.rotation.set(seed.phase, seed.phase * 1.3, comp * 0.4);
        this.scratchDummy.updateMatrix();
        this.bubbleInst.setMatrixAt(i, this.scratchDummy.matrix);
      }
      this.bubbleInst.count = targetBub;
      this.bubbleInst.instanceMatrix.needsUpdate = true;
    }

    // B. Jelly internal flow core
    this.jellyCoreMesh.visible = kind === 'jelly-flow';
    if (kind === 'jelly-flow') {
      const w = this.deformer.currentWobble;
      const c = this.deformer.currentCompression;
      this.jellyCoreMesh.position.set(
        this.deformer.center.x + Math.sin(t * 2.4) * (0.01 + w * 0.04),
        Math.max(this.deformer.floorY + 0.14, this.deformer.center.y - c * 0.055),
        this.deformer.center.z + Math.cos(t * 2.1) * (0.01 + w * 0.04),
      );
      const sy = Math.max(0.45, 0.72 * (1 - c * 0.28 + Math.sin(t * 8.5) * w * 0.14));
      const sxz = 1.05 / Math.sqrt(sy);
      this.jellyCoreMesh.scale.set(
        this.deformer.approxRadius * 0.54 * sxz,
        this.deformer.approxRadius * 0.32 * sy,
        this.deformer.approxRadius * 0.42 * sxz,
      );
    }

    // C. 5-strand glossy viscous slime filaments
    const showSlime = kind === 'slime-strands';
    if (!showSlime) {
      this.slimeInst.visible = false;
    } else {
      let segIdx = 0;
      const strands = this.physicsController.slimeStrands;
      for (let si = 0; si < strands.length; si++) {
        const st = strands[si];
        if (!st.active) continue;
        const dist = st.anchorLocal.distanceTo(st.tipLocal);
        if (dist < 0.045) continue;
        this.scratchVec3.subVectors(st.tipLocal, st.anchorLocal).normalize();
        this.scratchQuat.setFromUnitVectors(this.upVec, this.scratchVec3);
        const sag = Math.min(0.06, dist * 0.12) * (1 - st.tension * 0.55);
        const neckThin = Math.max(0.24, 1 - st.tension * 0.62);
        for (let k = 0; k < 7 && segIdx < MAX_SLIME_SEGS; k++) {
          const frac = (k + 0.5) / 7;
          this.scratchDummy.position.lerpVectors(st.anchorLocal, st.tipLocal, frac);
          this.scratchDummy.position.y -= Math.sin(frac * Math.PI) * sag;
          const waist = 1 - Math.sin(frac * Math.PI) * (0.68 + st.tension * 0.18);
          const rad = Math.max(0.006, 0.044 * st.thicknessBias * waist * (1 - frac * 0.35) * neckThin);
          this.scratchDummy.quaternion.copy(this.scratchQuat);
          this.scratchDummy.scale.set(rad, Math.max(rad, (dist / 7) * 0.92), rad);
          this.scratchDummy.updateMatrix();
          this.slimeInst.setMatrixAt(segIdx++, this.scratchDummy.matrix);
        }
      }
      this.slimeInst.visible = segIdx > 0;
      this.slimeInst.count = segIdx;
      if (segIdx > 0) this.slimeInst.instanceMatrix.needsUpdate = true;
    }
  }

  private stepKineticSand(dt: number, compaction: number, bagged: boolean): void {
    const isGathering = this.sandGatherAnim > 0;
    if (isGathering) {
      this.sandGatherAnim = Math.max(0, this.sandGatherAnim - dt * 2.2);
      for (let i = 0; i < MOUND_COUNT; i++) this.moundSculpt[i] *= Math.exp(-6 * dt);
      this.moundDirty = true;
    }

    const moundVis = compaction > 0.03;
    this.sandMoundMesh.visible = moundVis;
    if (moundVis && (this.moundDirty || Math.abs(compaction - this.prevCompactionRendered) > 0.004)) {
      this.prevCompactionRendered = compaction;
      this.moundDirty = false;
      const posAttr = this.sandMoundGeo.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const fillCurve = Math.pow(THREE.MathUtils.clamp(compaction / 0.94, 0, 1), 0.78);
      for (let i = 0; i < MOUND_COUNT; i++) {
        const y = Math.max(BAG_FLOOR_Y, BAG_FLOOR_Y + (this.moundBaseH[i] * fillCurve + this.moundSculpt[i] * fillCurve));
        arr[i * 3 + 1] = y;
      }
      posAttr.needsUpdate = true;
      this.sandMoundGeo.computeVertexNormals();
    }

    const cosR = Math.cos(this.potatoRotY);
    const sinR = Math.sin(this.potatoRotY);

    const stepList = (list: SandGrain[], inst: THREE.InstancedMesh, cap: number) => {
      if (list.length === 0) {
        if (inst.count !== 0) {
          inst.count = 0;
          inst.instanceMatrix.needsUpdate = true;
        }
        return;
      }
      let moved = false;
      for (let i = 0; i < list.length; i++) {
        const g = list[i];
        if (isGathering) {
          moved = true;
          g.settled = false;
          const pull = Math.min(1, dt * 7.5);
          g.pos.x *= 1 - pull;
          g.pos.y += (0.22 - g.pos.y) * pull;
          g.pos.z *= 1 - pull;
          this.scratchDummy.position.copy(g.pos);
          this.scratchDummy.rotation.copy(g.rot);
          this.scratchDummy.scale.copy(g.scale).multiplyScalar(Math.max(0.01, this.sandGatherAnim));
          this.scratchDummy.updateMatrix();
          inst.setMatrixAt(i, this.scratchDummy.matrix);
          inst.setColorAt(i, g.color);
          continue;
        }
        if (!g.settled) {
          moved = true;
          g.vel.y -= 9.4 * dt;
          g.pos.addScaledVector(g.vel, dt);
          const floorY = BAG_FLOOR_Y + Math.max(0, 1 - Math.hypot(g.pos.x, g.pos.z) / 0.88) * 0.06 * (i / Math.max(1, cap));
          if (g.pos.y <= floorY) {
            g.pos.y = floorY;
            g.vel.y = 0;
            const drag = Math.exp(-11 * dt);
            g.vel.x *= drag;
            g.vel.z *= drag;
          }
          if (bagged) {
            let wx = g.pos.x * cosR + g.pos.z * sinR;
            let wz = -g.pos.x * sinR + g.pos.z * cosR;
            wx = THREE.MathUtils.clamp(wx, -BAG_INNER_X, BAG_INNER_X);
            wz = THREE.MathUtils.clamp(wz, -BAG_INNER_Z, BAG_INNER_Z);
            g.pos.x = wx * cosR - wz * sinR;
            g.pos.z = wx * sinR + wz * cosR;
          }
          if (g.pos.y <= floorY + 0.008 && g.vel.lengthSq() < 0.0005) g.settled = true;
        }
        this.scratchDummy.position.copy(g.pos);
        this.scratchDummy.rotation.copy(g.rot);
        this.scratchDummy.scale.copy(g.scale);
        this.scratchDummy.updateMatrix();
        inst.setMatrixAt(i, this.scratchDummy.matrix);
        inst.setColorAt(i, g.color);
      }
      if (inst.count !== list.length || moved) {
        inst.count = list.length;
        inst.instanceMatrix.needsUpdate = true;
        if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      }
    };

    stepList(this.sandPrimaryList, this.sandPrimaryInst, this.maxSandPrimary);
    stepList(this.sandSecondaryList, this.sandSecondaryInst, this.maxSandSecondary);

    if (isGathering && this.sandGatherAnim <= 0.01) {
      this.sandPrimaryList = [];
      this.sandSecondaryList = [];
      this.sandPrimaryInst.count = 0;
      this.sandSecondaryInst.count = 0;
      this.sandPrimaryInst.instanceMatrix.needsUpdate = true;
      this.sandSecondaryInst.instanceMatrix.needsUpdate = true;
    }
  }

  private stepCrispyShards(dt: number, bagged: boolean): void {
    const state = useGameStore.getState();
    this.shellDeformer.step(dt, state.physicsOverrides['crispy-sweet-potato'], false);
    const cosR = Math.cos(this.potatoRotY);
    const sinR = Math.sin(this.potatoRotY);

    for (const item of this.shardMeshes) {
      const s = item.data;
      if (!s.settled) {
        s.velocity.y -= 9.8 * dt;
        s.position.addScaledVector(s.velocity, dt);
        s.rotation.x += s.angularVelocity.x * dt;
        s.rotation.y += s.angularVelocity.y * dt;
        s.rotation.z += s.angularVelocity.z * dt;
        if (s.position.y <= 0.025) {
          s.position.y = 0.025;
          if (Math.abs(s.velocity.y) > 0.35) {
            asmrAudio.playShardBounce(s.scale, Math.abs(s.velocity.y), bagged, s.id);
            s.velocity.y *= -0.18;
            s.velocity.x *= 0.65;
            s.velocity.z *= 0.65;
          } else {
            s.velocity.y = 0;
            s.velocity.multiplyScalar(Math.exp(-9 * dt));
            s.angularVelocity.multiplyScalar(Math.exp(-10 * dt));
            if (s.velocity.lengthSq() < 0.0005) s.settled = true;
          }
        }
        if (bagged) {
          let wx = s.position.x * cosR + s.position.z * sinR;
          let wz = -s.position.x * sinR + s.position.z * cosR;
          wx = THREE.MathUtils.clamp(wx, -0.98, 0.98);
          wz = THREE.MathUtils.clamp(wz, -0.92, 0.92);
          s.position.x = wx * cosR - wz * sinR;
          s.position.z = wx * sinR + wz * cosR;
        }
        item.mesh.position.copy(s.position);
        item.mesh.rotation.copy(s.rotation);
      }
    }

    let chipN = 0;
    let crumbN = 0;
    for (const c of this.crumbList) {
      if (!c.settled) {
        c.velocity.y -= 9.8 * dt;
        c.position.addScaledVector(c.velocity, dt);
        if (c.position.y <= 0.018) {
          c.position.y = 0.018;
          c.velocity.y = 0;
          c.velocity.multiplyScalar(Math.exp(-10 * dt));
          if (c.velocity.lengthSq() < 0.0004) c.settled = true;
        }
        if (bagged) {
          let wx = c.position.x * cosR + c.position.z * sinR;
          let wz = -c.position.x * sinR + c.position.z * cosR;
          wx = THREE.MathUtils.clamp(wx, -0.98, 0.98);
          wz = THREE.MathUtils.clamp(wz, -0.92, 0.92);
          c.position.x = wx * cosR - wz * sinR;
          c.position.z = wx * sinR + wz * cosR;
        }
      }
      this.scratchDummy.position.copy(c.position);
      this.scratchDummy.rotation.copy(c.rotation);
      this.scratchDummy.scale.copy(c.scale);
      this.scratchDummy.updateMatrix();
      if (c.tier === 2 && chipN < 96) {
        this.chipInst.setMatrixAt(chipN++, this.scratchDummy.matrix);
      } else if (crumbN < 140) {
        this.crumbInst.setMatrixAt(crumbN++, this.scratchDummy.matrix);
      }
    }
    this.chipInst.count = chipN;
    this.crumbInst.count = crumbN;
    this.chipInst.instanceMatrix.needsUpdate = true;
    this.crumbInst.instanceMatrix.needsUpdate = true;
  }

  private stepPlasticBag(
    dt: number,
    bagged: boolean,
    targetBagProfile: BagInteractionProfile,
    activeEnergy: number,
    compaction: number,
  ): void {
    // Smooth unbag / rebag animation
    const targetUnbag = bagged ? 0 : 1;
    if (Math.abs(targetUnbag - this.unbagProgress) > 0.001) {
      this.unbagProgress += (targetUnbag - this.unbagProgress) * Math.min(1, dt * (bagged ? 6.5 : 4.2));
      if (Math.abs(targetUnbag - this.unbagProgress) < 0.003) this.unbagProgress = targetUnbag;
    }

    const ease = 1 - Math.pow(1 - this.unbagProgress, 3);
    const vis = this.unbagProgress < 0.994;
    this.opacityUniform.value = Math.max(0, 1 - ease);

    this.frontFilmMesh.visible = vis;
    this.backFilmMesh.visible = vis;
    this.sealMesh.visible = vis;
    if (!vis) return;

    this.frontFilmMesh.position.set(0, ease * 0.44, -ease * 0.24);
    this.frontFilmMesh.rotation.set(-ease * 0.22, 0, ease * 0.04);
    this.backFilmMesh.position.set(0, -ease * 0.04, -ease * 0.14);
    this.sealMesh.position.set(0, ease * 0.12, -ease * 0.18);

    // Sync active deformed mesh (and/or sand mound / crispy shell) into heightfield
    if (
      this.toyMesh &&
      (this.bagTouchActive ||
        activeEnergy > 0.002 ||
        this.fieldSyncedFrames < 8 ||
        (this.currentMaterialId === 'kinetic-sand' && compaction > 0.005))
    ) {
      const secondary =
        this.currentMaterialId === 'kinetic-sand' && this.sandMoundMesh.visible
          ? this.sandMoundMesh
          : this.currentToyId === 'crispy-sweet-potato' && !this.crustShattered
            ? this.shellMesh
            : null;
      this.surfaceField.updateFromMesh(this.toyMesh, secondary);
      this.fieldSyncedFrames++;
    }

    if (this.bagTouchActive) {
      this.bagLaggedDrag.lerp(this.bagPendingDrag, Math.min(1, dt * 10));
      this.bagPendingDrag.multiplyScalar(Math.exp(-15 * dt));
    } else {
      this.bagLaggedDrag.multiplyScalar(Math.exp(-9 * dt));
    }

    this.liveBagProfile = lerpBagInteractionProfile(
      this.liveBagProfile,
      targetBagProfile,
      Math.min(1, dt * 6.5),
    );
    const creamLift =
      this.currentMaterialId === 'whipped-cream' && this.deformer
        ? this.deformer.maxLiveDisplacement * 0.35
        : 0;

    this.bagDeformer.step(
      dt,
      this.surfaceField,
      this.bagTouchActive && bagged,
      this.bagTouchPoint,
      this.bagLaggedDrag,
      this.bagHoldTime,
      this.liveBagProfile,
      creamLift,
    );
  }
}

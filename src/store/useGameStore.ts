import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { TOY_MAP, TOYS } from '../data/toys';
import { SECRET_MAP } from '../data/secrets';
import type {
  CrustPhase,
  ToyCollectionRecord,
  ToyId,
  ToyPhysicsParams,
} from '../types/toy';
import type { SecretDiscovery } from '../types/secret';

export type InteractionMode = 'squish' | 'orbit';

export type PackageState = 'SEALED' | 'PRESSED' | 'CRACKED' | 'UNBAGGED' | 'RESET';

interface GameState {
  currentToyId: ToyId;
  interactionMode: InteractionMode;

  /** Per-toy custom physics overrides (user can tweak softness/elasticity/recovery) */
  physicsOverrides: Record<ToyId, ToyPhysicsParams>;

  /** Collection & usage stats */
  collection: Record<ToyId, ToyCollectionRecord>;

  /** V2 秘密系统：已发现的秘密（secretId -> ISO 时间） */
  discoveredSecrets: Record<string, string>;
  /** 最近一次秘密发现（用于弹出发现卡片，不持久化） */
  lastSecretDiscovery: SecretDiscovery | null;
  /** 研究所经验 */
  exp: number;
  /** 是否显示秘密提示胶囊 */
  secretHintsEnabled: boolean;

  /** Audio settings */
  sfxVolume: number;
  muted: boolean;
  ambienceEnabled: boolean;

  /** Whether the active toy is packaged inside the unified square clear plastic bag */
  bagged: boolean;
  /** Unified packaging state machine shared across all 4 toys */
  packageState: PackageState;

  /** Live transient states (not persisted) */
  crustPhase: CrustPhase;
  crustIntegrity: number; // 1.0 -> 0.0
  remainingShards: number;
  resetSignal: number;
  hasInteracted: boolean;
  /** True while user is actively pressing/dragging/squeezing so non-essential UI softly dims */
  isActivelyPlaying: boolean;
  cabinetOpen: boolean;
  feelPanelOpen: boolean;
  settingsOpen: boolean;
  toastMessage: string | null;

  // Actions
  selectToy: (id: ToyId) => void;
  cycleToy: (direction?: 1 | -1) => void;
  setInteractionMode: (mode: InteractionMode) => void;
  updatePhysicsParam: (key: keyof ToyPhysicsParams, value: number) => void;
  resetCurrentPhysics: () => void;
  toggleCollect: (id?: ToyId) => void;
  recordSquish: (id: ToyId) => void;
  recordCrustCrack: () => void;
  recordShardCrush: () => void;

  /** 发现一个秘密；若为首次发现返回 true */
  discoverSecret: (secretId: string) => boolean;
  clearSecretDiscovery: () => void;
  toggleSecretHints: () => void;

  setCrustState: (phase: CrustPhase, integrity: number, remainingShards: number) => void;
  triggerRestore: () => void;
  markInteracted: () => void;
  setActivelyPlaying: (active: boolean) => void;

  setSfxVolume: (v: number) => void;
  toggleMuted: () => void;
  toggleAmbience: () => void;
  toggleBagged: () => void;
  setPackagePressed: (pressed: boolean) => void;

  setCabinetOpen: (open: boolean) => void;
  setFeelPanelOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  showToast: (msg: string) => void;
  clearToast: () => void;
}

const createInitialOverrides = (): Record<ToyId, ToyPhysicsParams> => ({
  'roasted-sweet-potato': { ...TOY_MAP['roasted-sweet-potato'].defaultPhysics },
  'crispy-sweet-potato': { ...TOY_MAP['crispy-sweet-potato'].defaultPhysics },
  'purple-yam-cream': { ...TOY_MAP['purple-yam-cream'].defaultPhysics },
  'peach-jelly': { ...TOY_MAP['peach-jelly'].defaultPhysics },
});

const createInitialCollection = (): Record<ToyId, ToyCollectionRecord> => ({
  'roasted-sweet-potato': {
    collected: true,
    collectedAt: new Date().toISOString(),
    squishCount: 0,
    crackCount: 0,
    shardCrushCount: 0,
  },
  'crispy-sweet-potato': {
    collected: false,
    collectedAt: null,
    squishCount: 0,
    crackCount: 0,
    shardCrushCount: 0,
  },
  'purple-yam-cream': {
    collected: false,
    collectedAt: null,
    squishCount: 0,
    crackCount: 0,
    shardCrushCount: 0,
  },
  'peach-jelly': {
    collected: false,
    collectedAt: null,
    squishCount: 0,
    crackCount: 0,
    shardCrushCount: 0,
  },
});

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      currentToyId: 'roasted-sweet-potato',
      interactionMode: 'squish',
      physicsOverrides: createInitialOverrides(),
      collection: createInitialCollection(),

      discoveredSecrets: {},
      lastSecretDiscovery: null,
      exp: 0,
      secretHintsEnabled: true,

      sfxVolume: 0.82,
      muted: false,
      ambienceEnabled: false,
      bagged: true,
      packageState: 'SEALED',

      crustPhase: 'intact',
      crustIntegrity: 1,
      remainingShards: 0,
      resetSignal: 0,
      hasInteracted: false,
      isActivelyPlaying: false,
      cabinetOpen: false,
      feelPanelOpen: false,
      settingsOpen: false,
      toastMessage: null,

      selectToy: (id) =>
        set((state) => ({
          currentToyId: id,
          crustPhase: 'intact',
          crustIntegrity: 1,
          remainingShards: 0,
          bagged: true,
          packageState: 'SEALED',
          resetSignal: state.resetSignal + 1,
          cabinetOpen: false,
          lastSecretDiscovery: null,
        })),

      cycleToy: (direction = 1) => {
        const currentIdx = TOYS.findIndex((t) => t.id === get().currentToyId);
        const nextIdx = (currentIdx + direction + TOYS.length) % TOYS.length;
        get().selectToy(TOYS[nextIdx].id);
      },

      setInteractionMode: (mode) => set({ interactionMode: mode }),

      updatePhysicsParam: (key, value) =>
        set((state) => ({
          physicsOverrides: {
            ...state.physicsOverrides,
            [state.currentToyId]: {
              ...state.physicsOverrides[state.currentToyId],
              [key]: Math.max(0.05, Math.min(1, value)),
            },
          },
        })),

      resetCurrentPhysics: () =>
        set((state) => ({
          physicsOverrides: {
            ...state.physicsOverrides,
            [state.currentToyId]: { ...TOY_MAP[state.currentToyId].defaultPhysics },
          },
        })),

      toggleCollect: (targetId) => {
        const id = targetId ?? get().currentToyId;
        const current = get().collection[id];
        const nextCollected = !current.collected;
        set((state) => ({
          collection: {
            ...state.collection,
            [id]: {
              ...current,
              collected: nextCollected,
              collectedAt: nextCollected ? new Date().toISOString() : null,
            },
          },
          toastMessage: nextCollected
            ? `已收藏「${TOY_MAP[id].name}」到玩具柜`
            : `已从收藏移除「${TOY_MAP[id].name}」`,
        }));
      },

      recordSquish: (id) =>
        set((state) => ({
          hasInteracted: true,
          collection: {
            ...state.collection,
            [id]: {
              ...state.collection[id],
              squishCount: state.collection[id].squishCount + 1,
            },
          },
        })),

      recordCrustCrack: () =>
        set((state) => ({
          collection: {
            ...state.collection,
            'crispy-sweet-potato': {
              ...state.collection['crispy-sweet-potato'],
              crackCount: state.collection['crispy-sweet-potato'].crackCount + 1,
            },
          },
        })),

      recordShardCrush: () =>
        set((state) => ({
          collection: {
            ...state.collection,
            'crispy-sweet-potato': {
              ...state.collection['crispy-sweet-potato'],
              shardCrushCount: state.collection['crispy-sweet-potato'].shardCrushCount + 1,
            },
          },
        })),

      discoverSecret: (secretId) => {
        const state = get();
        if (state.discoveredSecrets[secretId]) return false;
        const def = SECRET_MAP[secretId];
        if (!def) return false;
        set({
          discoveredSecrets: {
            ...state.discoveredSecrets,
            [secretId]: new Date().toISOString(),
          },
          lastSecretDiscovery: { secretId, discoveredAt: Date.now() },
          exp: state.exp + def.reward.exp,
        });
        return true;
      },

      clearSecretDiscovery: () => set({ lastSecretDiscovery: null }),

      toggleSecretHints: () =>
        set((state) => ({ secretHintsEnabled: !state.secretHintsEnabled })),

      setCrustState: (crustPhase, crustIntegrity, remainingShards) =>
        set((state) => ({
          crustPhase,
          crustIntegrity,
          remainingShards,
          packageState: !state.bagged
            ? 'UNBAGGED'
            : crustPhase === 'intact'
              ? state.packageState === 'PRESSED'
                ? 'PRESSED'
                : 'SEALED'
              : 'CRACKED',
        })),

      triggerRestore: () =>
        set((state) => ({
          crustPhase: 'intact',
          crustIntegrity: 1,
          remainingShards: 0,
          bagged: true,
          packageState: 'SEALED',
          resetSignal: state.resetSignal + 1,
          toastMessage: '已复原完整包装与初始状态',
        })),

      markInteracted: () => {
        if (!get().hasInteracted) set({ hasInteracted: true });
      },

      setActivelyPlaying: (isActivelyPlaying) => {
        if (get().isActivelyPlaying !== isActivelyPlaying) {
          set({ isActivelyPlaying });
        }
      },

      setSfxVolume: (sfxVolume) => set({ sfxVolume: Math.max(0, Math.min(1, sfxVolume)) }),
      toggleMuted: () => set((state) => ({ muted: !state.muted })),
      toggleAmbience: () => set((state) => ({ ambienceEnabled: !state.ambienceEnabled })),
      toggleBagged: () =>
        set((state) => {
          const nextBagged = !state.bagged;
          return {
            bagged: nextBagged,
            packageState: !nextBagged
              ? 'UNBAGGED'
              : state.crustPhase !== 'intact'
                ? 'CRACKED'
                : 'SEALED',
            toastMessage: nextBagged ? '已重新装入透明正方形塑封袋' : '正在拆开透明塑封袋',
          };
        }),

      setPackagePressed: (pressed) =>
        set((state) => {
          if (!state.bagged) return state;
          if (pressed) {
            return state.packageState === 'PRESSED' ? state : { packageState: 'PRESSED' };
          }
          const restState: PackageState = state.crustPhase !== 'intact' ? 'CRACKED' : 'SEALED';
          return state.packageState === restState ? state : { packageState: restState };
        }),

      setCabinetOpen: (cabinetOpen) =>
        set({ cabinetOpen, feelPanelOpen: false, settingsOpen: false }),
      setFeelPanelOpen: (feelPanelOpen) =>
        set((state) => ({
          feelPanelOpen,
          settingsOpen: false,
          cabinetOpen: feelPanelOpen ? false : state.cabinetOpen,
        })),
      setSettingsOpen: (settingsOpen) =>
        set({ settingsOpen, feelPanelOpen: false }),
      showToast: (toastMessage) => set({ toastMessage }),
      clearToast: () => set({ toastMessage: null }),
    }),
    {
      name: 'sweet-potato-club-v2',
      version: 2,
      migrate: (persistedState) => persistedState as GameState,
      partialize: (state) => ({
        currentToyId: state.currentToyId,
        physicsOverrides: state.physicsOverrides,
        collection: state.collection,
        discoveredSecrets: state.discoveredSecrets,
        exp: state.exp,
        secretHintsEnabled: state.secretHintsEnabled,
        sfxVolume: state.sfxVolume,
        muted: state.muted,
        ambienceEnabled: state.ambienceEnabled,
      }),
    },
  ),
);

import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { TOY_MAP, TOYS } from '../data/toys';
import {
  DEFAULT_TOY_MATERIAL_PRESET,
  MATERIAL_PRESET_MAP,
  materialPresetToPhysics,
} from '../data/materialPresets';
import { DEFAULT_VARIANT_ID, getVariant } from '../data/variants';
import type {
  CrustPhase,
  MaterialPresetId,
  ToyCollectionRecord,
  ToyId,
  ToyPhysicsParams,
} from '../types/toy';

export type InteractionMode = 'squish' | 'orbit';

export type PackageState = 'SEALED' | 'PRESSED' | 'CRACKED' | 'UNBAGGED' | 'RESET';

interface GameState {
  currentToyId: ToyId;
  interactionMode: InteractionMode;

  /** Per-toy custom physics overrides (user can tweak softness/elasticity/recovery) */
  physicsOverrides: Record<ToyId, ToyPhysicsParams>;
  /** Per-toy active MaterialPreset selection (controls visual + physics + stretch + recovery + audio!) */
  materialPresets: Record<ToyId, MaterialPresetId>;
  /** Per-toy 口味变体（同一套手感，换配色/色相） */
  variantByToy: Record<ToyId, string>;
  /** 已体验过的口味（`${toyId}:${variantId}` -> ISO 时间），用于口味图鉴 */
  triedVariants: Record<string, string>;

  /** Collection & usage stats */
  collection: Record<ToyId, ToyCollectionRecord>;

  /** Audio settings */
  sfxVolume: number;
  muted: boolean;
  ambienceEnabled: boolean;
  /** 触感震动开关（移动端） */
  hapticsEnabled: boolean;

  /** Whether the active toy is packaged inside the unified square clear plastic bag */
  bagged: boolean;
  /** Unified packaging state machine shared across all 4 toys */
  packageState: PackageState;
  /** True while SEALED <-> UNBAGGED bag transition animation is running (locks conflicting inputs!) */
  bagTransitioning: boolean;

  /** Live transient states (not persisted) */
  crustPhase: CrustPhase;
  crustIntegrity: number; // 1.0 -> 0.0
  remainingShards: number;
  sandCrumbled: boolean;
  resetSignal: number;
  hasInteracted: boolean;
  /** True while user is actively pressing/dragging/squeezing so non-essential UI softly dims */
  isActivelyPlaying: boolean;
  cabinetOpen: boolean;
  feelPanelOpen: boolean;
  materialPanelOpen: boolean;
  variantPanelOpen: boolean;
  settingsOpen: boolean;
  toastMessage: string | null;

  // Actions
  selectToy: (id: ToyId) => void;
  cycleToy: (direction?: 1 | -1) => void;
  setInteractionMode: (mode: InteractionMode) => void;
  selectMaterialPreset: (presetId: MaterialPresetId) => void;
  selectVariant: (variantId: string) => void;
  selectVariantForToy: (toyId: ToyId, variantId: string) => void;
  updatePhysicsParam: (key: keyof ToyPhysicsParams, value: number) => void;
  resetCurrentPhysics: () => void;
  toggleCollect: (id?: ToyId) => void;
  recordSquish: (id: ToyId) => void;
  recordCrustCrack: () => void;
  recordShardCrush: () => void;

  setCrustState: (phase: CrustPhase, integrity: number, remainingShards: number) => void;
  setSandCrumbled: (crumbled: boolean) => void;
  triggerRestore: () => void;
  markInteracted: () => void;
  setActivelyPlaying: (active: boolean) => void;

  setSfxVolume: (v: number) => void;
  toggleMuted: () => void;
  toggleAmbience: () => void;
  toggleHaptics: () => void;
  toggleBagged: () => void;
  setBagTransitioning: (transitioning: boolean) => void;
  setPackagePressed: (pressed: boolean) => void;

  setCabinetOpen: (open: boolean) => void;
  setFeelPanelOpen: (open: boolean) => void;
  setMaterialPanelOpen: (open: boolean) => void;
  setVariantPanelOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  closeAllPopovers: () => void;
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
      materialPresets: { ...DEFAULT_TOY_MATERIAL_PRESET },
      variantByToy: { ...DEFAULT_VARIANT_ID },
      triedVariants: {
        [`roasted-sweet-potato:${DEFAULT_VARIANT_ID['roasted-sweet-potato']}`]:
          new Date().toISOString(),
      },
      collection: createInitialCollection(),

      sfxVolume: 0.82,
      muted: false,
      ambienceEnabled: false,
      hapticsEnabled: true,
      bagged: true,
      packageState: 'SEALED',
      bagTransitioning: false,

      crustPhase: 'intact',
      crustIntegrity: 1,
      remainingShards: 0,
      sandCrumbled: false,
      resetSignal: 0,
      hasInteracted: false,
      isActivelyPlaying: false,
      cabinetOpen: false,
      feelPanelOpen: false,
      materialPanelOpen: false,
      variantPanelOpen: false,
      settingsOpen: false,
      toastMessage: null,

      selectToy: (id) =>
        set((state) => {
          const variantId = state.variantByToy[id] ?? DEFAULT_VARIANT_ID[id];
          const key = `${id}:${variantId}`;
          return {
            currentToyId: id,
            crustPhase: 'intact',
            crustIntegrity: 1,
            remainingShards: 0,
            sandCrumbled: false,
            bagged: true,
            packageState: 'SEALED',
            resetSignal: state.resetSignal + 1,
            cabinetOpen: false,
            feelPanelOpen: false,
            materialPanelOpen: false,
            variantPanelOpen: false,
            triedVariants: state.triedVariants[key]
              ? state.triedVariants
              : { ...state.triedVariants, [key]: new Date().toISOString() },
          };
        }),

      cycleToy: (direction = 1) => {
        const currentIdx = TOYS.findIndex((t) => t.id === get().currentToyId);
        const nextIdx = (currentIdx + direction + TOYS.length) % TOYS.length;
        get().selectToy(TOYS[nextIdx].id);
      },

      setInteractionMode: (mode) => set({ interactionMode: mode }),

      selectMaterialPreset: (presetId) =>
        set((state) => {
          const preset = MATERIAL_PRESET_MAP[presetId];
          if (!preset) return state;
          const toyId = state.currentToyId;
          const currentBrittleness = state.physicsOverrides[toyId].brittleness;
          return {
            sandCrumbled: false,
            materialPresets: {
              ...state.materialPresets,
              [toyId]: presetId,
            },
            physicsOverrides: {
              ...state.physicsOverrides,
              [toyId]: materialPresetToPhysics(preset, currentBrittleness),
            },
            toastMessage: `已切换材质：${preset.name} · ${preset.uiMeta.experienceTip}`,
          };
        }),

      selectVariant: (variantId) => get().selectVariantForToy(get().currentToyId, variantId),

      selectVariantForToy: (toyId, variantId) =>
        set((state) => {
          const variant = getVariant(toyId, variantId);
          const key = `${toyId}:${variant.id}`;
          const alreadyTried = Boolean(state.triedVariants[key]);
          if (state.variantByToy[toyId] === variant.id && alreadyTried) return state;
          return {
            variantByToy: { ...state.variantByToy, [toyId]: variant.id },
            triedVariants: alreadyTried
              ? state.triedVariants
              : { ...state.triedVariants, [key]: new Date().toISOString() },
            toastMessage: `已切换口味：${variant.name}（${variant.tagline}）`,
          };
        }),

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
          sandCrumbled: false,
          materialPresets: {
            ...state.materialPresets,
            [state.currentToyId]: DEFAULT_TOY_MATERIAL_PRESET[state.currentToyId],
          },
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

      setSandCrumbled: (sandCrumbled) => {
        if (get().sandCrumbled !== sandCrumbled) {
          set({ sandCrumbled });
        }
      },

      triggerRestore: () =>
        set((state) => ({
          crustPhase: 'intact',
          crustIntegrity: 1,
          remainingShards: 0,
          sandCrumbled: false,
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
      toggleHaptics: () =>
        set((state) => ({
          hapticsEnabled: !state.hapticsEnabled,
          toastMessage: state.hapticsEnabled ? '已关闭触感震动' : '已开启触感震动',
        })),
      toggleBagged: () =>
        set((state) => {
          if (state.bagTransitioning) return state;
          const nextBagged = !state.bagged;
          return {
            bagged: nextBagged,
            bagTransitioning: true,
            packageState: !nextBagged
              ? 'UNBAGGED'
              : state.crustPhase !== 'intact'
                ? 'CRACKED'
                : 'SEALED',
            toastMessage: nextBagged ? '已重新装入透明正方形塑封袋' : '正在拆开透明塑封袋',
          };
        }),

      setBagTransitioning: (bagTransitioning) => {
        if (get().bagTransitioning !== bagTransitioning) {
          set({ bagTransitioning });
        }
      },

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
        set({
          cabinetOpen,
          feelPanelOpen: false,
          materialPanelOpen: false,
          variantPanelOpen: false,
          settingsOpen: false,
        }),
      setFeelPanelOpen: (feelPanelOpen) =>
        set((state) => ({
          feelPanelOpen,
          materialPanelOpen: false,
          variantPanelOpen: false,
          settingsOpen: false,
          cabinetOpen: feelPanelOpen ? false : state.cabinetOpen,
        })),
      setMaterialPanelOpen: (materialPanelOpen) =>
        set((state) => ({
          materialPanelOpen,
          feelPanelOpen: false,
          variantPanelOpen: false,
          settingsOpen: false,
          cabinetOpen: materialPanelOpen ? false : state.cabinetOpen,
        })),
      setVariantPanelOpen: (variantPanelOpen) =>
        set((state) => ({
          variantPanelOpen,
          feelPanelOpen: false,
          materialPanelOpen: false,
          settingsOpen: false,
          cabinetOpen: variantPanelOpen ? false : state.cabinetOpen,
        })),
      setSettingsOpen: (settingsOpen) =>
        set({ settingsOpen, feelPanelOpen: false, materialPanelOpen: false, variantPanelOpen: false }),
      closeAllPopovers: () =>
        set({
          feelPanelOpen: false,
          materialPanelOpen: false,
          variantPanelOpen: false,
          settingsOpen: false,
        }),
      showToast: (toastMessage) => set({ toastMessage }),
      clearToast: () => set({ toastMessage: null }),
    }),
    {
      name: 'sweet-potato-club-v2',
      version: 3,
      storage: createJSONStorage((): StateStorage => {
        const g = globalThis as unknown as {
          tt?: {
            getStorageSync?: (k: string) => unknown;
            setStorageSync?: (k: string, v: string) => void;
            removeStorageSync?: (k: string) => void;
          };
        };
        const memFallback = new Map<string, string>();
        return {
          getItem: (name: string): string | null => {
            try {
              if (typeof g.tt?.getStorageSync === 'function') {
                const raw = g.tt.getStorageSync(name);
                if (typeof raw === 'string' && raw.length > 0) {
                  JSON.parse(raw); // validate JSON integrity before hydrating!
                  return raw;
                }
                return null;
              }
              if (typeof localStorage !== 'undefined') {
                const raw = localStorage.getItem(name);
                if (raw) {
                  JSON.parse(raw);
                  return raw;
                }
                return null;
              }
              return memFallback.get(name) ?? null;
            } catch {
              // Corrupted storage recovery: wipe broken payload cleanly instead of crashing boot!
              try {
                if (typeof g.tt?.removeStorageSync === 'function') g.tt.removeStorageSync(name);
                else if (typeof localStorage !== 'undefined') localStorage.removeItem(name);
              } catch {
                // ignore cleanup errors
              }
              memFallback.delete(name);
              return null;
            }
          },
          setItem: (name: string, value: string): void => {
            try {
              if (typeof g.tt?.setStorageSync === 'function') {
                g.tt.setStorageSync(name, value);
                return;
              }
              if (typeof localStorage !== 'undefined') {
                localStorage.setItem(name, value);
                return;
              }
            } catch {
              // Storage quota or private browsing fallback
            }
            memFallback.set(name, value);
          },
          removeItem: (name: string): void => {
            try {
              if (typeof g.tt?.removeStorageSync === 'function') g.tt.removeStorageSync(name);
              else if (typeof localStorage !== 'undefined') localStorage.removeItem(name);
            } catch {
              // ignore
            }
            memFallback.delete(name);
          },
        };
      }),
      migrate: (persistedState) => {
        const prev = (persistedState as Partial<GameState>) ?? {};
        return {
          ...prev,
          materialPresets: {
            ...DEFAULT_TOY_MATERIAL_PRESET,
            ...(prev.materialPresets ?? {}),
          },
        } as GameState;
      },
      partialize: (state) => ({
        currentToyId: state.currentToyId,
        physicsOverrides: state.physicsOverrides,
        materialPresets: state.materialPresets,
        variantByToy: state.variantByToy,
        triedVariants: state.triedVariants,
        collection: state.collection,
        sfxVolume: state.sfxVolume,
        muted: state.muted,
        ambienceEnabled: state.ambienceEnabled,
        hapticsEnabled: state.hapticsEnabled,
      }),
    },
  ),
);

import { create } from 'zustand';

export type DebugLightingMode = 'normal' | 'side';
export type DebugCameraPreset = 'default' | 'closeup' | 'angle';

interface DebugState {
  panelOpen: boolean;
  lightingMode: DebugLightingMode;
  cameraPreset: DebugCameraPreset;
  bagInspect: boolean;
  shardInspect: boolean;
  deformInspect: boolean;
  setPanelOpen: (open: boolean) => void;
  setLightingMode: (mode: DebugLightingMode) => void;
  setCameraPreset: (preset: DebugCameraPreset) => void;
  toggleBagInspect: () => void;
  toggleShardInspect: () => void;
  toggleDeformInspect: () => void;
  resetAll: () => void;
}

/**
 * Dev-only visual & physics inspection state.
 * Only ever rendered when `import.meta.env.DEV` is true (never ships to production player UI!).
 */
export const useDebugStore = create<DebugState>((set) => ({
  panelOpen: false,
  lightingMode: 'normal',
  cameraPreset: 'default',
  bagInspect: false,
  shardInspect: false,
  deformInspect: false,
  setPanelOpen: (panelOpen) => set({ panelOpen }),
  setLightingMode: (lightingMode) => set({ lightingMode }),
  setCameraPreset: (cameraPreset) => set({ cameraPreset }),
  toggleBagInspect: () => set((s) => ({ bagInspect: !s.bagInspect })),
  toggleShardInspect: () => set((s) => ({ shardInspect: !s.shardInspect })),
  toggleDeformInspect: () => set((s) => ({ deformInspect: !s.deformInspect })),
  resetAll: () =>
    set({
      lightingMode: 'normal',
      cameraPreset: 'default',
      bagInspect: false,
      shardInspect: false,
      deformInspect: false,
    }),
}));

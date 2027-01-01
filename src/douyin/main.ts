import { getTt } from './ttTypes';
import { DouyinPlatformBridge } from './platformBridge';
import { MinigameHud } from './minigameHud';
import { MinigameScene } from './minigameScene';
import { useGameStore } from '../store/useGameStore';
import { asmrAudio } from '../engine/asmrAudioEngine';

/**
 * Douyin Mini Game Entry Point (`minigame/bundle.js`).
 * Boots directly on Douyin's onscreen `tt.createCanvas()` (or a full-viewport canvas
 * when previewing locally via `minigame/preview.html`) — ZERO React DOM overhead!
 */
function bootstrapDouyinMiniGame(): void {
  const g = globalThis as unknown as {
    __DOUYIN_MAIN_CANVAS__?: HTMLCanvasElement;
    __douyinGame?: unknown;
  };
  const tt = getTt();

  // Sync audio settings with persisted store
  const initAudioFromStore = () => {
    const s = useGameStore.getState();
    asmrAudio.setVolume(s.sfxVolume);
    asmrAudio.setMuted(s.muted);
    asmrAudio.setAmbienceEnabled(s.ambienceEnabled);
    asmrAudio.setHapticsEnabled(s.hapticsEnabled);
  };
  initAudioFromStore();

  let sceneRef: MinigameScene | null = null;
  let hudRef: MinigameHud | null = null;

  const platform = new DouyinPlatformBridge(() => {
    hudRef?.render();
  });

  const { width, height, dpr } = platform.layout;

  // Obtain onscreen WebGL canvas
  let mainCanvas: HTMLCanvasElement;
  if (g.__DOUYIN_MAIN_CANVAS__) {
    mainCanvas = g.__DOUYIN_MAIN_CANVAS__;
  } else if (tt) {
    mainCanvas = tt.createCanvas();
    mainCanvas.width = Math.round(width * dpr);
    mainCanvas.height = Math.round(height * dpr);
  } else {
    mainCanvas =
      (document.getElementById('douyin-canvas') as HTMLCanvasElement | null) ??
      document.createElement('canvas');
    mainCanvas.width = Math.round(width * dpr);
    mainCanvas.height = Math.round(height * dpr);
    mainCanvas.style.width = `${width}px`;
    mainCanvas.style.height = `${height}px`;
    mainCanvas.style.display = 'block';
    mainCanvas.style.touchAction = 'none';
    if (!mainCanvas.parentElement) {
      document.body.appendChild(mainCanvas);
    }
  }

  hudRef = new MinigameHud(platform, () => {
    sceneRef?.markHudDirty();
  });

  sceneRef = new MinigameScene(mainCanvas, hudRef.canvas, width, height, dpr);

  // Re-render HUD & sync audio whenever Zustand store updates
  useGameStore.subscribe((state, prev) => {
    if (state.muted !== prev.muted) asmrAudio.setMuted(state.muted);
    if (state.sfxVolume !== prev.sfxVolume) asmrAudio.setVolume(state.sfxVolume);
    if (state.hapticsEnabled !== prev.hapticsEnabled) asmrAudio.setHapticsEnabled(state.hapticsEnabled);
    if (
      state.currentToyId !== prev.currentToyId ||
      state.materialPresets !== prev.materialPresets ||
      state.variantByToy !== prev.variantByToy ||
      state.bagged !== prev.bagged ||
      state.interactionMode !== prev.interactionMode ||
      state.muted !== prev.muted ||
      state.isActivelyPlaying !== prev.isActivelyPlaying ||
      state.collection !== prev.collection ||
      state.crustPhase !== prev.crustPhase
    ) {
      hudRef?.render();
    }
  });

  // Unified Touch Router (HUD first -> 3D Squish/Orbit second!)
  const hudCapturedIds = new Set<number>();

  const onStart = (x: number, y: number, id: number, count: number, x2?: number, y2?: number) => {
    // Explicitly unlock/resume audio context on every user gesture for iOS & Douyin runtimes
    asmrAudio.resume();
    if (count === 1 && hudRef?.handleTouchStart(x, y, id)) {
      hudCapturedIds.add(id);
      return;
    }
    sceneRef?.onTouchStart(x, y, id, count, x2, y2);
  };

  const onMove = (x: number, y: number, id: number, count: number, x2?: number, y2?: number) => {
    if (hudCapturedIds.has(id)) {
      hudRef?.handleTouchMove(x, y, id);
      return;
    }
    sceneRef?.onTouchMove(x, y, id, count, x2, y2);
  };

  const onEnd = (id: number) => {
    if (hudCapturedIds.has(id)) {
      hudCapturedIds.delete(id);
      hudRef?.handleTouchEnd(id);
      return;
    }
    sceneRef?.onTouchEnd(id);
  };

  if (tt) {
    tt.onTouchStart((ev) => {
      const t0 = ev.changedTouches[0] ?? ev.touches[0];
      if (!t0) return;
      const t1 = ev.touches.length >= 2 ? ev.touches[1] : undefined;
      onStart(t0.clientX, t0.clientY, t0.identifier, ev.touches.length, t1?.clientX, t1?.clientY);
    });
    tt.onTouchMove((ev) => {
      const t0 = ev.changedTouches[0] ?? ev.touches[0];
      if (!t0) return;
      const t1 = ev.touches.length >= 2 ? ev.touches[1] : undefined;
      onMove(t0.clientX, t0.clientY, t0.identifier, ev.touches.length, t1?.clientX, t1?.clientY);
    });
    tt.onTouchEnd((ev) => {
      for (const t of ev.changedTouches) onEnd(t.identifier);
    });
    tt.onTouchCancel((ev) => {
      for (const t of ev.changedTouches) onEnd(t.identifier);
    });
  } else {
    // Browser mouse/pointer preview bindings
    let pointerDown = false;
    mainCanvas.addEventListener('pointerdown', (e) => {
      pointerDown = true;
      const r = mainCanvas.getBoundingClientRect();
      onStart(e.clientX - r.left, e.clientY - r.top, e.pointerId, 1);
    });
    window.addEventListener('pointermove', (e) => {
      if (!pointerDown) return;
      const r = mainCanvas.getBoundingClientRect();
      onMove(e.clientX - r.left, e.clientY - r.top, e.pointerId, 1);
    });
    const finish = (e: PointerEvent) => {
      if (!pointerDown) return;
      pointerDown = false;
      onEnd(e.pointerId);
    };
    window.addEventListener('pointerup', finish);
    window.addEventListener('pointercancel', finish);
    window.addEventListener('resize', () => {
      const parent = mainCanvas.parentElement;
      const nw = Math.round(parent && parent.clientWidth > 0 ? parent.clientWidth : window.innerWidth);
      const nh = Math.round(parent && parent.clientHeight > 0 ? parent.clientHeight : window.innerHeight);
      mainCanvas.style.width = `${nw}px`;
      mainCanvas.style.height = `${nh}px`;
      hudRef?.resize(nw, nh);
      sceneRef?.resize(nw, nh);
    });
  }

  // Expose lightweight test/debug handle for local verification
  g.__douyinGame = {
    openPopover: (p: 'none' | 'material' | 'variant' | 'feel' | 'age') => hudRef?.openPopover(p),
    dismissSplash: () => hudRef?.dismissSplash(),
    selectToy: (id: Parameters<ReturnType<typeof useGameStore.getState>['selectToy']>[0]) =>
      useGameStore.getState().selectToy(id),
    selectMaterial: (id: Parameters<ReturnType<typeof useGameStore.getState>['selectMaterialPreset']>[0]) =>
      useGameStore.getState().selectMaterialPreset(id),
    ready: true,
  };

  // Main render loop (fully suspends RAF + Audio when Douyin goes to background or phone interrupts!)
  let paused = false;
  let rafId = 0;
  let lastTime = performance.now();

  const loop = () => {
    if (paused) {
      rafId = 0;
      return;
    }
    rafId = requestAnimationFrame(loop);
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    platform.tick();
    hudRef?.tick(dt);
    sceneRef?.stepAndRender(dt);
  };

  const pauseRuntime = () => {
    paused = true;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    asmrAudio.suspend();
  };

  const resumeRuntime = () => {
    if (!paused) {
      asmrAudio.resume();
      return;
    }
    paused = false;
    lastTime = performance.now();
    asmrAudio.resume();
    if (!rafId) rafId = requestAnimationFrame(loop);
  };

  tt?.onHide?.(pauseRuntime);
  tt?.onShow?.(resumeRuntime);
  tt?.onAudioInterruptionBegin?.(() => asmrAudio.suspend());
  tt?.onAudioInterruptionEnd?.(() => asmrAudio.resume());

  if (typeof document !== 'undefined' && !tt) {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) pauseRuntime();
      else resumeRuntime();
    });
  }

  rafId = requestAnimationFrame(loop);
}

bootstrapDouyinMiniGame();

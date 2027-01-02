import React, { Suspense, lazy, useEffect } from 'react';
import { StudioScene } from './components/scene/StudioScene';
import { TopBar } from './components/ui/TopBar';
import { FeelSlidersPopover } from './components/ui/FeelSlidersPopover';
import { MaterialPopover } from './components/ui/MaterialPopover';
import { VariantPopover } from './components/ui/VariantPopover';
import { BottomDock } from './components/ui/BottomDock';
import { DevInspectorPanel } from './components/ui/DevInspectorPanel';
import { useGameStore } from './store/useGameStore';
import { TOYS } from './data/toys';
import { asmrAudio } from './engine/asmrAudioEngine';

const ToyCabinetModal = lazy(() =>
  import('./components/ui/ToyCabinetModal').then((m) => ({ default: m.ToyCabinetModal })),
);

export const App: React.FC = () => {
  const sfxVolume = useGameStore((s) => s.sfxVolume);
  const muted = useGameStore((s) => s.muted);
  const ambienceEnabled = useGameStore((s) => s.ambienceEnabled);
  const hapticsEnabled = useGameStore((s) => s.hapticsEnabled);
  const isActivelyPlaying = useGameStore((s) => s.isActivelyPlaying);
  const cabinetOpen = useGameStore((s) => s.cabinetOpen);
  const anyPopoverOpen = useGameStore(
    (s) => s.materialPanelOpen || s.variantPanelOpen || s.feelPanelOpen || s.settingsOpen,
  );
  const closeAllPopovers = useGameStore((s) => s.closeAllPopovers);

  // Keep Web Audio engine synchronized with persisted store preferences
  useEffect(() => {
    asmrAudio.setVolume(sfxVolume);
  }, [sfxVolume]);

  useEffect(() => {
    asmrAudio.setMuted(muted);
  }, [muted]);

  useEffect(() => {
    asmrAudio.setAmbienceEnabled(ambienceEnabled);
  }, [ambienceEnabled]);

  useEffect(() => {
    asmrAudio.setHapticsEnabled(hapticsEnabled);
  }, [hapticsEnabled]);

  // Unlock Web Audio on very first user gesture (capture phase) & pause/resume on tab background
  useEffect(() => {
    const onFirstGesture = () => {
      asmrAudio.unlock();
    };
    const onVisibility = () => {
      if (document.hidden) asmrAudio.suspend();
      else asmrAudio.resume();
    };
    window.addEventListener('pointerdown', onFirstGesture, { capture: true, once: true });
    window.addEventListener('touchstart', onFirstGesture, { capture: true, once: true });
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pointerdown', onFirstGesture, { capture: true });
      window.removeEventListener('touchstart', onFirstGesture, { capture: true });
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Crisp desktop keyboard shortcuts (1-4 switch toy, R restore, B bag toggle, M mute, Esc close popovers)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toLowerCase();
      const s = useGameStore.getState();
      if (key === 'escape') {
        s.closeAllPopovers();
        if (s.cabinetOpen) s.setCabinetOpen(false);
      } else if (key === 'r') {
        s.triggerRestore();
        asmrAudio.playUiChime('restore');
      } else if (key === 'b') {
        s.toggleBagged();
        asmrAudio.playPlasticCrinkle(0.72);
      } else if (key === 'm') {
        s.toggleMuted();
      } else if (key >= '1' && key <= '4') {
        const toy = TOYS[Number(key) - 1];
        if (toy && toy.id !== s.currentToyId) {
          s.selectToy(toy.id);
          asmrAudio.playUiChime('switch');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <main className={`app-shell ${isActivelyPlaying ? 'is-playing' : ''}`}>
      <StudioScene />
      {anyPopoverOpen && (
        <div
          className="popover-dismiss-layer"
          aria-hidden="true"
          onPointerDown={closeAllPopovers}
        />
      )}
      <TopBar />
      <MaterialPopover />
      <FeelSlidersPopover />
      <VariantPopover />
      <BottomDock />
      {cabinetOpen && (
        <Suspense fallback={null}>
          <ToyCabinetModal />
        </Suspense>
      )}
      {import.meta.env.DEV && <DevInspectorPanel />}
    </main>
  );
};

export default App;

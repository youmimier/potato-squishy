import React, { Suspense, lazy, useEffect } from 'react';
import { StudioScene } from './components/scene/StudioScene';
import { TopBar } from './components/ui/TopBar';
import { FeelSlidersPopover } from './components/ui/FeelSlidersPopover';
import { MaterialPopover } from './components/ui/MaterialPopover';
import { VariantPopover } from './components/ui/VariantPopover';
import { BottomDock } from './components/ui/BottomDock';
import { DevInspectorPanel } from './components/ui/DevInspectorPanel';
import { useGameStore } from './store/useGameStore';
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

  // Pause & resume Web Audio cleanly when mobile browser / WebView goes to background
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) asmrAudio.suspend();
      else asmrAudio.resume();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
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

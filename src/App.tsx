import React, { useEffect } from 'react';
import { StudioScene } from './components/scene/StudioScene';
import { TopBar } from './components/ui/TopBar';
import { FeelSlidersPopover } from './components/ui/FeelSlidersPopover';
import { MaterialPopover } from './components/ui/MaterialPopover';
import { VariantPopover } from './components/ui/VariantPopover';
import { BottomDock } from './components/ui/BottomDock';
import { ToyCabinetModal } from './components/ui/ToyCabinetModal';
import { DevInspectorPanel } from './components/ui/DevInspectorPanel';
import { useGameStore } from './store/useGameStore';
import { asmrAudio } from './engine/asmrAudioEngine';

export const App: React.FC = () => {
  const sfxVolume = useGameStore((s) => s.sfxVolume);
  const muted = useGameStore((s) => s.muted);
  const ambienceEnabled = useGameStore((s) => s.ambienceEnabled);
  const hapticsEnabled = useGameStore((s) => s.hapticsEnabled);
  const isActivelyPlaying = useGameStore((s) => s.isActivelyPlaying);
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
      <ToyCabinetModal />
      {import.meta.env.DEV && <DevInspectorPanel />}
    </main>
  );
};

export default App;

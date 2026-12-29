import React, { useEffect } from 'react';
import { StudioScene } from './components/scene/StudioScene';
import { TopBar } from './components/ui/TopBar';
import { CrispyStatusPill } from './components/ui/CrispyStatusPill';
import { SecretHintPill } from './components/ui/SecretHintPill';
import { SecretCard } from './components/ui/SecretCard';
import { FeelSlidersPopover } from './components/ui/FeelSlidersPopover';
import { MaterialPopover } from './components/ui/MaterialPopover';
import { VariantPopover } from './components/ui/VariantPopover';
import { BottomDock } from './components/ui/BottomDock';
import { ToyCabinetModal } from './components/ui/ToyCabinetModal';
import { OnboardingHint } from './components/ui/OnboardingHint';
import { DevInspectorPanel } from './components/ui/DevInspectorPanel';
import { useGameStore } from './store/useGameStore';
import { asmrAudio } from './engine/asmrAudioEngine';

export const App: React.FC = () => {
  const sfxVolume = useGameStore((s) => s.sfxVolume);
  const muted = useGameStore((s) => s.muted);
  const ambienceEnabled = useGameStore((s) => s.ambienceEnabled);
  const hapticsEnabled = useGameStore((s) => s.hapticsEnabled);
  const toastMessage = useGameStore((s) => s.toastMessage);
  const clearToast = useGameStore((s) => s.clearToast);
  const isActivelyPlaying = useGameStore((s) => s.isActivelyPlaying);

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

  // Auto-dismiss transient toast notifications
  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(clearToast, 2100);
    return () => window.clearTimeout(timer);
  }, [toastMessage, clearToast]);

  return (
    <main className={`app-shell ${isActivelyPlaying ? 'is-playing' : ''}`}>
      <StudioScene />
      <TopBar />
      <SecretHintPill />
      <CrispyStatusPill />
      <SecretCard />
      <OnboardingHint />
      <MaterialPopover />
      <FeelSlidersPopover />
      <VariantPopover />
      <BottomDock />
      <ToyCabinetModal />
      {import.meta.env.DEV && <DevInspectorPanel />}

      {toastMessage && (
        <div className="toast-pill" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}
    </main>
  );
};

export default App;

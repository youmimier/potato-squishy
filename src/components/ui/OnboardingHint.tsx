import React from 'react';
import { Sparkles } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { DEFAULT_TOY_MATERIAL_PRESET, MATERIAL_PRESET_MAP } from '../../data/materialPresets';

export const OnboardingHint: React.FC = () => {
  const hasInteracted = useGameStore((s) => s.hasInteracted);
  const isActivelyPlaying = useGameStore((s) => s.isActivelyPlaying);
  const materialPanelOpen = useGameStore((s) => s.materialPanelOpen);
  const feelPanelOpen = useGameStore((s) => s.feelPanelOpen);
  const variantPanelOpen = useGameStore((s) => s.variantPanelOpen);
  const currentToyId = useGameStore((s) => s.currentToyId);
  const activePresetId = useGameStore(
    (s) => s.materialPresets[s.currentToyId] ?? DEFAULT_TOY_MATERIAL_PRESET[s.currentToyId],
  );

  const activePreset = MATERIAL_PRESET_MAP[activePresetId];
  const isCustomMaterial = activePresetId !== DEFAULT_TOY_MATERIAL_PRESET[currentToyId];
  const anyPopoverOpen = materialPanelOpen || feelPanelOpen || variantPanelOpen;

  // When a player hasn't interacted yet, show quick onboarding gestures;
  // once playing or testing a custom material, show that material's tactile experience tip!
  const hidePill = anyPopoverOpen || isActivelyPlaying || (hasInteracted && !isCustomMaterial);

  if (!hasInteracted && !isCustomMaterial) {
    return (
      <div className={`onboarding-hint ${hidePill ? 'is-hidden' : ''}`} aria-hidden={hidePill}>
        <span>按住深捏</span>
        <i />
        <span>拖动揉捏</span>
        <i />
        <span>快划剥开 / 切开</span>
        <i />
        <span>空白处旋转</span>
      </div>
    );
  }

  return (
    <div
      className={`onboarding-hint material-live-tip ${hidePill ? 'is-hidden' : ''}`}
      aria-hidden={hidePill}
    >
      <Sparkles size={12} className="material-tip-icon" />
      <span>
        {activePreset.name} · {activePreset.uiMeta.experienceTip}
      </span>
    </div>
  );
};

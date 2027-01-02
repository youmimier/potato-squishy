import React, { useState } from 'react';
import {
  Layers,
  Orbit,
  Package,
  PackageOpen,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { TOYS } from '../../data/toys';
import { DEFAULT_VARIANT_ID, getVariant } from '../../data/variants';
import { asmrAudio } from '../../engine/asmrAudioEngine';

export const BottomDock: React.FC = () => {
  const currentToyId = useGameStore((s) => s.currentToyId);
  const interactionMode = useGameStore((s) => s.interactionMode);
  const feelPanelOpen = useGameStore((s) => s.feelPanelOpen);
  const materialPanelOpen = useGameStore((s) => s.materialPanelOpen);
  const variantPanelOpen = useGameStore((s) => s.variantPanelOpen);
  const crustPhase = useGameStore((s) => s.crustPhase);
  const sandCrumbled = useGameStore((s) => s.sandCrumbled);
  const bagged = useGameStore((s) => s.bagged);
  const variantByToy = useGameStore((s) => s.variantByToy);

  const selectToy = useGameStore((s) => s.selectToy);
  const setInteractionMode = useGameStore((s) => s.setInteractionMode);
  const setFeelPanelOpen = useGameStore((s) => s.setFeelPanelOpen);
  const setMaterialPanelOpen = useGameStore((s) => s.setMaterialPanelOpen);
  const setVariantPanelOpen = useGameStore((s) => s.setVariantPanelOpen);
  const triggerRestore = useGameStore((s) => s.triggerRestore);
  const toggleBagged = useGameStore((s) => s.toggleBagged);

  const [restorePulse, setRestorePulse] = useState(false);

  const handleSelectToy = (id: (typeof TOYS)[number]['id']) => {
    if (id === currentToyId) return;
    selectToy(id);
    asmrAudio.playUiChime('switch');
  };

  const handleRestore = () => {
    triggerRestore();
    asmrAudio.playUiChime('restore');
    setRestorePulse(true);
    window.setTimeout(() => setRestorePulse(false), 360);
  };

  const handleToggleBag = () => {
    toggleBagged();
    asmrAudio.playPlasticCrinkle(0.75);
  };

  const isCrustBroken =
    currentToyId === 'crispy-sweet-potato' && crustPhase !== 'intact';
  const needsRestoreHighlight = isCrustBroken || sandCrumbled;
  const restoreLabel = isCrustBroken ? '重新裹壳' : sandCrumbled ? '聚拢复原' : '重捏';
  const isOrbitLock = interactionMode === 'orbit';

  return (
    <div className="bottom-dock-wrap">
      {/* Quick 4-Toy Switcher Strip */}
      <nav className="toy-switcher-strip" aria-label="切换捏捏玩具">
        {TOYS.map((toy) => {
          const active = toy.id === currentToyId;
          const v = getVariant(toy.id, variantByToy[toy.id] ?? DEFAULT_VARIANT_ID[toy.id]);
          return (
            <button
              key={toy.id}
              type="button"
              className={`toy-chip ${active ? 'is-active' : ''}`}
              onClick={() => handleSelectToy(toy.id)}
            >
              <span
                className="toy-chip-swatch"
                style={{
                  background: `radial-gradient(circle at 32% 30%, ${v.palette.highlight}, ${v.palette.primary} 65%, ${v.palette.secondary})`,
                }}
              />
              <span className="toy-chip-label">{toy.name}</span>
              {toy.hasCrispyShell && (
                <Sparkles size={11} className="toy-chip-crispy-icon" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Calm, Zero-Friction Utility Pill (Unified bag toggle available for ALL 4 toys!) */}
      <div className="control-bar">
        <button
          type="button"
          className={`dock-action-btn ${bagged ? 'is-active' : 'is-unbagged'}`}
          onClick={handleToggleBag}
          title={bagged ? '点击拆开塑封袋' : '点击装回透明塑封袋'}
        >
          {bagged ? <PackageOpen size={15} strokeWidth={1.9} /> : <Package size={15} strokeWidth={1.9} />}
          <span>{bagged ? '拆袋' : '套袋'}</span>
        </button>

        <button
          type="button"
          className={`dock-action-btn ${needsRestoreHighlight ? 'is-highlight' : ''} ${restorePulse ? 'is-pulsing' : ''}`}
          onClick={handleRestore}
        >
          <RotateCcw size={15} strokeWidth={1.9} className={restorePulse ? 'spin-once' : ''} />
          <span>{restoreLabel}</span>
        </button>

        <button
          type="button"
          className={`dock-action-btn ${materialPanelOpen ? 'is-active' : ''}`}
          onClick={() => setMaterialPanelOpen(!materialPanelOpen)}
          title="切换 8 种捏捏材质（含可压成沙）"
        >
          <Layers size={15} strokeWidth={1.9} />
          <span>材质</span>
        </button>

        <button
          type="button"
          className={`dock-action-btn ${variantPanelOpen ? 'is-active' : ''}`}
          onClick={() => setVariantPanelOpen(!variantPanelOpen)}
          title="切换口味变体"
        >
          <Palette size={15} strokeWidth={1.9} />
          <span>口味</span>
        </button>

        <button
          type="button"
          className={`dock-action-btn ${feelPanelOpen ? 'is-active' : ''}`}
          onClick={() => setFeelPanelOpen(!feelPanelOpen)}
        >
          <SlidersHorizontal size={15} strokeWidth={1.9} />
          <span>手感</span>
        </button>

        <button
          type="button"
          className={`dock-action-btn ${isOrbitLock ? 'is-active' : ''}`}
          onClick={() => setInteractionMode(isOrbitLock ? 'squish' : 'orbit')}
          title={isOrbitLock ? '点击恢复捏捏模式' : '锁定仅旋转欣赏'}
        >
          <Orbit size={15} strokeWidth={1.9} />
          <span>{isOrbitLock ? '退回捏捏' : '旋转'}</span>
        </button>
      </div>
    </div>
  );
};

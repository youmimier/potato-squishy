import React from 'react';
import {
  Orbit,
  Package,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Store,
} from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { TOYS } from '../../data/toys';
import { asmrAudio } from '../../engine/asmrAudioEngine';

export const BottomDock: React.FC = () => {
  const currentToyId = useGameStore((s) => s.currentToyId);
  const interactionMode = useGameStore((s) => s.interactionMode);
  const feelPanelOpen = useGameStore((s) => s.feelPanelOpen);
  const crustPhase = useGameStore((s) => s.crustPhase);
  const bagged = useGameStore((s) => s.bagged);

  const selectToy = useGameStore((s) => s.selectToy);
  const setInteractionMode = useGameStore((s) => s.setInteractionMode);
  const setFeelPanelOpen = useGameStore((s) => s.setFeelPanelOpen);
  const triggerRestore = useGameStore((s) => s.triggerRestore);
  const setCabinetOpen = useGameStore((s) => s.setCabinetOpen);
  const toggleBagged = useGameStore((s) => s.toggleBagged);

  const handleSelectToy = (id: (typeof TOYS)[number]['id']) => {
    if (id === currentToyId) return;
    selectToy(id);
    asmrAudio.playUiChime('switch');
  };

  const handleRestore = () => {
    triggerRestore();
    asmrAudio.playUiChime('restore');
  };

  const handleToggleBag = () => {
    toggleBagged();
    asmrAudio.playPlasticCrinkle(0.75);
  };

  const isSweetPotato =
    currentToyId === 'roasted-sweet-potato' || currentToyId === 'crispy-sweet-potato';
  const isCrustBroken =
    currentToyId === 'crispy-sweet-potato' && crustPhase !== 'intact';
  const isOrbitLock = interactionMode === 'orbit';

  return (
    <div className="bottom-dock-wrap">
      {/* Quick 4-Toy Switcher Strip */}
      <nav className="toy-switcher-strip" aria-label="切换捏捏玩具">
        {TOYS.map((toy) => {
          const active = toy.id === currentToyId;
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
                  background: `radial-gradient(circle at 32% 30%, ${toy.palette.highlight}, ${toy.palette.primary} 65%, ${toy.palette.secondary})`,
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

      {/* Calm, Zero-Friction Utility Pill */}
      <div className="control-bar">
        {isSweetPotato && (
          <button
            type="button"
            className={`dock-action-btn ${bagged ? 'is-active' : ''}`}
            onClick={handleToggleBag}
            title={bagged ? '点击拆开塑封袋' : '点击装回透明塑封袋'}
          >
            <Package size={15} />
            <span>{bagged ? '拆袋' : '套袋'}</span>
          </button>
        )}

        <button
          type="button"
          className={`dock-action-btn ${isCrustBroken ? 'is-highlight' : ''}`}
          onClick={handleRestore}
        >
          <RotateCcw size={15} />
          <span>{isCrustBroken ? '重新裹壳' : '复原'}</span>
        </button>

        <button
          type="button"
          className={`dock-action-btn ${feelPanelOpen ? 'is-active' : ''}`}
          onClick={() => setFeelPanelOpen(!feelPanelOpen)}
        >
          <SlidersHorizontal size={15} />
          <span>手感</span>
        </button>

        <button
          type="button"
          className={`dock-action-btn ${isOrbitLock ? 'is-active' : ''}`}
          onClick={() => setInteractionMode(isOrbitLock ? 'squish' : 'orbit')}
          title={isOrbitLock ? '点击恢复捏捏模式' : '锁定仅旋转欣赏'}
        >
          <Orbit size={15} />
          <span>{isOrbitLock ? '退回捏捏' : '旋转'}</span>
        </button>

        <button
          type="button"
          className="dock-action-btn"
          onClick={() => setCabinetOpen(true)}
        >
          <Store size={15} />
          <span>玩具柜</span>
        </button>
      </div>
    </div>
  );
};

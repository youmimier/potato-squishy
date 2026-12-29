import React from 'react';
import {
  Hand,
  Orbit,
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

  const selectToy = useGameStore((s) => s.selectToy);
  const setInteractionMode = useGameStore((s) => s.setInteractionMode);
  const setFeelPanelOpen = useGameStore((s) => s.setFeelPanelOpen);
  const triggerRestore = useGameStore((s) => s.triggerRestore);
  const setCabinetOpen = useGameStore((s) => s.setCabinetOpen);

  const handleSelectToy = (id: (typeof TOYS)[number]['id']) => {
    if (id === currentToyId) return;
    selectToy(id);
    asmrAudio.playUiChime('switch');
  };

  const handleRestore = () => {
    triggerRestore();
    asmrAudio.playUiChime('restore');
  };

  const isCrustBroken =
    currentToyId === 'crispy-sweet-potato' && crustPhase !== 'intact';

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

      {/* Main Tactile Controls Row */}
      <div className="control-bar">
        <div className="mode-segmented" role="group" aria-label="交互模式">
          <button
            type="button"
            className={`seg-btn ${interactionMode === 'squish' ? 'is-active' : ''}`}
            onClick={() => setInteractionMode('squish')}
          >
            <Hand size={15} />
            <span>捏一捏</span>
          </button>
          <button
            type="button"
            className={`seg-btn ${interactionMode === 'orbit' ? 'is-active' : ''}`}
            onClick={() => setInteractionMode('orbit')}
          >
            <Orbit size={15} />
            <span>转一转</span>
          </button>
        </div>

        <div className="control-divider" />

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
          className={`dock-action-btn ${isCrustBroken ? 'is-highlight' : ''}`}
          onClick={handleRestore}
        >
          <RotateCcw size={15} />
          <span>{isCrustBroken ? '重新裹壳' : '复原'}</span>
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

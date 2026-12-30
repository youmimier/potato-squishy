import React from 'react';
import { RotateCcw, X } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { TOY_MAP } from '../../data/toys';
import {
  DEFAULT_TOY_MATERIAL_PRESET,
  MATERIAL_PRESETS,
  MATERIAL_PRESET_MAP,
} from '../../data/materialPresets';
import { asmrAudio } from '../../engine/asmrAudioEngine';

/**
 * Clean, lightweight 2x4 Material Picker Popover (`材质`):
 * Tapping any material switches immediately and closes the panel so the player
 * sees the 3D toy transform and can start squishing with zero extra clicks!
 */
export const MaterialPopover: React.FC = () => {
  const materialPanelOpen = useGameStore((s) => s.materialPanelOpen);
  const currentToyId = useGameStore((s) => s.currentToyId);
  const activePresetId = useGameStore(
    (s) => s.materialPresets[s.currentToyId] ?? DEFAULT_TOY_MATERIAL_PRESET[s.currentToyId],
  );
  const selectMaterialPreset = useGameStore((s) => s.selectMaterialPreset);
  const resetCurrentPhysics = useGameStore((s) => s.resetCurrentPhysics);
  const setMaterialPanelOpen = useGameStore((s) => s.setMaterialPanelOpen);

  if (!materialPanelOpen) return null;

  const toy = TOY_MAP[currentToyId];
  const defaultPresetId = DEFAULT_TOY_MATERIAL_PRESET[currentToyId];

  return (
    <div className="popover-card feel-popover material-popover">
      <div className="popover-header">
        <div>
          <span className="popover-title">材质选择 · {toy.name}</span>
        </div>
        <button
          type="button"
          className="mini-close-btn"
          onClick={() => setMaterialPanelOpen(false)}
          aria-label="关闭材质面板"
        >
          <X size={15} />
        </button>
      </div>

      <div className="material-card-grid" role="radiogroup" aria-label="选择捏捏材质">
        {MATERIAL_PRESETS.map((preset) => {
          const active = preset.materialId === activePresetId;
          return (
            <button
              key={preset.materialId}
              type="button"
              role="radio"
              aria-checked={active}
              className={`material-card-btn ${active ? 'is-active' : ''}`}
              onClick={() => {
                if (preset.materialId !== activePresetId) {
                  selectMaterialPreset(preset.materialId);
                  asmrAudio.playUiChime('switch');
                }
                setMaterialPanelOpen(false);
              }}
            >
              <span
                className={`material-card-dot swatch-${preset.uiMeta.swatchPattern}`}
                style={{ background: preset.uiMeta.swatchGradient }}
              />
              <div className="material-card-meta">
                <span className="material-card-name">
                  {preset.name}
                  {preset.uiMeta.badge && (
                    <em className="material-card-badge">{preset.uiMeta.badge}</em>
                  )}
                </span>
                <span className="material-card-tag">{preset.uiMeta.shortTag}</span>
              </div>
            </button>
          );
        })}
      </div>

      {activePresetId !== defaultPresetId && (
        <button
          type="button"
          className="reset-feel-btn"
          onClick={() => {
            resetCurrentPhysics();
            asmrAudio.playUiChime('restore');
            setMaterialPanelOpen(false);
          }}
        >
          <RotateCcw size={13} />
          <span>恢复默认（{MATERIAL_PRESET_MAP[defaultPresetId].name}）</span>
        </button>
      )}
    </div>
  );
};

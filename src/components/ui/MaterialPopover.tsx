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
 * Dedicated Standalone Material Selection Panel (`材质`).
 * Separated cleanly from the physics slider popover so players can switch between
 * 8 rich tactile materials (including crushable `动力流沙 · 可压成沙`) with one tap!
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
  const showToast = useGameStore((s) => s.showToast);

  if (!materialPanelOpen) return null;

  const toy = TOY_MAP[currentToyId];
  const activePreset = MATERIAL_PRESET_MAP[activePresetId];
  const defaultPresetId = DEFAULT_TOY_MATERIAL_PRESET[currentToyId];

  return (
    <div className="popover-card feel-popover material-popover">
      <div className="popover-header">
        <div>
          <span className="popover-title">材质实验室 · {toy.name}</span>
          <p className="popover-subtitle">8 种真实材质（独立视觉、形变与 ASMR 声音）</p>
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
                selectMaterialPreset(preset.materialId);
                asmrAudio.playUiChime('switch');
                setMaterialPanelOpen(false);
                showToast(
                  preset.materialId === 'kinetic-sand'
                    ? '已切换「动力流沙」· 按压揉搓可压成沙堆'
                    : `已切换材质「${preset.name}」`,
                );
              }}
            >
              <span
                className="material-card-dot"
                style={{ background: preset.swatchGradient }}
              />
              <div className="material-card-meta">
                <span className="material-card-name">
                  {preset.name}
                  {preset.badge && <em className="material-card-badge">{preset.badge}</em>}
                </span>
                <span className="material-card-tag">{preset.shortTag}</span>
              </div>
            </button>
          );
        })}
      </div>

      <p className="material-preset-desc">{activePreset.description}</p>

      {activePresetId !== defaultPresetId && (
        <button
          type="button"
          className="reset-feel-btn"
          onClick={() => {
            resetCurrentPhysics();
            asmrAudio.playUiChime('restore');
          }}
        >
          <RotateCcw size={13} />
          <span>恢复「{toy.name}」默认材质（{MATERIAL_PRESET_MAP[defaultPresetId].name}）</span>
        </button>
      )}
    </div>
  );
};

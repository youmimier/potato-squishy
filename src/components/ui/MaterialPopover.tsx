import React from 'react';
import { RotateCcw, Sparkles, Volume2, Layers, X } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { TOY_MAP } from '../../data/toys';
import {
  DEFAULT_TOY_MATERIAL_PRESET,
  MATERIAL_PRESETS,
  MATERIAL_PRESET_MAP,
} from '../../data/materialPresets';
import { asmrAudio } from '../../engine/asmrAudioEngine';

function formatRecoveryLabel(range: [number, number]): string {
  if (range[1] <= 0.7) return '极快回弹';
  if (range[1] <= 1.1) return '中速微弹';
  if (range[1] <= 1.5) return '柔韧缓回';
  if (range[0] >= 2.0) return '定型留痕';
  return '缓慢恢复';
}

/**
 * Material Laboratory Popover (V2.5 Section 8):
 * - 8 distinct material cards with textured visual previews, concise tags, and smooth selection state
 * - Clean detail panel showing Softness / Recovery Speed / Stretchability visual bars,
 *   Surface Texture & Audio Character summaries, and a dynamic Material Experience Tip!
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
  const activePreset = MATERIAL_PRESET_MAP[activePresetId];
  const defaultPresetId = DEFAULT_TOY_MATERIAL_PRESET[currentToyId];
  const cp = activePreset.coreParams;

  const metrics = [
    { label: '柔软度', value: cp.softness },
    { label: '回弹速度', value: cp.recoverySpeed, hint: formatRecoveryLabel(activePreset.recoveryProfile.recoveryDurationSec) },
    { label: '延展性', value: cp.stretchability },
  ];

  return (
    <div className="popover-card feel-popover material-popover">
      <div className="popover-header">
        <div>
          <span className="popover-title">材质实验室 · {toy.name}</span>
          <p className="popover-subtitle">独立微观质感、软体物理与 ASMR 声音体验</p>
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

      {/* 8.1 Material Cards */}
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

      {/* 8.2 Material Details (Clean visual indicators — never an engineering control panel) */}
      <div className="material-detail-card">
        <div className="material-detail-metrics">
          {metrics.map((m) => (
            <div key={m.label} className="material-metric-row">
              <div className="material-metric-head">
                <span>{m.label}</span>
                <span className="material-metric-val">
                  {m.hint ? m.hint : `${Math.round(m.value * 100)}%`}
                </span>
              </div>
              <div className="material-metric-track">
                <div
                  className="material-metric-fill"
                  style={{ width: `${Math.max(8, Math.round(m.value * 100))}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="material-trait-rows">
          <div className="material-trait-row">
            <Layers size={12} className="material-trait-icon" />
            <span className="material-trait-label">表面质感</span>
            <span className="material-trait-text">{activePreset.uiMeta.surfaceTextureSummary}</span>
          </div>
          <div className="material-trait-row">
            <Volume2 size={12} className="material-trait-icon" />
            <span className="material-trait-label">声音特征</span>
            <span className="material-trait-text">{activePreset.uiMeta.audioSummary}</span>
          </div>
        </div>

        {/* 8.3 Dynamic Material Experience Tip */}
        <div className="material-tip-banner">
          <Sparkles size={13} className="material-tip-icon" />
          <span>{activePreset.uiMeta.experienceTip}</span>
        </div>
      </div>

      <div className="material-footer-actions">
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
            <span>恢复默认（{MATERIAL_PRESET_MAP[defaultPresetId].name}）</span>
          </button>
        )}
        <button
          type="button"
          className="material-try-btn"
          onClick={() => setMaterialPanelOpen(false)}
        >
          开始体验
        </button>
      </div>
    </div>
  );
};

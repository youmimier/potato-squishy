import React from 'react';
import { RotateCcw, X } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { TOY_MAP } from '../../data/toys';
import { asmrAudio } from '../../engine/asmrAudioEngine';
import type { ToyPhysicsParams } from '../../types/toy';

interface SliderMeta {
  key: keyof ToyPhysicsParams;
  label: string;
  lowText: string;
  highText: string;
}

const BASE_SLIDERS: SliderMeta[] = [
  { key: 'softness', label: '柔软度', lowText: '紧实', highText: '超软糯' },
  { key: 'elasticity', label: 'Q 弹度', lowText: '绵柔', highText: '弹跳' },
  { key: 'recovery', label: '回弹速度', lowText: '慢回弹', highText: '瞬间复原' },
  { key: 'viscosity', label: '指印留痕', lowText: '干爽', highText: '深陷留痕' },
];

export const FeelSlidersPopover: React.FC = () => {
  const feelPanelOpen = useGameStore((s) => s.feelPanelOpen);
  const currentToyId = useGameStore((s) => s.currentToyId);
  const physics = useGameStore((s) => s.physicsOverrides[s.currentToyId]);
  const updatePhysicsParam = useGameStore((s) => s.updatePhysicsParam);
  const resetCurrentPhysics = useGameStore((s) => s.resetCurrentPhysics);
  const setFeelPanelOpen = useGameStore((s) => s.setFeelPanelOpen);

  if (!feelPanelOpen) return null;

  const toy = TOY_MAP[currentToyId];
  const sliders: SliderMeta[] = toy.hasCrispyShell
    ? [
        ...BASE_SLIDERS,
        { key: 'brittleness', label: '外壳脆度', lowText: '厚实耐捏', highText: '一触即裂' },
      ]
    : BASE_SLIDERS;

  return (
    <div className="popover-card feel-popover">
      <div className="popover-header">
        <div>
          <span className="popover-title">手感微调 · {toy.name}</span>
          <p className="popover-subtitle">实时微调柔软度、弹性与回弹节奏</p>
        </div>
        <button
          type="button"
          className="mini-close-btn"
          onClick={() => setFeelPanelOpen(false)}
          aria-label="关闭手感面板"
        >
          <X size={15} />
        </button>
      </div>

      <div className="feel-sliders-list">
        {sliders.map((s) => (
          <label key={s.key} className="slider-row">
            <div className="slider-label">
              <span>{s.label}</span>
              <span className="slider-value">{Math.round(physics[s.key] * 100)}</span>
            </div>
            <input
              type="range"
              min={0.08}
              max={1}
              step={0.02}
              value={physics[s.key]}
              onChange={(e) => updatePhysicsParam(s.key, Number(e.target.value))}
            />
            <div className="slider-endpoints">
              <span>{s.lowText}</span>
              <span>{s.highText}</span>
            </div>
          </label>
        ))}
      </div>

      <button
        type="button"
        className="reset-feel-btn"
        onClick={() => {
          resetCurrentPhysics();
          asmrAudio.playUiChime('restore');
        }}
      >
        <RotateCcw size={13} />
        <span>恢复「{toy.name}」原厂手感</span>
      </button>
    </div>
  );
};

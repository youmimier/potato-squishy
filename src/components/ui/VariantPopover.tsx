import React from 'react';
import { Check, X } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { TOY_MAP } from '../../data/toys';
import { DEFAULT_VARIANT_ID, getVariantsForToy } from '../../data/variants';
import { asmrAudio } from '../../engine/asmrAudioEngine';

/**
 * 口味实验室：同一套手感与交互，切换不同口味/配色变体。
 * 参考抖音兴趣卡的「草莓黑巧 / 抹茶奶盖 / 莓果白巧」——一套交互，多个变体。
 */
export const VariantPopover: React.FC = () => {
  const variantPanelOpen = useGameStore((s) => s.variantPanelOpen);
  const currentToyId = useGameStore((s) => s.currentToyId);
  const activeVariantId = useGameStore(
    (s) => s.variantByToy[s.currentToyId] ?? DEFAULT_VARIANT_ID[s.currentToyId],
  );
  const selectVariant = useGameStore((s) => s.selectVariant);
  const setVariantPanelOpen = useGameStore((s) => s.setVariantPanelOpen);

  if (!variantPanelOpen) return null;

  const toy = TOY_MAP[currentToyId];
  const variants = getVariantsForToy(currentToyId);

  return (
    <div className="popover-card feel-popover variant-popover">
      <div className="popover-header">
        <div>
          <span className="popover-title">口味实验室 · {toy.name}</span>
          <p className="popover-subtitle">同一套手感，换一种口味</p>
        </div>
        <button
          type="button"
          className="mini-close-btn"
          onClick={() => setVariantPanelOpen(false)}
          aria-label="关闭口味面板"
        >
          <X size={15} />
        </button>
      </div>

      <div className="variant-list">
        {variants.map((v) => {
          const active = v.id === activeVariantId;
          return (
            <button
              key={v.id}
              type="button"
              className={`variant-option ${active ? 'is-active' : ''}`}
              onClick={() => {
                selectVariant(v.id);
                asmrAudio.playUiChime('switch');
                setVariantPanelOpen(false);
              }}
            >
              <span
                className="variant-swatch"
                style={{
                  background: `radial-gradient(circle at 32% 30%, ${v.palette.highlight}, ${v.palette.primary} 62%, ${v.palette.secondary})`,
                }}
              />
              <span className="variant-meta">
                <span className="variant-name">{v.name}</span>
                <span className="variant-tagline">{v.tagline}</span>
              </span>
              {active && <Check size={16} className="variant-check" />}
            </button>
          );
        })}
      </div>
    </div>
  );
};

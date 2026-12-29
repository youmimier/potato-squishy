import React, { useEffect } from 'react';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { SECRET_MAP, getSecretsForToy } from '../../data/secrets';
import { SECRET_KIND_META } from '../../types/secret';
import { TOYS, TOY_MAP } from '../../data/toys';
import { asmrAudio } from '../../engine/asmrAudioEngine';

/**
 * 秘密发现卡片：发现秘密时弹出，展示名称、描述、经验奖励与下一个秘密提示。
 */
export const SecretCard: React.FC = () => {
  const last = useGameStore((s) => s.lastSecretDiscovery);
  const discoveredSecrets = useGameStore((s) => s.discoveredSecrets);
  const clear = useGameStore((s) => s.clearSecretDiscovery);
  const selectToy = useGameStore((s) => s.selectToy);

  useEffect(() => {
    if (!last) return;
    const timer = window.setTimeout(clear, 4200);
    return () => window.clearTimeout(timer);
  }, [last, clear]);

  if (!last) return null;
  const def = SECRET_MAP[last.secretId];
  if (!def) return null;

  const toy = TOY_MAP[def.toyId];
  const meta = SECRET_KIND_META[def.kind];
  const next = getSecretsForToy(def.toyId).find((s) => !discoveredSecrets[s.id]);

  const handleNext = () => {
    const idx = TOYS.findIndex((t) => t.id === def.toyId);
    const nextWithSecrets = TOYS.find(
      (t) =>
        t.id !== def.toyId &&
        getSecretsForToy(t.id).some((s) => !discoveredSecrets[s.id]),
    );
    const nextToy = nextWithSecrets ?? TOYS[(idx + 1) % TOYS.length];
    selectToy(nextToy.id);
    asmrAudio.playUiChime('switch');
  };

  return (
    <div className="secret-card-layer" onClick={clear}>
      <div
        className="secret-card"
        role="status"
        aria-live="polite"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="secret-card-glow" style={{ background: meta.color }} />
        <div className="secret-card-top">
          <span className="secret-kind-badge" style={{ background: meta.color }}>
            {meta.label}
          </span>
          <span className="secret-card-toy">{toy.name} · 秘密发现</span>
          <button
            type="button"
            className="mini-close-btn"
            onClick={clear}
            aria-label="关闭秘密卡片"
          >
            <X size={14} />
          </button>
        </div>

        <h3 className="secret-card-name">{def.name}</h3>
        <p className="secret-card-desc">{def.description}</p>

        <div className="secret-card-reward">
          <Sparkles size={13} />
          <span>+{def.reward.exp} 研究所经验</span>
        </div>

        {next && (
          <div className="secret-card-next">
            <span className="secret-card-next-label">下一个秘密</span>
            <span>{next.hint}</span>
          </div>
        )}

        <div className="secret-card-actions">
          <button type="button" className="secret-card-btn" onClick={clear}>
            继续探索
          </button>
          <button
            type="button"
            className="secret-card-btn is-primary"
            onClick={handleNext}
          >
            下一个
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

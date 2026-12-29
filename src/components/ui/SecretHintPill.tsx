import React from 'react';
import { Lightbulb, LightbulbOff, Sparkles } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { getSecretsForToy } from '../../data/secrets';
import { SECRET_KIND_META } from '../../types/secret';

/**
 * 秘密提示胶囊：显示当前玩具的秘密进度与下一个未发现秘密的提示。
 * 可一键隐藏，保留「纯手感模式」。
 */
export const SecretHintPill: React.FC = () => {
  const currentToyId = useGameStore((s) => s.currentToyId);
  const discoveredSecrets = useGameStore((s) => s.discoveredSecrets);
  const secretHintsEnabled = useGameStore((s) => s.secretHintsEnabled);
  const toggleSecretHints = useGameStore((s) => s.toggleSecretHints);

  const secrets = getSecretsForToy(currentToyId);
  const foundCount = secrets.filter((s) => discoveredSecrets[s.id]).length;
  const nextSecret = secrets.find((s) => !discoveredSecrets[s.id]);
  const progressPct = secrets.length > 0 ? Math.round((foundCount / secrets.length) * 100) : 0;

  return (
    <div
      className={`secret-hint-pill ${secretHintsEnabled ? '' : 'is-muted'}`}
      role="status"
      aria-live="polite"
    >
      <span className="secret-hint-count">
        <Sparkles size={13} />
        秘密 {foundCount}/{secrets.length}
      </span>
      <span className="secret-hint-progress" aria-hidden="true">
        <span className="secret-hint-progress-fill" style={{ width: `${progressPct}%` }} />
      </span>
      <span className="secret-hint-divider" />
      {secretHintsEnabled ? (
        nextSecret ? (
          <span className="secret-hint-text">
            <span
              className="secret-hint-kind"
              style={{ background: SECRET_KIND_META[nextSecret.kind].color }}
            >
              {SECRET_KIND_META[nextSecret.kind].label}
            </span>
            {nextSecret.hint}
          </span>
        ) : (
          <span className="secret-hint-text">本款秘密已全部发现 ✨</span>
        )
      ) : (
        <span className="secret-hint-text">提示已隐藏 · 自由探索</span>
      )}
      <button
        type="button"
        className="secret-hint-toggle"
        onClick={toggleSecretHints}
        aria-label={secretHintsEnabled ? '隐藏秘密提示' : '显示秘密提示'}
        title={secretHintsEnabled ? '隐藏秘密提示' : '显示秘密提示'}
      >
        {secretHintsEnabled ? <Lightbulb size={13} /> : <LightbulbOff size={13} />}
      </button>
    </div>
  );
};

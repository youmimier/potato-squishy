import React from 'react';
import { Check, Heart, Play, Sparkles, X } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { TOYS } from '../../data/toys';
import { SECRETS, TOY_CLUES, getSecretsForToy } from '../../data/secrets';
import { DEFAULT_VARIANT_ID, getVariant, getVariantsForToy } from '../../data/variants';
import { SECRET_KIND_META } from '../../types/secret';
import { asmrAudio } from '../../engine/asmrAudioEngine';
import type { ToyDefinition } from '../../types/toy';

/**
 * Boutique illustrated miniature emblem for each toy inside the display cabinet
 * (avoids spawning multiple WebGL contexts while looking super tactile & refined).
 */
const ToyCabinetArtwork: React.FC<{ toy: ToyDefinition }> = ({ toy }) => {
  if (toy.id === 'roasted-sweet-potato') {
    return (
      <svg viewBox="0 0 140 100" className="cabinet-art-svg" aria-hidden="true">
        <defs>
          <radialGradient id="sp-body" cx="42%" cy="34%" r="65%">
            <stop offset="0%" stopColor="#DE875B" />
            <stop offset="68%" stopColor="#B85A3F" />
            <stop offset="100%" stopColor="#7C3523" />
          </radialGradient>
          <radialGradient id="sp-honey" cx="45%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#FFE6A3" />
            <stop offset="100%" stopColor="#EEAE4F" />
          </radialGradient>
        </defs>
        <ellipse cx="70" cy="82" rx="46" ry="8" fill="rgba(139,92,67,0.14)" />
        <path
          d="M20 56 C22 33, 52 24, 78 26 C104 28, 122 39, 120 56 C118 72, 92 78, 66 77 C40 76, 18 71, 20 56 Z"
          fill="url(#sp-body)"
        />
        <ellipse cx="76" cy="40" rx="22" ry="11" transform="rotate(-8 76 40)" fill="url(#sp-honey)" />
        <ellipse cx="71" cy="36" rx="8" ry="3.2" transform="rotate(-10 71 36)" fill="rgba(255,255,255,0.45)" />
      </svg>
    );
  }

  if (toy.id === 'crispy-sweet-potato') {
    return (
      <svg viewBox="0 0 140 100" className="cabinet-art-svg" aria-hidden="true">
        <defs>
          <radialGradient id="cr-shell" cx="38%" cy="28%" r="68%">
            <stop offset="0%" stopColor="#FFE29E" />
            <stop offset="52%" stopColor="#EAA042" />
            <stop offset="100%" stopColor="#B8621E" />
          </radialGradient>
        </defs>
        <ellipse cx="70" cy="82" rx="48" ry="8" fill="rgba(139,92,67,0.14)" />
        <path
          d="M18 55 C20 31, 50 22, 78 24 C106 26, 124 38, 122 55 C120 73, 94 79, 66 78 C38 77, 16 71, 18 55 Z"
          fill="url(#cr-shell)"
        />
        {/* Crisp stylized caramel crack lines */}
        <path
          d="M66 34 L73 46 L86 42 M73 46 L68 58 L56 62 M73 46 L84 57"
          stroke="#FFF7E2"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          opacity="0.88"
        />
        <path
          d="M66 34 L73 46 L86 42 M73 46 L68 58 L56 62 M73 46 L84 57"
          stroke="#8D3F14"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <ellipse cx="52" cy="36" rx="14" ry="4.5" transform="rotate(-14 52 36)" fill="rgba(255,255,255,0.52)" />
      </svg>
    );
  }

  if (toy.id === 'purple-yam-cream') {
    return (
      <svg viewBox="0 0 140 100" className="cabinet-art-svg" aria-hidden="true">
        <defs>
          <linearGradient id="py-base" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFF6EC" />
            <stop offset="46%" stopColor="#CBB1E8" />
            <stop offset="100%" stopColor="#8E6AB8" />
          </linearGradient>
        </defs>
        <ellipse cx="70" cy="84" rx="40" ry="7" fill="rgba(120,84,155,0.14)" />
        <path
          d="M32 64 C32 45, 48 36, 56 26 C64 17, 74 14, 79 18 C75 23, 84 28, 92 38 C102 48, 108 56, 108 64 C108 77, 92 82, 70 82 C48 82, 32 77, 32 64 Z"
          fill="url(#py-base)"
        />
        <path
          d="M42 58 Q70 46 98 58 M48 45 Q70 35 91 45"
          stroke="rgba(255,250,244,0.68)"
          strokeWidth="3.2"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="56" cy="50" r="2.6" fill="#FFF8EE" />
        <circle cx="84" cy="48" r="2.3" fill="#F8D8E0" />
        <circle cx="71" cy="36" r="2.2" fill="#F7E3B5" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 140 100" className="cabinet-art-svg" aria-hidden="true">
      <defs>
        <radialGradient id="pj-body" cx="44%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#FFF7F4" />
          <stop offset="45%" stopColor="#FAC0BE" />
          <stop offset="100%" stopColor="#EE8792" />
        </radialGradient>
      </defs>
      <ellipse cx="70" cy="84" rx="38" ry="7" fill="rgba(220,120,130,0.15)" />
      <path
        d="M70 18 C82 22, 106 34, 106 57 C106 74, 90 83, 70 82 C50 83, 34 74, 34 57 C34 34, 58 22, 70 18 Z"
        fill="url(#pj-body)"
      />
      <path d="M70 22 C66 40, 67 60, 70 79" stroke="rgba(235,112,128,0.34)" strokeWidth="2.4" fill="none" />
      <ellipse cx="55" cy="40" rx="8" ry="14" transform="rotate(-18 55 40)" fill="rgba(255,255,255,0.52)" />
      <ellipse cx="79" cy="18" rx="9" ry="4" transform="rotate(-24 79 18)" fill="#9AD29E" />
      <ellipse cx="62" cy="19" rx="7" ry="3.2" transform="rotate(24 62 19)" fill="#AFDEA9" />
    </svg>
  );
};

export const ToyCabinetModal: React.FC = () => {
  const cabinetOpen = useGameStore((s) => s.cabinetOpen);
  const currentToyId = useGameStore((s) => s.currentToyId);
  const collection = useGameStore((s) => s.collection);
  const discoveredSecrets = useGameStore((s) => s.discoveredSecrets);
  const variantByToy = useGameStore((s) => s.variantByToy);
  const triedVariants = useGameStore((s) => s.triedVariants);

  const setCabinetOpen = useGameStore((s) => s.setCabinetOpen);
  const selectToy = useGameStore((s) => s.selectToy);
  const toggleCollect = useGameStore((s) => s.toggleCollect);
  const selectVariantForToy = useGameStore((s) => s.selectVariantForToy);

  if (!cabinetOpen) return null;

  const collectedCount = TOYS.filter((t) => collection[t.id].collected).length;
  const totalSquishes = TOYS.reduce((sum, t) => sum + collection[t.id].squishCount, 0);
  const discoveredCount = SECRETS.filter((s) => discoveredSecrets[s.id]).length;
  const totalVariants = TOYS.reduce((sum, t) => sum + getVariantsForToy(t.id).length, 0);
  const triedCount = TOYS.reduce(
    (sum, t) =>
      sum +
      getVariantsForToy(t.id).filter((v) => Boolean(triedVariants[`${t.id}:${v.id}`])).length,
    0,
  );

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="红薯捏捏玩具陈列柜"
      onClick={() => setCabinetOpen(false)}
    >
      <div className="cabinet-modal" onClick={(e) => e.stopPropagation()}>
        <div className="cabinet-header">
          <div>
            <span className="cabinet-kicker">SWEET POTATO CLUB · DISPLAY SHELF</span>
            <h2 className="cabinet-title">红薯玩具陈列柜</h2>
          </div>

          <div className="cabinet-stats-bar">
            <div className="stat-chip">
              <span className="stat-val">
                {collectedCount}/{TOYS.length}
              </span>
              <span className="stat-lbl">已收藏</span>
            </div>
            <div className="stat-chip">
              <span className="stat-val">{totalSquishes}</span>
              <span className="stat-lbl">累计捏压</span>
            </div>
            <div className="stat-chip stat-chip-secret">
              <span className="stat-val">
                {discoveredCount}/{SECRETS.length}
              </span>
              <span className="stat-lbl">已发现秘密</span>
            </div>
            <div className="stat-chip stat-chip-variant">
              <span className="stat-val">
                {triedCount}/{totalVariants}
              </span>
              <span className="stat-lbl">已体验口味</span>
            </div>
            <button
              type="button"
              className="mini-close-btn"
              onClick={() => setCabinetOpen(false)}
              aria-label="关闭玩具柜"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="cabinet-shelf-grid">
          {TOYS.map((toy) => {
            const rec = collection[toy.id];
            const isPlaying = currentToyId === toy.id;
            const variants = getVariantsForToy(toy.id);
            const activeVariant = getVariant(
              toy.id,
              variantByToy[toy.id] ?? DEFAULT_VARIANT_ID[toy.id],
            );
            const triedForToy = variants.filter(
              (v) => Boolean(triedVariants[`${toy.id}:${v.id}`]) || v.id === activeVariant.id,
            ).length;
            const artFilter =
              activeVariant.hueShift === 0 &&
              activeVariant.saturation === 1 &&
              activeVariant.lightness === 1
                ? undefined
                : `hue-rotate(${activeVariant.hueShift}deg) saturate(${activeVariant.saturation}) brightness(${activeVariant.lightness})`;
            return (
              <article
                key={toy.id}
                className={`shelf-card ${isPlaying ? 'is-playing' : ''}`}
              >
                <div
                  className="shelf-display-box"
                  style={{
                    background: `radial-gradient(circle at 50% 35%, ${activeVariant.palette.studioBgTop}, ${activeVariant.palette.studioBgBottom})`,
                  }}
                >
                  <span className="rarity-badge">{toy.rarity}</span>

                  <button
                    type="button"
                    className={`shelf-heart-btn ${rec.collected ? 'is-collected' : ''}`}
                    onClick={() => {
                      toggleCollect(toy.id);
                      asmrAudio.playUiChime('collect');
                    }}
                    aria-label={rec.collected ? '取消收藏' : '收藏'}
                  >
                    <Heart size={15} fill={rec.collected ? 'currentColor' : 'none'} />
                  </button>

                  <div className="shelf-art-wrap" style={{ filter: artFilter }}>
                    <ToyCabinetArtwork toy={toy} />
                  </div>

                  <div className="shelf-ledge" />
                </div>

                <div className="shelf-card-body">
                  <div className="shelf-title-row">
                    <div>
                      <h3>{toy.name}</h3>
                      <span className="shelf-series">{toy.series}</span>
                    </div>
                    <span className="shelf-material-pill">{toy.materialLabel}</span>
                  </div>

                  <p className="shelf-desc">{toy.description}</p>

                  <div className="shelf-tags">
                    {toy.feelTags.map((tag) => (
                      <span key={tag} className="feel-tag">
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* V2.2 口味图鉴：同一套手感，3 个口味变体 */}
                  <div className="shelf-variants">
                    <div className="shelf-variants-head">
                      <span className="shelf-variants-title">
                        口味 {triedForToy}/{variants.length}
                      </span>
                      <span className="shelf-variant-active">
                        {activeVariant.name} · {activeVariant.tagline}
                      </span>
                    </div>
                    <div className="shelf-variant-row">
                      {variants.map((v) => {
                        const isActive = v.id === activeVariant.id;
                        const isTried =
                          Boolean(triedVariants[`${toy.id}:${v.id}`]) || isActive;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            className={`shelf-variant-btn ${isActive ? 'is-active' : ''} ${
                              isTried ? 'is-tried' : ''
                            }`}
                            onClick={() => {
                              selectVariantForToy(toy.id, v.id);
                              asmrAudio.playUiChime('switch');
                            }}
                            title={`${v.name} · ${v.tagline}`}
                          >
                            <span
                              className="shelf-variant-swatch"
                              style={{
                                background: `radial-gradient(circle at 32% 30%, ${v.palette.highlight}, ${v.palette.primary} 62%, ${v.palette.secondary})`,
                              }}
                            />
                            <span className="shelf-variant-name">{v.name}</span>
                            {isActive && <Check size={12} className="shelf-variant-check" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* V2 秘密图鉴 */}
                  {(() => {
                    const secrets = getSecretsForToy(toy.id);
                    const found = secrets.filter((s) => discoveredSecrets[s.id]).length;
                    return (
                      <div className="shelf-secrets">
                        <div className="shelf-secrets-head">
                          <span className="shelf-secrets-title">
                            秘密 {found}/{secrets.length}
                          </span>
                          <span className="shelf-clue">
                            线索：{TOY_CLUES[toy.id].text}
                          </span>
                        </div>
                        <ul className="shelf-secret-list">
                          {secrets.map((s) => {
                            const isFound = Boolean(discoveredSecrets[s.id]);
                            const meta = SECRET_KIND_META[s.kind];
                            return (
                              <li
                                key={s.id}
                                className={`shelf-secret-row ${isFound ? 'is-found' : ''}`}
                              >
                                <span
                                  className="secret-kind-dot"
                                  style={{
                                    background: isFound ? meta.color : 'rgba(139,92,67,0.16)',
                                  }}
                                >
                                  {meta.label}
                                </span>
                                <span className="shelf-secret-name">
                                  {isFound ? s.name : '？？？'}
                                </span>
                                <span className="shelf-secret-hint">
                                  {isFound ? s.description : s.hint}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    );
                  })()}

                  <div className="shelf-footer">
                    <span className="shelf-usage">
                      已捏 {rec.squishCount} 次
                      {toy.hasCrispyShell && rec.shardCrushCount > 0
                        ? ` · 碾碎 ${rec.shardCrushCount} 片`
                        : ''}
                    </span>

                    <button
                      type="button"
                      className={`shelf-play-btn ${isPlaying ? 'is-current' : ''}`}
                      onClick={() => {
                        selectToy(toy.id);
                        asmrAudio.playUiChime('switch');
                      }}
                    >
                      {isPlaying ? (
                        <>
                          <Sparkles size={14} />
                          <span>正在把玩</span>
                        </>
                      ) : (
                        <>
                          <Play size={13} fill="currentColor" />
                          <span>立即试玩</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};

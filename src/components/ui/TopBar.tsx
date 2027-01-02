import React from 'react';
import {
  Heart,
  LayoutGrid,
  Settings2,
  Volume2,
  VolumeX,
  Music,
  Vibrate,
} from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { TOYS, TOY_MAP } from '../../data/toys';
import { DEFAULT_TOY_MATERIAL_PRESET, MATERIAL_PRESET_MAP } from '../../data/materialPresets';
import { DEFAULT_VARIANT_ID, getVariant } from '../../data/variants';
import { asmrAudio } from '../../engine/asmrAudioEngine';

export const TopBar: React.FC = () => {
  const currentToyId = useGameStore((s) => s.currentToyId);
  const collection = useGameStore((s) => s.collection);
  const muted = useGameStore((s) => s.muted);
  const sfxVolume = useGameStore((s) => s.sfxVolume);
  const ambienceEnabled = useGameStore((s) => s.ambienceEnabled);
  const hapticsEnabled = useGameStore((s) => s.hapticsEnabled);
  const settingsOpen = useGameStore((s) => s.settingsOpen);

  const toggleCollect = useGameStore((s) => s.toggleCollect);
  const toggleMuted = useGameStore((s) => s.toggleMuted);
  const setSfxVolume = useGameStore((s) => s.setSfxVolume);
  const toggleAmbience = useGameStore((s) => s.toggleAmbience);
  const toggleHaptics = useGameStore((s) => s.toggleHaptics);
  const setCabinetOpen = useGameStore((s) => s.setCabinetOpen);
  const setSettingsOpen = useGameStore((s) => s.setSettingsOpen);

  const toy = TOY_MAP[currentToyId];
  const variantId = useGameStore(
    (s) => s.variantByToy[s.currentToyId] ?? DEFAULT_VARIANT_ID[s.currentToyId],
  );
  const variant = getVariant(currentToyId, variantId);
  const activePresetId = useGameStore(
    (s) => s.materialPresets[s.currentToyId] ?? DEFAULT_TOY_MATERIAL_PRESET[s.currentToyId],
  );
  const activeTag =
    activePresetId !== DEFAULT_TOY_MATERIAL_PRESET[currentToyId]
      ? `${MATERIAL_PRESET_MAP[activePresetId].name} · ${MATERIAL_PRESET_MAP[activePresetId].uiMeta.shortTag.split('·')[1]?.trim() ?? ''}`
      : toy.materialLabel;
  const record = collection[currentToyId];
  const collectedCount = TOYS.filter((t) => collection[t.id].collected).length;

  const handleToggleCollect = () => {
    toggleCollect(currentToyId);
    asmrAudio.playUiChime('collect');
  };

  return (
    <header className="top-bar">
      {/* Brand Logo */}
      <div className="brand-pill" aria-label="Sweet Potato Club">
        <span
          className="brand-dot"
          style={{
            background: `linear-gradient(135deg, ${variant.palette.highlight}, ${variant.palette.primary})`,
          }}
        />
        <div className="brand-text">
          <span className="brand-title">红薯捏捏研究所</span>
          <span className="brand-sub">SWEET POTATO CLUB</span>
        </div>
      </div>

      {/* Active Toy Title (synced with active flavor variant!) & Favorite */}
      <div className="toy-header-pill">
        <div className="toy-header-meta">
          <h1 className="toy-header-name">{variant.name}</h1>
          <span className="toy-header-tag">{activeTag}</span>
        </div>
        <button
          type="button"
          className={`icon-circle-btn ${record.collected ? 'is-collected' : ''}`}
          onClick={handleToggleCollect}
          aria-label={record.collected ? '取消收藏' : '收藏玩具'}
          title={record.collected ? '已收藏' : '加入收藏'}
        >
          <Heart
            size={16}
            fill={record.collected ? 'currentColor' : 'none'}
            strokeWidth={2.1}
          />
        </button>
      </div>

      {/* Right Utilities: Collection Count, Mute, Audio Settings */}
      <div className="top-actions">
        <button
          type="button"
          className="glass-pill-btn collection-badge-btn"
          onClick={() => setCabinetOpen(true)}
          title="打开玩具柜"
        >
          <LayoutGrid size={15} />
          <span>
            {collectedCount}/{TOYS.length}
          </span>
        </button>

        <button
          type="button"
          className="icon-glass-btn"
          onClick={toggleMuted}
          aria-label={muted ? '取消静音' : '静音'}
          title={muted ? '取消静音' : '静音'}
        >
          {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
        </button>

        <div className="settings-anchor">
          <button
            type="button"
            className={`icon-glass-btn ${settingsOpen ? 'is-active' : ''}`}
            onClick={() => setSettingsOpen(!settingsOpen)}
            aria-label="音频设置"
            title="音频与环境设置"
          >
            <Settings2 size={17} />
          </button>

          {settingsOpen && (
            <div className="popover-card settings-popover">
              <div className="popover-header">
                <span>ASMR 声音设置</span>
              </div>

              <label className="slider-row">
                <div className="slider-label">
                  <span>触感音效音量</span>
                  <span>{Math.round(sfxVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={sfxVolume}
                  onChange={(e) => setSfxVolume(Number(e.target.value))}
                />
              </label>

              <button
                type="button"
                className={`ambience-toggle ${ambienceEnabled ? 'is-on' : ''}`}
                onClick={toggleAmbience}
              >
                <span className="ambience-toggle-left">
                  <Music size={15} />
                  <span>治愈工坊背景和声</span>
                </span>
                <span className="toggle-pill">{ambienceEnabled ? '开启' : '关闭'}</span>
              </button>

              <button
                type="button"
                className={`ambience-toggle ${hapticsEnabled ? 'is-on' : ''}`}
                onClick={toggleHaptics}
              >
                <span className="ambience-toggle-left">
                  <Vibrate size={15} />
                  <span>触感震动反馈</span>
                </span>
                <span className="toggle-pill">{hapticsEnabled ? '开启' : '关闭'}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

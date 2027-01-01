import { TOYS, TOY_MAP } from '../data/toys';
import {
  DEFAULT_TOY_MATERIAL_PRESET,
  MATERIAL_PRESETS,
  MATERIAL_PRESET_MAP,
} from '../data/materialPresets';
import { DEFAULT_VARIANT_ID, getVariant, getVariantsForToy } from '../data/variants';
import { useGameStore } from '../store/useGameStore';
import { asmrAudio } from '../engine/asmrAudioEngine';
import type { DouyinPlatformBridge } from './platformBridge';
import type { ToyPhysicsParams } from '../types/toy';

interface HitZone {
  x: number;
  y: number;
  w: number;
  h: number;
  onTap: () => void;
}

interface SliderZone {
  x: number;
  y: number;
  w: number;
  h: number;
  key: keyof ToyPhysicsParams;
}

type ActivePopover = 'none' | 'material' | 'variant' | 'feel';

const FONT_FAMILY = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif';

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let end = text.length;
  while (end > 1 && ctx.measureText(`${text.slice(0, end)}…`).width > maxWidth) {
    end -= 1;
  }
  return `${text.slice(0, end)}…`;
}

function drawSpeakerIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  muted: boolean,
  color: string,
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.65;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Speaker body
  ctx.beginPath();
  ctx.moveTo(cx - 6.5, cy - 2.6);
  ctx.lineTo(cx - 3.2, cy - 2.6);
  ctx.lineTo(cx + 0.8, cy - 5.6);
  ctx.lineTo(cx + 0.8, cy + 5.6);
  ctx.lineTo(cx - 3.2, cy + 2.6);
  ctx.lineTo(cx - 6.5, cy + 2.6);
  ctx.closePath();
  ctx.fill();

  if (muted) {
    ctx.beginPath();
    ctx.moveTo(cx + 3.2, cy - 2.8);
    ctx.lineTo(cx + 7.4, cy + 2.8);
    ctx.moveTo(cx + 7.4, cy - 2.8);
    ctx.lineTo(cx + 3.2, cy + 2.8);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(cx + 1.6, cy, 3.2, -Math.PI * 0.34, Math.PI * 0.34);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 1.6, cy, 5.8, -Math.PI * 0.34, Math.PI * 0.34);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Boutique Warm-Cream Glassmorphic 2D Canvas HUD for Douyin Mini Game.
 * Drawn onto a single offscreen 2D Canvas and uploaded to WebGL only when UI state changes!
 * Respects Douyin's top-right capsule safe area (`getMenuButtonBoundingClientRect`),
 * includes CADPA 8+ age rating badge, 拍抖音 screen-recorder button, and tap-outside dismiss.
 */
export class MinigameHud {
  public readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private width: number;
  private height: number;
  private dpr: number;

  private hitZones: HitZone[] = [];
  private sliderZones: SliderZone[] = [];
  private popoverRect: { x: number; y: number; w: number; h: number } | null = null;
  private activePopover: ActivePopover = 'none';
  private draggingSlider: SliderZone | null = null;
  private draggingSliderTouchId: number | null = null;
  private onDirty: () => void;

  constructor(
    private readonly platform: DouyinPlatformBridge,
    onDirty: () => void,
  ) {
    this.onDirty = onDirty;
    this.width = platform.layout.width;
    this.height = platform.layout.height;
    this.dpr = Math.min(2, platform.layout.dpr);

    this.canvas = document.createElement('canvas');
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx = this.canvas.getContext('2d')!;
    this.render();
  }

  public resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
    this.canvas.width = Math.round(width * this.dpr);
    this.canvas.height = Math.round(height * this.dpr);
    this.render();
  }

  public isPopoverOpen(): boolean {
    return this.activePopover !== 'none';
  }

  public openPopover(pop: ActivePopover): void {
    this.activePopover = pop;
    this.render();
  }

  /**
   * Returns true if the touch was consumed by HUD (button, slider, or tap-outside popover dismiss).
   */
  public handleTouchStart(x: number, y: number, id: number): boolean {
    // 1. Check active feel sliders first for smooth dragging
    for (const sl of this.sliderZones) {
      if (x >= sl.x - 10 && x <= sl.x + sl.w + 10 && y >= sl.y - 12 && y <= sl.y + sl.h + 12) {
        this.draggingSlider = sl;
        this.draggingSliderTouchId = id;
        this.applySliderX(sl, x);
        return true;
      }
    }

    // 2. Check hit zones in reverse draw order (popovers on top!)
    for (let i = this.hitZones.length - 1; i >= 0; i--) {
      const z = this.hitZones[i];
      if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) {
        z.onTap();
        this.render();
        return true;
      }
    }

    // 3. Tap outside open popover dismisses it cleanly
    if (this.activePopover !== 'none' && this.popoverRect) {
      const r = this.popoverRect;
      const inside = x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
      if (!inside) {
        this.activePopover = 'none';
        this.render();
        return true;
      }
      return true;
    }

    return false;
  }

  public handleTouchMove(x: number, _y: number, id: number): boolean {
    if (this.draggingSlider && this.draggingSliderTouchId === id) {
      this.applySliderX(this.draggingSlider, x);
      return true;
    }
    return false;
  }

  public handleTouchEnd(id: number): boolean {
    if (this.draggingSlider && this.draggingSliderTouchId === id) {
      this.draggingSlider = null;
      this.draggingSliderTouchId = null;
      return true;
    }
    return false;
  }

  private applySliderX(sl: SliderZone, x: number): void {
    const t = Math.max(0.08, Math.min(1, (x - sl.x) / Math.max(1, sl.w)));
    useGameStore.getState().updatePhysicsParam(sl.key, Math.round(t * 50) / 50);
    this.render();
  }

  public render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const layout = this.platform.layout;
    const state = useGameStore.getState();
    const toy = TOY_MAP[state.currentToyId];
    const presetId =
      state.materialPresets[state.currentToyId] ?? DEFAULT_TOY_MATERIAL_PRESET[state.currentToyId];
    const preset = MATERIAL_PRESET_MAP[presetId];

    this.hitZones = [];
    this.sliderZones = [];
    this.popoverRect = null;

    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Dim non-essential chrome softly while actively squishing (matches Web focus mode!)
    const chromeAlpha = state.isActivelyPlaying && this.activePopover === 'none' ? 0.3 : 1.0;
    ctx.globalAlpha = chromeAlpha;

    // ==================== 1. Top Safe Bar (Respects Douyin Capsule!) ====================
    const topY = layout.topBarY;
    const barH = Math.max(36, layout.topBarHeight);
    const padX = 12;
    const availRight = w - layout.capsuleReserveRight;

    // Compact action circles right next to capsule: Mute + Record Video
    const btnSize = 34;
    const recBtnW = this.platform.recordState === 'recording' ? 76 : 66;
    const recX = Math.max(padX + 150, availRight - recBtnW);
    const muteX = recX - btnSize - 6;
    const pillW = Math.max(120, muteX - padX - 8);

    // Left Toy Header Pill
    this.drawGlassPill(ctx, padX, topY, pillW, barH, barH / 2);

    // Toy swatch dot
    const dotR = 9;
    const dotGrad = ctx.createRadialGradient(
      padX + 16,
      topY + barH / 2 - 2,
      1,
      padX + 18,
      topY + barH / 2,
      dotR,
    );
    dotGrad.addColorStop(0, toy.palette.highlight);
    dotGrad.addColorStop(0.65, toy.palette.primary);
    dotGrad.addColorStop(1, toy.palette.secondary);
    ctx.fillStyle = dotGrad;
    ctx.beginPath();
    ctx.arc(padX + 18, topY + barH / 2, dotR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#4B2E1E';
    ctx.font = `700 13px ${FONT_FAMILY}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(toy.name, padX + 33, topY + barH / 2 - 6);

    ctx.fillStyle = '#8F6A52';
    ctx.font = `600 9.5px ${FONT_FAMILY}`;
    const subTag = `${preset.name} · ${preset.uiMeta.shortTag.split('·')[0].trim()}`;
    ctx.fillText(fitText(ctx, subTag, Math.max(48, pillW - 66)), padX + 33, topY + barH / 2 + 8);

    // Favorite Heart inside right edge of toy pill
    const heartX = padX + pillW - 18;
    const isCollected = state.collection[state.currentToyId].collected;
    ctx.fillStyle = isCollected ? '#E05D6F' : '#B7937B';
    ctx.font = `700 14px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.fillText(isCollected ? '♥' : '♡', heartX, topY + barH / 2 + 1);
    this.hitZones.push({
      x: padX + pillW - 34,
      y: topY,
      w: 34,
      h: barH,
      onTap: () => {
        useGameStore.getState().toggleCollect();
        asmrAudio.playUiChime('collect');
      },
    });

    // Mute Circle Button (crisp vector speaker icon for iOS/Android/Desktop parity)
    const cyTop = topY + (barH - btnSize) / 2;
    this.drawGlassPill(ctx, muteX, cyTop, btnSize, btnSize, btnSize / 2, state.muted);
    drawSpeakerIcon(
      ctx,
      muteX + btnSize / 2,
      cyTop + btnSize / 2,
      state.muted,
      state.muted ? '#B06A2C' : '#5D3C2A',
    );
    this.hitZones.push({
      x: muteX,
      y: cyTop,
      w: btnSize,
      h: btnSize,
      onTap: () => {
        useGameStore.getState().toggleMuted();
      },
    });

    // Douyin Native Screen Record Button (`拍视频` / `● 00:xx`)
    const isRec = this.platform.recordState === 'recording';
    this.drawGlassPill(ctx, recX, cyTop, recBtnW, btnSize, btnSize / 2, isRec, isRec ? '#FFE4E6' : undefined);
    ctx.fillStyle = isRec ? '#DC2626' : '#C2592B';
    ctx.beginPath();
    ctx.arc(recX + 14, cyTop + btnSize / 2, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isRec ? '#B91C1C' : '#5D3C2A';
    ctx.font = `700 11px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    const recLabel = isRec
      ? `00:${String(this.platform.recordElapsedSec).padStart(2, '0')}`
      : '拍抖音';
    ctx.fillText(recLabel, recX + 23, cyTop + btnSize / 2 + 1);
    this.hitZones.push({
      x: recX,
      y: cyTop,
      w: recBtnW,
      h: btnSize,
      onTap: () => {
        this.platform.toggleRecording();
      },
    });

    // Subtle CADPA 8+ Compliance Badge + Optional Sidebar Revisit Chip below top bar
    const subRowY = topY + barH + 8;
    ctx.save();
    roundRectPath(ctx, padX, subRowY, 44, 18, 5);
    ctx.fillStyle = 'rgba(255, 250, 244, 0.72)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(72, 165, 108, 0.55)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#2F7D4E';
    ctx.font = `800 9.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.fillText('CADPA 8+', padX + 22, subRowY + 9.5);
    ctx.restore();

    if (this.platform.sidebarAvailable && !this.platform.launchedFromSidebar) {
      const sbX = padX + 52;
      this.drawGlassPill(ctx, sbX, subRowY - 2, 74, 22, 11);
      ctx.fillStyle = '#8B5C43';
      ctx.font = `700 10px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.fillText('侧边栏复访', sbX + 37, subRowY + 9.5);
      this.hitZones.push({
        x: sbX,
        y: subRowY - 2,
        w: 74,
        h: 22,
        onTap: () => this.platform.openSidebarRevisit(),
      });
    }

    // ==================== 2. Bottom Dock (4-Toy Strip + 6-Button Bar) ====================
    const dockBottom = h - layout.bottomSafePad;
    const actionBarH = 44;
    const actionBarY = dockBottom - actionBarH;
    const actionBarW = Math.min(w - 20, 392);
    const actionBarX = (w - actionBarW) / 2;

    const toyStripH = 34;
    const toyStripY = actionBarY - toyStripH - 8;
    const toyStripW = Math.min(w - 20, 392);
    const toyStripX = (w - toyStripW) / 2;

    // Row 1: 4-Toy Switcher Strip
    const chipGap = 5;
    const chipW = (toyStripW - chipGap * 3) / 4;
    TOYS.forEach((t, idx) => {
      const cx = toyStripX + idx * (chipW + chipGap);
      const active = t.id === state.currentToyId;
      this.drawGlassPill(ctx, cx, toyStripY, chipW, toyStripH, 17, active);

      const sr = 6;
      const g = ctx.createRadialGradient(cx + 12, toyStripY + toyStripH / 2 - 1, 1, cx + 13, toyStripY + toyStripH / 2, sr);
      g.addColorStop(0, t.palette.highlight);
      g.addColorStop(0.7, t.palette.primary);
      g.addColorStop(1, t.palette.secondary);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx + 13, toyStripY + toyStripH / 2, sr, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = active ? '#4A2B18' : '#7D5A44';
      ctx.font = `${active ? 700 : 600} 10.5px ${FONT_FAMILY}`;
      ctx.textAlign = 'left';
      const shortName = t.name.replace('原味', '');
      ctx.fillText(shortName, cx + 23, toyStripY + toyStripH / 2 + 1);

      this.hitZones.push({
        x: cx,
        y: toyStripY,
        w: chipW,
        h: toyStripH,
        onTap: () => {
          if (state.currentToyId !== t.id) {
            useGameStore.getState().selectToy(t.id);
            asmrAudio.playUiChime('switch');
            this.activePopover = 'none';
          }
        },
      });
    });

    // Row 2: 6-Button Action Bar
    this.drawGlassPill(ctx, actionBarX, actionBarY, actionBarW, actionBarH, 22);
    const isOrbit = state.interactionMode === 'orbit';
    const isCrustBroken = state.currentToyId === 'crispy-sweet-potato' && state.crustPhase !== 'intact';
    const actions: Array<{ label: string; active: boolean; highlight?: boolean; onTap: () => void }> = [
      {
        label: state.bagged ? '拆袋' : '套袋',
        active: state.bagged,
        onTap: () => {
          useGameStore.getState().toggleBagged();
          asmrAudio.playPlasticCrinkle(0.72);
        },
      },
      {
        label: isCrustBroken ? '裹壳' : '重捏',
        active: false,
        highlight: isCrustBroken || presetId === 'kinetic-sand',
        onTap: () => {
          useGameStore.getState().triggerRestore();
          asmrAudio.playUiChime('restore');
        },
      },
      {
        label: '材质',
        active: this.activePopover === 'material',
        onTap: () => {
          this.activePopover = this.activePopover === 'material' ? 'none' : 'material';
        },
      },
      {
        label: '口味',
        active: this.activePopover === 'variant',
        onTap: () => {
          this.activePopover = this.activePopover === 'variant' ? 'none' : 'variant';
        },
      },
      {
        label: '手感',
        active: this.activePopover === 'feel',
        onTap: () => {
          this.activePopover = this.activePopover === 'feel' ? 'none' : 'feel';
        },
      },
      {
        label: isOrbit ? '捏捏' : '旋转',
        active: isOrbit,
        onTap: () => {
          useGameStore.getState().setInteractionMode(isOrbit ? 'squish' : 'orbit');
        },
      },
    ];

    const actPad = 5;
    const actBtnW = (actionBarW - actPad * 2) / actions.length;
    actions.forEach((act, idx) => {
      const bx = actionBarX + actPad + idx * actBtnW;
      const by = actionBarY + 5;
      const bh = actionBarH - 10;
      if (act.active || act.highlight) {
        roundRectPath(ctx, bx + 1, by, actBtnW - 2, bh, 17);
        ctx.fillStyle = act.active ? 'rgba(244, 224, 184, 0.72)' : 'rgba(232, 155, 72, 0.22)';
        ctx.fill();
      }
      ctx.fillStyle = act.active ? '#4A2B18' : act.highlight ? '#B65A1A' : '#6B4834';
      ctx.font = `${act.active || act.highlight ? 700 : 600} 12px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.fillText(act.label, bx + actBtnW / 2, by + bh / 2 + 1);
      this.hitZones.push({ x: bx, y: actionBarY, w: actBtnW, h: actionBarH, onTap: act.onTap });
    });

    // ==================== 3. Active Popover (Material Lab / Variant / Feel) ====================
    ctx.globalAlpha = 1.0;
    if (this.activePopover === 'material') {
      this.drawMaterialPopover(ctx, w, toyStripY - 10, presetId);
    } else if (this.activePopover === 'variant') {
      this.drawVariantPopover(ctx, w, toyStripY - 10);
    } else if (this.activePopover === 'feel') {
      this.drawFeelPopover(ctx, w, toyStripY - 10);
    }

    ctx.restore();
    this.onDirty();
  }

  private drawMaterialPopover(
    ctx: CanvasRenderingContext2D,
    screenW: number,
    bottomY: number,
    activePresetId: string,
  ): void {
    const pw = Math.min(screenW - 22, 372);
    const ph = 336;
    const px = (screenW - pw) / 2;
    const py = Math.max(88, bottomY - ph);
    this.popoverRect = { x: px, y: py, w: pw, h: ph };

    this.drawGlassPill(ctx, px, py, pw, ph, 20, false, 'rgba(255, 250, 244, 0.94)');

    ctx.fillStyle = '#4A2B18';
    ctx.font = `700 13.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    ctx.fillText('材质实验室 · 8 种真实触感', px + 14, py + 22);

    // Close button
    ctx.fillStyle = '#8F6A52';
    ctx.font = `700 14px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.fillText('✕', px + pw - 20, py + 22);
    this.hitZones.push({
      x: px + pw - 36,
      y: py + 6,
      w: 32,
      h: 32,
      onTap: () => {
        this.activePopover = 'none';
      },
    });

    // 2 x 4 Material Cards
    const gridX = px + 12;
    const gridY = py + 38;
    const gap = 6;
    const cardW = (pw - 24 - gap) / 2;
    const cardH = 44;

    MATERIAL_PRESETS.forEach((p, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = gridX + col * (cardW + gap);
      const cy = gridY + row * (cardH + gap);
      const isAct = p.materialId === activePresetId;

      roundRectPath(ctx, cx, cy, cardW, cardH, 12);
      ctx.fillStyle = isAct ? 'rgba(244, 224, 184, 0.62)' : 'rgba(255, 255, 255, 0.72)';
      ctx.fill();
      ctx.strokeStyle = isAct ? 'rgba(209, 134, 72, 0.9)' : 'rgba(139, 92, 67, 0.14)';
      ctx.lineWidth = isAct ? 1.5 : 1;
      ctx.stroke();

      // Swatch dot
      ctx.fillStyle = p.visualProfile.surfaceTint;
      ctx.beginPath();
      ctx.arc(cx + 16, cy + cardH / 2, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(139, 92, 67, 0.25)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#4A2B18';
      ctx.font = `700 11.5px ${FONT_FAMILY}`;
      ctx.textAlign = 'left';
      ctx.fillText(p.name, cx + 31, cy + 16);

      ctx.fillStyle = '#8F6A52';
      ctx.font = `500 9px ${FONT_FAMILY}`;
      ctx.fillText(fitText(ctx, p.uiMeta.shortTag, cardW - 38), cx + 31, cy + 31);

      this.hitZones.push({
        x: cx,
        y: cy,
        w: cardW,
        h: cardH,
        onTap: () => {
          useGameStore.getState().selectMaterialPreset(p.materialId);
          asmrAudio.playUiChime('switch');
          this.activePopover = 'none';
        },
      });
    });

    // Bottom Material Details (3 compact bars + Experience Tip)
    const activePreset = MATERIAL_PRESET_MAP[activePresetId as keyof typeof MATERIAL_PRESET_MAP];
    const detY = gridY + 4 * (cardH + gap) + 4;
    const cp = activePreset.coreParams;
    const metrics = [
      { label: '柔软度', v: cp.softness },
      { label: '回弹速', v: cp.recoverySpeed },
      { label: '延展性', v: cp.stretchability },
    ];
    const mW = (pw - 24 - 16) / 3;
    metrics.forEach((m, idx) => {
      const mx = px + 12 + idx * (mW + 8);
      ctx.fillStyle = '#7C5844';
      ctx.font = `600 10px ${FONT_FAMILY}`;
      ctx.textAlign = 'left';
      ctx.fillText(m.label, mx, detY + 10);
      ctx.fillStyle = '#C86A2F';
      ctx.textAlign = 'right';
      ctx.fillText(`${Math.round(m.v * 100)}%`, mx + mW, detY + 10);

      roundRectPath(ctx, mx, detY + 17, mW, 5, 2.5);
      ctx.fillStyle = 'rgba(139, 92, 67, 0.14)';
      ctx.fill();
      roundRectPath(ctx, mx, detY + 17, Math.max(8, mW * m.v), 5, 2.5);
      ctx.fillStyle = '#D9823C';
      ctx.fill();
    });

    // Experience Tip pill
    const tipY = detY + 30;
    roundRectPath(ctx, px + 12, tipY, pw - 24, 28, 9);
    ctx.fillStyle = 'rgba(244, 224, 184, 0.45)';
    ctx.fill();
    ctx.fillStyle = '#7C441C';
    ctx.font = `600 10.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    ctx.fillText(`✦ ${activePreset.uiMeta.experienceTip}`, px + 20, tipY + 14.5);
  }

  private drawVariantPopover(ctx: CanvasRenderingContext2D, screenW: number, bottomY: number): void {
    const state = useGameStore.getState();
    const variants = getVariantsForToy(state.currentToyId);
    const activeId = state.variantByToy[state.currentToyId] ?? DEFAULT_VARIANT_ID[state.currentToyId];
    const activeVar = getVariant(state.currentToyId, activeId);

    const pw = Math.min(screenW - 28, 336);
    const ph = 52 + variants.length * 52;
    const px = (screenW - pw) / 2;
    const py = Math.max(88, bottomY - ph);
    this.popoverRect = { x: px, y: py, w: pw, h: ph };

    this.drawGlassPill(ctx, px, py, pw, ph, 20, false, 'rgba(255, 250, 244, 0.94)');
    ctx.fillStyle = '#4A2B18';
    ctx.font = `700 13.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    ctx.fillText(`口味切换 · ${TOY_MAP[state.currentToyId].name}`, px + 14, py + 24);

    variants.forEach((v, idx) => {
      const cy = py + 42 + idx * 50;
      const isAct = v.id === activeVar.id;
      roundRectPath(ctx, px + 12, cy, pw - 24, 44, 14);
      ctx.fillStyle = isAct ? 'rgba(244, 224, 184, 0.58)' : 'rgba(255, 255, 255, 0.72)';
      ctx.fill();
      ctx.strokeStyle = isAct ? 'rgba(209, 134, 72, 0.85)' : 'rgba(139, 92, 67, 0.14)';
      ctx.lineWidth = isAct ? 1.5 : 1;
      ctx.stroke();

      const g = ctx.createRadialGradient(px + 30, cy + 20, 2, px + 32, cy + 22, 12);
      g.addColorStop(0, v.palette.highlight);
      g.addColorStop(0.65, v.palette.primary);
      g.addColorStop(1, v.palette.secondary);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px + 32, cy + 22, 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#4A2B18';
      ctx.font = `700 12.5px ${FONT_FAMILY}`;
      ctx.textAlign = 'left';
      ctx.fillText(v.name, px + 52, cy + 16);

      ctx.fillStyle = '#8F6A52';
      ctx.font = `500 10.5px ${FONT_FAMILY}`;
      ctx.fillText(v.tagline, px + 52, cy + 31);

      this.hitZones.push({
        x: px + 12,
        y: cy,
        w: pw - 24,
        h: 44,
        onTap: () => {
          useGameStore.getState().selectVariant(v.id);
          asmrAudio.playUiChime('switch');
          this.activePopover = 'none';
        },
      });
    });
  }

  private drawFeelPopover(ctx: CanvasRenderingContext2D, screenW: number, bottomY: number): void {
    const state = useGameStore.getState();
    const toy = TOY_MAP[state.currentToyId];
    const phys = state.physicsOverrides[state.currentToyId];
    const rows: Array<{ key: keyof ToyPhysicsParams; label: string }> = [
      { key: 'softness', label: '柔软度' },
      { key: 'elasticity', label: 'Q 弹度' },
      { key: 'recovery', label: '回弹速度' },
      { key: 'viscosity', label: '指印留痕' },
    ];
    if (toy.hasCrispyShell) rows.push({ key: 'brittleness', label: '外壳脆度' });

    const pw = Math.min(screenW - 28, 344);
    const ph = 86 + rows.length * 40;
    const px = (screenW - pw) / 2;
    const py = Math.max(88, bottomY - ph);
    this.popoverRect = { x: px, y: py, w: pw, h: ph };

    this.drawGlassPill(ctx, px, py, pw, ph, 20, false, 'rgba(255, 250, 244, 0.94)');
    ctx.fillStyle = '#4A2B18';
    ctx.font = `700 13.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    ctx.fillText(`手感微调 · ${toy.name}`, px + 14, py + 24);

    rows.forEach((r, idx) => {
      const ry = py + 44 + idx * 40;
      const val = phys[r.key];
      ctx.fillStyle = '#5D3C2A';
      ctx.font = `600 11.5px ${FONT_FAMILY}`;
      ctx.textAlign = 'left';
      ctx.fillText(r.label, px + 16, ry + 8);
      ctx.fillStyle = '#C86A2F';
      ctx.textAlign = 'right';
      ctx.fillText(`${Math.round(val * 100)}`, px + pw - 16, ry + 8);

      const sx = px + 16;
      const sw = pw - 32;
      const sy = ry + 20;
      roundRectPath(ctx, sx, sy, sw, 6, 3);
      ctx.fillStyle = 'rgba(139, 92, 67, 0.16)';
      ctx.fill();
      roundRectPath(ctx, sx, sy, sw * val, 6, 3);
      ctx.fillStyle = '#E08A42';
      ctx.fill();

      // Thumb
      const tx = sx + sw * val;
      ctx.fillStyle = '#FFFDF9';
      ctx.beginPath();
      ctx.arc(tx, sy + 3, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#D97B35';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      this.sliderZones.push({ x: sx, y: sy - 6, w: sw, h: 18, key: r.key });
    });

    // Reset Feel Button
    const btnY = py + ph - 38;
    roundRectPath(ctx, px + 14, btnY, pw - 28, 28, 10);
    ctx.fillStyle = 'rgba(244, 224, 184, 0.48)';
    ctx.fill();
    ctx.fillStyle = '#7C4B28';
    ctx.font = `700 11.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.fillText('恢复原厂手感', px + pw / 2, btnY + 14.5);
    this.hitZones.push({
      x: px + 14,
      y: btnY,
      w: pw - 28,
      h: 28,
      onTap: () => {
        useGameStore.getState().resetCurrentPhysics();
        asmrAudio.playUiChime('restore');
      },
    });
  }

  private drawGlassPill(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    active = false,
    fillOverride?: string,
  ): void {
    ctx.save();
    roundRectPath(ctx, x, y, w, h, r);
    ctx.fillStyle =
      fillOverride ?? (active ? 'rgba(255, 250, 240, 0.94)' : 'rgba(255, 251, 246, 0.84)');
    ctx.shadowColor = 'rgba(116, 76, 52, 0.12)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 3;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = active ? 'rgba(217, 149, 101, 0.82)' : 'rgba(139, 92, 67, 0.16)';
    ctx.lineWidth = active ? 1.5 : 1;
    ctx.stroke();
    ctx.restore();
  }
}

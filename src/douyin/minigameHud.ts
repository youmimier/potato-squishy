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

type ActivePopover = 'none' | 'material' | 'variant' | 'feel' | 'age';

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

  // Compliant Douyin startup splash (《健康游戏忠告》+ CADPA 8+ + 小游戏名称)
  // Advances using clamped frame dt so slow Frame-1 shader compilation NEVER skips the splash!
  private splashElapsed = 0;
  private splashDismissed = false;
  private splashAlpha = 1;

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
    this.splashDismissed = true;
    this.splashAlpha = 0;
    this.activePopover = pop;
    this.render();
  }

  public dismissSplash(): void {
    if (!this.splashDismissed) {
      this.splashDismissed = true;
      this.splashAlpha = 0;
      this.render();
    }
  }

  /**
   * Advances startup health-advisory splash fade-out smoothly using clamped frame dt.
   */
  public tick(dt: number): void {
    if (this.splashDismissed) return;
    this.splashElapsed += Math.min(0.05, Math.max(0, dt));
    if (this.splashElapsed >= 2.75) {
      this.splashDismissed = true;
      this.splashAlpha = 0;
      this.render();
    } else if (this.splashElapsed >= 2.15) {
      const nextAlpha = Math.max(0, 1 - (this.splashElapsed - 2.15) / 0.6);
      if (Math.abs(nextAlpha - this.splashAlpha) > 0.04) {
        this.splashAlpha = nextAlpha;
        this.render();
      }
    }
  }

  /**
   * Returns true if the touch was consumed by HUD (button, slider, splash, or tap-outside popover dismiss).
   */
  public handleTouchStart(x: number, y: number, id: number): boolean {
    // 0. Tap anywhere on startup health advisory splash to enter immediately
    if (!this.splashDismissed && this.splashAlpha > 0.15) {
      this.splashDismissed = true;
      this.splashAlpha = 0;
      this.render();
      return true;
    }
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

    // Interactive CADPA 8+ Compliance Badge (opens full 《适龄提示说明》 modal on tap!)
    const subRowY = topY + barH + 8;
    ctx.save();
    roundRectPath(ctx, padX, subRowY, 50, 19, 5);
    ctx.fillStyle = 'rgba(255, 250, 244, 0.82)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(72, 165, 108, 0.62)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#2F7D4E';
    ctx.font = `800 9.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.fillText('CADPA 8+', padX + 25, subRowY + 10);
    ctx.restore();
    this.hitZones.push({
      x: padX - 2,
      y: subRowY - 3,
      w: 56,
      h: 26,
      onTap: () => {
        this.activePopover = this.activePopover === 'age' ? 'none' : 'age';
      },
    });

    if (this.platform.sidebarAvailable && !this.platform.launchedFromSidebar) {
      const sbX = padX + 58;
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

    // ==================== 3. Active Popover (Material Lab / Variant / Feel / Age Notice) ====================
    ctx.globalAlpha = 1.0;
    if (this.activePopover === 'material') {
      this.drawMaterialPopover(ctx, w, toyStripY - 10, presetId);
    } else if (this.activePopover === 'variant') {
      this.drawVariantPopover(ctx, w, toyStripY - 10);
    } else if (this.activePopover === 'feel') {
      this.drawFeelPopover(ctx, w, toyStripY - 10);
    } else if (this.activePopover === 'age') {
      this.drawAgeRatingModal(ctx, w, h);
    }

    // ==================== 4. In-Canvas Fallback Toast (Zero Dead Buttons!) ====================
    if (this.platform.toastText) {
      this.drawToastBanner(ctx, w, topY + barH + 36, this.platform.toastText);
    }

    // ==================== 5. Douyin Compliance Startup Splash (《健康游戏忠告》+ CADPA 8+) ====================
    if (!this.splashDismissed && this.splashAlpha > 0.01) {
      this.drawComplianceSplash(ctx, w, h, this.splashAlpha);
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

  private drawAgeRatingModal(ctx: CanvasRenderingContext2D, screenW: number, screenH: number): void {
    ctx.save();
    ctx.fillStyle = 'rgba(46, 30, 20, 0.36)';
    ctx.fillRect(0, 0, screenW, screenH);

    const pw = Math.min(screenW - 36, 332);
    const ph = 292;
    const px = (screenW - pw) / 2;
    const py = Math.round((screenH - ph) * 0.46);
    this.popoverRect = { x: px, y: py, w: pw, h: ph };

    this.drawGlassPill(ctx, px, py, pw, ph, 20, false, 'rgba(255, 251, 246, 0.98)');

    // Green 8+ badge header
    roundRectPath(ctx, px + 18, py + 18, 62, 22, 6);
    ctx.fillStyle = 'rgba(47, 125, 78, 0.12)';
    ctx.fill();
    ctx.strokeStyle = '#2F7D4E';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#2F7D4E';
    ctx.font = `800 10.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CADPA 8+', px + 49, py + 29.5);

    ctx.fillStyle = '#4A2B18';
    ctx.font = `700 15px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    ctx.fillText('适龄提示说明', px + 88, py + 29.5);

    // Close icon
    ctx.fillStyle = '#8F6A52';
    ctx.font = `700 14px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.fillText('✕', px + pw - 22, py + 29);
    this.hitZones.push({
      x: px + pw - 40,
      y: py + 12,
      w: 34,
      h: 34,
      onTap: () => {
        this.activePopover = 'none';
      },
    });

    // Compliant CADPA 8+ text (strictly no special symbols like / or |)
    const lines = [
      '1、本游戏是一款模拟解压休闲类小游戏，适用于年满',
      '8周岁及以上的用户，建议未成年人在家长监护下使用',
      '游戏产品。',
      '2、本游戏画面温馨治愈，以软体捏压与材质触感体验',
      '为核心玩法，无暴力血腥内容，无陌生人社交功能。',
      '3、本游戏为单机免费休闲体验，无付费道具与随机抽取',
      '玩法，请合理安排时间，享受健康生活。',
    ];
    ctx.fillStyle = '#6B4834';
    ctx.font = `500 11.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    lines.forEach((line, idx) => {
      ctx.fillText(line, px + 18, py + 62 + idx * 23);
    });

    // Confirm button
    const btnY = py + ph - 48;
    roundRectPath(ctx, px + 24, btnY, pw - 48, 34, 17);
    ctx.fillStyle = '#7E4D31';
    ctx.fill();
    ctx.fillStyle = '#FFFDF9';
    ctx.font = `700 12.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.fillText('我知道了', px + pw / 2, btnY + 17.5);
    this.hitZones.push({
      x: px + 24,
      y: btnY,
      w: pw - 48,
      h: 34,
      onTap: () => {
        this.activePopover = 'none';
      },
    });

    ctx.restore();
  }

  private drawToastBanner(ctx: CanvasRenderingContext2D, screenW: number, y: number, text: string): void {
    ctx.save();
    ctx.font = `600 12px ${FONT_FAMILY}`;
    const tw = Math.min(screenW - 44, ctx.measureText(text).width + 28);
    const tx = (screenW - tw) / 2;
    roundRectPath(ctx, tx, y, tw, 30, 15);
    ctx.fillStyle = 'rgba(74, 43, 24, 0.88)';
    ctx.fill();
    ctx.fillStyle = '#FFFDF9';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(fitText(ctx, text, tw - 16), screenW / 2, y + 15.5);
    ctx.restore();
  }

  private drawComplianceSplash(
    ctx: CanvasRenderingContext2D,
    screenW: number,
    screenH: number,
    alpha: number,
  ): void {
    ctx.save();
    ctx.globalAlpha = alpha;

    // Warm cream studio backdrop
    const grad = ctx.createLinearGradient(0, 0, 0, screenH);
    grad.addColorStop(0, '#F5ECE1');
    grad.addColorStop(1, '#E7D8C7');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, screenW, screenH);

    // Top-left prominent CADPA 8+ emblem on splash
    const badgeY = Math.max(48, this.platform.layout.topBarY);
    roundRectPath(ctx, 18, badgeY, 56, 56, 12);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#2F7D4E';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#2F7D4E';
    ctx.font = `800 19px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('8+', 46, badgeY + 23);
    ctx.font = `700 9px ${FONT_FAMILY}`;
    ctx.fillText('适龄提示', 46, badgeY + 43);

    // Center Brand Emblem & Official Game Title
    const cx = screenW / 2;
    const cy = screenH * 0.42;

    const orbGrad = ctx.createRadialGradient(cx - 10, cy - 42, 6, cx, cy - 34, 34);
    orbGrad.addColorStop(0, '#FFD98E');
    orbGrad.addColorStop(0.55, '#D26E3C');
    orbGrad.addColorStop(1, '#7B341C');
    ctx.fillStyle = orbGrad;
    ctx.beginPath();
    ctx.arc(cx, cy - 34, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#4A2B18';
    ctx.font = `800 24px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.fillText('红薯捏捏研究所', cx, cy + 26);

    ctx.fillStyle = '#8F6A52';
    ctx.font = `600 12.5px ${FONT_FAMILY}`;
    ctx.fillText('8 种真实触感材质 · 治愈系软体工坊', cx, cy + 52);

    // Soft enter prompt pill
    roundRectPath(ctx, cx - 64, cy + 78, 128, 32, 16);
    ctx.fillStyle = 'rgba(255, 251, 246, 0.86)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(139, 92, 67, 0.24)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#7E4D31';
    ctx.font = `700 12px ${FONT_FAMILY}`;
    ctx.fillText('轻触进入工坊', cx, cy + 94.5);

    // Mandatory Official 《健康游戏忠告》 (verbatim exact wording!)
    const advY = screenH - Math.max(96, this.platform.layout.bottomSafePad + 78);
    ctx.fillStyle = '#5D3C2A';
    ctx.font = `700 12px ${FONT_FAMILY}`;
    ctx.fillText('《健康游戏忠告》', cx, advY);

    ctx.fillStyle = '#7C5844';
    ctx.font = `500 11px ${FONT_FAMILY}`;
    ctx.fillText('抵制不良游戏，拒绝盗版游戏。注意自我保护，谨防受骗上当。', cx, advY + 21);
    ctx.fillText('适度游戏益脑，沉迷游戏伤身。合理安排时间，享受健康生活。', cx, advY + 39);

    ctx.restore();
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

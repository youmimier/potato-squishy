import { getTt, type TtGameRecorderManager, type TtRewardedVideoAd } from './ttTypes';

export interface SafeLayoutMetrics {
  width: number;
  height: number;
  dpr: number;
  /** Top safe padding aligned with Douyin top-right capsule button */
  topBarY: number;
  topBarHeight: number;
  /** Right margin reserved for Douyin capsule button so UI NEVER overlaps it */
  capsuleReserveRight: number;
  /** Bottom safe padding above iPhone home indicator */
  bottomSafePad: number;
}

export type RecordState = 'idle' | 'recording' | 'ready';

/**
 * DouyinPlatformBridge:
 * Encapsulates all Douyin Mini Game SDK capabilities with clean graceful fallbacks
 * when previewing locally in desktop Chromium:
 * - Capsule & SafeArea metrics (`tt.getMenuButtonBoundingClientRect`)
 * - Share card (`tt.showShareMenu` / `tt.onShareAppMessage`)
 * - Native Douyin gameplay video recorder (`tt.getGameRecorderManager` -> 拍抖音分享)
 * - Sidebar revisit check & navigation (`tt.checkScene` / `tt.navigateToScene`)
 * - Rewarded Video Ad slot ready to plug in real `adUnitId`
 */
export class DouyinPlatformBridge {
  public readonly isDouyin: boolean;
  public readonly layout: SafeLayoutMetrics;

  private recorder: TtGameRecorderManager | null = null;
  public recordState: RecordState = 'idle';
  public recordElapsedSec = 0;
  private recordStartMs = 0;
  private lastVideoPath = '';

  public sidebarAvailable = false;
  public launchedFromSidebar = false;
  public toastText = '';
  private toastExpireAt = 0;

  private rewardedAd: TtRewardedVideoAd | null = null;
  private onStateChange?: () => void;

  constructor(onStateChange?: () => void) {
    this.onStateChange = onStateChange;
    const tt = getTt();
    this.isDouyin = Boolean(tt);
    this.layout = this.computeSafeLayout();

    if (tt) {
      this.initShare(tt);
      this.initRecorder(tt);
      this.initSidebar(tt);
      this.initLifecycle(tt);
    }
  }

  private computeSafeLayout(): SafeLayoutMetrics {
    const tt = getTt();
    if (tt) {
      const info = tt.getSystemInfoSync();
      const width = info.windowWidth || 390;
      const height = info.windowHeight || 844;
      const dpr = Math.min(2, info.pixelRatio || 2);
      const statusBar = info.statusBarHeight ?? info.safeArea?.top ?? 44;

      let topBarY = statusBar + 6;
      let topBarHeight = 36;
      let capsuleReserveRight = 104;

      if (typeof tt.getMenuButtonBoundingClientRect === 'function') {
        try {
          const rect = tt.getMenuButtonBoundingClientRect();
          if (rect && rect.height > 0) {
            topBarY = rect.top;
            topBarHeight = Math.max(32, rect.height);
            capsuleReserveRight = Math.max(96, width - rect.left + 10);
          }
        } catch {
          // keep fallback safe metrics
        }
      }

      const bottomSafePad =
        info.safeArea && height > info.safeArea.bottom
          ? Math.max(12, height - info.safeArea.bottom)
          : 18;

      return { width, height, dpr, topBarY, topBarHeight, capsuleReserveRight, bottomSafePad };
    }

    // Browser preview fallback: bind cleanly to `#douyin-canvas` 9:16 phone stage if present
    const el =
      typeof document !== 'undefined' ? document.getElementById('douyin-canvas') : null;
    const rect = el && el.clientWidth > 0 && el.clientHeight > 0 ? el.getBoundingClientRect() : null;
    const width = Math.round(rect ? rect.width : typeof window !== 'undefined' ? window.innerWidth : 390);
    const height = Math.round(rect ? rect.height : typeof window !== 'undefined' ? window.innerHeight : 844);
    const dpr = typeof window !== 'undefined' ? Math.min(2, window.devicePixelRatio || 1) : 1;
    return {
      width,
      height,
      dpr,
      topBarY: 16,
      topBarHeight: 36,
      capsuleReserveRight: 96,
      bottomSafePad: 16,
    };
  }

  private initShare(tt: NonNullable<ReturnType<typeof getTt>>): void {
    try {
      tt.showShareMenu?.({ withShareTicket: true });
      tt.onShareAppMessage?.(() => ({
        title: '红薯捏捏研究所 · 8种超解压材质随便捏！',
        desc: '烤红薯、脆皮糖壳、动力流沙、拉丝黏液，戴耳机更治愈~',
      }));
    } catch {
      // ignore
    }
  }

  private initRecorder(tt: NonNullable<ReturnType<typeof getTt>>): void {
    if (typeof tt.getGameRecorderManager !== 'function') return;
    try {
      this.recorder = tt.getGameRecorderManager();
      this.recorder.onStart(() => {
        this.recordState = 'recording';
        this.recordStartMs = Date.now();
        this.recordElapsedSec = 0;
        this.onStateChange?.();
      });
      this.recorder.onStop((res) => {
        this.lastVideoPath = res.videoPath || '';
        const durSec = (Date.now() - this.recordStartMs) / 1000;
        if (durSec < 3.0) {
          this.recordState = 'idle';
          this.showToast('录屏不足 3 秒，再多捏一会吧~');
        } else if (this.lastVideoPath) {
          this.recordState = 'ready';
          this.shareRecordedVideo();
        } else {
          this.recordState = 'idle';
        }
        this.onStateChange?.();
      });
      this.recorder.onError(() => {
        this.recordState = 'idle';
        this.onStateChange?.();
      });
    } catch {
      this.recorder = null;
    }
  }

  private initSidebar(tt: NonNullable<ReturnType<typeof getTt>>): void {
    if (typeof tt.checkScene !== 'function') return;
    try {
      tt.checkScene({
        scene: 'sidebar',
        success: (res) => {
          this.sidebarAvailable = Boolean(res.isExist);
          this.onStateChange?.();
        },
      });
    } catch {
      // ignore
    }
  }

  private initLifecycle(tt: NonNullable<ReturnType<typeof getTt>>): void {
    tt.onShow?.((res) => {
      if (res?.launch_from === 'homepage' && res?.location === 'sidebar_card') {
        this.launchedFromSidebar = true;
        this.showToast('欢迎从抖音侧边栏回到红薯工坊~');
        this.onStateChange?.();
      }
    });
  }

  public tick(): void {
    let changed = false;
    if (this.recordState === 'recording') {
      const nextSec = Math.floor((Date.now() - this.recordStartMs) / 1000);
      if (nextSec !== this.recordElapsedSec) {
        this.recordElapsedSec = nextSec;
        changed = true;
      }
    }
    if (this.toastText && Date.now() >= this.toastExpireAt) {
      this.toastText = '';
      changed = true;
    }
    if (changed) {
      this.onStateChange?.();
    }
  }

  /**
   * Toggle Douyin native gameplay screen recording (拍抖音解压视频!).
   */
  public toggleRecording(): void {
    if (!this.recorder) {
      this.showToast(this.isDouyin ? '当前版本暂不支持录屏' : '抖音真机支持一键拍捏捏视频发抖音');
      return;
    }
    if (this.recordState === 'recording') {
      this.recorder.stop();
    } else {
      this.lastVideoPath = '';
      this.recorder.start({ duration: 45 });
    }
  }

  public shareRecordedVideo(): void {
    const tt = getTt();
    if (!tt?.shareAppMessage || !this.lastVideoPath) return;
    tt.shareAppMessage({
      channel: 'video',
      title: '红薯捏捏研究所 · 超解压 ASMR 捏捏乐',
      extra: {
        videoPath: this.lastVideoPath,
        videoTopics: ['红薯捏捏研究所', '解压捏捏乐', 'ASMR解压', '抖音小游戏'],
        hashtag_list: ['红薯捏捏研究所', '解压捏捏乐', 'ASMR'],
      },
      success: () => {
        this.recordState = 'idle';
        this.showToast('发布成功，感谢分享！');
        this.onStateChange?.();
      },
      fail: () => {
        this.recordState = 'idle';
        this.onStateChange?.();
      },
    });
  }

  public openSidebarRevisit(): void {
    const tt = getTt();
    if (!tt?.navigateToScene) {
      this.showToast('请在抖音 App 内从侧边栏复访');
      return;
    }
    tt.navigateToScene({
      scene: 'sidebar',
      fail: () => {
        this.showToast('从抖音首页左上角侧边栏可快速复访');
      },
    });
  }

  /**
   * Pre-wired Rewarded Video Ad slot (plug in real Douyin `adUnitId` from open platform).
   */
  public showRewardedAd(adUnitId: string, onReward: () => void): void {
    const tt = getTt();
    if (!tt?.createRewardedVideoAd || !adUnitId || adUnitId.startsWith('REPLACE_')) {
      onReward();
      return;
    }
    try {
      if (!this.rewardedAd) {
        this.rewardedAd = tt.createRewardedVideoAd({ adUnitId });
        this.rewardedAd.onClose((res) => {
          if (res?.isEnded) onReward();
        });
      }
      this.rewardedAd.show().catch(() => {
        this.rewardedAd?.load().then(() => this.rewardedAd?.show()).catch(() => {});
      });
    } catch {
      onReward();
    }
  }

  public showToast(title: string): void {
    const tt = getTt();
    if (tt?.showToast) {
      tt.showToast({ title, icon: 'none', duration: 1800 });
      return;
    }
    // Graceful in-canvas toast fallback (prevents silent clicks in preview / older clients)
    this.toastText = title;
    this.toastExpireAt = Date.now() + 2000;
    this.onStateChange?.();
  }
}

/**
 * Minimal typed declarations for Douyin Mini Game (`tt`) runtime SDK.
 */

export interface TtSystemInfo {
  windowWidth: number;
  windowHeight: number;
  pixelRatio: number;
  statusBarHeight?: number;
  safeArea?: {
    top: number;
    bottom: number;
    left: number;
    right: number;
    width: number;
    height: number;
  };
  platform?: string;
  brand?: string;
  model?: string;
}

export interface TtMenuButtonRect {
  top: number;
  bottom: number;
  left: number;
  right: number;
  width: number;
  height: number;
}

export interface TtTouchPoint {
  identifier: number;
  clientX: number;
  clientY: number;
  pageX?: number;
  pageY?: number;
}

export interface TtTouchEvent {
  touches: TtTouchPoint[];
  changedTouches: TtTouchPoint[];
  timeStamp: number;
}

export interface TtGameRecorderManager {
  start: (opts: { duration?: number }) => void;
  stop: () => void;
  onStart: (cb: () => void) => void;
  onStop: (cb: (res: { videoPath: string }) => void) => void;
  onError: (cb: (err: { errMsg: string }) => void) => void;
}

export interface TtRewardedVideoAd {
  load: () => Promise<void>;
  show: () => Promise<void>;
  onClose: (cb: (res: { isEnded: boolean }) => void) => void;
  onError: (cb: (err: { errCode: number; errMsg: string }) => void) => void;
}

export interface TtApi {
  createCanvas: () => HTMLCanvasElement;
  createImage: () => HTMLImageElement;
  createWebAudioContext?: () => AudioContext;
  getSystemInfoSync: () => TtSystemInfo;
  getMenuButtonBoundingClientRect?: () => TtMenuButtonRect;
  getPerformance?: () => { now: () => number };

  onTouchStart: (cb: (ev: TtTouchEvent) => void) => void;
  onTouchMove: (cb: (ev: TtTouchEvent) => void) => void;
  onTouchEnd: (cb: (ev: TtTouchEvent) => void) => void;
  onTouchCancel: (cb: (ev: TtTouchEvent) => void) => void;

  getStorageSync: (key: string) => string | undefined;
  setStorageSync: (key: string, data: string) => void;
  removeStorageSync: (key: string) => void;

  vibrateShort?: (opts?: { type?: 'light' | 'medium' | 'heavy' }) => void;
  showToast?: (opts: { title: string; icon?: 'success' | 'none' | 'loading'; duration?: number }) => void;
  showShareMenu?: (opts?: { withShareTicket?: boolean; menus?: string[] }) => void;
  onShareAppMessage?: (
    cb: () => {
      title: string;
      desc?: string;
      query?: string;
      templateId?: string;
    },
  ) => void;
  shareAppMessage?: (opts: {
    channel?: 'video' | 'article' | 'token';
    title?: string;
    desc?: string;
    extra?: {
      videoPath?: string;
      videoTopics?: string[];
      hashtag_list?: string[];
    };
    success?: () => void;
    fail?: (err: unknown) => void;
  }) => void;

  getGameRecorderManager?: () => TtGameRecorderManager;
  checkScene?: (opts: {
    scene: 'sidebar';
    success?: (res: { isExist: boolean }) => void;
    fail?: () => void;
  }) => void;
  navigateToScene?: (opts: {
    scene: 'sidebar';
    success?: () => void;
    fail?: (err: unknown) => void;
  }) => void;
  createRewardedVideoAd?: (opts: { adUnitId: string }) => TtRewardedVideoAd;

  onShow?: (cb: (res: { launch_from?: string; location?: string; scene?: string }) => void) => void;
  onHide?: (cb: () => void) => void;
  onAudioInterruptionBegin?: (cb: () => void) => void;
  onAudioInterruptionEnd?: (cb: () => void) => void;
}

export function getTt(): TtApi | null {
  const g = globalThis as unknown as { tt?: TtApi };
  return g.tt && typeof g.tt.createCanvas === 'function' ? g.tt : null;
}

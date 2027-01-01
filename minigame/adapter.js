/**
 * Zero-dependency Douyin Mini Game (`tt`) Web-API Adapter for Three.js + Zustand + WebAudio.
 * Loaded BEFORE `./bundle.js` in `minigame/game.js`.
 */
(function installDouyinAdapter() {
  var g = typeof globalThis !== 'undefined' ? globalThis : GameGlobal;
  if (typeof g.tt === 'undefined' || typeof g.tt.createCanvas !== 'function') {
    return; // Running in normal browser preview; no shim needed.
  }

  var tt = g.tt;
  var sys = tt.getSystemInfoSync();
  var mainCanvas = tt.createCanvas();
  mainCanvas.width = Math.round(sys.windowWidth * Math.min(2, sys.pixelRatio || 2));
  mainCanvas.height = Math.round(sys.windowHeight * Math.min(2, sys.pixelRatio || 2));
  g.__DOUYIN_MAIN_CANVAS__ = mainCanvas;

  // 1. Minimal window & global aliases
  if (!g.window) g.window = g;
  if (!g.self) g.self = g;
  g.innerWidth = sys.windowWidth;
  g.innerHeight = sys.windowHeight;
  g.devicePixelRatio = Math.min(2, sys.pixelRatio || 2);

  if (typeof g.addEventListener !== 'function') {
    g.addEventListener = function () {};
    g.removeEventListener = function () {};
  }

  // 2. performance.now()
  if (!g.performance || typeof g.performance.now !== 'function') {
    var perf = typeof tt.getPerformance === 'function' ? tt.getPerformance() : null;
    var bootMs = Date.now();
    g.performance = {
      now: function () {
        if (perf && typeof perf.now === 'function') {
          var v = perf.now();
          // ByteDance Android sometimes returns microseconds; normalize to ms
          return v > 1e12 ? v / 1000 : v;
        }
        return Date.now() - bootMs;
      },
    };
  }

  // 3. document.createElement('canvas' | 'img') -> tt.createCanvas() / tt.createImage()
  var createOffscreenCanvas = function () {
    var c = tt.createCanvas();
    if (!c.style) c.style = {};
    if (typeof c.addEventListener !== 'function') {
      c.addEventListener = function () {};
      c.removeEventListener = function () {};
    }
    return c;
  };

  if (!mainCanvas.style) mainCanvas.style = {};
  if (typeof mainCanvas.addEventListener !== 'function') {
    mainCanvas.addEventListener = function () {};
    mainCanvas.removeEventListener = function () {};
  }
  if (typeof mainCanvas.getBoundingClientRect !== 'function') {
    mainCanvas.getBoundingClientRect = function () {
      return {
        left: 0,
        top: 0,
        width: sys.windowWidth,
        height: sys.windowHeight,
        right: sys.windowWidth,
        bottom: sys.windowHeight,
      };
    };
  }

  g.document = {
    createElement: function (tag) {
      var t = String(tag || '').toLowerCase();
      if (t === 'canvas') return createOffscreenCanvas();
      if (t === 'img' || t === 'image') return tt.createImage();
      return { style: {}, addEventListener: function () {}, removeEventListener: function () {} };
    },
    createElementNS: function (_ns, tag) {
      return g.document.createElement(tag);
    },
    getElementById: function () {
      return mainCanvas;
    },
    body: {
      appendChild: function () {},
      removeChild: function () {},
      style: {},
    },
    documentElement: {
      style: {},
    },
    addEventListener: function () {},
    removeEventListener: function () {},
  };

  // 4. Image constructor
  if (typeof g.Image === 'undefined') {
    g.Image = function () {
      return tt.createImage();
    };
  }

  // 5. localStorage -> tt storage sync (for Zustand persist!)
  if (typeof g.localStorage === 'undefined') {
    g.localStorage = {
      getItem: function (key) {
        try {
          var v = tt.getStorageSync(key);
          return v === '' || v === undefined ? null : String(v);
        } catch (e) {
          return null;
        }
      },
      setItem: function (key, val) {
        try {
          tt.setStorageSync(key, String(val));
        } catch (e) {
          // ignore quota errors
        }
      },
      removeItem: function (key) {
        try {
          tt.removeStorageSync(key);
        } catch (e) {
          // ignore
        }
      },
    };
  }

  // 6. navigator stub (for device perf tier & haptic fallback)
  if (typeof g.navigator === 'undefined') {
    g.navigator = {
      userAgent: 'DouyinMiniGame ' + (sys.platform || 'mobile'),
      hardwareConcurrency: 6,
      platform: sys.platform || 'mobile',
    };
  }

  // 7. HTMLCanvasElement / HTMLImageElement instanceof compatibility for Three.js Texture upload
  if (typeof g.HTMLCanvasElement === 'undefined') {
    g.HTMLCanvasElement = mainCanvas.constructor || function () {};
  }
  if (typeof g.HTMLImageElement === 'undefined') {
    var sampleImg = tt.createImage();
    g.HTMLImageElement = sampleImg.constructor || function () {};
  }

  // 8. Safe requestAnimationFrame / cancelAnimationFrame fallbacks for older JSCore runtimes
  if (typeof g.requestAnimationFrame !== 'function') {
    if (typeof mainCanvas.requestAnimationFrame === 'function') {
      g.requestAnimationFrame = mainCanvas.requestAnimationFrame.bind(mainCanvas);
    } else {
      g.requestAnimationFrame = function (cb) {
        return setTimeout(function () {
          cb(g.performance.now());
        }, 16);
      };
    }
  }
  if (typeof g.cancelAnimationFrame !== 'function') {
    if (typeof mainCanvas.cancelAnimationFrame === 'function') {
      g.cancelAnimationFrame = mainCanvas.cancelAnimationFrame.bind(mainCanvas);
    } else {
      g.cancelAnimationFrame = function (id) {
        clearTimeout(id);
      };
    }
  }
})();

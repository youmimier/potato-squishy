# 红薯捏捏研究所 · 抖音小游戏上线指南

本仓库采用**双端共存架构**：
- **Web 版**：`npm run build` → 输出到 `dist/`（保持 GitHub Pages / H5 体验不变）
- **抖音小游戏版**：`npm run build:douyin` → 输出到 `minigame/`（纯原生 Three.js + 2D Canvas HUD + 抖音 `tt` 适配器，零 React DOM 依赖，竖屏 9:16，主包 < 1 MB，远低于 4 MB 上限）

---

## 一、构建与导入抖音开发者工具

1. 执行小游戏打包命令：
   ```bash
   npm run build:douyin
   ```
2. 确认 `minigame/` 目录仅包含以下 5 个纯净提审文件（本地浏览器预览请打开根目录 `douyin-preview.html`）：
   - `minigame/game.json`（竖屏 `portrait` 配置）
   - `minigame/project.config.json`（将 `appid` 替换为你的真实抖音小游戏 AppID）
   - `minigame/game.js`（入口文件）
   - `minigame/adapter.js`（`tt.*` 运行时适配垫片：Canvas / Image / Storage / Performance）
   - `minigame/bundle.js`（单文件 ES2020 游戏主包）
3. 方式 A（官方 CLI `tmg` 一键预览与上传）：
   ```bash
   npx tt-minigame-ide-cli login
   npx tt-minigame-ide-cli preview ./minigame
   npx tt-minigame-ide-cli upload ./minigame -v 1.0.0 -c "首发上线"
   ```
4. 方式 B（图形界面）：打开 **抖音开发者工具（ByteDance IDE）** → 选择「导入项目」→ 选择 `minigame/` 目录 → 填入你的真实 `AppID`。

---

## 二、已内置的抖音平台能力

| 能力 | 实现位置 | 说明 |
|---|---|---|
| **右上角胶囊安全区避让** | `src/douyin/platformBridge.ts` + `minigameHud.ts` | 自动读取 `tt.getMenuButtonBoundingClientRect()`，顶部栏严格避让胶囊 |
| **一键拍抖音分享** | `platformBridge.ts` (`toggleRecording`) | 接入 `tt.getGameRecorderManager()` + `tt.shareAppMessage({ channel: 'video' })`，自动带 `#红薯捏捏研究所` `#解压捏捏乐` 话题 |
| **侧边栏复访入口** | `platformBridge.ts` (`initSidebar` / `openSidebarRevisit`) | 自动检测 `tt.checkScene({ scene: 'sidebar' })` 并在支持侧边栏的场景显示复访入口 |
| **分享卡片** | `platformBridge.ts` (`initShare`) | 已开启 `tt.showShareMenu` 与 `tt.onShareAppMessage` |
| **适龄提示标识** | `minigameHud.ts` | 画面左上方内置 `CADPA 8+` 标识 |
| **触感震动与音频兼容** | `src/engine/asmrAudioEngine.ts` | 优先走 `tt.createWebAudioContext()` 与 `tt.vibrateShort()`，自动兼容无混响/压缩器节点的旧机型 |
| **激励视频广告位预留** | `platformBridge.ts` (`showRewardedAd`) | 后续开通流量主后，直接传入抖音后台申请的 `adUnitId` 即可启用 |

---

## 三、抖音开放平台资质与提审清单

1. **注册与创建**：登录 [抖音开放平台](https://developer.open-douyin.com/)，使用企业或个体工商户营业执照创建「小游戏」获取 `AppID`。
2. **必备资质（无内购 / IAA 路线）**：
   - **软件著作权（软著）**（与小游戏名称一致或出具授权书）
   - **游戏自审自查报告**（平台提供标准模板）
   - 无需游戏版号（只要不接入充值内购 IAP）。
3. **真机必测项（开发者工具「真机调试 / 预览」扫码）**：
   - iOS 与中低端安卓（如 4G/6G 内存机型）帧率与发热测试
   - 8 种材质切换（尤其 Q弹果冻 / 水晶冰泥 / 拉丝黏液 / 动力流沙）与脆皮红薯碎裂测试
   - 静音、后台切回（`onHide` / `onShow`）后音频恢复正常
   - 拍抖音录屏 > 3 秒后能正常拉起发布页
4. **提审前检查**：确认 `minigame/project.config.json` 中的 `appid` 已替换为正式 AppID，然后通过 `tmg upload ./minigame` 或开发者工具「上传」→ 在开放平台后台提交审核。

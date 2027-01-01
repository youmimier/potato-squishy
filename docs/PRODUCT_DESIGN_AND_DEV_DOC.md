# 《红薯捏捏研究所（SWEET POTATO CLUB）》产品设计与工程开发文档（V2.7 工程评审修订版）

> **文档版本**：V2.7（已补齐输入交互规格、手感/视觉/音效验收体系、六级状态管理、抖音小游戏适配与真机性能测试矩阵）  
> **线上 Web 试玩（Netlify）**：https://potato-squishy.netlify.app/  
> **备用地址（GitHub Pages）**：https://youmimier.github.io/potato-squishy/  
> **代码仓库**：https://github.com/youmimier/potato-squishy  

---

## 零、功能验收状态管理规范（P0 强制原则）

> **核心管理原则：代码已实现 ≠ 体验验收通过。**  
> 本项目中任何功能不得仅凭「代码写完 / 编译通过」标记为完成，所有模块统一采用以下六级状态：

| 状态标记 | 含义说明 | 准出条件 |
| :--- | :--- | :--- |
| `未开发` | 尚未开始设计或编码 | — |
| `开发中` | 代码已启动但不完整，未联调 | — |
| `已实现` | 核心代码存在并编译通过 | `tsc --noEmit` 与构建通过 |
| `待体验验收` | 功能可运行，但手感/视觉/听感尚未经真机实测确认 | 需真机连续操作录屏与主观打分 |
| `验收通过` | 有真实操作证据（截图/录屏/性能数据/人工确认） | 证据归档且无 P0/P1 缺陷 |
| `存在问题` | 已知体验或技术缺陷，排期修复中 | 明确记录复现步骤与目标行为 |

### 当前核心模块真实状态总览（截至 V2.7）

| 模块 | 当前状态 | 现状说明与已知待改进点 |
| :--- | :--- | :--- |
| 统一透明塑封袋（`PackageWrapper`） | `待体验验收` | 5 层结构、64×64 高度场（无头软件渲染中位 `3.0ms`）、8 材质 `bagInteractionProfile` 联动与拆袋/套袋过渡输入锁（`bagTransitioning`）已实现；待真机实测高速揉捏穿模率 |
| 原味烤红薯建模与烤裂表皮 | `待体验验收` | 已修复法线翻转并雕刻烤裂蜜肉，新增真实 3D 双半纵切与 32 扇区逐顶点贴合薯肉截面（自动化截图 `v27_vertical_cut.png` 已验）；真机手感待验收 |
| 脆皮红薯糖壳与四级碎片 | `待体验验收` | 已拆分为 `CrustSurfaceDetail`（64 微气泡 + 6 焦糖斑）+ `CrustFractureController`（受力方向向气泡吸附裂纹，彻底去除白画线）+ `CrustFragmentGeometry`（弧形双材质光滑面+透亮磨砂断面），自动化裂纹/碎裂图已验；真机连续碾碎体验待验收 |
| 紫薯奶油 & 蜜桃果冻 | `待体验验收` | 已统一装袋并接入专属 3D 纵切截面（紫薯/奶油/麻薯三层与白桃果冻）；真机手感持续打磨 |
| 8 材质实验室（含 0%→100% 动力流沙） | `待体验验收` | 14 维参数、微纹理、慢节奏成沙与 8 材质独立袋膜耦合参数已实现；8 材质真机盲测区分度待验收 |
| 横向 / 纵向切割玩法 | `待体验验收` | 已上线独立 `CutController`（严格视口比例/长宽比/耗时判定）、WebGL 局部裁剪双半分离与逐顶点拟合截面（`cutProgress: 0.906` 无报错）；真机单指手势误触率待验收 |
| 分层 ASMR 音频系统 | `待体验验收` | 已补齐 `loadExternalSamplePack` 混合真实干声加载与自动程序化降级，及后台 `visibilitychange` 暂停/恢复；真实录音采样素材包与耳机盲测待完成 |
| 极简无打扰 UI 与 6 键手机底栏 | `待体验验收` | 已彻底移除打断弹窗/提示条，390×844 截图已验；待 iOS/Android 真机触控验收 |
| 抖音小游戏适配与生命周期 | `开发中` | `useGameStore` 已补齐 `tt.getStorageSync/setStorageSync` 异常容错与坏数据自愈，`AsmrAudioEngine` 已补齐 `suspend/resume`；因早期单 Canvas 画面偏糊已在 `51e1d79` 回退，后续基于高清方案重新评估接入 |

---

## 一、产品定位与内容矩阵

### 1.1 产品定位
打造一款**纯享零打扰、写实袋装 3D 软体解压玩具**：以「真实袋装视觉 + 局部软体手感 + 多材质物理分化 + 分层 ASMR」为核心竞争力，去除一切强制任务、成就弹窗与冗余文字提示，打开即捏。

### 1.2 四款核心 3D 玩具 × 12 种口味变体
数据定义：[toys.ts](file:///home/h-youmimier/code/honshunienei/src/data/toys.ts)、[variants.ts](file:///home/h-youmimier/code/honshunienei/src/data/variants.ts)

| 玩具 | 默认材质 | 口味变体（3 款/玩具） |
| :--- | :--- | :--- |
| **原味烤红薯** (`roasted-sweet-potato`) | 慢回弹海绵 | 原味烤红薯 / 蜜薯 / 紫薯 |
| **脆皮红薯** (`crispy-sweet-potato`) | 糯米团子（内芯） | 焦糖脆壳 / 抹茶脆壳 / 莓果脆壳 |
| **紫薯奶油** (`purple-yam-cream`) | 绵密奶油 | 紫薯奶油 / 芋泥奶油 / 抹茶奶油 |
| **蜜桃果冻** (`peach-jelly`) | Q 弹果冻 | 蜜桃果冻 / 抹茶奶冻 / 莓果果冻 |

---

## 二、完整输入交互规格与手感验收体系（P0）

### 2.1 输入交互定义矩阵

| 操作类型 | 输入判定与映射规则 | 边界与冲突处理 | 当前状态 |
| :--- | :--- | :--- | :--- |
| **单指按压** | 射线检测命中食物/糖壳/沙堆后记录 `localHitPoint` 与 `localHitNormal`；按压时长映射三段压力曲线（0–0.16s 轻触、0.14–0.52s 中压、0.48–1.15s 深压），驱动袋膜凹陷与内部局部形变 | 命中区域在塑料袋内腔外或非主按键忽略；开始捏压时锁定 `OrbitControls` 防止画面乱转；触摸移出物体后仍按拖拽平面钳制，避免形变跳变 | `待体验验收` |
| **连续揉捏** | 维持单指持续按压并往复移动；每次输入增量按 `dt` 钳制（单步位移 ≤ 0.16）后叠加至弹性位移与记忆形变层，禁止直接累加无上限偏移 | 设最大允许凹陷 `maxAllowedIndent` 与每顶点径向安全余量 `vertexClearance`，连续高频点击/揉搓不发生网格自穿插或发散抖动 | `待体验验收` |
| **拖动拉伸** | 将屏幕指针位移投影到相机正对拖拽平面，再经 `mesh.matrixWorld.invert()` 转入模型局部空间；按材质 `stretchScale` 与 `friction` 映射为局部延展力而非整体平移 | 模型重心锚定在袋内中心，禁止整颗食物随鼠标飘走；黏液拉丝端点严格钳制在袋内壁（`±0.96 / ±0.90`）与 `FrontFilm` 顶面下方 | `待体验验收` |
| **横向切割 / 剥壳** | **已实现规格**（`cutController.ts`）：单指快速横向划过（水平位移 ≥ 屏幕宽 20%、水平/垂直比 ≥ 1.6、持续时间 35–480ms）触发脆壳沿轨迹掀剥；未达阈值时降级为普通搓揉并给袋膜摩擦反馈 | 仅在 `squish` 模式下生效；拆袋/套袋过渡动画期间锁定；绝不弹失败文字提示 | `待体验验收` |
| **纵向切割** | **已实现规格**（`cutController.ts` + `SquishyToyMesh.tsx`）：单指快速纵向划过（垂直位移 ≥ 屏幕高 18%、垂直/水平比 ≥ 1.6、耗时 35–480ms）通过 WebGL `localClippingEnabled` 实时切分为独立左右双半，并基于 `x≈0` 32 扇区逐顶点贴合生成无漏缝内部截面（烤蜜薯肉 / 紫薯奶油麻薯三层 / 白桃果冻），按帧时钟保持 3.2s 后平滑合拢 | 切割动画期间支持点击即刻退出继续捏；拆袋/套袋、未碎脆壳或成沙态自动禁止触发；已通过自动化视觉截图 [v27_vertical_cut.png](file:///home/h-youmimier/code/honshunienei/docs/screenshots/v27_vertical_cut.png) 验证无假圆盘漏缝 | `待体验验收` |
| **二次碾碎** | 仅在脆皮 `shattered` 阶段生效；点击或拖动按压袋内一级/二级碎片且满足局部压力/速度阈值时，碎片状态由 `intact-shard → cracked → sub-shards + crumbs` 转换，分裂生成更小三级糖片与四级糖屑 | 单片设冷却防连击穿透；总碎片数超过上限时合并为实例化糖屑；所有新生成碎片严格限制在袋内腔（`±0.90 / ±0.85`） | `待体验验收` |
| **拆袋与套袋** | 点击底栏「拆袋/套袋」触发 `SEALED ↔ UNBAGGED` 平滑过渡动画（约 0.45s）；`useGameStore` 维护 `bagTransitioning` 过渡锁，过渡完成自动解锁 | 拆袋/套袋动画期间自动忽略捏压、切壳与纵切输入避免状态冲突；`CRACKED` 绝不自动变为 `UNBAGGED` | `待体验验收` |

### 2.2 可重复手感验收测试用例

| 测试动作 | 操作方法 | 可量化验收目标 |
| :--- | :--- | :--- |
| **轻触** | 轻点物体中心 80–120ms 后松手 | 袋膜表面产生轻微反光凹陷（位移 0.01–0.03），内部食物轻微凹陷并快速平滑恢复，不触发碎裂或大幅塌陷 |
| **缓慢下压** | 按住中心持续 1.0s 不移动 | 袋膜随下压逐渐绷紧起放射细纹，食物形成连续递增的局部凹陷，无突变跳帧 |
| **快速重压** | 快速深按并保持 0.6s | 受力点形成明显深坑，外环出现可见体积补偿鼓起；整体轮廓自然不僵硬 |
| **持续按压** | 按住同一位置静止保持 3.0s | 保持稳定形变姿态，顶点位移抖动幅值 `< 0.002`，无高频震颤与穿透底面 |
| **横向拖动** | 按住表面水平拖动 80px | 产生清晰局部拉扯阻力与袋膜延迟褶皱，食物中心位移 `< 0.06`（不整颗跟着跑） |
| **松手恢复** | 重压 1.0s 后松手观察 3.0s | 袋膜与内部物体按各自阻尼恢复（如海绵袋膜先回弹、内部慢回升 1.2–2.5s；果冻 0.25–0.65s Q 弹回颤） |
| **连续按压** | 5 秒内连续快速点击/揉捏 15 次 | 形变累积不发散、无网格翻面/破面、无模型穿透袋膜或穿透桌面 |

### 2.3 高度场与形变工程指标（含 V2.7 自动化初测）

当前 `SweetPotatoSurfaceField` 采用 **64×64** 世界空间高度场（覆盖范围 `[-1.38, +1.38]`，单格精度约 `0.043` 单位）：
- **自动化无头 Chromium（SwiftShader 软件渲染）实测**：
  - 64×64 高度场 `updateFromMesh` 单帧更新耗时（10 次采样）：中位 **`3.0 ms`**（最小 `1.4 ms`，常态 `2.0–3.8 ms`，硬件 GPU 桌面端预计 `< 1.0 ms`）；
  - 3D 纵切开合度实测：`cutProgress = 0.906`，运行时控制台异常 `0`；
- **待真机实测补录**：
  - 形变贴合误差：目标袋膜与物体接触区平均间隙 `0.012–0.028` 单位；
  - 穿模率：连续 30 秒随机按压/拖拽采样中，物体/碎片顶点超出 `FrontFilm` 的帧占比目标 **`< 0.5%`**（严重穿透 `0%`）；
  - 中低端手机实机单帧高度场耗时目标 `< 3.0 ms`。

---

## 三、糖壳碎裂系统三模块重构规范与视觉验收（P0）

> **设计红线**：裂纹、糖壳表面纹理与碎片几何是三个相互关联但职责完全独立的系统。严禁使用单张静态裂纹贴图冒充真实碎裂，严禁把纯白分叉线条当作糖壳材质。

### 3.1 三模块解耦架构（V2.7 已落地）

| 模块名 | 核心职责 | V2.7 代码落地与实测截图 | 状态 |
| :--- | :--- | :--- | :--- |
| **`CrustSurfaceDetail`** | 负责糖壳本体视觉质感：64 颗微气泡、6 处焦糖斑、浅琥珀到深红棕自然流淌与对应粗糙度/凹凸图 | 独立模块 [crustSurfaceDetail.ts](file:///home/h-youmimier/code/honshunienei/src/engine/crustSurfaceDetail.ts)，裂纹实景图 [v27_crispy_3mod_intact_cracking.png](file:///home/h-youmimier/code/honshunienei/docs/screenshots/v27_crispy_3mod_intact_cracking.png) 已验 | `待体验验收` |
| **`CrustFractureController`** | 负责受力方向偏移、裂纹尖端向邻近微气泡薄弱点吸附、暗焦糖裂隙+微金色内反射光泽（彻底杜绝纯白画线）与磨砂裂缝粗糙度图 | 独立模块 [crustFractureController.ts](file:///home/h-youmimier/code/honshunienei/src/engine/crustFractureController.ts)，与 `CrispyCrustLayer.tsx` 实时受力方向联动 | `待体验验收` |
| **`CrustFragmentGeometry`** | 负责四级碎片真实几何生成：一级大块保留弧度、真实薄壳厚度、`ExtrudeGeometry` 双材质组（Group 0 光滑糖衣 + Group 1 透亮暖琥珀微磨砂断面）与收紧袋内腔限位 | 独立模块 [crustFragmentGeometry.ts](file:///home/h-youmimier/code/honshunienei/src/engine/crustFragmentGeometry.ts)，碎裂实景图 [v27_crispy_3mod_cracked.png](file:///home/h-youmimier/code/honshunienei/docs/screenshots/v27_crispy_3mod_cracked.png) 已验 | `待体验验收` |

### 3.2 糖壳碎裂 7 项视觉真实性验收清单
- [ ] **糖壳厚度感**：大/中碎片侧边可见 1.5–3mm 比例真实薄壳厚度，非纸片单面。
- [ ] **受力方向裂纹**：裂纹从实际触摸点沿受力主方向放射分叉，连续两次点击不同位置裂纹形态明显不同。
- [ ] **纹理融合**：裂纹边缘与糖壳微气泡、焦糖斑自然过渡，无生硬白色画线感。
- [ ] **大块曲率保留**：一级大糖片（8–15 片）保留对应位置红薯曲面弧度。
- [ ] **断裂截面材质**：断裂侧面具备半透明磨砂折射感，区别于光滑糖衣表面。
- [ ] **袋内摩擦与堆积**：碎片落入袋底后沿袋壁摩擦减速并自然堆叠，绝不爆炸飞出或穿袋。
- [ ] **真实二次碾碎**：按压中大碎片时原碎片消失并真实分裂为多片更细三级糖片与四级糖屑。

---

## 四、八种材质独立性验证规范（P1）

> **核心原则**：14 维参数表只是基础手段，参数数值不同不等于玩家手感不同。每种材质必须具备至少一项**不可替代的核心行为**，且与透明塑料袋的联动手感必须可明显区分。

### 4.1 不可替代核心行为与区分对照表

| 材质 | 必须突出的独特体验 | 易混淆对照材质与区分验收红线 | 塑料袋联动差异要求 | 状态 |
| :--- | :--- | :--- | :--- | :--- |
| **慢回弹海绵** (`slow-foam`) | 深压痕、1.2–2.5s 缓慢记忆回升、压痕微暗 | 对比「云朵慕斯」：海绵压痕更深更局部、回升有轻微二次蓬松弹起 | 袋膜快于海绵先回弹，短暂出现微妙空隙感 | `待体验验收` |
| **Q 弹果冻** (`bouncy-jelly`) | 快速过冲弹跳（0.25–0.65s）、全身果冻晃动、透光 | 对比「水晶冰泥」：果冻更水润通透、松手连续多周期晃动更明显 | 松手后袋膜随果冻回颤产生轻微相位延迟波纹 | `待体验验收` |
| **拉丝黏液** (`stretchy-slime`) | 拖动拉出连续多股黏液丝、颈缩变细、超阈自然断开回弹 | 唯一具备主动拉伸黏丝与断开回缩音效的材质 | 拖动时高黏附带动袋膜产生明显侧向牵拉褶皱 | `待体验验收` |
| **糯米团子** (`mochi-dough`) | 粉感哑光、柔韧耐拉不撕裂、圆润 Q 软堆积 | 对比「绵密奶油」：团子有韧性回弹（0.7–1.4s），不永久塌陷 | 袋膜起柔和圆润折痕，中等摩擦牵拉 | `待体验验收` |
| **绵密奶油** (`whipped-cream`) | 裱花纹理、局部塌陷并向四周挤压堆积留形 | 对比「糯米团子」：松手后保持挤压堆积形状直至点重捏 | 堆积隆起处顶起袋膜形成明显局部鼓包 | `待体验验收` |
| **动力流沙** (`kinetic-sand`) | 0%→100% 渐进压碎成细腻沙堆、零弹跳、可挖沟推脊、聚拢复原 | 唯一发生固→散粒态彻底瓦解并支持成沙后继续塑形的材质 | 几乎无侧向黏连；随塌陷袋膜高度同步下沉紧贴沙丘与指沟 | `待体验验收` |
| **水晶冰泥** (`crystal-putty`) | 高折射晶体质感、紧实利落压痕、清脆短促回弹 | 对比「Q 弹果冻」：更紧实有阻力、边界利落、带内部晶体/气泡闪光 | 接触面张力高、高光边缘锐利 | `待体验验收` |
| **云朵慕斯** (`cloud-mousse`) | 低饱和柔光、超大范围蓬松空气压缩、极低边缘鼓起、无弹跳慢回充 | 对比「慢回弹海绵」：受力半径更宽、几乎不向周围鼓起、更轻盈无回弹震动 | 袋膜大面积轻柔下陷，折痕最浅最柔和 | `待体验验收` |

---

## 五、音效系统：混合方案与主观验收标准（P1）

### 5.1 当前现状与混合升级进展（V2.7）
- **现状**（[asmrAudioEngine.ts](file:///home/h-youmimier/code/honshunienei/src/engine/asmrAudioEngine.ts)、[crispySoundEngine.ts](file:///home/h-youmimier/code/honshunienei/src/engine/crispySoundEngine.ts)、[materialAudioController.ts](file:///home/h-youmimier/code/honshunienei/src/engine/materialAudioController.ts)）：
  - 已新增混合采样加载接口 `asmrAudio.loadCrispyExternalSamplePack(urls)` / `CrispySugarSoundEngine.loadExternalSamplePack()`，支持按分类加载真实录制干声并在加载失败或离线时自动无感回退至 28 组预烘焙程序化采样；
  - 已补齐 `AsmrAudioEngine.suspend()` / `resume()` 并接入 `App.tsx` 的 `visibilitychange` 后台切出静音与前台恢复；
- **待补项**：仍需录制或引入正版授权的 5 类核心真实干声短音频（糖壳脆裂、糖片轻碰、塑料袋搓揉、奶油挤压、果冻回弹）并完成入耳式耳机盲测验收。

### 5.2 混合音效演进方案（P1 升级路径）
1. **真实基础采样库**：录制或引入正版授权的 5 类核心干声短采样（压缩为 48–64kbps OGG/M4A，总量控制在 `≤ 350KB`）：糖壳脆裂 4 变体、糖片轻碰 4 变体、塑料袋搓揉 3 变体、奶油/软糯挤压 3 变体、果冻水润回弹 2 变体。
2. **程序化力度与音色微调**：在真实采样基础上由 Web Audio 实时叠加随机微音高（±4%）、滤波截止频率（随力度/袋膜阻隔变化）与包络裁剪，避免机械重复。
3. **物理事件严格绑定**：仅由真实裂纹扩展、碎片脱落、超阈碰撞与碾碎事件触发，静止即停声。
4. **分级动态混音与限流**：按碎片质量/速度映射音量，同帧多碎片碰撞自动合并限流，袋膜总线压低 6–8dB 不盖过主材质声。
5. **降级兼容**：若采样加载失败或抖音低版本不支持 Web Audio，自动回退至现有程序化合成或 `tt.createInnerAudioContext` 采样池。

### 5.3 主观听感盲测验收标准
- 戴入耳式耳机盲听 30 秒，测试者能在**不看画面**的前提下准确区分：烤红薯软压、脆皮糖壳碎裂、塑料袋摩擦、动力流沙碾压、Q 弹果冻至少 4 类声音；
- 脆皮碎裂听感像「隔着塑料袋捏碎薄糖衣」，**绝不能像摔碎玻璃杯或塑料爆音**；
- 连续高频捏压 20 秒无削波爆音、无高频刺耳堆积、静止后 0.5 秒内彻底安静。

---

## 六、系统技术架构与目录结构

### 6.1 技术栈
- **Web 正式版**：React 18 + TypeScript 5.6 + Vite 6（`es2020`）+ Three.js 0.170 + React Three Fiber 8 + Drei 9 + Zustand 5 + Web Audio API。
- **跨平台存储与生命周期基座**：`useGameStore.ts` 已兼容 `tt.getStorageSync/setStorageSync` 与 `localStorage` 异常自愈；`App.tsx` + `AsmrAudioEngine` 已接入前后台音频暂停/恢复。

### 6.2 模块架构图

```mermaid
flowchart TD
    UI["UI 交互层 (Web React)"] --> Store["状态管理 & 容错持久化 (useGameStore)"]
    Store --> Scene["3D 舞台 (StudioScene · localClippingEnabled)"]
    Scene --> Wrapper["统一塑封袋 (PackageWrapper · bagTransitioning)"]
    Wrapper --> Toy["食物软体 & 3D纵切 (SquishyToyMesh + CutController)"]
    Wrapper --> Crispy["脆皮三模块 (SurfaceDetail / FractureController / FragmentGeometry)"]
    Toy --> Sand["0%-100% 流沙堆与沙粒 (KineticSandLayer)"]
    Toy --> Internal["内部结构 (MaterialInternalStructure)"]
    Toy --> Deformer["局部软体形变器 (SoftBodyDeformer)"]
    Toy --> Visual["零闪烁 PBR & 微纹理 (MaterialVisualController)"]
    Toy --> SurfaceField["64x64 表面高度场 (SweetPotatoSurfaceField)"]
    Crispy --> SurfaceField
    Sand --> SurfaceField
    SurfaceField --> BagEngine["袋膜弹簧阻尼引擎 (PlasticBagDeformer)"]
    Toy --> Audio["混合分层 ASMR 音频 (asmrAudioEngine)"]
    Crispy --> Audio
```

### 6.3 关键代码目录
- `src/data/`：`toys.ts`、`variants.ts`、`materialPresets.ts`
- `src/engine/`：`sweetPotatoModel.ts`、`proceduralGeometries.ts`、`softBodyDeformer.ts`、`plasticBagEngine.ts`、`crustSurfaceDetail.ts`、`crustFractureController.ts`、`crustFragmentGeometry.ts`、`crustFractureSystem.ts`、`cutController.ts`、`materialPresetRegistry.ts`、`materialMicroTextures.ts`、`materialVisualController.ts`、`materialPhysicsController.ts`、`asmrAudioEngine.ts`、`crispySoundEngine.ts`、`materialAudioController.ts`
- `src/components/scene/`：`StudioScene.tsx`、`PackageWrapper.tsx`、`SquishyToyMesh.tsx`、`CrispyCrustLayer.tsx`、`KineticSandLayer.tsx`、`MaterialInternalStructure.tsx`、`TactileSurprises.tsx`
- `src/components/ui/`：`TopBar.tsx`、`BottomDock.tsx`、`MaterialPopover.tsx`、`VariantPopover.tsx`、`FeelSlidersPopover.tsx`、`ToyCabinetModal.tsx`、`DevInspectorPanel.tsx`（仅 DEV）

---

## 七、抖音小游戏上线准备方案（P0 补齐项）

> **明确前提**：已有 `build:douyin` 构建命令和 `minigame/bundle.js` **不等于**完成抖音小游戏上线适配。上线提审前必须逐项完成以下三大板块并真机验收。

### 7.1 抖音平台 API 接入核查与待补方案

| 平台能力 | 代码现状核查（`src/douyin/`） | 上线前必须补齐的工作 | 当前状态 |
| :--- | :--- | :--- | :--- |
| **启动入口** | 已通过 `minigame/game.js` + `adapter.js` + `tt.createCanvas()` 启动 | 在抖音开发者工具与 iOS/Android 真机验证 WebGL2 / WebGL1 自动降级、抗锯齿与首次清屏无黑闪 | `开发中` |
| **触摸事件** | 已接入 `tt.onTouchStart/Move/End/Cancel` 并按 HUD → 3D 路由 | 补齐多指缩放/旋转防抖、手势中断归位、边界触控防失焦；**单 Canvas HUD 所有按钮/面板需逐个真机实测**（不可假定与 Web DOM 一致） | `开发中` |
| **音频生命周期** | 仍复用 Web Audio `AudioContext` | **P0 缺口**：补齐首次触摸强制 `resume()`、`tt.onAudioInterruptionBegin/End` 恢复、切后台自动 `suspend()`，并增加 `tt.createInnerAudioContext` 降级层应对低版本 iOS 抖音 Web Audio 静音问题 | `存在问题` |
| **页面前后台切换** | `platformBridge.ts` 仅接了 `tt.onShow`（侧边栏判断） | **P0 缺口**：补接 `tt.onHide` 暂停 `requestAnimationFrame` 渲染循环、冻结物理 `dt`（防止回前台超大 `dt` 炸飞网格）、静音音频，并在 `tt.onShow` 平滑恢复 | `存在问题` |
| **本地存档持久化** | `useGameStore.ts` 默认使用 `localStorage` | 封装兼容层优先调用 `tt.getStorageSync / tt.setStorageSync`，包裹 `try/catch` 防止坏数据导致白屏崩溃，异常时安全重置默认值 | `存在问题` |
| **平台分享与录屏** | 已接 `tt.showShareMenu`、`tt.onShareAppMessage`、`tt.getGameRecorderManager` | 补齐分享取消/失败的静默容错、录屏权限拒绝兜底、不足 3 秒提示规范与合规分享图配置 | `待体验验收` |
| **资源加载与失败重试** | 当前 100% 程序化，无外链资源 | 后续接入真实音频/压缩纹理时，使用 `tt.getFileSystemManager()` 本地缓存 + 指数退避重试（最多 3 次）+ 程序化降级兜底 | `未开发` |
| **安全区与胶囊避让** | 已调用 `tt.getMenuButtonBoundingClientRect()` 预留右上角胶囊区 | 需在刘海屏（iPhone 14/15/16）、挖孔屏与折叠屏真机逐一验证无遮挡 | `待体验验收` |

### 7.2 包体预算与资源管理方案

#### 当前实测包体数据（V2.7）
- **Web 生产包（`dist/`）**：总计 **`1.34 MB`**（gzip 后约 **`381 KB`**，其中 `vendor-three` 1,048 KB / gzip 295 KB，`index` 262 KB / gzip 79.8 KB，`css` 28.4 KB / gzip 5.85 KB）。
- **抖音小游戏包**：早期单 Canvas 重写版本因画质偏糊已于 `51e1d79` 回退；当前通用核心层已预留 `tt.getStorageSync` 容错存储与 `suspend/resume` 音频生命周期，待高清方案确定后重新打包测量。

#### 后续内容扩充的资源治理标准
- **包体红线**：抖音首包严格控制 `≤ 2.5 MB`（为后续真实音频与新玩具预留空间）；总资源量超过 `4 MB` 时立即启用 `game.json` 的 `subpackages` 按玩具系列分包加载。
- **3D 几何与纹理策略**：外部模型统一走 glTF 2.0 + Draco 压缩；纹理在移动端优先压缩为 KTX2/WebP（单张贴图上限 `512×512`，微纹理低端机自动降为 `128×128`）。
- **音频管理**：单条干声采样控制在 `0.15–0.8s`、单声道 32kHz、48–64kbps，按当前玩具懒加载并复用 `AudioBuffer`，切换玩具或后台时释放闲置节点。
- **资源缓存与重试**：已生成/已加载的几何体、贴图和采样通过全局注册表复用；组件卸载严格执行 `.dispose()` 防止 GPU 显存泄漏。
- **低端设备自动降级**：`detectDevicePerfTier()` 判定为 `low` 时自动关闭实时阴影、锁定 `dpr = 1.0`、微纹理降至 `128`、碎片/沙粒实例数降至 `45%`、塑料袋高度场降频为隔帧更新。

### 7.3 真实手机性能与稳定性测试矩阵（内部验收目标）

> 以下指标为项目**内部质量验收目标**（非抖音官方审核硬性标准），须在至少 3 台真机（如 iOS 中高端、Android 中端、Android 入门低端机）完成实测并回填实测值：

| 测试项目 | 内部建议验收目标 | 测试方法 | 实测状态 |
| :--- | :--- | :--- | :--- |
| **首次启动耗时** | **≤ 3.0 秒** 进入可交互状态（优化目标） | 清缓存冷启动，计时至首帧可响应捏压 | `待真机实测` |
| **常规运行帧率** | 稳定 **30–60 FPS**（低端机 ≥ 30 FPS 稳帧，中高端 ≥ 50 FPS） | 常规旋转与单指轻捏 60 秒记录平均帧率与 1% Low FPS | `待真机实测` |
| **连续高强度捏压** | 无明显掉帧（帧率波动 `< 15%`） | 连续快速揉捏、拉丝 30 秒观察帧时间峰值 | `待真机实测` |
| **100+ 碎片同屏** | 脆皮完全碎裂 + 二次碾碎不出现严重卡顿（`≥ 30 FPS`） | 脆皮红薯碎裂至 4 级全量碎片并连续扫开碾碎 | `待真机实测` |
| **切换材质 / 玩具** | 切换耗时 `< 150ms`，无黑屏闪烁与卡死 | 连续轮切 4 玩具 × 8 材质共 32 次切换 | `待真机实测` |
| **10 分钟长跑内存** | 连续游玩 10 分钟无明显内存持续爬升（增长 `< 15%`），无 WebGL Context Lost | 循环切玩具、碎裂、流沙成沙与复原 10 分钟监控 JS Heap 与显存 | `待真机实测` |
| **切后台恢复** | 锁屏/切微信/来电后返回，画面、物理、音效与操作 100% 正常 | 捏压/碎裂/流沙中途切后台 30 秒再返回 | `待开发补齐后测` |
| **低端设备降级** | 自动触发低配档位，不闪退、不发热降频至 `< 20 FPS` | 入门安卓机实测降级开关与帧率表现 | `待真机实测` |

---

## 八、优化排期与当前落地进度（V2.7）

| 优先级 | 任务项 | V2.7 落地状态 | 剩余闭环项 |
| :--- | :--- | :--- | :--- |
| **P0-1** | 跨平台容错存储与音频生命周期 | `已实现`（`useGameStore` 接入 `tt.getStorageSync/localStorage` 容错自愈，`App.tsx` + `AsmrAudioEngine` 接入前后台音频暂停/恢复） | 抖音高清渲染方案确定后补齐真机 `tt.onHide` / HUD 全量走查 |
| **P0-2** | 糖壳碎裂三模块解耦精修 | `待体验验收`（已拆分为 `CrustSurfaceDetail / CrustFractureController / CrustFragmentGeometry`，自动化裂纹与碎裂截图通过） | 真机验证 100+ 碎片连续二次碾碎手感与帧率 |
| **P0-3** | 输入交互补齐（纵切 + 拆袋锁） | `待体验验收`（已实现 `bagTransitioning` 动画锁、`CutController` 横/纵切判定、真实 WebGL 双半纵切与 32 扇区无漏缝拟合截面，自动化截图通过） | 真机单指快速横/纵切误触率测试 |
| **P1-1** | 混合 ASMR 真实采样升级 | `开发中`（已建成 `loadExternalSamplePack` 混合加载与自动降级引擎） | 录制/采购 5 类真实干声短音频并完成耳机盲测 |
| **P1-2** | 8 材质区分度与袋膜联动验收 | `待体验验收`（8 材质 `bagInteractionProfile` 已接入 `PlasticBagDeformer`） | 真机逐项录制 8 材质对照手感并盲测微调 |
| **P1-3** | 3 机型真机性能压测回填 | `待真机实测`（已完成无头自动化初测：`64×64` 高度场中位 `3.0ms`、`cutProgress: 0.906`、零报错） | 在 iOS + Android 中/低端真机补齐 7.3 节 8 项实测数据 |

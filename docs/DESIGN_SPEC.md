# 《红薯捏捏研究所 · SWEET POTATO CLUB》产品与技术设计方案

> **文档版本**：V1.0（已落地首版精品 Demo + P1/P2 扩展架构）  
> **仓库名**：`potato-squishy`  
> **核心理念**：操作可以简单，但每一次操作都不能显得廉价。把「捏、压、揉、拉、碎、碾、松手」打造成有体积感、有材质差异、有声音层次的治愈系 3D 数字玩具。

---

## 1. 产品定位与体验分层

### 1.1 产品定位
**SWEET POTATO CLUB（红薯捏捏研究所）** 是一款以 **3D 局部软体交互 + 多阶段脆皮碎裂 + 分层 ASMR 音效 + 精致收藏陈列** 为核心的 Web 治愈系电子捏捏玩具（同时适配桌面与移动端浏览器）。

### 1.2 六层产品竞争力模型

```mermaid
flowchart LR
    L1["第一层：手感\n真实局部形变与回弹"] --> L2["第二层：视觉\n微缩摄影棚与细腻材质"]
    L2 --> L3["第三层：声音\n力度相关分层 ASMR"]
    L3 --> L4["第四层：内容\n差异化材质与脆皮惊喜"]
    L4 --> L5["第五层：创造\nDIY 自由定制工坊"]
    L5 --> L6["第六层：收藏\n陈列架与陪伴感"]
```

### 1.3 首版 V1 精品范围（已实现）
遵循「先打磨 4 款精品级玩具，再扩展完整世界」的策略，首版交付 4 款具备完全独立 3D 造型、独立材质、独立物理手感与独立音效的代表作：

| 玩具名称 | 英文名 | 材质类型 | 核心手感特征 | 核心记忆点 |
| --- | --- | --- | --- | --- |
| **原味烤红薯** | Roasted Sweet Potato | `soft-dough`（软糯慢回弹） | 高柔软、高留痕、低弹性、慢回弹 | 焦糖烤痕 + 金黄蜜薯露肉，指印深陷后舒缓鼓起 |
| **脆皮红薯** | Caramel Wax Potato | `crispy-wax`（双层脆壳·软芯） | 外壳高阻脆裂 + 内芯超软湿润 | 受击点扩散随机分叉裂纹 → 26 片 3D 碎片掉落 → 碎片可二次碾碎/扫开 + 揉捏蜂蜜软芯 |
| **紫薯奶油** | Purple Yam Cream | `cream`（绵密裱花奶油） | 低阻力、顺滑拉扯、中速蓬松回弹 | 6 瓣螺旋双色裱花造型 + 随形变同步起伏的珍珠糖粒 |
| **蜜桃果冻** | Peach Jelly | `jelly`（清透 Q 弹果冻） | 高弹性、低阻尼、近零留痕、高频晃动 | 白桃心形裂沟 + 次表面透光质感 + 跟随抖动的薄荷叶 |

---

## 2. 信息架构与交互体验设计

### 2.1 页面布局原则
- **开屏即玩**：进入页面直接呈现 3D 微缩展示台（占视口约 85% 面积），不设弹窗阻断或冗余任务卡片。
- **奶油玻璃浮层**：顶栏（品牌标识、当前玩具名与收藏心形、收藏进度、静音与音频设置）与底栏（4 款玩具快捷切换条、捏捏/旋转切换、手感调节、一键复原、玩具柜入口）均采用半透明暖白毛玻璃胶囊，绝不抢夺 3D 玩具视觉焦点。
- **移动优先触摸防冲突**：3D 画布启用 `touch-action: none`、`overscroll-behavior: none` 与安全区适配（`env(safe-area-inset-*)`），确保手指拖动拉伸、双指缩放与浏览器下拉刷新/页面滚动零冲突。

### 2.2 核心手势交互矩阵

| 用户操作 | 捏捏模式（默认） | 旋转观察模式 | 脆皮碎裂后（盘面碎片） |
| --- | --- | --- | --- |
| **单击 / 轻点** | 局部瞬时指压凹陷 + 弹性回弹 + 轻触音效 | 仅观察不触发形变 | 点击任意碎片 → **清脆碾碎**为 2–3 块更小碎屑（最多碾 2 阶化为糖尘） |
| **按住不放** | 持续向内深陷（按饱和曲线递增阻力）+ 周围体积外鼓 | — | 脆壳未碎时持续扩散裂纹直至碎裂 |
| **在玩具上拖动** | 沿相机平面进行横向/纵向拉伸、揉捏与轻微扭曲 | 绕玩具平滑旋转视角 | 在瓷盘碎片区拖动 → **扫开/拨动碎片**伴随瓷盘摩擦轻响 |
| **在空白背景拖动** | 自动平滑旋转相机观察各个角度 | 绕玩具平滑旋转视角 | 平滑旋转相机 |
| **双指捏合 / 滚轮** | 缩放观察距离（`2.8`–`6.6` 单位） | 缩放观察距离 | 缩放观察距离 |
| **松开手指** | 释放弹性势能 + 材质专属回弹音效与余震 | 阻尼惯性停稳 | 碎片按惯性滑行并自然停稳 |
| **快速连击** | 速度脉冲叠加，果冻产生剧烈 Q 弹波纹晃动 | — | 连续清脆裂纹或连环碾碎碎片 |

---

## 3. 技术架构与工程目录

### 3.1 技术栈选型

| 层级 | 技术方案 | 用途 |
| --- | --- | --- |
| 前端框架 | React 18 + TypeScript 5 + Vite 6 | UI 组件、类型安全、高速热更新与分包构建 |
| 3D 渲染 | Three.js + React Three Fiber + Drei | 3D 场景、PBR 物理材质、程序化柔光环境、接触阴影、轨道相机 |
| 软体物理 | 自研逐顶点软体形变引擎（`SoftBodyDeformer`） | 局部凹陷、体积守恒外鼓、拉伸扭曲、网格邻接耦合与阻尼弹簧回弹 |
| 脆裂系统 | 动态 Offscreen Canvas 裂纹 + 刚体碎片物理 | 受击点随机裂纹生成、3D 碎片弹跳/碰撞/二次碾碎与扫开 |
| 音频引擎 | Web Audio API 程序化 ASMR 合成器 | 力度/材质分层音效、房间微混响、动态压缩与并发限流 |
| 状态与持久化 | Zustand + `localStorage`（P2 扩展至 IndexedDB） | 玩具切换、收藏状态、手感参数、捏压/碾碎计数持久化 |

### 3.2 系统模块关系

```mermaid
flowchart TD
    UI["UI 控制层\nTopBar / BottomDock / FeelSliders / ToyCabinet"] --> Store["状态管理层\nuseGameStore (Zustand + persist)"]
    Store --> Scene["3D 舞台层\nStudioScene (Lighting / CeramicDish / OrbitControls)"]
    Scene --> ToyMesh["核心交互网格\nSquishyToyMesh"]
    Scene --> CrustLayer["脆皮双层交互\nCrispyCrustLayer"]
    ToyMesh --> Deformer["软体形变引擎\nSoftBodyDeformer"]
    ToyMesh --> Geo["程序化 3D 几何与贴图\nproceduralGeometries"]
    CrustLayer --> Deformer
    CrustLayer --> Fracture["裂纹与碎片引擎\ncrustFractureSystem"]
    ToyMesh --> Audio["ASMR 音频引擎\nasmrAudioEngine"]
    CrustLayer --> Audio
    UI --> Audio
```

### 3.3 项目目录结构

```text
potato-squishy/
├── docs/
│   └── DESIGN_SPEC.md                         # 本产品与技术设计方案
├── index.html                                 # 移动端 viewport / theme-color 配置
├── vite.config.ts                             # Vite 配置与 three/react 手动分包
└── src/
    ├── types/toy.ts                           # 物理参数、材质类型、收藏数据结构
    ├── data/toys.ts                           # 4 款首发精品捏捏完整配置
    ├── store/useGameStore.ts                  # Zustand 状态管理与本地持久化
    ├── engine/
    │   ├── softBodyDeformer.ts                # 逐顶点局部软体形变、体积守恒与弹簧回弹引擎
    │   ├── proceduralGeometries.ts            # 4 款高细分 3D 造型与微表面贴图生成器
    │   ├── crustFractureSystem.ts             # 动态 UV 分叉裂纹 Canvas + 3D 碎片生成与拆分
    │   └── asmrAudioEngine.ts                 # Web Audio API 实时分层 ASMR 音频合成引擎
    ├── components/
    │   ├── scene/
    │   │   ├── StudioScene.tsx                # 微缩摄影棚灯光、陶瓷展示盘、微震动与相机
    │   │   ├── SquishyToyMesh.tsx             # 3D 捏捏本体交互、材质与联动装饰（叶片/糖珠）
    │   │   └── CrispyCrustLayer.tsx           # 脆皮外壳、裂纹触发、碎片物理与碾碎/扫开交互
    │   └── ui/
    │       ├── TopBar.tsx                     # 顶栏（品牌、收藏、音频设置抽屉）
    │       ├── BottomDock.tsx                 # 底栏（4 款快捷切换、模式、手感、复原、玩具柜）
    │       ├── FeelSlidersPopover.tsx         # 实时手感参数微调面板
    │       ├── CrispyStatusPill.tsx           # 脆皮红薯专属阶段状态与碎片余量指示
    │       ├── ToyCabinetModal.tsx            # 陈列架风格玩具收藏馆
    │       └── OnboardingHint.tsx             # 首次进入手势轻提示（操作一次后自动淡出）
    └── styles/globals.css                     # 奶油治愈系设计 Token 与移动端响应式样式
```

---

## 4. 设计突破一：真实 3D 局部软体形变算法

源码实现：[softBodyDeformer.ts](file:///home/h-youmimier/code/honshunienei/src/engine/softBodyDeformer.ts)

### 4.1 逐顶点状态建模
每个高细分玩具网格（约 3,000–3,500 顶点）为每个顶点 $i$ 维护：
- `restPos[i]` / `restNorm[i]`：静态参考位置与法线
- `disp[i]` / `vel[i]`：当前弹性位移与速度向量
- `plastic[i]`：记忆慢回弹残留位移（用于模拟烤红薯和奶油的「指印留痕」）
- 压缩稀疏邻接表（`adjOffsets` / `adjNeighbors`）：构建时对 **UV 接缝处重合顶点自动焊接链接**，确保极限拉扯时绝对不会出现接缝裂口。

### 4.2 按压、体积守恒与拉伸模型
1. **局部指压凹陷**：在局部命中点 $P$ 处，以高斯衰减曲线 $w = \exp(-d^2 / 2\sigma^2)$ 沿表面法线 $-N$ 推入顶点，并结合平底指腹截断曲线，形成真实拇指按压凹坑。
2. **体积守恒外鼓环（Volume Conservation Bulge）**：在按压点外围环形区域（$0.38R \sim 2.15R$），按正弦钟形权重将顶点沿法线向外推挤，使软体在按压时呈现「中间凹、四周鼓」的真实肉感。
3. **定向拖拽拉伸与有机扭曲**：将光标在相机平面的拖动位移映射至模型局部空间，对落点附近顶点施加平滑拉伸，同时通过 $(P - C) \times \Delta D$ 叠加轻微偏心扭转，并随拖拽适度迁移按压中心实现「揉捏轨迹」。
4. **瓷盘底面接触压扁**：当顶点被压至底面 $y < \text{floorY}$ 时，约束其贴合盘面并将穿透量转化为水平径向延展。
5. **二阶子步弹簧阻尼积分 + Laplacian 邻接耦合**：每帧执行 2 个子步保证高弹性果冻在低帧率下仍绝对稳定，并引入邻居平均位移耦合项让形变如波浪般流畅传递；同步将法向应变映射为微弱顶点明暗变化（凹坑内微妙加深、外鼓处微亮），并动态重算法线。

### 4.3 物理参数与 4 款玩具预设对照

| 物理参数 | 含义 | 原味烤红薯 | 脆皮红薯（内芯） | 紫薯奶油 | 蜜桃果冻 |
| --- | --- | :---: | :---: | :---: | :---: |
| `softness` | 柔软度（凹陷深度与影响半径） | 0.82 | 0.90 | 0.88 | 0.72 |
| `elasticity` | Q 弹度（弹簧刚度与回弹过冲） | 0.34 | 0.42 | 0.52 | **0.94** |
| `viscosity` | 黏稠/指印留痕强度 | **0.78** | 0.72 | 0.64 | 0.16 |
| `resistance` | 按压阻力 | 0.36 | 0.28 | 0.24 | 0.44 |
| `recovery` | 回弹速度（记忆位移衰减率） | **0.32** | 0.40 | 0.54 | **0.92** |
| `friction` | 表面摩擦感 | 0.58 | 0.42 | 0.35 | 0.18 |
| `brittleness` | 外壳脆裂灵敏度 | — | **0.76** | — | — |

---

## 5. 设计突破二：双层脆皮裂纹与碎片二次交互系统

源码实现：[crustFractureSystem.ts](file:///home/h-youmimier/code/honshunienei/src/engine/crustFractureSystem.ts)、[CrispyCrustLayer.tsx](file:///home/h-youmimier/code/honshunienei/src/components/scene/CrispyCrustLayer.tsx)

### 5.1 多阶段交互状态机

```mermaid
stateDiagram-v2
    [*] --> Intact: 完好焦糖蜡壳包裹蜂蜜软芯
    Intact --> Cracking: 首次按压受击点 UV\n局部凹陷 + 分叉裂纹扩散 + 微震动
    Cracking --> Cracking: 持续点按或长按不同部位\n累加新分叉裂纹，完整度递减
    Cracking --> Shattered: 完整度归零\n爆裂生成 26 片 3D 碎片 + 糖尘 + 软芯弹跳露出
    Shattered --> Shattered: 1) 直接揉捏蜂蜜软芯\n2) 点击碎片二次碾碎 (0阶->1阶->2阶->糖尘)\n3) 盘面拖动扫开碎片
    Shattered --> Intact: 点击「重新裹壳」一键复原
    Cracking --> Intact: 点击「重新裹壳」一键复原
```

### 5.2 关键技术实现
- **非模板化动态裂纹（`CrustCrackCanvas`）**：维护 `1024×512` 的颜色与凹凸双离屏 Canvas。每次点击外壳，在精确命中的 UV 坐标处递归生成 4–7 条随机偏转的主裂纹与二级分支，叠加**蜡壳特有的发白应力晕（Stress Whitening）**与深琥珀色裂沟，并处理 $u=0/1$ 跨缝无缝包裹，保证每一次破裂的纹路都独一无二。
- **实体厚度 3D 碎片（`createShardVariantGeometries`）**：生成 6 种 5–7 边不规则倒角弯曲多边形薄壳几何体。碎裂瞬间按斐波那契球面分布在红薯外表面真实位置生成 26 片碎片，沿远离受击点方向爆裂飞散，受重力跌落瓷盘弹跳并受盘沿约束留在展示盘内，同时自动避开中央软芯占地避免穿模。
- **碎后继续玩**：
  - **点击碾碎**：`tier 0` 大片碎成 3 片 `tier 1` 中片 → 再点碎成 2 片 `tier 2` 小碎屑 → 再点化为焦糖微尘消散，伴随颗粒感清脆 `CRUNCH` 音效。
  - **拖动扫开**：盘面内置透明扫动接收层，手指划过碎片区域即可带动周围碎片滑行、旋转并触发轻脆瓷盘摩擦声；未靠近碎片处的拖拽仍自动透传给相机旋转。

---

## 6. 视觉设计系统、3D 造型与材质方案

### 6.1 色彩与微缩摄影棚规范
- **色彩体系**：奶油白 `#FFF8F0`、蜜桃粉 `#F5C5C5`、红薯橙 `#D99565`、焦糖棕 `#8B5C43`、奶油黄 `#F4E2B8`、柔和紫 `#D9C8EA`。
- **零外部依赖柔光棚（[StudioScene.tsx](file:///home/h-youmimier/code/honshunienei/src/components/scene/StudioScene.tsx)）**：采用暖主柔光 + 蜜桃侧补光 + 轮廓背光三点布光，并结合 Drei `<Environment>` 内置程序化 `<Lightformer>` 柔光箱生成通透的果冻与焦糖高光反射（完全不依赖外部 HDRI 网络请求，离线/内网同样 100% 稳定）。
- **微缩展台 grounding**：手工温润釉面陶瓷小碟 + 动态软接触阴影（`<ContactShadows>`），既赋予玩具真实桌面比例，又为脆皮碎片提供物理落点。

### 6.2 四款模型造型与 PBR 材质策略
- **原味烤红薯**：水平微弯胖薯轮廓 + 两端自然收尖 + 底部微平贴盘；顶点色融合薯皮红棕、焦糖烤斑与肩部金黄蜜肉露口；叠加程序化薯皮微孔 `bumpMap` 与局部蜜糖光泽 `roughnessMap`（`roughness: 0.72`, `sheen: 0.48`）。
- **脆皮红薯**：内芯为湿润高光金橙蜂蜜薯肉（`roughness: 0.24`, `clearcoat: 0.88`）；外层按 `1.055x` 包裹有机厚薄变化的半透明焦糖蜡壳（`clearcoat: 1.0`, `opacity: 0.86`, `DoubleSide`）。
- **紫薯奶油**：圆润紫薯大福底座向上旋转收拢为 6 瓣法式裱花尖顶，香草奶油与淡紫薯泥沿螺旋纹理自然渐变（`roughness: 0.42`, `sheen: 0.78`），点缀 5 颗**实时追踪最近顶点位移**的珍珠糖粒。
- **蜜桃果冻**：白桃双颊与正面心形裂沟轮廓 + 乳白至粉红渐变；采用透射次表面物理材质（`transmission: 0.54`, `thickness: 1.5`, `ior: 1.38`, `clearcoat: 1.0`, `attenuationColor: #FF9CA6`），顶部嵌套 2 片**随果冻形变实时摇晃倾斜**的透明薄荷冻叶。

---

## 7. 分层程序化 ASMR 音频设计

源码实现：[asmrAudioEngine.ts](file:///home/h-youmimier/code/honshunienei/src/engine/asmrAudioEngine.ts)

### 7.1 音频处理信号链

```mermaid
flowchart LR
    Src["实时合成声源\nWhite / Pink / Brown Noise\nSine / Triangle / FM Osc"] --> Mod["力度与材质调制\n动态带通滤波 / 随机音高微扰\n多脉冲错峰起音"]
    Mod --> Bus["SFX 总线\n并发声部限流 <= 16\n频道防抖节流"]
    Bus --> Dry["直达声"]
    Bus --> Rev["微缩房间卷积混响\n0.42s 柔和尾音"]
    Dry --> Comp["DynamicsCompressor\n软限幅防爆音"]
    Rev --> Comp
    Amb["可选治愈工坊和声\n低通温暖 Fmaj7 氛围垫"] --> Master["MasterGain\n音量与静音控制"]
    Comp --> Master --> Out["AudioContext Output"]
```

### 7.2 材质 × 交互动作触发矩阵

| 交互事件 | 软糯烤红薯 | 脆皮红薯 | 紫薯奶油 | 蜜桃果冻 |
| --- | --- | --- | --- | --- |
| **轻触 / 按压** | 低频棕噪共振挤压 + 暖低音软闷声 | 空心高 Q 琥珀蜡壳轻敲声 | 丝滑粉噪气孔微压 + 细腻奶泡声 | 水润表面轻拍 + FM 弹跳 `boing` |
| **拖拽拉伸** | 低频柔和薯肉揉搓声 | （露芯后同软糯蜜芯） | 中频蓬松奶油绵密拉扯声 | 高频水润弹性延展声 |
| **松手回弹** | 缓慢温润吐气鼓起声 | （露芯后同软糯蜜芯） | 轻柔回弹气声 | 持续 Q 弹频率颤动回弹声 |
| **脆皮裂纹** | — | 3–8 个错峰 `2.3–6.1kHz` 极短脆裂脉冲 | — | — |
| **外壳碎裂** | — | 高通爆裂主脉冲 + 11 段级联糖壳脆响 + 内芯轻弹 | — | — |
| **碎片掉落 / 碾碎 / 扫开** | — | 尺寸相关瓷盘轻碰声 / 高密度颗粒 `CRUNCH` / 干脆扫动沙沙声 | — | — |

---

## 8. 验收标准与后续演进路线

### 8.1 V1 首版验收清单（已达成）
- [x] **体积与质感**：4 款独立高细分 3D 造型，具备自然光影、高光、微表面纹理与陶瓷盘软阴影。
- [x] **局部形变**：手指按哪凹哪，周围自然外鼓，拖动产生自然延展，松手按材质特性差异化回弹。
- [x] **脆皮完整闭环**：随机分叉裂纹 → 3D 碎片爆裂掉落 → 内芯可揉捏 → 碎片可点击二次碾碎/拖动扫开 → 一键重新裹壳。
- [x] **声音匹配**：零外部音频依赖，力度/材质动态变化，连续快速操作无爆音与机械重复感。
- [x] **收藏与持久化**：精致陈列架玩具柜，收藏状态、捏压/碾碎次数、音频设置与手感参数自动持久化。
- [x] **双端适配**：桌面与移动端浏览器均可流畅操作，触摸不与页面滚动冲突。

### 8.2 P1 / P2 后续演进接口与规划
1. **美术资产无缝升级（Blender `.glb` 接入）**：
   - `SoftBodyDeformer` 与几何体来源解耦，后续只需用 `useGLTF` 加载 Blender 导出的高细分 `.glb` 网格传入 `new SoftBodyDeformer(mesh.geometry)`，即可保留全部物理手感与交互逻辑。
2. **真实 ASMR 采样与程序化混合**：
   - 可在 `AsmrAudioEngine` 中为各材质挂载多组真实录音 `AudioBuffer`（Round-Robin 随机轮询 + 音高微调），与程序化底噪/裂纹脉冲混合使用，兼顾真实录音质感与无限变化度。
3. **P2 DIY 制作工坊（7 步所见即所得）**：
   - 参数化组合 `shapeId × innerMaterial × shellType × colorGradient × stickerDecals`，直接复用 `SquishyToyMesh` 与 `CrispyCrustLayer` 实时试玩，并将自定义配方与 Canvas 截图缩略图持久化至 `IndexedDB`，无缝陈列进 `ToyCabinetModal`。
4. **内容扩展至 24 款与轻度成就**：
   - 按红薯、食物、动物、特殊材质 4 大系列扩充模型库，并基于现有 `squishCount / crackCount / shardCrushCount` 数据接入轻量治愈系成就徽章与每日随机试玩惊喜。

# nmc-motion 通用设计、架构与工程规范（跨风格公共层）

本文档沉淀所有视觉风格**共同遵守**的通用原则、多风格边界、模板契约、安全区约束、Remotion 工程红线与验收闸门。  
配色、材质公式、字体层级、弹性手感与风格专属红线属于各风格的**私有资产**，独立存放在 `src/styles/<style-id>/STYLE.md` 与 `src/styles/<style-id>/theme.ts` 中（默认风格见 [src/styles/tactile-canvas/STYLE.md](../src/styles/tactile-canvas/STYLE.md)）。

---

## 一、跨风格信息传递与镜头总纲

无论采用哪一种视觉风格，口播讲解动效必须守住以下五条底线：

1. **视觉物件优先于裸文字墙**：画面的主角是能承载逻辑关系的图形物件（卡片、图标、波形、进度条、流程图、界面窗、对比块等），绝不做满屏纯文字 PPT。
2. **文字是标牌，不是壁纸**：把 **60%–70%** 的画面面积留给图形物件与呼吸留白，文字只负责在 0.5 秒内完成语义确认，不铺副标题长句、正文解释或无意义装饰文案。
3. **物件自己活着，相机只做配合**：拒绝「元素钉死在画布上 + 相机匀速机械平移」。核心动势来自物件本身的物理入场、聚焦与重组；镜头负责弹性推拉、局部特写、轻盈甩镜（whip-pan）与极轻横滚（`travelRoll`，一般控制在 `≤ 1.5°`），严禁无意义长距离匀速横移。
4. **节拍密度与定格节奏**：
   - 常规模板默认 **5–10 秒（150–300 帧 @ 30fps）**；
   - 每 **0.8–1.5 秒** 必须有一次清晰的视觉推进事件；
   - 镜头收尾保留 **1–1.5 秒** 完整构图定格，且定格期间保留微弱活态微动（波形、光点、脉冲等），避免画面僵死。
5. **统一字体与强调原语**：
   - 模板内一律使用所属风格包的 `fontStack` / `monoFontStack`，禁止在组件里散落硬编码字体族；
   - 局部聚焦框、抬升聚光与强调动画优先复用 [src/lib/emphasis.tsx](../src/lib/emphasis.tsx) 的 `useEmphasis` / `EmphasisBox`（当前默认皮肤仍基于 `tactile-canvas`）。

---

## 二、多风格架构边界（公共层 vs 私有风格层）

```text
docs/
└── COMMON_SPEC.md                   # 本文档：跨风格通用原则、边界、契约、工程红线与验收标准
DESIGN_SPEC.md                       # 规范总索引（路由到公共规范与各私有风格规范）
src/
├── lib/                             # 公共基础设施与共享原语（严禁硬编码色值）
│   ├── color.ts                     # alpha(hex, a) 严格 hex→rgba 工具（唯一允许构造 rgba 的文件）
│   ├── video.ts                     # 统一视频规格（1920×1080 @ 30fps；风格不改变画幅）
│   ├── manifest.ts                  # 四维正交模板契约 + style 归属解析
│   ├── safeZones.ts                 # 人脸/字幕禁区与 4 个零重叠叠加安全区
│   ├── camera.ts                    # 相机关键帧插值与横滚计算
│   ├── OverlayStage.tsx             # C2/C5 真透明 Alpha 叠加舞台（预览辅助响应 StyleContext）
│   ├── Stage.tsx                    # 无限画布相机容器（当前主要服务无限画布类风格）
│   ├── SharedElements.tsx           # 跨镜头共享元素投影与桥接变形
│   ├── TransitionDeck.tsx           # 重叠转场调度与默认转场材质（注：转场视觉当前偏默认风格）
│   ├── emphasis.tsx                 # 强调行为原语（注：默认视觉皮肤当前偏默认风格）
│   ├── StudioCamera.tsx             # 占位口播画面（注：当前为默认风格剪影皮肤）
│   └── tactile.tsx                  # @deprecated 兼容转发，实际已迁入 styles/tactile-canvas/tactile.tsx
├── styles/                          # 私有风格包目录（一种风格一个独立子目录）
│   ├── types.ts                     # StylePack 语义契约与 DEFAULT_STYLE_ID（无具体风格依赖）
│   ├── index.ts                     # 风格注册表 (STYLES / STYLE_LIST / getStyle 严格校验)
│   ├── context.tsx                  # StyleProvider / useStyle()
│   └── <style-id>/
│       ├── STYLE.md                 # 该风格的私有视觉规范（配色/材质/排版/隐喻/红线）
│       ├── theme.ts                 # 该风格的唯一色值真相（palette / fonts / springs / shadows / radii）
│       └── <primitives>.tsx         # 该风格的私有材质/组件（如 tactile-canvas/tactile.tsx）
├── theme.ts                         # @deprecated 默认风格兼容门面（零色值字面量，仅重导出）
├── Root.tsx                         # 按 风格 → 承载形态 自动分组，并用 StyleProvider 稳定包装模板
├── registry.ts                      # 模板注册表 + Stage-1 多风格确定性路由器 filterTemplates()
├── templates/<kebab-name>/          # 独立模板目录（含 manifest/schema/timeline/<Name>.tsx/components/）
└── productions/<kebab-name>/        # 完整多章成片编排
```

### 硬隔离规则（由 `scripts/lint-design.mjs` 全量扫描 `src/` 自动强制）
- **色值单一真相**：任何 `#hex` 调色板字面量**只允许**出现在 `src/styles/<style-id>/theme.ts` 中；`rgb()`/`rgba()` 构造**只允许**出现在 `src/lib/color.ts` 中。`src/` 其余所有文件（含 `Root.tsx`、`registry.ts`、`theme.ts`、`styles/` 非 theme 文件、`lib/`、`templates/`、`productions/`）一律禁止硬编码色值。
- **确定性红线**：全 `src/` 禁止 CSS `transform:` 字符串、`Math.random()`、`@keyframes` 与 CSS `transition:`。
- **风格与 ID 强校验**：`getStyle(id)` 对未注册 ID 或原型链键（如 `toString`）立即抛错；`lint-design.mjs` 校验每个 `manifest.id` 全局唯一、每个显式 `manifest.style` 必须为 `'*'` 或已注册风格。

### 运行时主题化的真实边界（必读）
本库的多风格主路线是 **「按风格归属与私有资产隔离（fork-per-style）」**，而非强行让所有既有模板一键运行时换肤：
- `<StyleProvider style="...">`（已由 `Root.tsx` 按 `manifest.style` 自动注入）**仅影响显式调用 `useStyle()` 的组件**（当前为 `Stage` 背景、`OverlayStage` 预览辅助，以及 `tactile-canvas/tactile.tsx` 三个原语）。
- **既有 `tactile-canvas` 模板不会自动变成另一种风格**：它们内部的插画、SVG、静态 `COLORS` / `FONT_STACK`、`timeline.ts` 弹簧参数与 `layout.ts` 尺寸均属于 `tactile-canvas` 的私有设计；强行只换外层 `StyleProvider` 会产生“壳与内容混色”的半换肤画面。
- **正确做法**：新增风格（Style #2）应创建该风格自有的私有组件与模板（显式声明 `style: '<style-id>'`），仅在组件确实零硬编码风格资产时才标为 `style: '*'`。

---

## 三、四维正交契约 `(R, C, D, T)` + 风格维度

每个模板必须在 `manifest.ts` 中声明元数据（类型定义见 [src/lib/manifest.ts](../src/lib/manifest.ts)）：

| 维度 | 字段 | 说明 |
| --- | --- | --- |
| **语义原语 (`R`)** | `relation` / `secondaryRelations` | `R0_device` ~ `R16_metaphor`，每个语义拥有专属空间隐喻，禁止把并列轴换字充当流程/对比 |
| **承载形态 (`C`)** | `carrier` | `C1_fullscreen` / `C2_overlay` / `C3_pip` / `C4_footage` / `C5_device` |
| **数据契约 (`D`)** | `requires` / `arity` | 显式声明所需数据类型（`text` / `numbers` / `pairs` / `image` / `video_clip`），无数字绝不路由图表模板 |
| **节奏与层 (`T`)** | `tempo` / `layer` / `seam` | 节拍类型、真 Alpha 通道声明、安全区声明、零停顿衔接能力 |
| **风格归属** | `style`（可选） | 指定模板所属 `StyleId`；缺省归属 `DEFAULT_STYLE_ID`，`'*'` 表示真正风格无关的通用模板 |

> **路由防泄漏约定**：`filterTemplates(query)` 在未传 `query.style` 时**默认只匹配 `DEFAULT_STYLE_ID`（及 `'*'` 通用模板）**，避免未来新增风格后把异风格模板意外混入同一条成片；如需跨风格检索，须显式传 `style: '*'`。生产 AI 路由请求建议始终显式传入目标 `style`。

---

## 四、透明叠加与安全区硬约束（`C2_overlay` / `C5_device`）

1. 统一使用 [src/lib/OverlayStage.tsx](../src/lib/OverlayStage.tsx)，生产默认 `previewBackdrop: false` 输出真 Alpha 透明底（ProRes 4444 `.mov` / VP9 `.webm`）。
2. 所有可见像素（含投影、圆角、旋转后的边角）必须严格落在 [src/lib/safeZones.ts](../src/lib/safeZones.ts) 定义的 `left_rail` / `right_rail` / `top_corner` / `lower_third` 内。
3. **人脸禁区（`FACE_EXCLUSION`）与底部字幕禁区（`SUBTITLE_EXCLUSION`）非零 Alpha 像素必须为 0**，由 `lint-design.mjs` 做数学碰撞校验。

---

## 五、Remotion 确定性工程规范

1. **模板目录结构**：每个模板独立位于 `src/templates/<kebab-name>/`，必须包含 `manifest.ts`、`schema.ts`、`timeline.ts`、`<PascalName>.tsx`，复杂子组件放在 `components/` 下，并在 `src/registry.ts` 注册（`src/Root.tsx` 自动按风格与承载形态生成 `Folder` / `Composition`）。
2. **动态时长**：`timeline.ts` 导出 `buildTimeline` 与 `totalFrames`，在 `src/Root.tsx` 中通过 `calculateMetadata` 依据 props 动态推算 `durationInFrames`。
3. **禁止 CSS `transform:` 拼接**：一律使用独立 CSS 属性 `translate` / `scale` / `rotate`。
4. **纯确定性渲染**：所有动画严格由 `useCurrentFrame()` 推导，严禁 `Math.random()`、CSS `transition` 或 `@keyframes`。
5. **画幅约束**：当前 `VIDEO` 固定为 `1920×1080 @ 30fps`（`src/lib/video.ts`），风格包不改变输出画幅。
6. **跨平台渲染兼容**：在 glibc < 2.35 环境下通过 `@remotion/renderer` `renderFrames` + 系统 `ffmpeg` 稳定输出 H.264 / ProRes 4444；新版 Chrome 需在 `remotion.config.ts` 同时配置 `setBrowserExecutable('/usr/bin/google-chrome')` 与 `setChromeMode('chrome-for-testing')`，否则报 `Old Headless mode has been removed`。
7. **时间换算与子序列**：时序一律用 `useVideoConfig().fps` 换算（如 `2.25 * fps`），不写死帧数；`<Sequence from={N}>` 内部 `useCurrentFrame()` 从 `0` 起算，子场景按局部帧写时序，**不要再减 `N`**（否则整段空白）。
8. **插值与缓动**：`interpolate()` 的 `inputRange` 必须严格递增，倒序映射写在 `outputRange`（如 `[1, 0]`）；出镜缩放用 `Easing.bezier(0.16, 1, 0.3, 1)`，并加 `output: 'perceptual-scale'` 消除线性缩放迟滞。

---

## 六、如何新增一套私有风格包（Style Pack）

新增风格（例如 `cyber-lime` 或 `editorial-warm`）按以下完整清单执行：

1. **创建私有风格目录 `src/styles/<style-id>/`**：
   - 编写 **`STYLE.md`**：必须包含配色表与面积比例、材质公式、字体与字号层级、动效手感/词汇、专属禁用红线、视觉示例说明。
   - 编写 **`theme.ts`**：实现并导出符合 `StylePack` 接口（`src/styles/types.ts`）的对象，把该风格所有 `#hex` 色值收敛在此文件内（且每个色值须为 3/6 位 hex，可被 `alpha()` 解析）。
   - 编写风格私有组件（如 `components/` 或专属原语文件，放在 `src/styles/<style-id>/` 内，不污染 `src/lib/`）。
2. **注册风格**：
   - 在 [src/styles/types.ts](../src/styles/types.ts) 将 `<style-id>` 加入 `BuiltinStyleId`；
   - 在 [src/styles/index.ts](../src/styles/index.ts) 的 `STYLES` 中注册；
   - 在 [DESIGN_SPEC.md](../DESIGN_SPEC.md) 的风格清单表追加一行。
3. **开发专属模板**：
   - 在 `src/templates/<kebab-name>/` 新建模板，直接导入 `src/styles/<style-id>/theme.ts` 与该风格私有组件，在 `manifest.ts` 显式声明 `style: '<style-id>'` 与全局唯一的 `id`；
   - 注册至 `src/registry.ts`，`Root.tsx` 会自动在 Remotion Studio 建立该风格的独立 `Folder` 并包裹 `<StyleProvider>`。
4. **验收与目录更新**：
   - 运行 `npm run check`（`typecheck` + `lint:design` + `test:core` + `eval:router`）与 `npm run export:catalog`（同时输出 `out/catalog.json` 与 `out/styles.json`）；
   - 按下方「新风格验收清单」抽 4 帧实拍盲审，确认零混色、零排版瑕疵。

---

## 七、通用严格验收清单（Strict QA Checklist）

### 代码闸门
- [ ] `npm run check` 全绿（`typecheck` + `lint:design` + `test:core` + `eval:router`）
- [ ] 全 `src/` 满足色值隔离（仅 `src/styles/*/theme.ts` 允许 `#hex`，仅 `src/lib/color.ts` 允许 `rgba()`）与确定性红线（0 `transform:` / `Math.random` / `@keyframes` / `transition:`）
- [ ] 所有 `manifest.id` 全局唯一，所有显式 `manifest.style` 已注册

### 成片红线
- [ ] 画面任何角落都没有 HUD 装饰字（`SCENE 01 //`、英文状态条、录机红点、时间戳等）
- [ ] 每个镜头有饱满的前 / 中 / 后多层纵深，不是「大黑底 + 两个空心圈 + 一根干瘪进度条」
- [ ] 保留安全边距（左右 ≥ 80px、上下 ≥ 100px），核心中文清晰、不堆无意义英文标签
- [ ] 渲染后抽关键帧肉眼验收，中间文件全部收在 `out/<视频项目名>/`

> 配色方案、转场 Morphing、程序化音效、完整踩坑清单等**成片制作层经验**见 [PRODUCTION_NOTES.md](./PRODUCTION_NOTES.md)。

### 新风格包专属验收清单（落地 Style #2 及以后必查）
- [ ] `STYLE.md` 含配色表、材质公式、字体层级、运动词汇与禁用红线
- [ ] `theme.ts` 导出合法 `StylePack`，所有调色板值通过 `test:core` 的 `alpha()` 校验
- [ ] `Root.tsx` 中出现该风格的独立 `Folder`，Studio 可独立预览
- [ ] `filterTemplates({ style: '<id>' })` 仅返回该风格与 `'*'` 模板，不混入其他风格
- [ ] `npm run export:catalog` 生成的 `out/styles.json` 与 `out/catalog.json` 包含该风格与 `specPath`
- [ ] 抽 4 帧 1920×1080 实拍，确认无半换肤混色

### 4 帧视觉与动势盲审（有一项不达标即打回返工）
- [ ] 抽取 **开场 / 中间态 / 高潮态 / 收尾全景** 至少 4 张 1920×1080 实拍帧逐张审查
- [ ] 符合当前所属风格 `STYLE.md` 的色彩、材质、对比度与留白比例要求
- [ ] 无文字重叠、无裁切溢出、无低对比度发灰，叠加层严格避让 `FACE_EXCLUSION` 与 `SUBTITLE_EXCLUSION`
- [ ] 播放成片能感受到清晰的视觉节奏推进，而非机械匀速平移或长时间静止

### 指挥 AI 协作生产的通用实践
1. **读双层规范再动工**：派单前明确告知「公共规范 `docs/COMMON_SPEC.md` + 目标私有风格 `src/styles/<style-id>/STYLE.md`」。
2. **视觉对齐优先于形容词**：尽量先给参考关键帧再写代码，避免纯形容词发散。
3. **先立风格私有原语，再并行扇出**：跨模板共享组件沉淀在 `src/styles/<style-id>/`（风格私有）或 `src/lib/`（真正跨风格），再并行开发各模板目录。
4. **以渲染图和成片验收**：绝不凭代码静态通过就放行，必须实际渲染关键帧与成片复核。

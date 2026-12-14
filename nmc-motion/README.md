# nmc-motion

基于 Remotion 4 的**连续镜头、动效模板与口播成片编排系统**，面向口播讲解视频与 AI 自动配片管线。

新片优先按[连续镜头设计](../director/README.md)组织动作。当前只注册原有的 `tactile-canvas`，原模板可独立使用。

仓库采用 **「公共能力层 + 私有风格包（Style Packs）」** 双层架构（完整目录结构与边界说明见 [docs/COMMON_SPEC.md](./docs/COMMON_SPEC.md)）：
- **跨风格公共规范**：[docs/COMMON_SPEC.md](./docs/COMMON_SPEC.md)（信息传递原则、四维 `(R, C, D, T)` + 风格归属契约、安全区约束、Remotion 确定性红线与验收闸门）
- **风格规范总索引**：[DESIGN_SPEC.md](./DESIGN_SPEC.md)
- **成片制作层经验**：[docs/PRODUCTION_NOTES.md](./docs/PRODUCTION_NOTES.md)（视觉心法、转场 Morphing、踩坑清单、音效与抽帧验收）
- **当前默认风格包**：`tactile-canvas`（冷灰 `#EBECEF` / 深蓝 `#1A1F2E` / 橙红 `#F14627` / 纯白 `#FFFFFF` 实体贴纸风，详见 [src/styles/tactile-canvas/STYLE.md](./src/styles/tactile-canvas/STYLE.md)）

---

## 四维正交模板体系 `(R, C, D, T)` + 风格维度

每个模板通过 `manifest.ts` 声明四维元数据与所属风格（缺省归属 `tactile-canvas`），由 [src/registry.ts](./src/registry.ts) 统一注册与路由，并由 [src/Root.tsx](./src/Root.tsx) 按「风格 → 承载形态」自动分组：

| 承载形态 (`CarrierId`) | 说明 | 代表模板 |
| :--- | :--- | :--- |
| **`C1_fullscreen`** | 全屏不透明讲解板 | `ParallelSeries` / `ParallelKeycapDock` / `WorkloadHandover` / `MappedCutDemo` / `ChaosToClarity` / `Comparison` / `StepFlow` 等 |
| **`C2_overlay`** | 真透明人像安全区叠加层（零遮挡人脸与字幕） | `OverlayKeywordCard`（关键词字卡 / 跳动大数 / 侧边清单） |
| **`C3_pip`** | 画中画承载工作台 | `MotionDesk`（剪辑台实演主舞台） |
| **`C4_footage`** | 原始素材 / 时间轴痛点加工 | `TimelineCutPain`（多轨原始口播波形 + 手动逐刀切痛点） |
| **`C5_device`** | 真透明视频结构装置 | `ChapterTitleBand`（左上章节角标 / 左下标题条 / 右侧互动 CTA） |

---

## 常用命令

```bash
npm install

# 开发与预览
npm run studio              # 打开 Remotion Studio（按风格/承载形态分组实时调试）
npm run build:preview       # 增量渲染缺失模板并刷新 out/preview/index.html

# 质量闸门与 AI 路由评测
npm run check               # 一键执行：typecheck + lint:design + test:core + eval:router
npm run typecheck           # TypeScript 严格类型检查
npm run lint:design         # 全 src 色值隔离 / 确定性红线 / 风格包与 manifest 唯一性 / 安全区校验
npm run test:core           # 核心单元测试（alpha / getStyle / filterTemplates 多风格隔离）
npm run eval:router         # 跑 AI 剪辑 9 镜头路由命中率回归
npm run export:catalog      # 生成 AI 配片目录 out/catalog.json 与风格清单 out/styles.json
```

---

## 视频渲染（含真透明通道导出）

本机 glibc < 2.35 时，通过序列帧 + 系统 `ffmpeg` 稳定输出：

```bash
# 1. 标准 1080p 30fps MP4
./scripts/render-mp4.sh WorkloadHandover out/WorkloadHandover.mp4

# 2. 真透明通道 ProRes 4444 .mov（可直接拖入剪映 / PR / 达芬奇叠在口播人像上）
./scripts/render-alpha.sh OverlayKeywordCard out/alpha/OverlayKeywordCard-alpha.mov

# 3. 真透明通道 WebM (VP9 Alpha)
./scripts/render-alpha.sh ChapterTitleBand out/alpha/ChapterTitleBand-alpha.webm

# 4. 单帧高清 PNG 验收
npx remotion still MappedCutDemo out/f104.png --frame=104 --image-format=png
```

---

## 扩展新风格或新模板

- **新增私有风格包**：在 `src/styles/<style-id>/` 下创建 `STYLE.md`、`theme.ts`（导出 `StylePack`）及该风格私有原语，在 `src/styles/types.ts`、`src/styles/index.ts` 与 `DESIGN_SPEC.md` 注册，并为该风格开发标注 `style: '<style-id>'` 的专属模板。`<StyleProvider>` 由 `Root.tsx` 自动注入，仅作用于显式调用 `useStyle()` 的原语，不会回刷既有静态模板；完整清单见 [docs/COMMON_SPEC.md](./docs/COMMON_SPEC.md#六如何新增一套私有风格包style-pack)。
- **新增模板**：在 `src/templates/<kebab-name>/` 下创建 `manifest.ts`（声明唯一 `id` 与 `style`）、`schema.ts`、`timeline.ts`、`<PascalName>.tsx`，在 `src/registry.ts` 注册并跑通 `npm run check` 与 4 帧视觉盲审。

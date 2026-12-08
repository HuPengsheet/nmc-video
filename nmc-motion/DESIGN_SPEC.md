# nmc-motion 设计规范总索引

随着 `nmc-motion` 支持多种视觉风格，规范体系拆分为 **「公共通用层」** 与 **「私有风格层」** 两层，避免把某一套风格的配色、材质写死在全局规范中（完整目录结构以 [docs/COMMON_SPEC.md](./docs/COMMON_SPEC.md) 为准）：

## 1. 公共通用规范（所有风格必须遵守）
- **[docs/COMMON_SPEC.md](./docs/COMMON_SPEC.md)**  
  涵盖跨风格信息传递底线、公共层与风格层边界（含运行时主题化真实边界）、四维正交 `(R, C, D, T)` + 风格归属契约、透明叠加与安全区硬约束、Remotion 确定性工程红线、新增风格包完整流程与统一 QA 验收闸门。
- **[docs/PRODUCTION_NOTES.md](./docs/PRODUCTION_NOTES.md)**  
  成片制作层经验：视觉心法（做视频不做网页）、Match-Cut 与单一主角 Morphing、Remotion 踩坑清单、程序化音效与抽帧验收。

## 2. 已注册的私有风格规范（配色、材质、排版、手感各自独立）

| 风格 ID | 名称 | 定位 | 私有规范文档 | 私有 Token 与原语 |
| --- | --- | --- | --- | --- |
| `tactile-canvas`（默认） | 无限画布 · 实体贴纸风 | 冷灰点阵白板 + 深墨蓝结构 + 克制橙红点睛 + 厚白边模切贴纸与物理弹簧动势 | [src/styles/tactile-canvas/STYLE.md](./src/styles/tactile-canvas/STYLE.md) | [theme.ts](./src/styles/tactile-canvas/theme.ts) · [tactile.tsx](./src/styles/tactile-canvas/tactile.tsx) |

> **AI 派单提示**：开始任何模板或成片任务前，请同时阅读 [docs/COMMON_SPEC.md](./docs/COMMON_SPEC.md) 与目标风格的 `src/styles/<style-id>/STYLE.md`。如需扩展新风格，请按公共规范第六节创建新的 `src/styles/<new-style>/` 目录并在 [src/styles/types.ts](./src/styles/types.ts) 与 [src/styles/index.ts](./src/styles/index.ts) 注册。

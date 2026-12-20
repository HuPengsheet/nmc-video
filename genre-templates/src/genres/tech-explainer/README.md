# 技术原理可视化

第一帧直接提出一个问题，同时让观众看见前后差别。根据具体内容自由设计最直观的视觉表现形式，用具体样本算清楚、讲明白，最后落回真实约束与代价。

| 想做什么 | 从这里开始 |
| --- | --- |
| 看纸白极简版式、配色、动效原则与声音审美 | [风格手册](styles/technical-diagrams/STYLE.md) |
| 查渲染方式与交付验收清单 | [片种规范](SPEC.md) |
| 看完整 6 步制作流程（写稿 → 视觉设计 → 配音对齐 → 样段预检 → 渲染 → 归档） | [制作手册](PRODUCTION_GUIDE.md) |
| 看连续舞台通用引擎实现 | [model.ts](continuous/model.ts) · [sample.ts](continuous/sample.ts) · [Stage.tsx](continuous/Stage.tsx) |
| 改数据直接试排 | [默认示例](content.json) · [灰度四镜示例](example-grayscale.json) |

内置模板 `TechExplainer` / `TechExplainerCover` 可通过 `npm run studio` 与 `--props` 直接使用；当具体内容需要定制视觉组件时，可在仓库根目录 `out/<项目名>/video/` 建独立 Remotion 入口自由实现（共用同一套风格与验收规范，不污染模板目录），具体命令见 [制作手册](PRODUCTION_GUIDE.md)。

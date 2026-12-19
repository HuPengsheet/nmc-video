# 技术原理可视化

第一帧直接提出一个问题，同时让观众看见前后差别。先用熟悉的物件演示，再跟着具体数字算一遍。改动一个条件，最后用结果说明这项技术的收益和代价。

| 想做什么 | 从这里开始 |
| --- | --- |
| 看纸白极简版式、连续运镜、配音与环境音规范 | [风格手册](styles/technical-diagrams/STYLE.md) |
| 查入口模式（`shots` / `continuity`）与交付验收清单 | [片种规范](SPEC.md) |
| 看完整 6 步制作流程（写稿 → 连续设计 → 配音对齐 → 样段 → 渲染 → 归档） | [制作手册](PRODUCTION_GUIDE.md) |
| 看连续舞台通用引擎实现 | [model.ts](continuous/model.ts) · [sample.ts](continuous/sample.ts) · [Stage.tsx](continuous/Stage.tsx) |
| 改数据直接试排 | [默认示例](content.json) · [灰度四镜示例](example-grayscale.json) |

在 `genre-templates/` 运行 `npm run studio`，可预览 `TechExplainer` 和封面 `TechExplainerCover`。具体项目的文案、JSON 配置、音频和渲染产物统一存放在仓库根目录 `out/<项目名>/` 下，通过 `--props` 传入渲染，不入 Git。

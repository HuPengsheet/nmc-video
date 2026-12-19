# 片种出片流程（三步）

| 步骤 | 动作 | 产物 | 检查 |
|---|---|---|---|
| 1 写稿子 | 按[视频文案风格规范](../视频文案风格规范.md)定选题、核对事实与算例、写口播稿 | `01-brief.md`、`02-script.md` | 说话直接平实、短句为主、无营销套话与文艺腔，数字算例可复算 |
| 2 生成分镜 | 将定稿拆入片种槽位或先写连续镜头设计稿 `continuity-design.md`，核实来源与素材，规划跨章物理交接 | `03-materials/sources.md`、`continuity-design.md`（长片）、`04-content.json` | 画面有持久化主角与清晰动作，无冗余文字，先审设计再编码 |
| 3 生成视频 | 配音与词级对齐，按需混入克制环境音，先验局部交接样段再渲全片 | `05-review.md`、`final.mp4`、`cover.png`、`captions.srt` 与验收记录 | 逐帧单行字幕净空、交接无擦屏跳变、响度达标、密钥零泄露，完整看听后按 `YYYY-MM-DD-标题` 归档 |

文件名前缀用于归档，沿用现有编号。

## 项目目录（统一放仓库根目录 `out/`，不入模板目录）

```
../out/<日期-项目名>/
├── 01-brief.md
├── 02-script.md
├── 03-materials/
│   └── sources.md        # 每个事实/素材的来源与采集日期
├── 04-content.json       # 通过 --props 传入片种模板
├── 05-review.md
├── final.mp4
├── cover.png
└── captions.srt
```

模板只读：`genre-templates/` 仅保留纯模板、样式、组件与通用脚本，不存放具体视频项目或期次；项目文件统一放仓库根目录 `out/` 下并通过 `--props` 渲染。

第 3 步渲染后，按[成片验收指南](../video-qa/README.md)检查 `final.mp4`。关联 `05-review.md` 的逐镜结论，总体审时先逐对回放相邻过渡，再完整看听并记录技术数据，通过后归档。

## 技术原理可视化

按 [TechExplainer 规范](src/genres/tech-explainer/SPEC.md)、[风格手册](src/genres/tech-explainer/styles/technical-diagrams/STYLE.md) 和 [实战手册](src/genres/tech-explainer/PRODUCTION_GUIDE.md) 制作：

- **默认纸白极简聚焦**：1080×1440（3:4）、30 fps，全片统一纸白底 `#F9F9F6`，**禁止底部进度条与第二行注脚 `note`**，底部细线下永远只有唯一一行口播字幕；每帧最多 0–1 个左上极简锚点，图内不写重复口播的长句。
- **优先连续舞台模式（`continuity`）**：正式长片先写 `continuity-design.md` 设计持久化主角与跨章 0 px 物理交接，避免 5 秒一次整屏擦除的 PPT 卡片感；先出高风险交接样段验证后再渲全片。
- **声音与安全**：支持真人录音或任意带词级时间戳的 TTS 引擎（语速与音色由当期项目自由设定，需要调速时优先在配音阶段原生生成），可按需混入低于人声 24–28 dB 的克制环境音与轻微音效（保留 `voice.wav` / `ambience.wav` / `mix.wav` 三分轨，48 kHz 立体声 AAC，约 −16 LUFS）；API Key 仅运行时读取、交付前全仓扫描 0 命中。具体项目的文字、媒体与成片统一存仓库根目录 `out/`，交付成品按 `YYYY-MM-DD-<标题>/` 归档同名 `.mp4`、`.srt` 与 `<标题>-<比例>.png`。

## 反单调规则（竖屏 GitHub 项目介绍）

同一风格内，靠形态、运动、密度、节奏拉开差异（不限制总时长与单镜时长）：

1. **八镜八形态**：大字段、结构图、证据窗、全屏数字、终端、连接图、仓库卡、拼贴，相邻两镜不得重复形态。
2. **全片保持 7 个切点**，单镜时长按内容或配音自由调整。
3. **画面不许静止超过 0.8 秒**：相机、元素、数字至少一个在动。
4. **保持周期性视觉爆点**：大数字、贴纸砸落、结构图长成、连接线扫过。
5. **开场镜头**必须出现项目名与冲突句。

## Review 清单（竖屏 GitHub 项目介绍）

- 抽 8 帧（每镜一帧），逐帧问：这一屏一句话能说清吗？
- 相邻两帧是否长得像？像就换构图或运动。
- 有没有一帧是“空画面”或信息重复？
- 数据是否与仓库一致，`asOf` 是否为本月？
- 命令能否真的复制执行？
- 竖屏安全区：顶部 200px、底部 380px 内是否放了正文？

## 命令

```bash
npm run studio
npx remotion still GithubProjectIntro out/stills/f0090.png --frame=90
npm run render -- GithubProjectIntro out/final.mp4
```

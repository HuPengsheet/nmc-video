# GitHub 本周热榜横屏合集 · 通用模板规范

> **实战流程与经验手册**（选品、文案写法、真实截图与录屏素材清单、豆包配音与并发渲染）：见 [PRODUCTION_GUIDE.md](./PRODUCTION_GUIDE.md)。

Remotion 入口为 `GithubWeeklyRoundup`，输出 1920×1080（16:9）、30 fps。模板本身不含具体期次数据，全部项目列表、镜头顺序、每镜帧数、人声与字幕均由 `content.json`（或 `--props` 传入的 `../out/<项目名>/04-content.json`）驱动，**不限制项目数量、镜头数量和视频时长**。

## 时间轴与镜头类型

- `timeline.ts` 的 `buildTimeline(props)` 根据 `shots[]` 的 `frames` 顺次累加计算每镜 `startFrame` 与全片 `totalFrames`，由 `src/Root.tsx` 的 `calculateMetadata` 动态返回总时长。
- 每镜可附带可选的 `audio`（路径相对于 `../out/public/`）、`subtitles`（镜内局部起止帧）和 `sfx`（`whoosh` / `pop` / `tick` / `chime`）；未填 `audio` / `bgm` 时支持无声预览。
- 通用场景类型（`scenes/WeeklyScenes.tsx`）：
  - `hook`：开场大标题与涨星贴纸（传入 `media.trendingScreenshot` 时自动切为真实热榜柔焦→滚览）
  - `overview`：本期项目横排总览卡
  - `project-rank`：仓库亮相镜（传入 `project.media.repoScreenshot` 时自动启用 `RepoDetailShowcase` Stars 推近，无截图时展示结构化仓库卡）
  - `project-feature`：项目核心特性镜（支持真实图片/视频 `MediaFrame` + 大数字指标卡 + 要点与标签胶囊）
  - `project-install`：上手命令/助手提示镜（复用 `AgentPromptBox`）
  - `recap`：结尾项目一句话复盘
  - `signoff`：贴纸收拢落版

## 排版与动效

风格固定为本片种的 `tactile-canvas`。风格包统一提供冷灰点阵画布、墨蓝文字与边线、橙红焦点、白色纸卡和贴纸白边。阴影、字体和图标沿用该风格包。[风格规范](styles/tactile-canvas/STYLE.md)

| 元素 | 规范 |
| --- | --- |
| 舞台 | 默认内容区 x=120–1800、y=165–875。验收时，含运镜和倾角的主体应落在 x=88–1832、y=120–930，给左上项目胶囊和底部字幕留位 |
| 项目胶囊 | `ProjectCornerPill` 按项目章节自动挂载，在项目首镜从舞台中部弹出并落位到 (64, 48)，同项目连续多镜共用这枚胶囊 |
| 字幕 | 底部预留 140px。字幕胶囊水平居中，底距 42px，最大宽度 1744px。长句按字宽自动缩放并保持单行，自动清理行尾逗号、顿号、句号与分号 |
| 局部高亮红线 | `RealImageFrame` / `RealVideoFrame` 支持 `spotlights`，仅用于信息极密、目标面积 < 25% 的局部细节，单镜最多 1 处，`dimOpacity ≤ 0.18` |

## 渲染与字幕同步

在 `genre-templates/` 目录下运行（将 `<项目名>` 替换为 `../out/` 下的具体项目目录）：

```bash
npm run typecheck
node scripts/sync-paced-srt.mjs <项目名>
npm run render -- GithubWeeklyRoundup ../out/<项目名>/final.mp4 --props=../out/<项目名>/04-content.json
```

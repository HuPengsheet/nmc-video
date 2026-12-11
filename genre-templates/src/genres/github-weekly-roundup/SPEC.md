# GitHub 本周热榜横屏合集

> **实战流程与经验手册**（选品、文案写法、真实截图与录屏素材清单、豆包配音与并发渲染）：见 [PRODUCTION_GUIDE.md](./PRODUCTION_GUIDE.md)。

Remotion 入口为 `GithubWeeklyRoundup`，输出 1920×1080（16:9）、30 fps。v3 复用原 32 段人声，每镜时长包含口播和前后留白。`2026-W50` 共 **6,386 帧（212.87 秒）**。五个项目按采集快照的周增星降序排列。开头 2 镜，榜首 Orca 11 镜，后四项各 4 镜，收尾 3 镜。

## 时间轴

- `timeline.ts` 从 `projects/2026-w50-github-weekly/audio-manifest.json` 派生 `PACED_SEGMENTS`。镜头时长为 `audioOffsetFrames + audioDurationFrames + postHoldFrames`，顺次累加得到每镜 `startFrame` 和全片 `TOTAL_FRAMES`。`audioDurationFrames` 沿用原清单各段实测人声帧数，实际音频文件存放在仓库根目录 `out/public/audio/`（由 `remotion.config.ts` 的 `Config.setPublicDir('../out/public')` 挂载）。
- 人声在镜头的嵌套 `Sequence` 里从局部 `audioOffsetFrames` 开始播放。原字幕全局帧减去原镜头起帧，再加上 `audioOffsetFrames`，得到 `localSubtitles` 的起止帧（含起帧，截止帧不含）。加上新镜头的 `startFrame` 得到平移后的全局 `subtitleTimeline`。烧录字幕使用局部帧，在有间隔的边界做 4 帧淡入淡出，留白期隐藏，相邻连续语句直接换词。
- 在 `genre-templates/` 运行 `node scripts/sync-paced-srt.mjs`，从 `PACED_SEGMENTS` 的全局 `subtitleTimeline` 重新生成本期项目目录和 `06-out/` 下的两份 `captions.srt`。场景内的口播高亮使用 `useCurrentSegment().localSubtitles`，SFX 随各镜的局部帧偏移排布。
- 人声增益为 1.0。BGM 循环播放，增益峰值为 0.13，片头淡入 0.5 秒，片尾淡出 1.5 秒。SFX 为 `whoosh`、`pop`、`tick`、`chime`。

| 镜头 | `preRoll`（`audioOffsetFrames`） | `postHold`（`postHoldFrames`） |
| --- | ---: | ---: |
| 首镜 `01-hook` | 8 帧 | 10 帧 |
| 同章普通镜 | 6 帧 | 10 帧 |
| 大章节首镜 `03-orca-rank`、`14-strata-rank`、`18-design-rank`、`22-openui-rank`、`26-archify-rank`、`30-recap` | 14 帧 | 12 帧 |
| 末镜 `32-signoff` | 8 帧 | 30 帧 |

## 排版与动效

风格固定为本片种的 `tactile-canvas`。风格包统一提供冷灰点阵画布、墨蓝文字与边线、橙红焦点、白色纸卡和贴纸白边。阴影、字体和图标沿用该风格包。 [风格规范](styles/tactile-canvas/STYLE.md)

| 元素 | 规范 |
| --- | --- |
| 舞台 | 默认内容区 x=120–1800、y=165–875。验收时，含运镜和倾角的主体应落在 x=88–1832、y=120–930，给左上项目胶囊和底部字幕留位 |
| 项目胶囊 | `ProjectCornerPill` 按项目章节挂载，在仓库首镜从舞台中部弹出，局部第 55 帧落位到 (64, 48)，高度 64px。同项目后续各镜共用这枚胶囊，换镜时保持左上位置 |
| 字幕 | 底部预留 140px。字幕胶囊水平居中，底距 42px，最大宽度 1744px。清单每句最多 44 个字符，画面上以 34px 为字号上限，长句按字宽缩小并保持单行 |
| 主标题 | 常规约 71px，中文建议不超过 18 字，每镜只保留一个主论点 |
| 面板文字 | 标题 26–43px，说明 19–28px。标签和命令保持单行或按可视区主动折行 |
| 节奏 | 冷灰点阵底层独立于前景，全片常驻。前景轻微运镜，普通镜头用 8 帧淡入并落位，大章节首镜用 10 帧。除保留前景至片尾的 `32-signoff`，各镜最后 8 帧渐出收束，画布在切换时保持连续 |

## 精修规则

| 镜头或元素 | 规则 |
| --- | --- |
| `01-hook` | `+17,969` 与「一周」、星标和 Orca 贴纸水平居中。数字前景先读清，再淡出，同时柔焦榜单逐渐变清晰并推近，最后收束到榜首。 |
| `02-overview` | 字幕进入「挑了五个开源项目」时，五张卡按周增星顺序依次高亮。口播提到本地跑模型时高亮 Strata，提到代码库画图时高亮 Archify。 |
| `06-orca-agents` | 用字幕段的起帧驱动卡片和连线。依口播点亮 Claude Code、Codex、Grok 与 Antigravity 两张卡，进入「走的还是你自己的订阅」后五路逐渐全部点亮。OpenCode 在五路汇合时点亮。 |
| 烧录字幕 | 裁掉首尾空白后，清理行尾的逗号、顿号、句号与分号。保留行内标点及行尾问号，显示时段以节奏化 `localSubtitles` 为准。 |
| `23-openui-tokens` | 将 `−` 与数字分开排，负号右侧留 8px，数字沿用紧排，百分号用橙红强调。保留「官方对比 · 最高节省的 Token」的统计口径。 |

## 镜头母题（真实素材与实体贴纸标注）

| 章节 | 镜头与物件 |
| --- | --- |
| 开头 | 01 真实 Trending 网页柔焦 + 居中涨星贴纸 → 清焦滚览；02 五张嵌入真实产品缩略图的周榜卡 |
| Orca | 03 真实仓库页推近 Stars 特写 +「这期重点讲它」；04 官方桌面/手机主图 + 贴纸标注；05 多终端混乱痛点卡；06 五助手生态连接图；07–08 官方编排录屏上下段接续 + 步骤贴纸；09 官方 Bots 录屏 + 流程贴纸；10 Linear 录屏与 Diff 审查双真图；11 远程主机与手机拍板双视频联动；12 官网与 CLI 叠卡 + 三平台胶囊；13 嵌真实缩略图的三步闭环卡 |
| Strata | 14 真实仓库页推近 Stars；15 真实桌面客户端 + 6/16 GiB 实卡；16 真实终端监控图 + 4 GiB 门槛与三档 Pack；17 官方运行录屏 + 四硬件与三打勾胶囊 |
| Design MD | 18 真实仓库页推近 Stars；19 `134` 大数字 + `getdesign.md` 真实品牌画廊平移；20 Anthropic 规范页 + `DESIGN.md` 拖入根目录；21 Anthropic 与 Claude 双真实规范页对照 |
| OpenUI | 22 真实仓库页推近 Stars；23 官方流式录屏（729 vs 2,165 实证）+ `−67%` 墨蓝大卡；24 全幅官方流式 UI 录屏 + 交互/Slack 贴纸；25 官网实图 + 终端命令与六框架胶囊 |
| Archify | 26 真实仓库页推近 Stars；27 `archify.si` 真实流程图 + 官方实时交互录屏；28 六张官方真实多类型图表照片墙 + 四打勾胶囊；29 官方 Hero 主图 + `200K+` 安装量与五助手贴纸 |
| 结尾 | 30 五张嵌真实缩略图的项目卡随口播逐卡复盘；31 点选 Archify 发出安装提示演示；32 五贴纸收拢落版 |

## 真实素材采集与媒体槽位

- 在 `genre-templates/` 运行 `python3 scripts/fetch-repo-media.py`（如无系统 Pillow 可用 `uv run`）获取官方图片和演示视频，运行 `node scripts/capture-web-screens.mjs` 采集 GitHub Trending、仓库页与官网 2x 高清截图。素材分别写到仓库根目录 `out/public/media/2026-w50-github-weekly/official/` 和 `out/public/media/2026-w50-github-weekly/web/`，两处均有 `inventory.json` 记录来源。详细采集清单与转码规范见 [PRODUCTION_GUIDE.md](./PRODUCTION_GUIDE.md)。
- `content.json` 的全局 `media` 用 `trendingScreenshot` 和 `trendingSize` 指定榜单截图及尺寸。各项目的 `media` 用 `repoScreenshot`、`repoSize` 和 `starsFocus` 指定仓库截图、尺寸与 Stars 特写区域，用 `thumbnail` 指定榜单缩略图。场景按名称从 `images` 和 `videos` 取用素材，视频条目包含路径、帧数与源帧率。
- `MediaFrame` 为真实图片和视频提供相框。`RepoDetailShowcase` 从仓库截图裁取 Stars 区域做特写。

### 局部高亮克制红线（严禁滥用聚光灯跟读）

- **触发门槛**。仅在画面信息极密、目标极小，观众需要指引才能找到目标时使用。目标面积原则上小于画面的 25%。适用例包括终端监控中的单个 `VRAM` 仪表、密集 Diff 中的单条批注气泡、代码录屏左上角极小的 `729 vs 2,165` 计数条、手机小屏里的单条回复气泡。
- **数量上限**。单镜最多 1 处。约 3 分钟的成片中，5 个仓库 Stars 推近特写不计入，全片聚光灯控制在 5–6 处以内。严禁每镜跟读，严禁连续两镜都压暗画面并加框。
- **画幅反例**。网站画廊墙、完整客户端预览、双页面对照、Weather Dashboard 右半屏等一目了然的大图、大网页或大预览区严禁加聚光灯遮罩，保持 100% 透亮的原生画质。卡片或胶囊对比用外框高亮或微缩放。
- **压暗上限**。框内保持原素材画质，框外 `dimOpacity ≤ 0.18`，默认 `0.18`。细框足以提示时可设 `dimOpacity = 0`，让 `tactile-canvas` 保持明亮。

`RealImageFrame` 和 `RealVideoFrame` 均支持 `spotlights?: MediaSpotlight[]`。符合门槛时，从 `useCurrentSegment().localSubtitles` 取对应语句，以 `from = startFrame`、`to = endFrame - 1` 绑定，两端均为含端点的镜头局部帧。先抽取实际入镜帧，再按缩放和平移前的媒体平面百分比填写 `box` 的 `left`、`top`、`width`、`height`。可选 `label` 按可用空间放在框的上方或下方，并限制在相框边缘内，可用 `labelPlacement` 指定位置。抽查起、中、末帧，确认细框对准目标，贴纸和来源角标避开核心文字。

## 数据与验收

- `content.json` 保存周榜快照、项目事实和真实素材引用。口播配套的示意图和操作演示也按分镜编排。 [本期事实来源](../../../projects/2026-w50-github-weekly/03-materials/sources.md)
- 在 `genre-templates/` 执行 `python3 scripts/normalize-weekly-voice.py`，目标为每段平均电平 −18 至 −15 dBFS、真峰值不高于 −1.5 dBTP。脚本校验两份清单、48 kHz 采样率、解码采样数和帧数，达标音频跳过重编码。
- 用 `npm run typecheck` 检查类型。用 `npx remotion still GithubWeeklyRoundup <PNG> --frame=<帧号> --image-format=png` 抽查画面。v3 验收帧从 0 开始，由 `PACED_SEGMENTS` 的 `startFrame` 加镜头局部帧得到。检查同章与跨章切换、末镜留白、局部高亮红线、画面裁切，以及胶囊、字幕、贴纸和来源角标的安全区。用 `ffprobe` 校验成片帧数与 `TOTAL_FRAMES` 一致。

下表保留 v3 节奏化前的 18 个归档抽帧。在 v3 中复核相同口播点时，按该句的新 `localSubtitles` 区间取帧。 [本期验收记录](../../../projects/2026-w50-github-weekly/05-review.md)

| 镜头 | v3 前归档帧 |
| --- | ---: |
| 01-hook | 78 |
| 02-overview | 328 |
| 03-orca-rank | 490 |
| 05-orca-pain | 855 |
| 06-orca-agents | 1074 |
| 08-orca-worktrees | 1518 |
| 09-orca-bot | 1772 |
| 11-orca-remote | 2205 |
| 13-orca-value | 2585 |
| 15-strata-qwen | 2879 |
| 19-design-catalog | 3590 |
| 21-design-ui | 3914 |
| 23-openui-tokens | 4202 |
| 24-openui-stream | 4390 |
| 27-archify-map | 4928 |
| 30-recap | 5430 |
| 31-install-demo | 5650 |
| 32-signoff | 5758 |

# 片种模板

与特定内容类型绑定的整片模板。每个片种固定分镜结构、视觉风格和画幅。竖屏项目介绍为 1080×1920，横屏周榜合集为 1920×1080，技术原理可视化为 1080×1440，均以 30 fps 输出。所有片种均不限制总时长与单镜时长，可按内容或人声自由调整镜头帧数。

和 `nmc-motion` 的分工：

| | nmc-motion | 片种模板 |
| --- | --- | --- |
| 复用粒度 | 单个镜头 | 整条片子 |
| 结构与时长 | 自由组合 | 固定分镜结构，不限时长（按内容或音频自由调整） |
| 风格 | 多风格可切换 | 每片种锁一个 |
| 改什么 | 选模板、拼时间轴 | 填写 `content.json`，配音驱动的片种另准备人声与字幕时间轴 |

每个片种有独立的组件、样式和引擎，由根入口注册 Composition。所有中间文件（分段人声、BGM/SFX、真实素材截图与录屏、抽帧与渲染成片）统一存放在仓库根目录 `out/` 下（由 `remotion.config.ts` 挂载 `../out/public`），不入 Git 仓库。

## 片种清单

| 片种 | Composition ID | 时长 | 规范与实战手册 |
| --- | --- | --- | --- |
| GitHub 项目介绍（竖屏） | `GithubProjectIntro` | 不限（默认示例 37s，可按 `sceneFrames` 调整） | [SPEC.md](src/genres/github-project-intro/SPEC.md) |
| GitHub 周榜合集（横屏） | `GithubWeeklyRoundup` | 不限（内容/音频驱动） | [SPEC.md](src/genres/github-weekly-roundup/SPEC.md) · [PRODUCTION_GUIDE.md](src/genres/github-weekly-roundup/PRODUCTION_GUIDE.md) |
| 技术原理可视化（3:4） | `TechExplainer` · `TechExplainerCover` | 不限（内容/音频驱动，默认示例 34s，附封面） | [片种规范](src/genres/tech-explainer/SPEC.md) · [风格手册](src/genres/tech-explainer/styles/technical-diagrams/STYLE.md) · [换题出片](src/genres/tech-explainer/PRODUCTION_GUIDE.md) |

## 三步工作流

详见 [PIPELINE.md](PIPELINE.md)。文件名前缀沿用已有归档编号。

1. **写稿子**。定项目或期次，核实事实，完成 `01-brief.md` 和 `02-script.md`。
2. **生成分镜**。按片种结构分配画面和过渡，整理 `03-materials/sources.md`，填写 `content.json`。
3. **生成视频**。按片种要求处理音频与时间轴，逐镜预览、抽帧并写 `05-review.md`。渲染 `final.mp4`，按[成片验收指南](../video-qa/README.md)逐对审过渡，再完整看听。

每条具体片子的文案、素材、过程文件与成片统一存放在仓库根目录 `out/<项目名>/`（不入 Git），`genre-templates/` 仅保留纯模板、样式、组件与通用脚本。

## 命令

```bash
npm install

npm run studio          # 打开 Studio 预览
npm run typecheck       # 类型检查
npm run render -- GithubProjectIntro ../out/<项目名>/final.mp4 --props=../out/<项目名>/04-content.json
npx remotion still GithubProjectIntro ../out/<项目名>/stills/f0090.png --frame=90 --props=../out/<项目名>/04-content.json
npm run render -- GithubWeeklyRoundup ../out/<项目名>/final.mp4 --props=../out/<项目名>/04-content.json
```

技术原理可视化可直接试排无声模板或传入项目 JSON：

```bash
mkdir -p ../out/public ../out/<项目名>
npm run still -- TechExplainerCover ../out/<项目名>/cover.png --props=../out/<项目名>/04-content.json
npm run render -- TechExplainer ../out/<项目名>/final.mp4 --props=../out/<项目名>/04-content.json --image-format=png --crf=16 --audio-bitrate=192k
```

横屏周榜的音频与素材命令在 `genre-templates/` 下执行，需要 Python 3、FFmpeg 和 FFprobe（`<项目名>` 为仓库根目录 `out/` 下的项目目录名）：

```bash
python3 scripts/generate-doubao-tts.py --project <项目名>
python3 scripts/normalize-weekly-voice.py --project <项目名>
python3 scripts/generate-audio-bed.py
node scripts/sync-paced-srt.mjs <项目名>
```

- `scripts/generate-doubao-tts.py` 读取 `../out/<项目名>/02-script.md`，生成分段人声、音频清单与 SRT 字幕。需要调用豆包接口时，只通过进程环境变量 `DOUBAO_API_KEY` 传入密钥。脚本仅读取该变量，密钥不写入文件或生成产物。
- `scripts/normalize-weekly-voice.py` 对本期人声逐段做响度归一化，并核对解码采样数、时长和音频清单。
- `scripts/generate-audio-bed.py` 生成循环 BGM 和四种 SFX，输出到根目录 `out/public/audio/common/`。
- `scripts/fetch-repo-media.py --config ../out/<项目名>/assets.json --output-dir ../out/public/media/<项目名>/official` 按清单下载各仓库官方高清图片并将 `.gif` / animated `.webp` 转码为 30 fps H.264 `yuv420p` 无声 MP4。
- `scripts/capture-web-screens.mjs --config ../out/<项目名>/pages.json --output ../out/public/media/<项目名>/web` 调用本机 Chrome 拍摄 2x 高清网页截图。
- `scripts/sync-paced-srt.mjs` 按 `../out/<项目名>/04-content.json` 的时间轴导出外挂 `../out/<项目名>/captions.srt`。

## 目录约定

```
genre-templates/
├── PIPELINE.md                     # 三步工作流
├── scripts/
│   ├── generate-doubao-tts.py       # 豆包配音、音频清单和字幕（读取 ../out/<项目名>/）
│   ├── normalize-weekly-voice.py    # 本期人声响度归一化
│   ├── generate-audio-bed.py        # BGM 和 SFX 生成
│   ├── fetch-repo-media.py          # 官方仓库图片与动图/视频采集转码（按 --config 清单执行）
│   ├── capture-web-screens.mjs      # 网页 2x 高清截图（按 --config 清单执行）
│   └── sync-paced-srt.mjs           # 按项目 content.json 导出 ../out/<项目名>/captions.srt
└── src/
    ├── index.ts                     # registerRoot + 字体
    ├── Root.tsx                     # Composition 注册表（仅注册通用片种模板）
    └── genres/
        ├── tech-explainer/          # 技术原理可视化通用模板
        ├── github-weekly-roundup/   # 横屏周榜通用模板（含 SPEC.md + PRODUCTION_GUIDE.md）
        └── github-project-intro/    # 竖屏项目介绍通用模板
            ├── SPEC.md             # 片种规范
            ├── content.json        # 默认示例内容槽位
            ├── schema.ts           # 内容结构校验
            ├── manifest.ts         # 片种元数据
            ├── timeline.ts         # 竖屏分镜顺序与默认时长（可按 sceneFrames 覆盖）
            ├── engine/             # 舞台、相机、色值工具
            ├── styles/
            │   └── tactile-canvas/ # STYLE.md、token、原语和图标
            ├── components/         # 片种专用组件
            └── scenes/             # 分镜实现
```

仓库根目录 `out/`（已由 `.gitignore` 忽略）统一存放全部具体项目的文案、配置、中间文件与渲染成片：
- `out/public/{audio,media}/`：Remotion 渲染挂载目录（分段人声、BGM/SFX、网页截图与官方视频）
- `out/<项目名>/`：`01-brief.md`、`02-script.md`、`03-materials/`、`04-content.json`、`05-review.md`、`audio-manifest.json`、`final.mp4`、`cover.png`、`captions.srt`、`stills/` 等全部项目与成片文件

## 新增一个片种

1. 复制 `src/genres/github-project-intro/` 为 `src/genres/<new-genre>/`。
2. 改 `manifest.ts` 的 `id` / `zhName` / `compositionId`，改内容结构时同步改 `schema.ts` 与 `content.json`。
3. 重写 `scenes/` 与 `timeline.ts`，定义镜头顺序和时长来源。
4. 在 `src/Root.tsx` 注册新的 `<Composition>`。
5. 写该片种的 `SPEC.md`，然后跑 `npm run typecheck` + 抽帧。

约定：

- 片种之间不共享组件；要改视觉效果就改片种自己的副本，避免一个改动同时影响两支已定稿的片子。
- `content.json` 保存项目事实，`schema.ts` 校验结构。音频驱动片种从音频清单读取人声、字幕和镜头边界。
- 每个片种的 `SPEC.md` 记录分镜表、字数规则和抽帧验收帧。

## 与 nmc-motion 的关系

两个 GitHub 片种的 `engine/` 与 `styles/tactile-canvas/` 是从 `nmc-motion` 的 `tactile-canvas` 风格包复制出来的**独立副本**，不通过 import 引用。上游改进不会自动同步，需要人工搬运；这是为了片种定稿后不被库的改动破坏。

风格按「一个风格一个文件夹」组织：片种内固定 `styles/<style-id>/`，文件夹里必须同时有风格规范 `STYLE.md` 和该风格的 token、原语、图标。片种只允许引用自己 `styles/` 下的一个风格目录，不跨片种共享。

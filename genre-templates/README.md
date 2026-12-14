# 片种模板

与特定内容类型绑定的整片模板。每个片种固定分镜结构、视觉风格和画幅。竖屏项目介绍为 1080×1920，横屏周榜合集为 1920×1080，均以 30 fps 输出。竖屏按固定时长剪辑，横屏以分段人声确定镜头和字幕时长。

和 `nmc-motion` 的分工：

| | nmc-motion | 片种模板 |
| --- | --- | --- |
| 复用粒度 | 单个镜头 | 整条片子 |
| 结构与时长 | 自由组合 | 固定分镜结构，时长按片种规范确定 |
| 风格 | 多风格可切换 | 每片种锁一个 |
| 改什么 | 选模板、拼时间轴 | 填写 `content.json`，横屏另生成分段人声和字幕时间轴 |

每个片种有独立的组件、样式和引擎，由根入口注册 Composition。所有中间文件（分段人声、BGM/SFX、真实素材截图与录屏、抽帧与渲染成片）统一存放在仓库根目录 `out/` 下（由 `remotion.config.ts` 挂载 `../out/public`），不入 Git 仓库。

## 片种清单

| 片种 | Composition ID | 时长 | 规范与实战手册 |
| --- | --- | --- | --- |
| GitHub 项目介绍（竖屏） | `GithubProjectIntro` | 37s | [SPEC.md](src/genres/github-project-intro/SPEC.md) |
| GitHub 周榜合集（横屏） | `GithubWeeklyRoundup` | 音频驱动（约 3 分钟） | [SPEC.md](src/genres/github-weekly-roundup/SPEC.md) · [PRODUCTION_GUIDE.md](src/genres/github-weekly-roundup/PRODUCTION_GUIDE.md) |

## 三步工作流

详见 [PIPELINE.md](PIPELINE.md)。文件名前缀沿用已有归档编号。

1. **写稿子**。定项目或期次，核实事实，完成 `01-brief.md` 和 `02-script.md`。
2. **生成分镜**。按片种结构分配画面和过渡，整理 `03-materials/sources.md`，填写 `content.json`。
3. **生成视频**。按片种要求处理音频与时间轴，逐镜预览、抽帧并写 `05-review.md`。渲染 `06-out/final.mp4`，按[成片验收指南](../video-qa/README.md)逐对审过渡，再完整看听。

每条片子的过程文件放在 `projects/`，模板目录不随项目改。

## 命令

```bash
npm install

npm run studio          # 打开 Studio 预览
npm run typecheck       # 类型检查
npm run render -- GithubProjectIntro out/final.mp4
npx remotion still GithubProjectIntro out/stills/f0090.png --frame=90
npm run render -- GithubWeeklyRoundup ../out/2026-w50-github-weekly/final.mp4
```

横屏周榜的音频命令在 `genre-templates/` 下执行，需要 Python 3、FFmpeg 和 FFprobe。

```bash
python3 scripts/generate-doubao-tts.py --project 2026-w50-github-weekly
python3 scripts/normalize-weekly-voice.py
python3 scripts/generate-audio-bed.py
```

- `scripts/generate-doubao-tts.py` 读取项目口播稿，生成分段人声、音频清单与 SRT 字幕。需要调用豆包接口时，只通过进程环境变量 `DOUBAO_API_KEY` 传入密钥。脚本仅读取该变量，密钥不写入文件或生成产物。
- `scripts/normalize-weekly-voice.py` 对本期人声逐段做响度归一化，并核对解码采样数、时长和两份音频清单。
- `scripts/generate-audio-bed.py` 生成循环 BGM 和四种 SFX，输出到根目录 `out/public/audio/common/`。
- `scripts/fetch-repo-media.py` 下载各仓库官方高清图片并将 `.gif` / animated `.webp` 转码为 30 fps H.264 `yuv420p` 无声 MP4，输出到根目录 `out/public/media/<期次>/official/`。
- `scripts/capture-web-screens.mjs` 调用本机 Chrome 拍摄 2x 高清 GitHub Trending、项目仓库主页与官网截图，输出到根目录 `out/public/media/<期次>/web/`。
- `scripts/sync-paced-srt.mjs` 按节奏化呼吸时间轴同步重算并导出外挂 `out/<期次>/captions.srt`。

## 目录约定

```
genre-templates/
├── PIPELINE.md                     # 三步工作流
├── projects/                       # 每条片子的纯文本归档（brief / 文案 / 来源 / review / audio-manifest.json）
│   └── 2026-w50-github-weekly/
├── scripts/
│   ├── generate-doubao-tts.py       # 豆包配音、音频清单和字幕（音轨写至 ../out/public/audio/）
│   ├── normalize-weekly-voice.py    # 本期人声响度归一化
│   ├── generate-audio-bed.py        # BGM 和 SFX 生成
│   ├── fetch-repo-media.py          # 官方仓库图片与动图/视频采集转码（写至 ../out/public/media/）
│   ├── capture-web-screens.mjs      # GitHub 周榜、仓库主页与官网 2x 截图
│   └── sync-paced-srt.mjs           # 按呼吸时间轴同步导出 ../out/<期次>/captions.srt
└── src/
    ├── index.ts                     # registerRoot + 字体
    ├── Root.tsx                     # Composition 注册表
    └── genres/
        ├── github-weekly-roundup/   # 横屏周榜（含 SPEC.md + PRODUCTION_GUIDE.md）
        └── github-project-intro/    # 竖屏项目介绍
            ├── SPEC.md             # 片种规范
            ├── content.json        # 片种内容槽位
            ├── schema.ts           # 内容结构、数量和字数校验
            ├── manifest.ts         # 片种元数据
            ├── timeline.ts         # 竖屏分镜顺序与固定时长
            ├── engine/             # 舞台、相机、色值工具
            ├── styles/
            │   └── tactile-canvas/ # STYLE.md、token、原语和图标
            ├── components/         # 片种专用组件
            └── scenes/             # 八个固定分镜
```

仓库根目录 `out/`（已由 `.gitignore` 忽略）统一存放全部中间文件与渲染成片：
- `out/public/{audio,media}/`：Remotion 渲染挂载目录（分段人声、BGM/SFX、网页截图与官方视频）
- `out/<期次>/`：`final.mp4`、`cover.png`、`captions.srt`、`stills/`、`doubao-tts-3.0-align/` 等过程与成片文件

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

本仓库的 `engine/` 与 `styles/tactile-canvas/` 是从 `nmc-motion` 的 `tactile-canvas` 风格包复制出来的**独立副本**，不通过 import 引用。上游改进不会自动同步，需要人工搬运；这是为了片种定稿后不被库的改动破坏。

风格按「一个风格一个文件夹」组织：片种内固定 `styles/<style-id>/`，文件夹里必须同时有风格规范 `STYLE.md` 和该风格的 token、原语、图标。片种只允许引用自己 `styles/` 下的一个风格目录，不跨片种共享。

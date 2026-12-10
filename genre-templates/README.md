# 片种模板

与特定内容类型**强绑定**的整片模板。一个片种 = 一个固定结构、固定风格、固定时长的成片，只留内容槽位。当前默认输出竖屏 1080×1920 / 30fps。

和 `nmc-motion` 的分工：

| | nmc-motion | 片种模板 |
| --- | --- | --- |
| 复用粒度 | 单个镜头 | 整条片子 |
| 结构与时长 | 自由组合 | 写死 |
| 风格 | 多风格可切换 | 每片种锁一个 |
| 改什么 | 选模板、拼时间轴 | 只改 `content.json` |

片种目录自包含：组件、样式、引擎都是副本，可整包拷走；根壳只负责装依赖和注册 Composition。

## 片种清单

| 片种 | Composition ID | 时长 | 规范 |
| --- | --- | --- | --- |
| GitHub 项目介绍（竖屏） | `GithubProjectIntro` | 37s | [SPEC.md](src/genres/github-project-intro/SPEC.md) |

## 出片流程（固定五步）

完整流程与闸门见 [PIPELINE.md](PIPELINE.md)：

1. 定项目 → `projects/<owner>-<name>/01-brief.md`
2. 生成文案 → `02-script.md` + `content.json`
3. 搜材料 + 造材料 → `03-materials/sources.md`
4. 制作 + review → 抽 8 帧，写 `05-review.md`
5. 产出 → `06-out/final.mp4`

每条片子的过程文件放在 `projects/`，模板目录不随项目改。

## 命令

```bash
npm install

npm run studio          # 打开 Studio 预览
npm run typecheck       # 类型检查
npm run render -- GithubProjectIntro out/final.mp4
npx remotion still GithubProjectIntro out/stills/f0090.png --frame=90
```

## 目录约定

```
genre-templates/
├── PIPELINE.md                     # 固定五步流程
├── projects/                       # 每条片子的 brief / 文案 / 材料 / review
├── src/
│   ├── index.ts                    # registerRoot + 字体
│   ├── Root.tsx                    # Composition 注册表
│   └── genres/
│       └── github-project-intro/   # 一个片种一个目录，自包含
│           ├── SPEC.md             # 片种规范（人读）
│           ├── content.json        # 内容槽位（唯一需要改的文件）
│           ├── schema.ts           # zod 校验，数量与字数写死
│           ├── manifest.ts         # 片种元数据（给 AI 管线读）
│           ├── timeline.ts         # 分镜顺序与时长（不许改）
│           ├── engine/             # 舞台、相机、色值工具副本
│           ├── styles/
│           │   └── tactile-canvas/ # 风格包：STYLE.md / tokens / primitives / icons
│           ├── components/         # 片种专用组件
│           └── scenes/             # 八个固定分镜
```

## 新增一个片种

1. 复制 `src/genres/github-project-intro/` 为 `src/genres/<new-genre>/`。
2. 改 `manifest.ts` 的 `id` / `zhName` / `compositionId`，改内容结构时同步改 `schema.ts` 与 `content.json`。
3. 重写 `scenes/` 与 `timeline.ts`（顺序、时长、每镜帧数）。
4. 在 `src/Root.tsx` 注册新的 `<Composition>`。
5. 写该片种的 `SPEC.md`，然后跑 `npm run typecheck` + 抽帧。

约定：

- 片种之间不共享组件；要改视觉效果就改片种自己的副本，避免一个改动同时影响两支已定稿的片子。
- `content.json` 是唯一内容入口，`schema.ts` 是唯一结构真源。
- 每个片种的 `SPEC.md` 必须写死分镜表、字数上限和抽帧验收帧。

## 与 nmc-motion 的关系

本仓库的 `engine/` 与 `styles/tactile-canvas/` 是从 `nmc-motion` 的 `tactile-canvas` 风格包复制出来的**独立副本**，不通过 import 引用。上游改进不会自动同步，需要人工搬运；这是为了片种定稿后不被库的改动破坏。

风格按「一个风格一个文件夹」组织：片种内固定 `styles/<style-id>/`，文件夹里必须同时有风格规范 `STYLE.md` 和该风格的 token、原语、图标。片种只允许引用自己 `styles/` 下的一个风格目录，不跨片种共享。

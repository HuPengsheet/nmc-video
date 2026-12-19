# github-project-intro · 片种规范 v2（竖屏）

> 当前进度：v2 竖屏八段式已跑通 · 可出片

## 一、这个片种是什么

一条 1080×1920 / 30fps 的**竖屏 GitHub 项目介绍片**。分镜结构、视觉风格与镜头数量固定，**不限制总时长与单镜时长**——每镜帧数可在 `content.json` 中通过 `sceneFrames` 按内容或配音自由调整（未填写时沿用默认帧数，合计 37 秒）。

- 换项目 = 改 `content.json`，不改组件。
- 调时长 = 在 `content.json` 中填写 `sceneFrames`（30fps 帧数），不改组件。
- 加一条能力 / 少一步安装 = 不支持，需要升片种版本。
- 换配色 / 换字体 = 不支持，风格已锁定。

**适用**：开源项目发布、README 视频化、GitHub 项目合集里的单条。
**不适用**：横屏长视频、教程、需要真人出镜的片子。

## 二、固定输出

| 项 | 值 |
| --- | --- |
| 画幅 | 1080 × 1920（9:16 竖屏） |
| 帧率 | 30fps |
| 总时长 | 不限（默认示例 1110 帧 = 37.0 秒，可通过 `sceneFrames` 自定义） |
| 分镜数 | 8，顺序固定 |
| 外部素材 | 无，全部程序化绘制 |
| 音频 | 无（成片管线另行配口播与音效） |

**安全区**：顶部 200px、底部 380px 不放正文，留给平台 UI 与字幕。

## 三、分镜表与默认帧数

下表时间和帧数为默认参考值，不作硬性限制；实际制作可通过 `sceneFrames` 按内容或配音自由覆盖任意分镜帧数。

| # | 分镜 | 默认时间 | 默认帧 | 画面形态 | 内容槽位 |
| --- | --- | --- | --- | --- | --- |
| 01 | 开场 | 00:00–00:03.5 | 105 | 冲突大标题 + 显存条 vs 模型条 + 项目名贴纸 | `hook` `repo` |
| 02 | 定位 | 00:03.5–00:08.5 | 150 | 判断句 + 三层塔自下而上搭起 + 以前/现在两行 | `positioning` |
| 03 | 整机 | 00:08.5–00:13 | 135 | 三层塔 + 向上预取的循环动点 | `capabilities[0]` |
| 04 | 编译 | 00:13–00:17.5 | 135 | 芯片扫描 + 三步清单逐条打勾 | `capabilities[1]` |
| 05 | 接入 | 00:17.5–00:22 | 135 | Agent 贴纸飞入并连上中心节点 | `capabilities[2]` |
| 06 | 数据 | 00:22–00:26 | 120 | 全屏大数字计数 + 三行指标 | `stats` |
| 07 | 上手 | 00:26–00:32 | 180 | 终端逐字敲命令 + 三步注解 | `install` |
| 08 | 结尾 | 00:32–00:37 | 150 | 仓库卡 + 地址贴纸 + 平台胶囊 | `repo` `cta` |

外围固定元素（开场后淡入）：左上仓库名与星数、右上章节序号、右侧竖向进度线。

## 四、反单调约束

1. 八镜八形态，**相邻分镜不得使用同一种构图**（大字段 / 结构图 / 芯片 / 连接图 / 数字 / 终端 / 卡片）。
2. 全片 7 个切点，不限制总时长与单镜时长。
3. 画面静止不超过 0.8 秒：相机在推、元素在动、数字在跳，至少一个成立。
4. 持续穿插视觉爆点（大数字、贴纸砸落、结构图长成、连接线扫过）。
5. 开场镜头必须出现项目名。

## 五、文案规范

一条片子 30 个文字槽位 + 2 个数字槽位，超限会被 zod 直接拒绝。所有标题支持 `\n` 手动断行。

### 开场

| 字段 | 上限 | 写法 |
| --- | --- | --- |
| `hook.kicker` | 16 | 身份标签 |
| `hook.headline` | 16 | **冲突句**：把项目要解决的问题写成一句话，两行以内 |
| `hook.subline` | 22 | 一句怎么用，不重复标题 |

### 定位

| 字段 | 上限 | 写法 |
| --- | --- | --- |
| `positioning.headline` | 24 | 「不是 X，是 Y」，给判断 |
| `before[2]` | 每条 16 | 旧做法的具体麻烦 |
| `after[2]` | 每条 16 | 新做法的具体变化 |

### 能力（固定 3 条，顺序对应三种可视化）

| 字段 | 上限 | 写法 |
| --- | --- | --- |
| `capabilities[i].title` | 6 | 2–5 字能力名；三条不重复 |
| `capabilities[i].desc` | 24 | 一句说清「做什么」 |
| `capabilities[i].lines[3]` | 每条 18 | 第 1 条=三层塔三层标签；第 2 条=编译三步；第 3 条=三个 Agent 名 |

### 数据

| 字段 | 规则 |
| --- | --- |
| `stars` / `forks` | 真实整数，画面自动格式化为 `15.5k` |
| `license` | 协议简称 |
| `local` | 本地运行承诺，如 `100%` |
| `asOf` | **必填** `YYYY-MM`，画面左下角明示 |

### 上手

| 字段 | 上限 | 写法 |
| --- | --- | --- |
| `install.headline` | 12 | 「一行命令装上」这类固定句式 |
| `install.command` | 60 | 真能复制执行的一行命令，必须单行显示 |
| `install.steps[3]` | 每条 16 | 安装后的三步动作，动宾结构 |

### 结尾

| 字段 | 上限 | 写法 |
| --- | --- | --- |
| `cta.headline` | 12 | 动作句 |
| `cta.subline` | 24 | 一句低压力邀请 |

## 六、内容槽位（`content.json`）

```jsonc
{
  "repo":    { "owner": "", "name": "", "url": "", "description": "" },
  "hook":    { "kicker": "", "headline": "", "subline": "" },
  "positioning": { "headline": "", "before": ["", ""], "after": ["", ""] },
  "capabilities": [{ "title": "", "desc": "", "lines": ["", "", ""] }],  // 固定 3 条
  "stats":   { "stars": 0, "forks": 0, "license": "", "local": "", "asOf": "YYYY-MM" },
  "install": { "headline": "", "command": "", "steps": ["", "", ""] },
  "cta":     { "headline": "", "subline": "" },
  "sceneFrames": { "hook": 105 }  // 可选：按需覆盖任意分镜帧数，不限时长
}
```

`repo.name` 首字母会作为头像块文字；`repo.url` 不带 `https://`。

## 七、风格锁定

风格 ID：`tactile-canvas`（无限画布 · 实体贴纸风），**不可切换**。一个风格一个文件夹：`styles/tactile-canvas/`。

| 资产 | 位置 | 是否允许改 |
| --- | --- | --- |
| 风格规范（人读） | `styles/tactile-canvas/STYLE.md` | 否 |
| 色值 / 字体 / 阴影 / 圆角 | `styles/tactile-canvas/tokens.ts` | 仅升版时改 |
| 贴纸、卡片、Kicker、Chip 原语 | `styles/tactile-canvas/primitives.tsx` | 否 |
| 图标与数字格式化 | `styles/tactile-canvas/icons.tsx` | 否 |
| 分镜顺序 | `timeline.ts` | 否（各镜时长不限，可通过 `sceneFrames` 自由覆盖） |

组件内不允许出现内联 hex 色值。

## 八、验收

1. `npm run typecheck` 通过。
2. 抽 8 帧（每镜一帧）确认无溢出、无遮挡、无空屏：

```bash
npx remotion still GithubProjectIntro out/stills/f0090.png  --frame=90
npx remotion still GithubProjectIntro out/stills/f0195.png  --frame=195
npx remotion still GithubProjectIntro out/stills/f0345.png  --frame=345
npx remotion still GithubProjectIntro out/stills/f0480.png  --frame=480
npx remotion still GithubProjectIntro out/stills/f0615.png  --frame=615
npx remotion still GithubProjectIntro out/stills/f0740.png  --frame=740
npx remotion still GithubProjectIntro out/stills/f0900.png  --frame=900
npx remotion still GithubProjectIntro out/stills/f1050.png  --frame=1050
```

3. 数据、命令、地址逐项核对；`asOf` 为本月。
4. 全片渲染：

```bash
npm run render -- GithubProjectIntro out/final.mp4
```

## 九、版本记录

| 版本 | 日期 | 变更 |
| --- | --- | --- |
| v1 | 2026-12-10 | 横屏六段式：开场 / 定位 / 能力 / 数据 / 上手 / 结尾 |
| v2 | 2026-12-10 | 改竖屏 1080×1920；八段八形态；新增芯片、Agent 连接、冲突条 |

# github-project-intro · 片种规范 v1

> 当前进度：v1 已跑通 · 可出片

## 一、这个片种是什么

一条 66 秒、1920×1080 / 30fps 的 **GitHub 项目介绍片**。结构、风格、镜头数量、每镜时长全部写死，只允许替换文案与数据。

它回答的是「一条介绍 GitHub 项目的片子长什么样」，不回答「这个镜头怎么画」。因此：

- 换项目 = 改 `content.json`，不改任何组件。
- 加一个能力 / 少一条命令 = 不支持，需要改片种版本。
- 换配色 / 换字体 = 不支持，风格已锁定（见第六节）。

**适用**：开源项目发布、项目 README 视频化、仓库月报里的项目卡片。
**不适用**：产品发布会、教程长视频、需要真人出镜或素材混剪的片子。

## 二、固定输出

| 项 | 值 |
| --- | --- |
| 画幅 | 1920 × 1080（16:9） |
| 帧率 | 30fps |
| 总时长 | 1980 帧 = 66.0 秒 |
| 分镜数 | 6，顺序固定 |
| 外部素材 | 无，全部程序化绘制 |
| 音频 | 无（由成片管线另行配口播与音效） |

## 三、固定分镜表

| # | 分镜 | 时间 | 帧数 | 画面 | 内容槽位 |
| --- | --- | --- | --- | --- | --- |
| 01 | 开场 | 00:00–00:05.5 | 165 | 仓库身份卡从左入场，右侧主标题与副标题先后落位，星数贴纸贴在卡片右下角并计数 | `repo` `hook` `stats.stars` |
| 02 | 定位 | 00:05.5–00:14.5 | 270 | 上一行标题，下方「现在的做法」深色卡 → 橙红箭头 → 「用它之后」白卡，四条文案逐条进入 | `positioning` |
| 03 | 能力 | 00:14.5–00:32.5 | 540 | 三张能力卡以 20 帧间隔依次落位，微倾角回正，底部橙色短线伸出 | `capabilities[3]` |
| 04 | 数据 | 00:32.5–00:42.5 | 300 | 四格数据依次弹入，Stars / Forks 数字滚动到目标值，星数格用橙红强调 | `stats` |
| 05 | 上手 | 00:42.5–00:56.5 | 420 | 深色终端窗口，三条命令逐字敲出并打勾；右侧三条注解与命令同步出现 | `install` |
| 06 | 结尾 | 00:56.5–01:06 | 285 | 居中标题 + 仓库卡 + 橙红地址贴纸，星数贴纸停在卡片右上角 | `repo` `stats.stars` `cta` |

全片外围固定元素（第 01 镜结束后淡入）：

- 左上：`owner/name` + 星数，等宽小字。
- 右下：`02 / 06` + 分镜名。
- 底部：6px 总进度线，橙红填充。

## 四、文案规范

一条片子只填 32 个内容槽位，文字槽位全部有字数上限，超限会被 schema 直接拒绝（Remotion 启动时报错）。

所有标题、副标题字段都支持用 `\n` 手动断行，画面按断行位置渲染；不做断行时由 CSS 自动换行。

### 1. 开场

| 字段 | 上限 | 写法 | 例 |
| --- | --- | --- | --- |
| `hook.kicker` | 16 | 身份标签，固定用「GitHub 项目」即可 | GitHub 项目 |
| `hook.headline` | 14 | **一句话说清它是什么**，动词或名词短语，不超过 10 字最好 | 用 React 写视频 |
| `hook.subline` | 22 | 补一句「怎么用 / 给谁用」，不要重复标题 | 一条命令，把组件渲染成 MP4 |

禁止在标题里用「震惊」「必看」「神器」这类词；也不要把项目全名塞进标题（仓库卡已经有名字了）。

### 2. 定位

| 字段 | 上限 | 写法 |
| --- | --- | --- |
| `positioning.headline` | 24 | 「它不是 X，是 Y」或「以前 A，现在 B」，一句话给判断 |
| `positioning.before[2]` | 每条 16 | 不用它时**具体**的麻烦：动作 + 后果 |
| `positioning.after[2]` | 每条 16 | 用它之后的**具体**变化：动作 + 结果 |

四条必须一一对应：before 第 1 条和 after 第 1 条讲同一件事。禁止写成「效率更高」「体验更好」这种没有主语的形容词。

### 3. 能力

| 字段 | 上限 | 写法 |
| --- | --- | --- |
| `capabilities[i].title` | 6 | 2–5 字的能力名词，三条之间不重复、不包含 |
| `capabilities[i].desc` | 20 | 一句一个能力，说清「做什么」而不是「很强大」 |

能力顺序 = 观众理解顺序，不是重要性排序。建议：最直观的放第一张。

### 4. 数据

| 字段 | 规则 |
| --- | --- |
| `stats.stars` / `forks` | 真实整数，不要写 approx；画面自动格式化为 `21.3k` |
| `stats.language` | 仓库主语言，按 GitHub 显示填写 |
| `stats.license` | 协议简称（MIT / Apache-2.0 / GPL-3.0） |
| `stats.asOf` | **必填**，`YYYY-MM`，画面左下角会明示「数据截至」 |

数据过期比没有数据更伤可信度。发布前必须重新核对一次。

### 5. 上手

| 字段 | 上限 | 写法 |
| --- | --- | --- |
| `install.headline` | 12 | 固定句式「N 条命令跑起来」，N 由实际步骤数决定 |
| `install.steps[i].command` | 44 | 真能复制执行的一行命令，不要放 `<占位符>` |
| `install.steps[i].note` | 12 | 动宾结构：建一个项目 / 打开预览 / 渲染成片 |

三条命令必须构成最短闭环：**安装 → 预览 → 产出**。不要把 `git clone`、`cd` 这类准备动作算进三条。

### 6. 结尾

| 字段 | 上限 | 写法 |
| --- | --- | --- |
| `cta.headline` | 12 | 动作句：去仓库看看 / 现在就能试 |
| `cta.subline` | 20 | 一句低压力邀请，不喊口号 |

## 五、内容槽位（`content.json`）

画面只读一个文件：`src/genres/github-project-intro/content.json`。字段与 `schema.ts` 一一对应，启动时用 zod 校验。

```jsonc
{
  "repo":    { "owner": "", "name": "", "url": "", "description": "" },
  "hook":    { "kicker": "", "headline": "", "subline": "" },
  "positioning": { "headline": "", "before": ["", ""], "after": ["", ""] },
  "capabilities": [{ "title": "", "desc": "" }],   // 固定 3 条
  "stats":   { "stars": 0, "forks": 0, "language": "", "license": "", "asOf": "YYYY-MM" },
  "install": { "headline": "", "steps": [{ "command": "", "note": "" }] }, // 固定 3 条
  "cta":     { "headline": "", "subline": "" }
}
```

注意：

- `repo.name` 首字母会作为头像块文字，全大写显示。
- `repo.url` 不带 `https://`，画面按 `github.com/owner/name` 展示。
- 数组长度固定，schema 用 `.length(n)` 卡死。

## 六、风格锁定

风格 ID：`tactile-canvas`（无限画布 · 实体贴纸风），**不可切换**。风格按「一个风格一个文件夹」组织，本片种只有 `styles/tactile-canvas/` 这一个风格目录。

| 资产 | 位置 | 是否允许改 |
| --- | --- | --- |
| 风格规范（人读） | `styles/tactile-canvas/STYLE.md` | 否 |
| 色值 / 字体 / 阴影 / 圆角 | `styles/tactile-canvas/tokens.ts` | 仅片种升版时改 |
| 贴纸、卡片、Kicker、Chip 原语 | `styles/tactile-canvas/primitives.tsx` | 否 |
| 图标与数字格式化 | `styles/tactile-canvas/icons.tsx` | 否 |
| 分镜顺序与时长 | `timeline.ts` | 否 |

组件内不允许出现内联 hex 色值，所有颜色从 `tokens.ts` 读取。这条和 nmc-motion 的 `lint:design` 是同一条纪律，只是本片种用目录自包含的方式落地。

## 七、素材

本片种不读外部图片或视频。需要品牌视觉时，只允许两种做法：

1. 用 `repo.name` 首字母方块代替 logo（当前实现）。
2. 片种升版时增加 `repo.logo` 槽位，并在 `RepoCard` 内做等比裁切。

不要在 `content.json` 里塞 base64 或远程图片地址。

## 八、验收

出片前必须全过：

1. `npm run typecheck` 通过。
2. 抽帧检查以下 6 帧，确认无溢出、无错位、无遮挡：

   ```bash
   npx remotion still GithubProjectIntro out/stills/f0090.png  --frame=90    # 开场
   npx remotion still GithubProjectIntro out/stills/f0315.png  --frame=315   # 定位
   npx remotion still GithubProjectIntro out/stills/f0630.png  --frame=630   # 能力
   npx remotion still GithubProjectIntro out/stills/f1120.png  --frame=1120  # 数据
   npx remotion still GithubProjectIntro out/stills/f1520.png  --frame=1520  # 上手
   npx remotion still GithubProjectIntro out/stills/f1850.png  --frame=1850  # 结尾
   ```

3. 逐项核对：
   - 三条命令能真的复制执行；
   - Stars / Forks / 语言 / 协议与仓库一致，`asOf` 是本月；
   - 地址贴纸与 `repo.url` 完全一致；
   - 四条 before/after 一一对应；
   - 能力卡三张高度一致、没有一条换行到第三行。
4. 全片渲染：

   ```bash
   npm run render -- GithubProjectIntro out/github-project-intro.mp4
   ```

## 九、出一支新片

```bash
# 1. 改内容
vim src/genres/github-project-intro/content.json

# 2. 预览（改 JSON 会热更新）
npm run studio

# 3. 抽帧验收
npx remotion still GithubProjectIntro out/stills/f0090.png --frame=90

# 4. 出片
npm run render -- GithubProjectIntro out/github-project-intro.mp4
```

不要为了适配某个项目去改 `timeline.ts` 或组件结构。放不下就是文案超了，按第四节的字数重写。

## 十、版本记录

| 版本 | 日期 | 变更 |
| --- | --- | --- |
| v1 | 2026-12-10 | 六段式结构定型：开场 / 定位 / 能力 / 数据 / 上手 / 结尾 |

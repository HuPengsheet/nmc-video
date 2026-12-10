# 片种出片流程（固定五步）

每条片子都按这个顺序走，不跳步。上一步的产物是下一步的输入，闸门不过就退回上一步。

| 步 | 输入 | 动作 | 产物 | 闸门 |
| --- | --- | --- | --- | --- |
| 1 定项目 | repo URL | 核 star / fork / license / 最近更新；判断能否一句话说清；找三个差异点 | `01-brief.md` | 说不清一句话，或没有两个可视化证据 → 换项目 |
| 2 生成文案 | brief | 先写口播稿，再拆进固定槽位；每句带名词或数字 | `02-script.md` + `content.json` | 出现空词（强大/高效/一站式），或超字数 → 重写 |
| 3 搜材料 + 造材料 | script | 查 README / 官网 / docs / changelog，记录来源；缺的图自己画 | `03-materials/sources.md` | 每条能力没有对应证据 → 回第 2 步 |
| 4 制作 + review | 全部 | 填 content.json → studio → 抽 8 帧 → 对照清单改 | `05-review.md` + 定稿 | 相邻两镜形态重复，或全片有静止画面 → 重排 |
| 5 产出 | 定稿 | 渲染 1080×1920、封面、字幕、归档 | `06-out/final.mp4` | 抽帧与 review 不一致 → 重渲 |

## 项目目录

```
projects/<owner>-<name>/
├── 01-brief.md
├── 02-script.md
├── 03-materials/
│   └── sources.md        # 每个事实/素材的来源与采集日期
├── 04-content.json       # 与片种 content.json 一致
├── 05-review.md
└── 06-out/
    ├── final.mp4
    ├── cover.png
    └── captions.srt
```

模板只读：`src/genres/<genre>/` 下的分镜、样式、组件不随项目改；项目只改内容。

## 反单调规则

同一风格内，靠形态、运动、密度、节奏拉开差异：

1. **八镜八形态**：大字段、结构图、证据窗、全屏数字、终端、连接图、仓库卡、拼贴，相邻两镜不得重复形态。
2. **单镜不超过 6 秒**，全片至少 7 个切点。
3. **画面不许静止超过 0.8 秒**：相机、元素、数字至少一个在动。
4. **每 8 秒一个爆点**：大数字、贴纸砸落、结构图长成、连接线扫过。
5. **开头 3.5 秒内**必须出现项目名与冲突句。

## Review 清单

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

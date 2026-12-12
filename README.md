# nmc-video

用本地 HTML 分镜表管理一支视频，从改口播稿、选画面到逐镜审片。`nmc-motion` 用 Remotion 渲染动效和成片。项目不依赖云文档，浏览器和命令行读写同一个 `storyboard.html`。

## 四步工作流

| 步骤 | 人 | AI 与工具 |
|---|---|---|
| 1 内容 | 定稿，按镜头分行 | 协助改稿、整理分章 |
| 2 画面与素材 | 确认画面形态、构图和素材 | 从 30 个模板中选型，写画面描述、参数和素材清单 |
| 3 口播 | 按定稿录音、复听 | 词级对齐，回填时间戳，核对节奏与连续口播时长 |
| 4 成片与修改 | 逐镜看片，写意见和备注 | 渲染、绑定视频，按意见修改并回读 |

一步定下再进入下一步。改动文案或行结构后重新对齐。详见[视频分镜工作流](./视频分镜工作流.md)。

## 目录

```text
storyboard/
  cli.mjs            建表、查看、校验、补丁、服务
  lib/               数据协议、HTML、编辑器、读写和 HTTP 服务
  examples/          示例分镜表与 clips/ 预览片
  test/              Node 内置测试
nmc-motion/
  src/styles/        风格包与注册表
  src/templates/     动效模板
  src/productions/   整片与专题编排
  scripts/           渲染、评测、预览和目录导出
  docs/              公共规范、制作经验
genre-templates/     固定结构整片模板（竖屏 GitHub 项目介绍 / 横屏 GitHub 周榜）
out/<日期-视频项目名>/  本片 storyboard.html、clips/、audio/、qc/ 和成片
```

## 快速开始

推荐 Node.js 22 或更新版本。分镜表只用 Node 内置模块，仓库根目录无需安装依赖。以下命令从仓库根目录运行。

### 试用示例

```bash
npm run storyboard:serve -- storyboard/examples/ai-editing-demo.html
```

打开 http://127.0.0.1:4173/ ，勾选「仅看有视频」预览第 3 镜。重置筛选，改一条备注，再点「复制审片意见给 AI」。保存会写回示例文件。按 Ctrl+C 停止服务。

也可双击 [ai-editing-demo.html](./storyboard/examples/ai-editing-demo.html)。离线时可选原文件保存，浏览器不支持时下载更新后的 HTML 或导出 JSON。视频采用相对路径，移动项目时把 `clips/` 一起带走。多人或 AI 交替编辑时使用本地服务。

### 新建一支视频

```bash
P=out/2026-12-12-用AI剪辑视频
B="$P/storyboard.html"
npm run storyboard:init -- "$B" --title "用 AI 剪辑视频" --style tactile-canvas
npm run storyboard:serve -- "$B" --port 4173
```

项目头显示「全文风格」和「当前进度」。新风格 id 可手输，制作前先登记进风格包。工作目录 `out/` 默认不入 Git，请另做备份。

### 预览和渲染模板

动效库独立安装 npm 依赖。渲染脚本另需系统 `ffmpeg`。录音对齐用 `ffprobe` 和支持词级时间戳的 `whisper`。首次渲染可能下载浏览器。

```bash
npm --prefix nmc-motion ci
npm run motion:studio
```

停止 Studio 后，沿用上面的 `P`，渲染一镜并把 MP4 放到分镜表旁的 `clips/`。

```bash
(cd nmc-motion && ./scripts/render-mp4.sh StepFlow "../$P/clips/01.mp4")
```

第 4 步把 `clips/01.mp4` 填到「渲染后的视频」，保存后播放检查。

## 同一份分镜表如何协作

每章一张八列表。表头下固定一条浅蓝色「本章总体意见」通栏，写整章节奏和结构问题。处理完清正文，保留此行。

| 序号 | 时间戳 | 内容 | 画面描述 | 需要什么素材 | 素材 | 渲染后的视频 | 备注 |
|---|---|---|---|---|---|---|---|
| 全片自动编号 | 第 3 步对齐 | 一镜一行 | 画面形态、模板与自动预览 | 需要的素材清单 | 真实图片/视频/录屏 | 最新一条 | 人写待办 |

「画面描述」里写上已注册模板 id（如 `[模板] StepFlow`）会自动内嵌该模板预览；「素材」列支持在本地服务模式下点击「＋ 添加素材」或拖入真实图片/视频/录屏并直接预览；「备注」由人写待办，AI 不覆盖备注，做完指定待办才清空。

HTML 内的 `storyboard-data` JSON 是唯一数据源，静态表格供无脚本环境阅读。保存会同步重建两者。AI 每轮先读、改、写回、回读。例如刚创建的版本 1，在第 1 镜填写内容：

```bash
node storyboard/cli.mjs inspect "$B" --json
printf '%s\n' '{"ops":[{"op":"updateRow","number":1,"fields":{"content":"这句话我说了三遍。"}}]}' |
  node storyboard/cli.mjs apply "$B" --patch - --expected-revision 1
node storyboard/cli.mjs inspect "$B"
node storyboard/cli.mjs validate "$B"
```

实际版本以最新读取的 `revision` 为准。保存成功版本加一。旧版本写入会被拒绝，浏览器收到 409 时先导出自己的修改，再刷新、比对、合并。不要直接把旧补丁换成新版本号重试。完整字段和补丁操作见[工作流第五节](./视频分镜工作流.md#五本地-html-人机协议)。

## 命令速查

| 在仓库根目录运行 | 用途 |
|---|---|
| `npm run storyboard:init -- "$B" --title "标题"` | 新建骨架，`--force` 重建已有分镜表 |
| `npm run storyboard:serve -- "$B"` | 开本地编辑器，默认仅监听 127.0.0.1 |
| `npm run storyboard:inspect -- "$B" [--json]` | 查看阶段、版本、意见和告警 |
| `npm run storyboard:apply -- "$B" --patch "$P/patch.json"` | 执行带 `expectedRevision` 的补丁 |
| `npm run storyboard:validate -- "$B"` | 发现错误返回非零，提醒单列 |
| `npm run storyboard:test` | 分镜表自动化测试 |
| `npm run motion:check` | 类型、设计、核心测试与路由回归 |
| `npm run motion:studio` | 打开 Remotion Studio |
| `npm run motion:preview` | 生成 `nmc-motion/out/preview/index.html` |
| `npm run motion:catalog` | 导出 `nmc-motion/out/catalog.json` 和 `styles.json` |
| `(cd nmc-motion && ./scripts/render-mp4.sh StepFlow "../$P/clips/01.mp4")` | 单镜 MP4 |
| `(cd nmc-motion && ./scripts/render-alpha.sh OverlayKeywordCard "../$P/overlays/01.mov")` | 透明叠加层 |

## 文档

- [视频分镜工作流](./视频分镜工作流.md) · 分行、录音对齐、补丁协议、录屏与交付
- [视频文案风格规范](./视频文案风格规范.md) · 口播稿写法和自检
- [nmc-motion](./nmc-motion/README.md) · 模板与渲染命令
- [动效公共规范](./nmc-motion/docs/COMMON_SPEC.md) · 模板契约、风格包和安全区
- [成片制作经验](./nmc-motion/docs/PRODUCTION_NOTES.md) · 运镜、转场、声音和抽帧验收
- [片种模板](./genre-templates/README.md) · 竖屏项目介绍与横屏周榜合集固定结构出片流程

# 连续镜头设计

沿用「写稿子 → 生成分镜 → 生成视频」。导演工作放在生成分镜这一步。全片沿用 [tactile-canvas](../nmc-motion/src/styles/tactile-canvas/STYLE.md)，字体、配色、纸面、阴影、圆角由风格包提供。场景负责构图和操作，时间轴负责动作时机。

## 先设计观众跟得上的动作

1. 通读一段口播，找出观众应该看到的变化。几句话能共用一个动作就写在同一行。一个操作分成多镜时，保持工作台、选区、播放头等对象的位置和状态。
2. 在「画面描述」写明起始状态、动作、视线落点和结束状态。讲具体软件的按钮或功能时优先录屏。用示意动画时避免将模拟操作说成真实软件界面。
3. 同一对象持续操作时用同一组。切换话题或素材时允许硬切，新组独立开始。跨章仍要检查衔接。不要逐句换标题卡、把口播重排成列表或靠无意义的入场动画填满时长。
4. 需要静态比较、强调或章节定位时按需使用旧模板。原模板和片种工程保留各自入口。

设计完成后，按时间顺序把全片的关键帧排在一起，检查不同段落是否反复使用同一套动作。比如「删口误」应看到文字消失、轨道收拢，「挑高光」应看到片段前移。两段若都在展示三个标签依次出现，就需要重新设计动作。相邻镜头延续同一次操作时，保留已经发生的变化。

## 从分镜表生成连续画面

八列表保持不变。Agent 用 `storyboard:apply` 在行内写入可选的 `direction`。每镜有稳定的 `shotId`，序号随插入和排序变化。拆镜和合镜后重新设计动作、对齐、渲染并绑定。旧表用本地服务打开并保存后可更新内嵌编辑器。

下面是一次补丁中的单条操作。时间戳按实际录音填写。

```json
{
  "op": "updateRow",
  "number": 6,
  "fields": {
    "description": "光标在新对话输入框里写下工作背景，停在句尾等下一镜继续。",
    "direction": {
      "groupId": "mail",
      "scene": "prompt",
      "action": "append",
      "text": "我是产品经理，团队平时在线协作。",
      "cueFrame": 6
    }
  }
}
```

| 场景 | 同组动作顺序 | 内容来源 |
|---|---|---|
| `prompt` | 1–5 次 `append`，最后可选一次 `send` | 每次输入 `text` 一行，最多 26 字 |
| `editing` | `transcribe → locate → remove → trim`，可在任一步结束 | 复用 MappedCutDemo 的示例文稿和波形，适合演示原理 |

每行一个动作。连续行共用 `groupId` 和 `scene`，组内状态由此前动作推导。组间硬切。所有镜头都带调度和连续时间戳时才能用这条渲染路径。未适配的场景继续使用原有 Remotion 制作入口。渲染器不会从自然语言猜测动作。

`cueFrame` 是动作相对本镜第一帧的偏移，默认 0。按 30 fps 对齐口播重音。绝对切点四舍五入到帧，区间含首帧、排除尾帧。额外时间保留动作结果。时间不足时调整动作设计，不挪动录音切点。

## 预览和审片

在仓库根目录执行 `npm ci --prefix nmc-motion`。可先用 `npm run motion:studio` 查看「连续镜头」中的两个示例。下面的命令用本片目录变量 `P`，输出会替换同名渲染文件。

```bash
B="$P/storyboard.html"
npm run motion:direct -- plan "$B"
npm run motion:direct -- shots "$B" --voice "$P/audio/voice.wav"
npm run storyboard:apply -- "$B" --patch "$P/bind.json"
# 逐镜单独验收通过后再执行
npm run motion:direct -- full "$B" --voice "$P/audio/voice.wav"
npm run video:qa -- "$P/directed.mp4" --storyboard "$B"
```

- `plan` 生成派生的 `timeline.json`，含每镜帧范围、动作时间和全部相邻切点。分镜表仍是编辑依据。
- `shots` 从完整时间轴按帧区间生成 `clips/shot-N.mp4`，项目内输出另有带版本检查的 `bind.json`。不会自动修改分镜表。
- `full` 重新渲染同一时间轴，生成 `directed.mp4`，从该文件提取 `cuts/` 中每个切点前后各两秒，首尾不足处截短。逐对回放后正常速度完整看听，按[验收标准](../video-qa/acceptance-standard.md)记录结果。
- 省略 `--voice` 生成静音预览。支持 `--scale 0.5`、`--browser <chrome-headless-shell 路径>` 和 `--out <输出目录>`。用 `editing` 或 `prompt` 替换分镜表路径可运行内置样片，默认写入 `out/` 下对应目录。

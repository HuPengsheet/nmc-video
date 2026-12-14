# 视频验收标准参考项目

面向口播、知识讲解和代码动效。以下为外部项目的文档与部分源码调研，未在本地运行这些工具。原项目的阈值只适用于其制作规格。已选用的做法见[本地标准](acceptance-standard.md)和[单片验收表](video-checklist.md)。

## 优先阅读的五份资料

| 项目与原文 | 怎样判定 | 可用于本项目的做法 |
|---|---|---|
| [AI Short Video Factory 成片质检清单](https://github.com/zhengmike/ai-short-video-factory/blob/main/references/qa_checklist.md) | 逐项判定，阻断问题清零后交人工终审。短视频与长视频分别设条件，并列出自动检查的盲区。 | 给每个问题写明能否交付。对照口播反查事实来源，最后用手机扬声器试听。 |
| [HyperFrames 布局与运动检查](https://github.com/heygen-com/hyperframes/blob/main/skills/hyperframes-cli/references/lint-validate-inspect.md) | 区分动态过程中的短暂交叠和持续遮挡。可预先声明元素入场顺序、活动范围和运动要求，按渲染时间线验证。 | 对预期叠放保存截图和说明。若标题停稳后仍遮住关键数字，退回修改。自动检测依赖可访问的工程元素。 |
| [Fioon Remotion 中文口播流程，第 45–50 行](https://github.com/Fioon-Studio/remotion-video-skill/blob/main/SKILL.md#L45-L50) | 先审代表性样片。验证语音识别锚点落在对应场景内，检查每次切换前后的边界帧。 | 用时间码记录瞬时闪跳。口播有改动时重新对齐字幕、时间线和高亮。 |
| [Video Workbench 交付检查](https://github.com/liuqing0224/video-workbench/blob/main/.agents/skills/video-delivery-qa/SKILL.md) | 技术、内容和视觉确认分开记录。检查证据与文件哈希绑定，缺少技术目标时保留未配置状态。 | 依据[改版规则](https://github.com/liuqing0224/video-workbench/blob/main/README.md#L96-L103)明确哪些检查失效。重新混音后核对新文件，重新听看全片。 |
| [Figma MotionGraphicsBench 验证方法](https://huggingface.co/blog/figma-ai/motion-graphics-bench) | 把动效要求拆成可以测量的几何关系、出现顺序和可见状态。 | 为讲解动画写出关键事件的预期结果。该基准针对 SVG 短动画，整片 MP4 仍需声画验收。 |

## 一条可复用的验收记录示例

假设旁白依次介绍 A、B、C 三个步骤。以下为示例，未对真实成片做出判定。

| 字段 | 示例 |
|---|---|
| 预期 | 说到 B 时只高亮 B，A 已回到普通状态，C 尚未高亮。 |
| 检查方法 | 取 B 的语音时间戳，检查相邻帧，并连续播放 A 到 C 的整段。 |
| 阻断条件 | 旁白已进入 B 的说明，画面仍指向 A，观众会把操作归给错误步骤。 |
| 需复核 | 两项在交接动画中短暂同时可见。回看实际片段，确认是否影响理解。 |
| 证据 | 记录版本、时间码、预期、实际表现、截图或短片、结论。 |
| 复验 | 修正后重看相邻步骤，并在新导出的 MP4 上完成技术检查和完整看听。 |

## 设置阈值时的注意事项

[静止检测源码](https://github.com/zhengmike/ai-short-video-factory/blob/main/scripts/motion_qa.py)用画面差异估计静止区间。字幕变化可能掩盖主体停滞，长时间保留一张图表也可能是有意留给观众阅读。建议分别用快节奏短片与讲解片的已认可样例校准，先输出可疑时间段供复核，再决定哪些指标可直接阻止交付。

# 2026 W51 · GitHub 本周热榜 Top 4

采集日期 **2026-12-11**。本期四个选定项目按快照中的本周新增 Star 降序排列。总 Star、周增 Star、Fork、语言及许可证均取自当天采集档 `w51_candidates.md`，项目官网与云端入口按官方 README 区分。

| 本期名次 | 仓库 | 总 Star | 本周新增 Star | Forks | 语言 | 许可证 | 官网 |
| --- | --- | ---: | ---: | ---: | --- | --- | --- |
| 1 | [unslothai/unsloth](https://github.com/unslothai/unsloth) | 83,281 | +2,496 | 8,016 | Python | Apache-2.0 | [Unsloth](https://unsloth.ai) |
| 2 | [ethanplusai/sellbird](https://github.com/ethanplusai/sellbird) | 10,507 | +2,255 | 2,101 | Python | AGPL-3.0 | [Sellbird](https://sellbird.ai) |
| 3 | [langbot-app/LangBot](https://github.com/langbot-app/LangBot) | 22,759 | +1,916 | 2,177 | Python | Apache-2.0 | [LangBot](https://langbot.app) |
| 4 | [dmtrKovalenko/fframes](https://github.com/dmtrKovalenko/fframes) | 6,710 | +1,789 | 222 | Rust | MIT | [fframes](https://fframes.studio) |

## Unsloth · 重点深讲

- 官方将 Unsloth 称为首款在同一个桌面客户端运行和训练本地模型的应用。支持 Windows、macOS、Linux、WSL，以及多 GPU、NVIDIA、AMD、Intel、CPU 和 Vulkan。可运行 Qwen4、DeepSeek-V4 系列、Gemma 4、FLUX 等文本、视觉和生图模型。[仓库 README](https://github.com/unslothai/unsloth#readme)
- OpenAI 兼容 API 可接入 Claude Code、Codex，并支持 MCP 工具。模型可操作浏览器与桌面，沙箱可限制文件访问，另有私密搜索和 RAG。[功能文档](https://unsloth.ai/docs)
- 官方称其核心微调引擎较常规方案有 2 倍速度、少用 70% 显存且精度不下降。支持 LoRA、QLoRA、GRPO 和 DPO，微调后可直接导出 GGUF。画面依次展示桌面试跑、助手接入、微调及导出。[仓库 README](https://github.com/unslothai/unsloth#readme)

macOS 可从官网下载安装包，也可用 Homebrew 安装。官方脚本适用于 macOS、Linux 和 WSL。

```bash
brew install --cask unsloth
curl -fsSL https://unsloth.ai/install.sh | sh
```

## Sellbird · 邮件外联

旧名 Harvey，运行在本机，使用已有的 Claude 或 ChatGPT 订阅。它能查找公司和决策人、验证邮箱、拟写个性化冷邮件并跟进回复。默认由用户在应用中手动点 Approve 才能发信。通过 `sellbird connect` 接入 Claude Desktop 或 Codex 后，可以在聊天里问「今天有什么需要我拍板？」，再打开待审卡片。优先展示官方待审草稿、Approve 按钮和聊天侧栏。[仓库 README](https://github.com/ethanplusai/sellbird#readme)

## LangBot · 聊天助手

支持飞书、钉钉、企业微信、QQ、Slack、Discord、Telegram、LINE 等渠道。有 Web 控制台、可视化工作流、知识库 RAG 和扩展市场，可接 Dify、n8n、DeepSeek 或 Ollama。macOS 和 Linux 一行命令自行部署，完成后访问 `http://localhost:5300`。也可在官方云端免代码部署，QQ 等渠道可扫码接入。优先展示官方工作流画布与渠道页。[仓库 README](https://github.com/langbot-app/LangBot#readme) · [LangBot Cloud](https://cloud.langbot.app)

```bash
curl -fsSL https://langbot.app/install.sh | bash
```

## fframes · 代码渲染视频

Rust 视频框架，每一帧由代码返回一棵 SVG 树，支持实时预览。项目 README 给出的渲染速度为 Remotion 的 30 倍以上。仓库提供二十多个成片和动效示例，适合让编码助手快速做一个片头再看预览反复调整。优先展示官方示例、源码与实时预览，片尾演示技能安装命令。[仓库 README](https://github.com/dmtrKovalenko/fframes#readme) · [官方示例](https://github.com/dmtrKovalenko/fframes/tree/main/examples)

```bash
npx skills add https://fframes.studio
```

分镜、口播与字幕见[分段稿](02-script.md)。

# 01 · brief：magnitudedev/magnitude

- 仓库：https://github.com/magnitudedev/magnitude
- 官网：https://magnitude.dev
- 一句话：把大模型摊到 GPU 显存、内存和 SSD 上跑的开源推理引擎。
- 数据（采集于 2026-12-10）：15.5k stars / 1.3k forks / Apache-2.0。
- 语言：页面未显示主语言，按仓库文件推断为 Rust + TypeScript，不作为画面文案。
- 最新 release：页面未显示版本号，不写版本。

## 三个差异点

1. **整机当显存**：把 MoE 专家按热度分到 VRAM、RAM、NVMe，每次按需预取，而不是只靠显存装下整个模型。
2. **按芯片编译**：下载模型时针对当前芯片编译内核，不用用户自己调参数。
3. **接上现有 Agent**：Claude Code、Codex、Cline、OpenCode 等一键连接，其余走 OpenAI 兼容接口。

## 可用证据

- 官网/README 的三层流式说明（VRAM → RAM → SSD）。
- 官网的硬件支持列表：Apple Silicon / NVIDIA / AMD / Intel / 纯 CPU，macOS / Linux / Windows。
- 安装方式：桌面安装包，或 CLI 一行 `curl -fsSL https://magnitude.dev/install.sh | sh`。
- 隐私与成本：下载后本地运行，不需要 API key 和网络。

## 不写进画面的内容

- 具体 benchmark 数字（README 未给出，只有官网对比图）。
- 具体模型参数量、显存占用（未核实）。
- “比某某快 N 倍” 类结论（未核实）。

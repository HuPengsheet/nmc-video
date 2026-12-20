# 用技术原理模板做下一期（完整制作流程）

从 `genre-templates/` 执行命令。首次使用先运行 `npm ci` 并创建 `../out/public`。具体项目的文案、设计稿、配置、音频与成片统一存放在仓库根目录 `out/<项目名>/`，不写入 `genre-templates/`。

## 制作流程总览（6 步）

| 步骤 | 做什么 | 核心产物（`../out/<项目名>/`） | 过关门槛 |
| --- | --- | --- | --- |
| 1 写稿与核实 | 按[视频文案风格规范](../../../../视频文案风格规范.md)定题、复算例、写口播稿并建分镜表 | `01-brief.md`、`02-script.md`、`storyboard.html` | 逐句读顺、数字可手算、单句字幕 ≤ 21 字符，定稿确认 |
| 2 选型与视觉设计 | 选视觉路线（可混合），写 `continuity-design.md` 标清句号/重音、物件动作与镜界/交接（**先不写代码不渲染**） | `continuity-design.md`、`storyboard.html` | 通过“遮标自检”与数据一致核对，无空方框或 PPT 堆砌 |
| 3 配音与对齐 | 录音/TTS 合成并对齐实测时间戳，回填绝对帧（句首/重音/镜界分列），按需混音 | `../out/public/audio/<项目名>/{voice,ambience,mix}.wav`、`captions.srt`、`03-alignment.json` | 读法自然、字幕首帧对齐、响度约 −16 LUFS、密钥不落盘 |
| 4 样段与多帧预检 | 编译舞台或编写 `video/` 组件，先在独立预检目录跑数学预检 + 难镜/灰度/镜界样段目检 | 预检目录 `qc/preview.jpg`、`qc/hero-grayscale.jpg`、`qc/bridges.jpg`、`samples/`、`cover.png` | 无越界/遮挡/双影/进度条/双行字幕；交接窗投影差 ≤ 1 px |
| 5 全片与封面渲染 | 预检通过后渲染母版、封面与分镜切片，跑全帧防静止、可见性、QA 与凭据扫描 | `final.mp4`、`cover.png`、`clips/`、`qc/overview.jpg`、`05-review.md` | `typecheck`/`tsc`、`storyboard validate`、`video:qa`、防静止与凭据复扫全通过 |
| 6 看听签收与归档 | 区分“技术打包”与“真人正常速度完整看听签收”，核对 SHA-256 后交付 | `YYYY-MM-DD-<视频标题>/`（`.mp4` / `.srt` / `<标题>-<比例>.png`） | 音画同步、术语读法、音效与节奏由真人确认 |

## 一、写稿子

遵守 [视频文案风格规范](../../../../视频文案风格规范.md)（直白、短句 15–30 字、最多 1–2 个逗号、中英文与数字加空格、禁用文艺腔和营销套话）。起稿前先定好 6 件事：

| 要先定好的 6 件事 | 作用 |
| --- | --- |
| 开场直入什么问题 | 第一帧直接给出核心对象与反差，不做铺垫或自我介绍 |
| 哪个持久化主角贯穿全片 | 避免每 5 秒换一张无关图表导致画面割裂 |
| 哪组具体数字可手算复核 | 观众能心算验证推导与误差来源 |
| 改哪一个条件看反例 | 展示边界条件、失效场景或不同方案取舍 |
| 怎么把开头和结尾闭环 | 回到开场同一对象，落回实际部署或使用代价 |
| 哪些缩写/数字要口语展开 | 提前核对配音读法，避免生硬直读 |

## 二、选型与视觉设计（先审设计再编码）

### 1. 按表达需求选渲染路线（允许同片混合）

| 观众需要看清什么 | 推荐路线 | 落地位置与渲染方式 |
| --- | --- | --- |
| **追踪空间量变与因果机构**（量化、矩阵乘、数轴、显存带宽、芯片架构、流水线） | **`continuity` 连续几何舞台** | `out/<项目名>/04-content.json`，用注册模板 `TechExplainer` / `TechExplainerCover` 渲染 |
| **读出具体字段、文本与界面变化**（对话窗、Prompt、工具 JSON、代码报错、双列比对） | **项目专属立体 UI 入口**（React/SVG + `spring()`，复用 `STYLE.md` 规范） | `out/<项目名>/video/index.ts` 与唯一渲染脚本 `video/render.sh`，**零修改 `genre-templates/`** |
| **30–60 秒轻量快排** | **`shots` JSON 模板** | `out/<项目名>/04-content.json`，直接传入 `TechExplainer` |

### 2. 先写 `../out/<项目名>/continuity-design.md`

1. **遮标自检与真实一致**：遮掉画外 2 字标签仍能认出物件与字段含义。软件题写清每镜可读微缩内容（注明模拟）并保持文件名/行号/参数前后一致；硬件/机构题保证隐喻忠实底层机制（片外延迟不变时不折短总线、常驻调度用外置指针、正交维度分开画、峰值算力不与端到端耗时混轴）。复杂长片建议编码前做 1–2 轮独立评审。
2. **先标句号与重音，配音后再锁帧**：逐拍写明固定量、运动对象、前后状态与触发词；拿到实测音频后再回填绝对帧，**句首、重音、镜界三者分列**，按跨镜 90 帧（3 秒）滑窗排查停滞（证明或长读数停留须预先标起止与理由）。
3. **按路线落实防坑约束**：
   - **`continuity` 路线**：空间题优先用斜俯正交 3D 机位，提前复算包围盒落入安全区 `x = 76–1004, y = 245–1135`；显式声明每个交接窗的独立槽口中心与非共线特征点，按实际交接数逐窗校验 37 帧 `[b−18..b+18]`（引擎底层边界见文末附录）。
   - **独立 React/SVG 入口**：网格断言「卡片数 = 数据长度 = 行列容量」；内嵌 SVG 设 `display: block`、检查 `scrollWidth` 与 `spring()` 最大过冲；用镜界表逐处声明「延续 / 过渡 / 有意直切」并断言全覆盖，优先外壳常驻、旧字先退新字再入。
4. **分阶段预检**：
   - **渲染全片前（第 4 步）**：`continuity` 跑全时轴数学预检（槽口与角标投影、字框碰撞与实体遮挡、几何静止滑窗）；两路线均在独立预检目录渲染 2–3 处最难机理样段（含去色对照 `qc/hero-grayscale.jpg`）、全镜预检拼图与全部镜界/交接 `[b−60, b+60)` 样段，目检零瑕疵后再渲母版。
   - **渲染母版后（第 5 步）**：对 `final.mp4` 跑全帧像素级静止探测（扣除前后帧文字框）、追踪标可见性检测、切换帧与尾帧差分核查、分镜切片与封面独立验收。

### 3. 独立 React/SVG 入口的最小工程命令（`out/<项目名>/video/`）

在 `genre-templates/` 目录操作，设 `O=../out/<项目名>`：

1. **依赖解析与类型检查**：Node/Remotion 从入口向上找模块，须将 `$O/video/node_modules` 软链到 `../../../genre-templates/node_modules`（或独立锁同版依赖），并配 `$O/video/tsconfig.json` `extends` 模板配置、重新 `include` 项目源码。项目代码与模板分别做类型检查：
   ```bash
   O=../out/<项目名>
   ./node_modules/.bin/tsc -p "$O/video" --noEmit
   npm run typecheck
   ```
2. **唯一音频挂载**：音频放 `../out/public/audio/<项目名>/mix.wav`；正文根组件仅挂载一次 `<Audio src={staticFile('audio/<项目名>/mix.wav')} />`（不叠加 `voice`、不随镜重启），封面不挂音频。
3. **预览、封面与渲染**：项目内只保留唯一渲染脚本（如 `$O/video/render.sh`），正式渲染显式传无损帧参数：
   ```bash
   npx remotion studio "$O/video/index.ts"
   npx remotion still "$O/video/index.ts" <CoverCompId> "$O/cover.png" --image-format=png
   npx remotion render "$O/video/index.ts" <VideoCompId> "$O/final.mp4" \
     --image-format=png --crf=16 --audio-bitrate=192k
   ```

### 4. 快速试排（轻量短片可用传统 `shots` JSON）

```bash
mkdir -p ../out/my-experiment/03-materials ../out/public
cp src/genres/tech-explainer/content.json ../out/my-experiment/04-content.json
npm run studio
```

另有 [灰度量化示例](example-grayscale.json)（四镜轻量演示）。

| 字段 | 怎么填 |
| --- | --- |
| voice | 空串为无声试排；正式音频存入 `../out/public/audio/<项目名>/mix.wav`，填 `audio/<项目名>/mix.wav` |
| hook | `topic`、`question`、`context`、`badge`、`coverNote`；左右 `layers` 各 1–16 层，自行核对比例 |
| shots | 至少 3 段（不限上限与总时长），首段 `hook`，末段 `merge` 或 `diagram`；`cues[].at` 为段内递增帧 |
| grid | `before`、`after` 各 1–16 格，`unit` 为单位，六行代表六个样本 |
| ruler | `origin` 左端、`step` 正间距、`intervals` 2–8 段，`values` 按最近格舍入（半格向右） |
| bars | `prompt` 待补句，三个 `options` 各填 `label`、`before`、`after`，前后各一最高分 |
| merge | 两个短 `inputs` 指向同一 `output`，仅在两样本结果确实相同时使用 |

## 三、渲染与校验命令

全局时间戳转镜内帧：

```text
镜内起点 = floor(句首样本 × fps / sampleRate + 0.5) − 本镜全局起始帧
本镜帧数 = 下一镜全局起始帧 − 本镜全局起始帧
```

```bash
# 在 genre-templates/ 执行通用模板类型检查与渲染
O=../out/my-experiment
P="$O/04-content.json"
npm run typecheck
npm run still -- TechExplainerCover "$O/cover.png" --props="$P"
npm run still -- TechExplainer "$O/check.png" --props="$P" --frame=90
npm run render -- TechExplainer "$O/final.mp4" --props="$P" --image-format=png --crf=16 --audio-bitrate=192k

# 回到仓库根目录执行分镜校验与成片技术检测
cd ..
node storyboard/cli.mjs validate out/my-experiment/storyboard.html
npm run video:qa -- out/my-experiment/final.mp4 --size 1080x1440 --fps 30
```

### 连续模式（`continuity`）数据结构

在 `04-content.json` 增加可选 `continuity` 字段启用连续舞台。顶层 `voice` 指向最终音频，`shots` 定义总帧数（`sum(shots.frames)`）与镜内 `cues`，所有图形常驻同一画布并采样绝对帧，封面从同一舞台指定帧生成。

| 字段 | 约定 |
| --- | --- |
| version / worlds | 版本 `1`；`worlds` 按 `[from, end)` 覆盖时间轴，仅作时间索引，不自动装卸或排序 |
| tracks | 严格递增的 `[绝对帧, 数值]` 键列，共享切线单调三次插值、首尾钳位；开关/计数跳变用 `f−1 / f` 阶跃键 |
| camera | `[目标 x, y, z, 缩放, yaw, pitch]`，目标投向 `(540, 690)`，缩放对数域插值，`pitch = 0` 正视 XY 平面 |
| groups | 含 `pose [x, y, z, 等比缩放]`，可选 `parent`、`alpha`，层级无环 |
| anchors | 交接帧 `at`、`group`、`target`、`point`；子节点通过 `dock` 索引挂接 |
| objects | 按数组顺序绘制；`line`/`face` 为三维点列，`rect` 为 `[x, y, z, 宽, 高]`，`dot`/`label` 第 4 项为半径/字号，`screen: true` 固定画布 |
| headlines / cover | `headlines` 为互不重叠的 `[起帧, 尾帧, 短文字]`；`cover` 指定 `frame` 与 `lines` |

### 传统 `shots` / `diagram` 轻量模式参考

> 仅适用传统 `shots` 路径；长片走 **`continuity`** 或 **独立 React/SVG 入口** 时，不要照抄 `overline`、`note`、前 8 后 10 帧羽化或 `y = 140` 等旧布局。

- **单镜多拍（`kind: "diagram"`）**：配 `dark` 与 `beats`（含递增 `cue`、`equation`、`note`、`chart`），值域见 [diagram-schema.ts](diagram-schema.ts)。常用 `chart.type`：`tracks`、`axis`、`transfer`、`fields`、`blocks`、`signal`（可设 `conserveProduct`）、`chain`、`capacity-fit`、`formula-step`、`bandwidth-pipe`、`mma-matrix`、`mapping`、`fork`、`layer-cascade`、`ranking`、`tradeoff`，以及实物动作图型 `sorter`、`snap`、`graduations`、`assembly`、`offset`、`expander`、`apportion`、`loupe`。
- **纸白极简 `shots`**：在 `hook` 与 `diagram` 上同时设 `dark: false`、`minimal: true`，省略 `context`、`badge`、`coverNote`、`overline`、`note`，顶部最多留一个短词 `title` 或 `equation`。
- **过渡**：相邻 `shots` 默认前 8 后 10 帧互补羽化；同镜内尽量保持同 `chart.type` 与节点数，跨图型用 12 帧淡变。

## 四、配音、QA 与交付归档

1. **配音与时间轴**：优先原生定速；逐句合成（如本机语音）须按帧整数样本对齐补齐，让 SRT 与画面共用同一绝对帧表（离线 DTW/声谱推算的词点须注明“估计”），并抽听英文、数字与重音。
2. **分轨与混音**：在 `../out/public/audio/<项目名>/` 保留等长 48 kHz PCM 三分轨 `voice.wav`、`ambience.wav`、`mix.wav`；成片 48 kHz 立体声 AAC（约 −16 LUFS、真峰值 ≤ −1.5 dBTP）。重拍画面节奏后须同步重对或移除锚定在旧帧上的微音效。
3. **QA 能力边界**：
   - `video:qa` 负责解码、封装与响度，**不验画面文字、冻结与听感**；须另抽逐句中点与全部镜界帧核查切换帧、净空、尾帧差分、分镜切片音轨与帧数。
   - `storyboard validate` 要求 0 错误；对预期提醒（如未注册样式名 `technical-diagrams`、连续长镜超 12 秒）逐类如实解释，**勿为消警强行拆镜或改坏风格**。
4. **密钥扫描与归档**：API Key 仅运行时读取，全仓（含 `out/`）扫描确认 0 命中。明确区分“技术验收打包”与“真人目标设备正常速度完整看听签收”；归档目录命名为 `YYYY-MM-DD-<视频标题>/`，放置同名 `.mp4`、`.srt` 与 `<视频标题>-<画幅比例>.png`（文件名不含 `:`），核对母版与归档三件 SHA-256 一致。

## 附录：引擎边界与工程排错

集中记录 `ContinuousStage` 与工具链的底层边界，编码或排错时查阅：

- **正交 3D 与绘序边界**：`ContinuousStage` 为正交投影 + 画家顺序（无 Z-buffer、无局部旋转、无自动受光/软影）。观察方向为 `(sin yaw·sin pitch, cos yaw·sin pitch, cos pitch)`（转弧度），在 `−90° < yaw < 0°, 0° < pitch < 90°` 内轴对齐盒固定可见 `+Z/+Y/−X`，斜切面按外法线点乘观察方向判可见；旋转件须预烘顶点、剔背面并拆前后层；`dot`/`label` 恒面向屏幕，不可贴斜面。空间类可参考五层绘序：`底座与柔影 → 后架 → 工作面 → 可动件与追踪通道 → 前横梁与前景读数`。
- **高模型居中、缩放与性能**：高模型取 `cz = (zMin + zMax) / 2` 防止冲破标题区；拉高实体用共享 `zTop` 轨而非等比 `pose.k`；穿门物料用邻帧开关互斥切换。对象即使隐藏也会逐帧求姿态，优先共用托盘父组与共享轨道以控峰值开销；`screen: true` 忽略相机但仍受 `alpha` 和 `k <= 0` 门控。
- **`dock` 交接与封面/标题边界**：`sample.ts` 在 `at` 帧自动反求目标局部点与缩放，且 `dock` 合成父的 `alpha` 恒重置为 `1`（隐藏旧支架不会隐藏子件）；**切勿拿自动补偿点 `0 px` 冒充槽口对齐**，必须另验独立建模槽口中心与非共线特征点。`headlines` 区间 `[a, b)` 末 6 帧按 `min(1, (b−f)/7)` 淡出，总帧数 `N` 时末标题延至 `N + 7` 可保尾帧满不透明度。连续舞台封面裁至 `1440` 并整体下移 `142 px`（`cover.lines` 不移），须单独抽帧核查裁切。
- **时间量化与半帧**：全局样点统一用 `floor(sample × fps / sampleRate + 0.5)` 一次量化后再减镜起点（48 kHz / 30 fps 等价 `(sample + 800) // 1600`，避免 Python `round` 银行家舍入）；相邻动作段按左闭右开归属事件；渲染 `[b−60, b+60)` 样段时 CLI 末帧填 `b + 59`。
- **FFmpeg 抽帧与静止探测**：制作多帧联系表时，超长 `select` 表达式可每约 16 个条件加括号分组或分批抽取并断言帧数；扣除文字框的像素级静止探测须校准阈值并结合最长停顿窗目视复核。
- **凭据扫描与临时浏览器缓存**：全仓扫描同时比对已知密钥值与常见凭据格式，先记录初扫路径与分类；若命中 Remotion 临时下载浏览器中的 DevTools CrUX 等公共标识，先核实来源，待渲染退出后**仅迁移/清理本次临时下载的可重建缓存**（勿删系统共享缓存，勿粗暴排除依赖目录），复扫分列外部密钥样本数、精确匹配数与格式命中数确认 0 命中。

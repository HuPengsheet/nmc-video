import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { Freeze, interpolate, interpolateColors, useCurrentFrame } from 'remotion';
import { RepoDetailShowcase } from '../../../components/GitHubChrome';
import {
  MEDIA_FRAME_BORDER, RealImageFrame, type RealImageFrameProps, type MediaSpotlight,
} from '../../../components/MediaFrame';
import { EASE_CAMERA } from '../../../engine/camera';
import { alpha } from '../../../engine/color';
import {
  Chain, ease, GlyphTile, grid, Heading, mono, ramp, row, Scene, useCurrentSegment, WindowBar,
} from '../../../scenes/SceneKit';
import { ArrowIcon, BrandLogo, TerminalIcon } from '../../../styles/tactile-canvas/icons';
import { Panel, StickerTag } from '../../../styles/tactile-canvas/primitives';
import { COLORS } from '../../../styles/tactile-canvas/tokens';
import { w51Content, w51Projects } from '../schema';

const unsloth = w51Projects.unsloth;
const { images, repoScreenshot, repoSize, starsFocus } = unsloth.media;
const desktop = {src: images.desktop, width: 2304, height: 1440};
const desktopDocs = {src: images.desktopDocs, width: 2880, height: 2000};
const benchmarks = {src: images.benchmarks, width: 2880, height: 2000};
const assistant = {src: images.assistant, width: 2880, height: 941};
const desktopWindow = [85, 112, 2218, 1244] as const;
const benchmarkTable = [646, 920, 2358, 1749] as const;
const ollamaTerminal = [1250, 0, 2880, 845] as const;
const inset = 2 * MEDIA_FRAME_BORDER;
const bodyHeight = 528;
const tactileShadow = `0 8px 0 ${alpha(COLORS.ink, 0.16)}`;

type Cue = ReturnType<typeof useCurrentSegment>['localSubtitles'][number];
type Capture = typeof desktop;
type Crop = readonly [left: number, top: number, right: number, bottom: number];

const cueSpan = ({startFrame, endFrame}: Cue) => endFrame - startFrame;
const cuePoint = (cue: Cue, share: number) => cue.startFrame + cueSpan(cue) * share;

const focusIn = (frame: number, cue: Cue) => ease(frame, cue.startFrame, cueSpan(cue) * 0.22);
const focusDuring = (frame: number, cue: Cue, until = cue.endFrame) =>
  focusIn(frame, cue) * (1 - ease(frame, until - cueSpan(cue) * 0.12, cueSpan(cue) * 0.12));

const focusStyle = (focus: number): CSSProperties => ({
  outline: `4px solid ${alpha(COLORS.accent, focus)}`,
  outlineOffset: 1,
  scale: 1 + 0.02 * focus,
});

const screenBox = (capture: Capture, [left, top, right, bottom]: Crop): MediaSpotlight['box'] => ({
  left: 100 * left / capture.width, top: 100 * top / capture.height,
  width: 100 * (right - left) / capture.width, height: 100 * (bottom - top) / capture.height,
});

const CaptureFrame = ({
  capture, crop, width, height, style, ...props
}: Omit<RealImageFrameProps, 'src' | 'width' | 'height' | 'mediaStyle'> & {
  capture: Capture; crop: Crop; width: number; height: number;
}) => {
  const [left, top, right, bottom] = crop;
  const viewportWidth = width - inset;
  const viewportHeight = height - inset;
  const scale = Math.max(viewportWidth / (right - left), viewportHeight / (bottom - top));
  // The image and annotations share one plane at the source aspect ratio.
  return <RealImageFrame {...props} src={capture.src} width={width} height={height}
    style={{boxShadow: tactileShadow, ...style}} mediaStyle={{
      width: capture.width * scale, height: capture.height * scale,
      left: (viewportWidth - scale * (left + right)) / 2,
      top: (viewportHeight - scale * (top + bottom)) / 2,
    }} />;
};

const UnslothScene = ({title, aside, children}: {title: string; aside?: ReactNode; children: ReactNode}) => {
  const frame = useCurrentFrame();
  const {audioOffsetFrames, localSubtitles: [first]} = useCurrentSegment();
  const shown = ease(frame, audioOffsetFrames, (first.endFrame - audioOffsetFrames) * 0.35);
  return (
    <Scene style={{gap: 31, padding: '0 15px', opacity: shown, translate: `0 ${17 * (1 - shown)}px`}}>
      <Heading title={title} aside={aside} />
      {children}
    </Scene>
  );
};

const CapabilityCard = ({
  icon, title, detail, focus, height,
}: {icon: string; title: string; detail: string; focus: number; height?: number}) => (
  <Panel style={{
    ...row, ...focusStyle(focus), height, padding: '15px 20px',
    border: `5px solid ${COLORS.paper}`, gap: 17, boxShadow: tactileShadow,
  }}>
    <GlyphTile name={icon} size={56} />
    <div style={{minWidth: 0}}>
      <div style={{fontSize: 34, lineHeight: 1.13, fontWeight: 880}}>{title}</div>
      <div style={{fontSize: 22, lineHeight: 1.32, fontWeight: 650, marginTop: 8}}>{detail}</div>
    </div>
  </Panel>
);

export const UnslothRank = () => {
  const frame = useCurrentFrame();
  const {audioOffsetFrames, audioDurationFrames, localSubtitles: [rank, total, gain, next]} = useCurrentSegment();
  const shown = ease(frame, cuePoint(rank, 0.57), rank.endFrame - cuePoint(rank, 0.57));
  // Retiming the shared repo camera keeps both built-in sticker entrances on their W51 cues.
  const showcaseFrame = interpolate(frame, [audioOffsetFrames, cuePoint(rank, 0.8),
    total.startFrame, gain.startFrame, cuePoint(gain, 0.62), next.endFrame],
  [0, 0.36, 0.51, 0.57, 0.68, 1].map((share) => share * audioDurationFrames), {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  return (
    <Scene style={{alignItems: 'center', opacity: shown}}>
      <Freeze frame={showcaseFrame}>
        <RepoDetailShowcase screenshot={repoScreenshot} screenshotSize={repoSize} starsFocus={starsFocus}
          stars={unsloth.stars} gain={unsloth.weeklyGain} width={1584} height={590}
          durationInFrames={audioDurationFrames} />
      </Freeze>
      <StickerTag variant="paper" fontSize={23} rotateDeg={2}
        style={{position: 'absolute', top: 28, right: 55, gap: 10}}>
        <BrandLogo name="GitHub" size={25} /> 本周第 {unsloth.rank} · {w51Content.snapshotDate} 快照
      </StickerTag>
    </Scene>
  );
};

export const UnslothDesktop = () => {
  const frame = useCurrentFrame();
  const {localSubtitles: [, together, models, chat]} = useCurrentSegment();
  const tag = focusIn(frame, together);
  const listPush = EASE_CAMERA(ramp(frame, models.startFrame, cueSpan(models)));
  const chatPush = EASE_CAMERA(ramp(frame, chat.startFrame, cueSpan(chat) * 0.82));
  return (
    <UnslothScene title="一个桌面，运行和训练模型" aside={
      <StickerTag fontSize={27} rotateDeg={2} style={{opacity: tag, scale: 0.94 + tag * 0.06}}>
        本地推理 + 微调一体化
      </StickerTag>
    }>
      <CaptureFrame capture={desktop} width={1290} height={544} style={{alignSelf: 'center'}}
        crop={[85 + 17 * chatPush, 158 - 135 * listPush + 300 * chatPush,
          2218 - 285 * listPush + 174 * chatPush, 1290 - 171 * chatPush]}
        alt="Unsloth Desktop 官方画面，左侧是模型入口，右侧对话框选中了 Qwen4" />
    </UnslothScene>
  );
};

export const UnslothPain = () => {
  const frame = useCurrentFrame();
  const {localSubtitles: [opening, split, tryIt, tune]} = useCurrentSegment();
  const old = focusDuring(frame, opening, split.endFrame);
  const next = focusIn(frame, tryIt);
  const stepCues = [tryIt, tune, {...tune, startFrame: cuePoint(tune, 0.56)}];
  return (
    <UnslothScene title="两套工具，合进一个客户端">
      <div style={{...grid('735px 82px minmax(0, 1fr)', 17), alignItems: 'center'}}>
        <Panel style={{
          ...focusStyle(old), height: 492, padding: '30px 25px',
          border: `5px solid ${COLORS.paper}`, background: COLORS.canvas, boxShadow: tactileShadow,
        }}>
          <div style={{fontSize: 31, fontWeight: 850}}>以前 · 两套工具</div>
          <div style={{...grid('1fr 86px 1fr', 13), alignItems: 'center', marginTop: 45}}>
            <CapabilityCard icon="play" title="推理工具" detail="选模型、试输出" focus={0} height={160} />
            <div style={{display: 'grid', gap: 17, justifyItems: 'center',
              color: COLORS.accent, opacity: 0.4 + 0.6 * focusIn(frame, split)}}>
              <span style={{borderTop: '3px dashed currentColor', width: 78}} />
              <svg aria-hidden viewBox="0 0 90 45" width={88} height={44}
                fill="none" stroke="currentColor" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h27m17 0h35l-8-7M84 12l-8 7M85 33H58m-17 0H6l8-7M6 33l8 7" />
              </svg>
              <span style={{borderTop: '3px dashed currentColor', width: 78}} />
            </div>
            <CapabilityCard icon="Terminal" title="训练脚本" detail="重配模型和参数" focus={0} height={160} />
          </div>
          <div style={{...row, justifyContent: 'center', gap: 17, marginTop: 53}}>
            <StickerTag variant="paper" fontSize={22} rotateDeg={-2}>来回切换</StickerTag>
            <StickerTag variant="paper" fontSize={22} rotateDeg={2}>重复配置</StickerTag>
          </div>
        </Panel>
        <ArrowIcon color={COLORS.accent} size={69} style={{justifySelf: 'center'}} />
        <Panel style={{
          ...focusStyle(next), height: 492, padding: 16, boxShadow: tactileShadow,
          border: `5px solid ${COLORS.paper}`,
        }}>
          <CaptureFrame capture={desktop} crop={desktopWindow} width={755} height={279}
            alt="Unsloth Desktop 的模型入口和聊天区" />
          <div style={{...row, margin: '21px 8px 18px', gap: 12, fontSize: 37, fontWeight: 870}}>
            <BrandLogo name="unsloth" size={36} /> Unsloth Desktop
          </div>
          <div style={{...row, marginLeft: 8, justifyContent: 'space-between', gap: 10}}>
            {['试跑', '看结果', '直接微调'].map((step, index) => (
              <Fragment key={step}>
                {index > 0 && <ArrowIcon color={COLORS.accent} size={29} />}
                <StickerTag variant="paper" fontSize={24} rotateDeg={0}
                  style={focusStyle(focusIn(frame, stepCues[index]))}>{step}</StickerTag>
              </Fragment>
            ))}
          </div>
        </Panel>
      </div>
    </UnslothScene>
  );
};

const modelCards = [
  {title: 'Qwen4', detail: '千问四 · 文字对话', icon: 'Terminal'},
  {title: 'DeepSeek-V4', detail: '深度求索 · 文本推理', icon: 'chip'},
  {title: 'Gemma 4', detail: '视觉理解 · 看图问答', icon: 'board'},
  {title: 'FLUX', detail: '本地生图 · 文字转图片', icon: 'play'},
];

export const UnslothModels = () => {
  const frame = useCurrentFrame();
  const {localSubtitles: [names, text, vision, image]} = useCurrentSegment();
  const nameSplit = cuePoint(names, 0.5);
  const qwen = {...names, endFrame: nameSplit};
  const deepSeek = {...names, startFrame: nameSplit};
  const focus = [
    Math.max(focusDuring(frame, qwen), focusDuring(frame, text)),
    focusDuring(frame, deepSeek, text.endFrame),
    focusDuring(frame, vision),
    focusIn(frame, image),
  ];
  return (
    <UnslothScene title="本机能跑哪些模型？">
      <div style={grid('1063px minmax(0, 1fr)', 30)}>
        <CaptureFrame capture={desktop} width={1063} height={bodyHeight}
          crop={[650, 321, 2216, 1110]} alt="Unsloth Desktop 的聊天区与 Qwen4 模型选择器" />
        <div style={{display: 'grid', gap: 15, gridTemplateRows: 'repeat(4, 1fr)'}}>
          {modelCards.map((card, index) => <CapabilityCard key={card.title} {...card} focus={focus[index]} />)}
        </div>
      </div>
    </UnslothScene>
  );
};

export const UnslothAgents = () => {
  const frame = useCurrentFrame();
  const {audioOffsetFrames, localSubtitles: [codex, claude, openai, mcp]} = useCurrentSegment();
  return (
    <UnslothScene title="把编码助手接到本地模型">
      <div style={{height: bodyHeight, position: 'relative'}}>
        <Chain width={1650} height={408} start={Math.max(audioOffsetFrames, codex.startFrame)}
          lines={['M365 116 C444 116 438 204 505 204', 'M365 292 C444 292 438 204 505 204']} />
        <div style={{
          ...grid('365px minmax(0, 1fr)', 140), position: 'relative', height: 408, alignItems: 'center',
        }}>
          <div style={{display: 'grid', gap: 33}}>
            <CapabilityCard icon="Codex" title="Codex" detail="连接本地模型" height={143}
              focus={focusDuring(frame, codex)} />
            <CapabilityCard icon="Claude Code" title="Claude Code" detail="连接本地模型" height={143}
              focus={focusDuring(frame, claude)} />
          </div>
          <CaptureFrame capture={desktopDocs} crop={[27, 370, 2245, 1160]} width={1145} height={408}
            alt="Unsloth Desktop 官方文档侧栏中的 Unsloth API、Connect Agents 和 MCP Server" />
        </div>
        <div style={{...row, justifyContent: 'center', marginTop: 35, gap: 32}}>
          <StickerTag variant="paper" rotateDeg={-2} fontSize={29}
            style={{...focusStyle(focusDuring(frame, openai)), gap: 12}}>
            <BrandLogo name="link" size={26} /> OpenAI 兼容接口
          </StickerTag>
          <StickerTag variant="paper" rotateDeg={2} fontSize={29}
            style={{...focusStyle(focusIn(frame, mcp)), gap: 12}}>
            <BrandLogo name="mcp" size={26} /> MCP 工具扩展
          </StickerTag>
        </div>
      </div>
    </UnslothScene>
  );
};

// Source pixels on the 2880 × 2000 captures, independent of the crop and zoom.
const sandboxMenu = screenBox(desktopDocs, [1474, 1688, 1666, 1784]);
const benchmarkMetrics = screenBox(benchmarks, [1235, 1334, 1615, 1504]);

export const UnslothSandbox = () => {
  const frame = useCurrentFrame();
  const {localSubtitles: [actions, files, search, rag]} = useCurrentSegment();
  return (
    <UnslothScene title="让本地模型操作桌面和浏览器">
      <div style={grid('1118px minmax(0, 1fr)', 30)}>
        <CaptureFrame capture={desktopDocs} width={1118} height={bodyHeight}
          crop={[20, 575, 2630, 1867]} alt="Unsloth 官方文档中的 Browser use、Computer use 和 Sandboxing in Unsloth"
          spotlights={[{from: actions.startFrame, to: files.endFrame - 1, box: sandboxMenu, zoom: 1.06}]}
          dimOpacity={0.18} />
        <div style={{display: 'grid', gridTemplateRows: '1fr 1fr', gap: 23}}>
          <CapabilityCard icon="laptop" title="桌面 / 浏览器操作" detail="文件访问由沙箱限制"
            focus={focusDuring(frame, actions, files.endFrame)} />
          <CapabilityCard icon="file" title="私密搜索 + 知识检索" detail="从资料库检索内容（RAG）"
            focus={Math.max(focusIn(frame, search) * 0.45, focusIn(frame, rag))} />
        </div>
      </div>
    </UnslothScene>
  );
};

const Metric = ({children, caption, shown}: {children: ReactNode; caption: string; shown: number}) => (
  <div style={{textAlign: 'center', minWidth: 0}}>
    <div style={{
      opacity: shown, scale: 0.92 + shown * 0.08, color: COLORS.accent,
      fontSize: 84, fontWeight: 930, letterSpacing: '-0.065em', lineHeight: 1.06, whiteSpace: 'nowrap',
    }}>{children}</div>
    <div style={{fontSize: 25, fontWeight: 790, marginTop: 12}}>{caption}</div>
  </div>
);

export const UnslothTrain = () => {
  const frame = useCurrentFrame();
  const {localSubtitles: [speed, memory, accuracy, methods]} = useCurrentSegment();
  const faster = ease(frame, speed.startFrame, cueSpan(speed) * 0.52);
  const smaller = ease(frame, memory.startFrame, cueSpan(memory) * 0.53);
  const accurate = focusIn(frame, accuracy);
  const tuning = ['LoRA', 'QLoRA', 'GRPO', 'DPO'];
  return (
    <UnslothScene title="微调更快，显存更省" aside={
      <StickerTag variant="paper" rotateDeg={2} fontSize={25}>官方基准测试</StickerTag>
    }>
      <div style={grid('535px minmax(0, 1fr)', 28)}>
        <Panel style={{
          height: bodyHeight, padding: '42px 23px 27px', border: `5px solid ${COLORS.paper}`,
          boxShadow: tactileShadow, display: 'flex', flexDirection: 'column',
        }}>
          <div style={grid('0.83fr 1.17fr', 13)}>
            <Metric caption="微调速度" shown={focusIn(frame, speed)}>{Math.round(2 * faster)}×</Metric>
            <Metric caption="显存占用" shown={focusIn(frame, memory)}>
              <span style={{marginRight: '0.11em'}}>−</span>{Math.round(70 * smaller)}%
            </Metric>
          </div>
          <div style={{
            ...row, marginTop: 36, padding: '27px 2px 28px', alignItems: 'baseline', justifyContent: 'center',
            borderTop: `2px solid ${COLORS.canvas}`, borderBottom: `2px solid ${COLORS.canvas}`,
            gap: 16, opacity: accurate,
          }}>
            <span style={{fontSize: 69, lineHeight: 1, fontWeight: 925, color: COLORS.accent}}>0%</span>
            <span style={{fontSize: 28, fontWeight: 815}}>精度损失</span>
          </div>
          <div style={{...row, justifyContent: 'space-between', gap: 9, marginTop: 'auto'}}>
            {tuning.map((method, index) => {
              const shown = ease(frame, cuePoint(accuracy, index * 0.17), cueSpan(accuracy) * 0.18);
              const focus = ease(frame, cuePoint(methods, index * 0.21), cueSpan(methods) * 0.19);
              return <StickerTag key={method} variant="paper" rotateDeg={index % 2 ? 2 : -2}
                fontSize={21} style={{...focusStyle(focus), opacity: shown, borderWidth: 4,
                  background: COLORS.canvas}}>{method}</StickerTag>;
            })}
          </div>
        </Panel>
        <CaptureFrame capture={benchmarks} width={1087} height={bodyHeight} crop={benchmarkTable}
          alt="Unsloth 官方基准表，Llama 3.3 与 Llama 3.1 均为 2x，显存分别减少超过 75% 和 70%"
          spotlights={[{from: speed.startFrame, to: memory.endFrame - 1, box: benchmarkMetrics, zoom: 1.08}]}
          dimOpacity={0.18} />
      </div>
    </UnslothScene>
  );
};

export const UnslothExport = () => {
  const frame = useCurrentFrame();
  const {localSubtitles: [save, infer, reuse, tools]} = useCurrentSegment();
  const exporting = focusDuring(frame, save, reuse.startFrame);
  const loading = focusIn(frame, reuse);
  return (
    <UnslothScene title="导出 GGUF，换个工具也能跑">
      <div style={{...grid('690px 222px 690px', 24), alignItems: 'center', height: 427}}>
        <div style={{textAlign: 'center'}}>
          <CaptureFrame capture={desktop} width={690} height={366} crop={desktopWindow}
            alt="Unsloth Desktop 官方客户端" style={focusStyle(exporting)} />
          <div style={{fontSize: 29, fontWeight: 850, marginTop: 19}}>桌面微调</div>
        </div>
        <div style={{display: 'grid', justifyItems: 'center', gap: 8, paddingBottom: 42}}>
          <StickerTag fontSize={38} rotateDeg={-3} style={{scale: 0.91 + 0.09 * focusIn(frame, save)}}>GGUF</StickerTag>
          <ArrowIcon size={93} color={COLORS.accent} />
        </div>
        <div style={{textAlign: 'center'}}>
          <CaptureFrame capture={assistant} width={690} height={366} crop={ollamaTerminal}
            alt="官方演示在终端用 Ollama 运行 Unsloth 微调模型" style={focusStyle(loading)} />
          <div style={{fontSize: 29, fontWeight: 850, marginTop: 19}}>本机 / 外部工具推理</div>
        </div>
      </div>
      <div style={{...row, height: 70, justifyContent: 'center', gap: 23,
        opacity: focusIn(frame, infer)}}>
        {['llama.cpp', 'Ollama', 'Unsloth Desktop'].map((tool, index) => (
          <StickerTag key={tool} variant="paper" rotateDeg={index === 1 ? 2 : -2} fontSize={23}
            style={focusStyle(index === 2 ? 0 : focusIn(frame, tools))}>{tool}</StickerTag>
        ))}
      </div>
    </UnslothScene>
  );
};

const PlatformTile = ({label, icon, focus}: {label: string; icon: string; focus: number}) => (
  <div style={{
    ...focusStyle(focus), ...row, background: COLORS.canvas, justifyContent: 'center',
    border: `3px solid ${COLORS.paper}`, borderRadius: 17, padding: '13px 7px',
    height: 64, boxSizing: 'border-box', fontSize: 21, fontWeight: 780, gap: 9, whiteSpace: 'nowrap',
  }}>
    <BrandLogo name={icon} size={24} /> {label}
  </div>
);

const CommandLine = ({command, progress}: {command: string; progress: number}) => (
  <div style={{...row, gap: 17, minHeight: 37, whiteSpace: 'pre', fontSize: 25}}>
    <span style={{color: COLORS.accent, fontWeight: 900}}>$</span>
    <span>
      {command.slice(0, Math.floor(progress * command.length))}
      {progress < 1 && <span style={{display: 'inline-block', width: 12, height: 23,
        background: COLORS.paper, marginLeft: 3, verticalAlign: 'middle'}} />}
    </span>
  </div>
);

const platforms = ['Windows', 'macOS', 'Linux', 'WSL'];
const hardware = ['NVIDIA', 'AMD', 'Intel'];

export const UnslothInstall = () => {
  const frame = useCurrentFrame();
  const {localSubtitles: [packages, brew, gpus, cpu]} = useCurrentSegment();
  const brewTyped = ramp(frame, brew.startFrame, cueSpan(brew) * 0.77);
  const scriptStart = cuePoint(brew, 0.83);
  const scriptTyped = ramp(frame, scriptStart, cuePoint(gpus, 0.72) - scriptStart);
  return (
    <UnslothScene title="安装方式与硬件支持">
      <div style={{...grid('883px minmax(0, 1fr)', 30), alignItems: 'center', height: bodyHeight}}>
        <Panel variant="ink" style={{height: 407, boxShadow: tactileShadow}}>
          <WindowBar onInk label={<span style={{...row, gap: 9}}><TerminalIcon size={23} /> 终端</span>}
            right={<span style={{...mono, fontSize: 18}}>unsloth.ai</span>} />
          <div style={{...mono, display: 'grid', gap: 30, padding: '50px 30px'}}>
            <div style={{display: 'grid', gap: 9, opacity: focusIn(frame, brew)}}>
              <div style={{fontSize: 20, fontWeight: 720}}>macOS · Homebrew</div>
              <CommandLine command={unsloth.install} progress={brewTyped} />
            </div>
            <div style={{display: 'grid', gap: 9, opacity: ease(frame, scriptStart, cueSpan(gpus) * 0.18)}}>
              <div style={{fontSize: 20, fontWeight: 720}}>安装脚本</div>
              <CommandLine command="curl -fsSL https://unsloth.ai/install.sh | sh" progress={scriptTyped} />
            </div>
          </div>
        </Panel>
        <Panel style={{height: 466, border: `5px solid ${COLORS.paper}`, padding: '24px 24px', boxShadow: tactileShadow}}>
          <div style={{fontSize: 30, fontWeight: 870, marginBottom: 17}}>官方安装包</div>
          <div style={grid('repeat(4, minmax(0, 1fr))', 16)}>
            {platforms.map((platform) => (
              <PlatformTile key={platform} label={platform} icon={platform === 'WSL' ? 'Terminal' : platform}
                focus={Math.max(focusDuring(frame, packages), platform === 'macOS' ? focusDuring(frame, brew) : 0)} />
            ))}
          </div>
          <div style={{fontSize: 30, fontWeight: 870, margin: '33px 0 17px'}}>运行硬件</div>
          <div style={{...grid('repeat(3, minmax(0, 1fr))', 18), marginBottom: 18}}>
            {hardware.map((name) => <PlatformTile key={name} label={name} icon={name} focus={focusDuring(frame, gpus)} />)}
          </div>
          <div style={grid('1fr 1.3fr', 18)}>
            <PlatformTile label="多卡 GPU" icon="gpu" focus={focusDuring(frame, gpus)} />
            <PlatformTile label="纯 CPU / Vulkan" icon="chip" focus={focusIn(frame, cpu)} />
          </div>
        </Panel>
      </div>
    </UnslothScene>
  );
};

const valueSteps = [
  {title: '桌面试跑', detail: '在本机验证模型输出', capture: desktop, crop: desktopWindow},
  {title: '自有数据微调', detail: '用自己的样本训练', capture: benchmarks, crop: benchmarkTable},
  {title: '导出 GGUF 试跑', detail: '加载导出文件验证推理', capture: assistant, crop: ollamaTerminal},
];

export const UnslothValue = () => {
  const frame = useCurrentFrame();
  const {localSubtitles: [, start, tune, test]} = useCurrentSegment();
  const focus = [focusDuring(frame, start), focusDuring(frame, tune), focusIn(frame, test)];
  return (
    <UnslothScene title="用自己的数据调模型">
      <div style={{...grid('500px 55px 500px 55px 500px', 10), height: bodyHeight, alignItems: 'center'}}>
        {valueSteps.map(({title, detail, capture, crop}, index) => (
          <Fragment key={title}>
            {index > 0 && <ArrowIcon size={47} color={COLORS.accent} style={{justifySelf: 'center'}} />}
            <Panel style={{
              ...focusStyle(focus[index]), height: 447, padding: 12,
              border: `5px solid ${COLORS.paper}`, boxShadow: tactileShadow,
            }}>
              <CaptureFrame capture={capture} crop={crop} width={466} height={246} alt={title + '的官方画面'} />
              <div style={{...row, gap: 15, margin: '30px 5px 13px'}}>
                <span style={{
                  ...mono, color: interpolateColors(focus[index], [0, 1], [COLORS.ink, COLORS.accent]),
                  padding: '5px 9px',
                  border: `3px solid ${alpha(COLORS.accent, focus[index])}`, borderRadius: 11,
                  scale: 1 + 0.02 * focus[index], fontSize: 27, fontWeight: 850,
                }}>0{index + 1}</span>
                <span style={{fontSize: 36, fontWeight: 890, whiteSpace: 'nowrap'}}>{title}</span>
              </div>
              <div style={{margin: '0 5px', fontSize: 24, fontWeight: 690}}>{detail}</div>
            </Panel>
          </Fragment>
        ))}
      </div>
    </UnslothScene>
  );
};

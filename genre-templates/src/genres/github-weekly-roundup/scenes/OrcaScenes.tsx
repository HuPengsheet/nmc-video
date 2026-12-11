import { Fragment } from 'react';
import { interpolateColors, useCurrentFrame } from 'remotion';
import { ImpactOverlay } from '../components/ImpactOverlay';
import { MEDIA_FRAME_BORDER, RealImageFrame, RealVideoFrame } from '../components/MediaFrame';
import { EASE_CAMERA, EASE_SETTLE } from '../engine/camera';
import { alpha } from '../engine/color';
import { SCENE_PREROLL } from '../engine/springs';
import { content, projects, type MediaFocusBox } from '../schema';
import { ArrowIcon, BrandLogo, CheckIcon, numberLabel, StarIcon, TerminalIcon } from '../styles/tactile-canvas/icons';
import { CursorPointer, Panel, StickerTag } from '../styles/tactile-canvas/primitives';
import { COLORS } from '../styles/tactile-canvas/tokens';
import type { PacedSegment } from '../timeline';
import { Chain, ease, GlyphTile, grid, Heading, mono, muted, ramp, Rise, row, Scene, useCurrentSegment, WindowBar } from './SceneKit';

const orca = projects.orca;
const { images, videos } = orca.media;
const orcaSource = '来源：Orca 官方';
const demoSource = '来源：Orca 官方演示';
const taskNames = ['改功能', '补测试', '更文档'];
const soft = alpha(COLORS.ink, 0.06);

type Cue = PacedSegment['localSubtitles'][number];

const captureBox = (
  [left, top, right, bottom]: [number, number, number, number],
  [width, height] = [800, 500],
): MediaFocusBox => ({
  left: left / width * 100, top: top / height * 100,
  width: (right - left) / width * 100, height: (bottom - top) / height * 100,
});

const captionRise = (cue: Cue) => cue.startFrame + SCENE_PREROLL;

export const OrcaRank = () => {
  const frame = useCurrentFrame();
  const { localSubtitles: [ranking, repository, total, gain] } = useCurrentSegment();
  const impactStart = Math.round(ranking.startFrame + (ranking.endFrame - ranking.startFrame) * 0.58);
  const impactEnd = repository.startFrame + 12;
  const blur = ease(frame, impactStart, 12) * (1 - ease(frame, repository.startFrame, 12));
  const settle = EASE_SETTLE(ramp(frame, ranking.startFrame, impactStart - ranking.startFrame));
  const push = EASE_CAMERA(ramp(frame, repository.startFrame, total.startFrame - repository.startFrame));
  const showcaseHeight = 475 + settle * 161;
  const frameInset = MEDIA_FRAME_BORDER * 2;
  const { repoScreenshot, repoSize, starsFocus } = orca.media;
  const imageHeight = showcaseHeight - frameInset;
  const imageWidth = imageHeight * repoSize.width / repoSize.height;
  const viewportWidth = imageWidth + (1592 - frameInset - imageWidth) * push;
  const centerX = (starsFocus.left + starsFocus.width / 2) / 100;
  const centerY = (starsFocus.top + starsFocus.height / 2) / 100;
  const mediaLeft = (viewportWidth - imageWidth) / 2;
  const scale = 1 + 3.2 * push;
  const focusX = mediaLeft + centerX * imageWidth;
  const panX = Math.max((viewportWidth * 0.47 - focusX) * push,
    Math.min(0, viewportWidth - focusX - (1 - centerX) * imageWidth * scale));
  const totalShown = ease(frame, total.startFrame, 15);
  const gainShown = ease(frame, gain.startFrame, 15);
  return (
    <>
      <Scene style={{filter: `blur(${8 * blur}px)`}}>
        <StickerTag variant="paper" fontSize={23} rotateDeg={2}
          style={{position: 'absolute', top: 4, right: 54, gap: 9}}>
          <BrandLogo name="GitHub" size={24} /> #{orca.rank} · 本周热榜
        </StickerTag>
        <RealImageFrame src={repoScreenshot} alt="Orca 的 GitHub 仓库主页"
          width={viewportWidth + frameInset} height={showcaseHeight}
          mediaStyle={{left: mediaLeft, width: imageWidth, height: imageHeight}}
          transformOrigin={`${centerX * 100}% ${centerY * 100}%`}
          scale={scale}
          panX={panX}
          panY={(imageHeight * 0.46 - centerY * imageHeight) * push}
          sourceLabel="来源：GitHub"
          style={{
            position: 'absolute', left: '50%', top: 67 + (636 - showcaseHeight) / 2,
            translate: `calc(-50% + ${534 * (1 - settle)}px) 0`,
          }}
          overlay={<div style={{
            position: 'absolute', right: 36, bottom: 35, display: 'grid', justifyItems: 'end', gap: 10,
          }}>
            <StickerTag variant="ink" fontSize={37} rotateDeg={2} style={{
              opacity: totalShown, scale: 0.8 + totalShown * 0.2, borderWidth: 6,
            }}>快照总计 {numberLabel(orca.stars)} Star</StickerTag>
            <StickerTag fontSize={43} rotateDeg={-3} style={{
              gap: 10, opacity: gainShown, scale: 0.8 + gainShown * 0.2, borderWidth: 6,
            }}>本周 <StarIcon size={34} color={COLORS.paper} /> +{numberLabel(orca.gain)}</StickerTag>
          </div>} />
      </Scene>
      <ImpactOverlay before="这期" accent="重点" after="讲它" start={impactStart} end={impactEnd} />
    </>
  );
};

export const OrcaPosition = () => {
  const { localSubtitles: [positioning, , subscription, multiAssistant] } = useCurrentSegment();
  return (
    <Scene style={{flexDirection: 'row', alignItems: 'center', gap: 56}}>
      <RealImageFrame src={images.hero} alt="Orca 桌面多助手界面和手机伴侣" width={1096} height={690}
        sourceLabel={orcaSource} />
      <div style={{width: 368, display: 'grid', alignContent: 'center', justifyItems: 'start', gap: 24}}>
        <div style={{
          fontSize: 48, lineHeight: 1.04, fontWeight: 900, letterSpacing: '-0.045em', marginBottom: 14,
          whiteSpace: 'nowrap',
        }}>
          开源 Agent IDE
        </div>
        <Rise delay={captionRise(positioning)} tilt={-2}>
          <StickerTag variant="ink" fontSize={32} rotateDeg={-3} style={{gap: 10}}>
            <BrandLogo name="orca" size={29} /> 桌面多助手
          </StickerTag>
        </Rise>
        <Rise delay={captionRise(subscription)} tilt={2} style={{marginLeft: 26}}>
          <StickerTag variant="paper" fontSize={30} rotateDeg={2} style={{gap: 10}}>
            <BrandLogo name="link" size={29} /> 沿用自有订阅
          </StickerTag>
        </Rise>
        <Rise delay={captionRise(multiAssistant)} style={{marginLeft: 12}}>
          <StickerTag fontSize={30} rotateDeg={-3} style={{gap: 9}}>
            <BrandLogo name="phone" size={27} /> 手机端同步
          </StickerTag>
        </Rise>
      </div>
    </Scene>
  );
};

export const OrcaPain = () => {
  const frame = useCurrentFrame();
  const { localSubtitles: [, single, multiple, , complete] } = useCurrentSegment();
  const active = frame >= complete.startFrame ? 2 : frame >= multiple.startFrame ? 1 : 0;
  const data = [
    { file: 'feature/checkout', prompt: '$ 更新结账页的提示', state: '等待确认', log: ['正在修改结账页…', '是否沿用原有文案？'] },
    { file: 'test/checkout', prompt: '$ 运行结账测试', state: '正在运行', log: ['收集结账流程用例…', '执行测试中…'] },
    { file: 'docs/checkout', prompt: '$ 更新使用文档', state: '已完成', log: ['检查用法与截图…', '文档更新完成'] },
  ];
  return (
    <Scene style={{justifyContent: 'start', paddingTop: 10}}>
      <Heading title="到底哪个窗口在等你？" detail="三个终端，三种任务状态" />
      <div style={{position: 'relative', height: 520, marginTop: 5}}>
        {data.map((item, i) => {
          const sweep = Math.sin(frame / 20 + i) * 3.5;
          return <Rise key={item.file} delay={captionRise(single) + i * 9} style={{
            position: 'absolute', left: [17, 575, 1142][i], top: [56, 157, 70][i] + sweep,
            width: [500, 528, 500][i], rotate: [-4, 2.5, 4][i] + 'deg',
            zIndex: active === i ? 2 : 1, scale: active === i ? '1.06' : '1',
          }}>
            <Panel variant="ink" style={{overflow: 'hidden', height: 312}}>
              <WindowBar label={item.file} onInk right={<TerminalIcon size={23} />} />
              <div style={{...mono, padding: '23px 26px', fontSize: 25}}>
                <strong>{item.prompt}</strong>
                {item.log.map((line) => <div key={line} style={{opacity: 0.64, marginTop: 13}}>{line}</div>)}
              </div>
              <StickerTag variant={i === 0 ? 'accent' : 'paper'} fontSize={23}
                style={{position: 'absolute', bottom: 19, right: 22}}>{item.state}</StickerTag>
            </Panel>
          </Rise>;
        })}
        <CursorPointer size={57} x={[324, 879, 1436][active] + Math.sin(frame / 13) * 15}
          y={[300, 407, 333][active]} click={ramp(frame, [single, multiple, complete][active].startFrame, 18)} />
      </div>
    </Scene>
  );
};

const orbit = [[65, 44], [1256, 44], [1307, 312], [677, 369], [31, 312]];
const assistantConnections = [
  'M365 102 C500 102 571 224 699 224', 'M1256 102 C1120 102 1090 224 981 224',
  'M1307 366 C1170 366 1090 254 981 254', 'M840 369 V311', 'M352 366 C511 366 585 254 699 254',
];
export const OrcaAgents = () => {
  const frame = useCurrentFrame();
  const { audioOffsetFrames, localSubtitles: [existing, claude, codex, grokAndAntigravity, subscriptionMention] } =
    useCurrentSegment();
  const antigravityAt = Math.round(grokAndAntigravity.startFrame +
    (grokAndAntigravity.endFrame - grokAndAntigravity.startFrame) * 0.38);
  const mentioned = frame >= antigravityAt ? 'Antigravity'
    : frame >= grokAndAntigravity.startFrame ? 'Grok'
    : frame >= codex.startFrame ? 'Codex'
    : frame >= claude.startFrame ? 'Claude Code'
    : frame >= existing.startFrame ? 'OpenCode' : undefined;
  const subscription = ease(frame, subscriptionMention.startFrame, 16);
  const highlights = content.orca.assistants.map((name) => name === mentioned ? 1 : subscription);
  return (
    <Scene>
      <Heading title="把已有的助手接进来" />
      <div style={{position: 'relative', height: 525}}>
        <svg aria-hidden width={1680} height={525} viewBox="0 0 1680 525"
          style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
          {assistantConnections.map((path, i) => <g key={path} fill="none" strokeLinecap="round">
            <path d={path} stroke={alpha(COLORS.ink, 0.19)} strokeWidth={3} />
            <path d={path} stroke={COLORS.accent} strokeWidth={4} opacity={highlights[i]} />
          </g>)}
        </svg>
        <Rise delay={0} style={{position: 'absolute', left: 695, top: 107, width: 292}}>
          <Panel variant="ink" style={{display: 'grid', justifyItems: 'center', alignContent: 'center', gap: 8, height: 218}}>
            <BrandLogo name="orca" size={76} />
            <div style={{fontSize: 47, fontWeight: 930}}>Orca</div>
            <div style={{fontSize: 19, opacity: 0.73, fontWeight: 730}}>沿用自己的订阅</div>
          </Panel>
        </Rise>
        {content.orca.assistants.map((name, i) => (
          <Rise key={name} delay={audioOffsetFrames + (name === 'OpenCode' ? 0 : 12 + i * 6)}
            style={{position: 'absolute', left: orbit[i][0], top: orbit[i][1],
            width: 325, rotate: [-2, 2, -2, 1, 2][i] + 'deg'}}>
            <Panel style={{...row, padding: '18px 19px', fontSize: 30, fontWeight: 840,
              border: '3px solid ' + interpolateColors(highlights[i], [0, 1], [COLORS.paper, COLORS.accent])}}>
              <div style={{position: 'relative', flexShrink: 0}}>
                <GlyphTile name={name} size={64} />
                <div style={{position: 'absolute', inset: 0, opacity: highlights[i]}}>
                  <GlyphTile name={name} size={64} dark />
                </div>
              </div>
              {name}
            </Panel>
          </Rise>
        ))}
      </div>
    </Scene>
  );
};

const delegationCut = 150;

export const OrcaDelegate = () => {
  const { durationFrames, localSubtitles: [feature, testsAndDocs, , split, assign] } = useCurrentSegment();
  const playbackRate = delegationCut / durationFrames;
  return (
    <Scene style={{flexDirection: 'row', alignItems: 'center', gap: 48}}>
      <div style={{width: 343, display: 'grid', justifyItems: 'start', gap: 19}}>
        <StickerTag variant="ink" rotateDeg={-3} fontSize={38} style={{gap: 10}}>
          <BrandLogo name="orca" size={34} /> 主助手拆任务
        </StickerTag>
        <ArrowIcon size={39} color={COLORS.accent} style={{rotate: '90deg', marginLeft: 44}} />
        {taskNames.map((task, i) => (
          <Rise key={task} delay={captionRise(i === 0 ? feature : testsAndDocs) + (i === 2 ? 14 : 0)}
            style={{marginLeft: 18 + i * 23}} tilt={i % 2 ? -3 : 3}>
            <StickerTag variant="paper" rotateDeg={i % 2 ? -2 : 2} fontSize={30} style={{gap: 11}}>
              <span style={{color: COLORS.accent}}>{['①', '②', '③'][i]}</span>{task}
            </StickerTag>
          </Rise>
        ))}
      </div>
      <RealVideoFrame {...videos.orchestration} playbackRate={playbackRate}
        width={1116} height={702} sourceLabel={demoSource} dimOpacity={0.18} spotlights={[{
          // Source frames 96–129 keep the worker-start command on the same row.
          from: Math.max(split.startFrame, Math.ceil(96 / playbackRate)),
          to: Math.min(assign.endFrame, Math.ceil(130 / playbackRate)) - 1,
          box: captureBox([306, 268, 778, 296]),
        }]} />
    </Scene>
  );
};

const WorktreeStatus = () => {
  const frame = useCurrentFrame();
  const { localSubtitles: [workers, worktree, parallel, returned, summary, review] } = useCurrentSegment();
  const starts = [workers, worktree, parallel];
  const finishes = [returned, summary, review];
  return (
    <div style={{width: 393, display: 'grid', gap: 16}}>
      <div style={{fontSize: 52, fontWeight: 900, letterSpacing: '-0.045em', margin: '0 0 8px 5px'}}>并行推进</div>
      {taskNames.map((task, i) => {
        const start = starts[i].startFrame;
        const progress = ramp(frame, start, finishes[i].startFrame - start);
        const done = i === 2 ? '已更新' : '已交回';
        return <Rise key={task} delay={captionRise(starts[i])} tilt={i % 2 ? 2 : -2}>
          <Panel style={{padding: '16px 20px', rotate: `${[-1, 1, -1][i]}deg`}}>
            <div style={{...row, gap: 9, fontSize: 25, fontWeight: 850}}>
              <BrandLogo name="branching" size={23} /> {task}
              <span style={{...row, gap: 5, marginLeft: 'auto', fontSize: 19, color: muted}}>
                {progress === 1 && <CheckIcon color={COLORS.accent} size={19} />}
                {progress === 1 ? done : progress > 0 ? '进行中' : '待开始'}
              </span>
            </div>
            <div aria-hidden style={{marginTop: 12, height: 6, borderRadius: 99, background: soft, overflow: 'hidden'}}>
              <div style={{
                width: `${progress * 100}%`, height: '100%', borderRadius: 99,
                background: progress === 1 ? COLORS.ink : COLORS.accent,
              }} />
            </div>
          </Panel>
        </Rise>;
      })}
      <Rise delay={captionRise(summary)} style={{justifySelf: 'end', marginTop: 3}}>
        <StickerTag variant="ink" fontSize={24} rotateDeg={2}>主助手汇总</StickerTag>
      </Rise>
    </div>
  );
};

export const OrcaWorktrees = () => {
  const { localSubtitles: [, , , , , review] } = useCurrentSegment();
  return (
    <Scene style={{flexDirection: 'row', alignItems: 'center', gap: 52}}>
      <RealVideoFrame {...videos.orchestration} startFrom={delegationCut}
        playbackRate={(videos.orchestration.durationInFrames - delegationCut) / review.endFrame}
        width={1116} height={702} sourceLabel={demoSource} />
      <WorktreeStatus />
    </Scene>
  );
};

const BotSteps = () => {
  const frame = useCurrentFrame();
  const { localSubtitles: [dispatch, , , handles, tests] } = useCurrentSegment();
  const active = frame >= tests.startFrame ? 2 : frame >= handles.startFrame ? 1 : frame >= dispatch.startFrame ? 0 : -1;
  return (
    <div style={{...row, gap: 17, justifyContent: 'center'}}>
      {['Slack 派活', '自动跑测试', '待审 PR'].map((step, i) => (
        <Fragment key={step}>
          {i > 0 && <ArrowIcon color={COLORS.accent} size={34} />}
          <StickerTag variant={i === active ? 'accent' : 'paper'} fontSize={29}
            rotateDeg={i % 2 ? 2 : -2} style={{gap: 10, borderWidth: 6}}>
            {i === 0 && <BrandLogo name="Slack" size={28} />}{step}
          </StickerTag>
        </Fragment>
      ))}
    </div>
  );
};

export const OrcaBot = () => {
  const { localSubtitles: [, , , , tests] } = useCurrentSegment();
  return (
    <Scene style={{alignItems: 'center', gap: 15}}>
      <BotSteps />
      <RealVideoFrame {...videos.bots} playbackRate={videos.bots.durationInFrames / tests.endFrame}
        width={1036} height={652} sourceLabel={demoSource} />
    </Scene>
  );
};

export const OrcaReview = () => {
  const frame = useCurrentFrame();
  const { localSubtitles: [channels, dispatch, , inspect, revise] } = useCurrentSegment();
  const leftFocus = ease(frame, channels.startFrame, 12) * (1 - ease(frame, dispatch.endFrame, 14));
  const rightFocus = ease(frame, inspect.startFrame, 14);
  return (
    <Scene style={{gap: 32}}>
      <Heading title="点进工作区，直接审改动" />
      <div style={{...row, gap: 30, justifyContent: 'center'}}>
        <RealVideoFrame {...videos.linearPr} startFrom={36} playbackRate={1.52} width={812} height={512}
          style={{scale: 1 + leftFocus * 0.02}} sourceLabel={demoSource} />
        <RealImageFrame src={images.diffs} alt="Orca 工作区里对代码 Diff 的行内批注" width={812} height={512}
          style={{scale: 1 + rightFocus * 0.02}} sourceLabel={orcaSource} dimOpacity={0.18} spotlights={[{
            from: revise.startFrame,
            to: revise.endFrame - 1,
            box: captureBox([84, 262, 453, 395], [960, 600]),
          }]} />
      </div>
    </Scene>
  );
};

const RemoteLink = ({ start }: { start: number }) => {
  const frame = useCurrentFrame();
  return (
    <div aria-hidden style={{position: 'relative', flexShrink: 0, width: 124, height: 86}}>
      <Chain lines={['M4 54 C36 54 47 33 79 33 H115']} width={124} height={86} start={start} />
      <svg width={124} height={86} viewBox="0 0 124 86" style={{position: 'absolute', inset: 0}}>
        <path d="m106 23 11 10-11 10" fill="none" stroke={COLORS.accent} strokeWidth={4}
          strokeLinecap="round" strokeLinejoin="round" opacity={0.3 + 0.7 * ease(frame, start, 19)} />
      </svg>
    </div>
  );
};

export const OrcaRemote = () => {
  const frame = useCurrentFrame();
  const { localSubtitles: [laptop, , , approval, reply] } = useCurrentSegment();
  const phoneFocus = ease(frame, approval.startFrame, 14);
  const remoteFocus = ease(frame, laptop.startFrame, 14) * (1 - phoneFocus);
  const mobilePlaybackRate = 0.9;
  return (
    <Scene style={{gap: 24}}>
      <Heading title="电脑合上，任务接着跑" />
      <div style={{...row, justifyContent: 'center', gap: 12}}>
        <RealVideoFrame {...videos.remote} startFrom={72} playbackRate={0.9} width={948} height={598}
          style={{scale: 1 + remoteFocus * 0.02}} sourceLabel={demoSource} />
        <RemoteLink start={approval.startFrame} />
        <RealVideoFrame {...videos.mobile} width={548} height={598} playbackRate={mobilePlaybackRate}
          mediaStyle={{width: 937.6, left: -200.8}}
          style={{scale: 1 + phoneFocus * 0.02}} sourceLabel={demoSource} dimOpacity={0.18} spotlights={[{
            // Source frames 164–182 hold the sent bubble at this position before the chat scrolls.
            from: Math.max(reply.startFrame, Math.ceil(164 / mobilePlaybackRate)),
            to: Math.min(reply.endFrame, Math.ceil(183 / mobilePlaybackRate)) - 1,
            box: captureBox([399, 331, 497, 359]),
          }]} />
      </div>
    </Scene>
  );
};

export const OrcaGet = () => {
  const frame = useCurrentFrame();
  const { localSubtitles: [, , macAndWindows, linux, cli] } = useCurrentSegment();
  const cliFocus = ease(frame, cli.startFrame, 14);
  return (
    <Scene style={{gap: 20}}>
      <Heading title="下载 Orca" detail={content.orca.download} aside={(
        <div style={{...row, gap: 13, marginRight: 25}}>
          {content.orca.platforms.map((platform, i) => (
            <Rise key={platform} delay={captionRise(i === 2 ? linux : macAndWindows) + (i === 1 ? 15 : 0)}
              tilt={i % 2 ? 2 : -2}>
              <StickerTag variant="paper" fontSize={23} rotateDeg={i % 2 ? 2 : -2}
                style={{borderRadius: 999, borderWidth: 6, gap: 8}}>
                <CheckIcon color={COLORS.accent} size={21} />{platform}
              </StickerTag>
            </Rise>
          ))}
        </div>
      )} />
      <div style={{height: 563, position: 'relative'}}>
        <RealImageFrame src={images.site} alt="Orca 官网和下载按钮" width={1180} height={562}
          mediaStyle={{height: 1168 * 2000 / 2880}}
          style={{position: 'absolute', left: 14, top: 0}} sourceLabel={orcaSource} />
        <Rise delay={captionRise(cli)} tilt={3} style={{position: 'absolute', right: 28, top: 180}}>
          <RealImageFrame src={images.cli} alt="Orca CLI 工作树命令及运行结果" width={587} height={371}
            style={{
              rotate: '-2deg', scale: 1 + cliFocus * 0.025,
              outline: `4px solid ${alpha(COLORS.accent, cliFocus)}`, outlineOffset: 2,
            }}
            sourceLabel={orcaSource} />
        </Rise>
      </div>
    </Scene>
  );
};

const valueSteps = [
  { title: '说清需求', body: '功能、测试与文档', src: images.hero },
  { title: '并行推进', body: '助手各跑一个工作树', src: images.orchestration },
  { title: '回来验收', body: '一起核对改动与测试', src: images.diffs },
];

export const OrcaValue = () => {
  const frame = useCurrentFrame();
  const { audioOffsetFrames, localSubtitles: [, brief, parallel, review] } = useCurrentSegment();
  const active = frame >= review.startFrame ? 2 : frame >= parallel.startFrame ? 1 : frame >= brief.startFrame ? 0 : -1;
  return (
    <Scene style={{gap: 42}}>
      <Heading title="三个动作，收齐结果" />
      <div style={{...grid('1fr 64px 1fr 64px 1fr', 14), alignItems: 'center'}}>
        {valueSteps.map((step, i) => (
          <Fragment key={step.title}>
            {i > 0 && <ArrowIcon size={52} color={COLORS.accent} style={{justifySelf: 'center'}} />}
            <Rise delay={audioOffsetFrames + i * 12} tilt={i % 2 ? 2 : -2}>
              <Panel style={{
                padding: 14, rotate: `${[-2, 1, 2][i]}deg`, border: '4px solid ' + (i === active ? COLORS.accent : COLORS.paper),
              }}>
                <RealImageFrame src={step.src} alt={`${step.title}的 Orca 官方画面`}
                  height={280} mediaStyle={{height: 'auto', aspectRatio: '8 / 5'}} />
                <div style={{padding: '18px 10px 13px'}}>
                  <div style={{fontSize: 48, lineHeight: 1.06, fontWeight: 900, letterSpacing: '-0.045em'}}>{step.title}</div>
                  <div style={{fontSize: 24, fontWeight: 700, color: muted, marginTop: 7}}>{step.body}</div>
                </div>
              </Panel>
            </Rise>
          </Fragment>
        ))}
      </div>
    </Scene>
  );
};

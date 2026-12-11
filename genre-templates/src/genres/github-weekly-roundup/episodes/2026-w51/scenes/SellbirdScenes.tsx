import { Fragment } from 'react';
import { Freeze, useCurrentFrame } from 'remotion';
import { RepoDetailShowcase } from '../../../components/GitHubChrome';
import { RealImageFrame } from '../../../components/MediaFrame';
import { alpha } from '../../../engine/color';
import { ease, grid, mono, row, Scene, useCurrentSegment } from '../../../scenes/SceneKit';
import { ArrowIcon, BrandLogo, CheckIcon, TerminalIcon } from '../../../styles/tactile-canvas/icons';
import { Panel, StickerTag } from '../../../styles/tactile-canvas/primitives';
import { COLORS } from '../../../styles/tactile-canvas/tokens';
import { w51Projects, type W51Project } from '../schema';

const project = w51Projects.sellbird;
const { images } = project.media;

export const spokenFocus = (frame: number, from: number, to: number) =>
  ease(frame, from, 8) * (1 - ease(frame, to, 8));

export const frameFocus = (focus: number) => ({
  outline: '4px solid ' + alpha(COLORS.accent, focus),
  scale: 1 + 0.02 * focus,
});

export const W51RepoRank = ({project}: {project: W51Project}) => {
  const frame = useCurrentFrame();
  const {audioOffsetFrames, localSubtitles: [, stars]} = useCurrentSegment();
  const {repoScreenshot, repoSize, starsFocus} = project.media;
  // RepoDetailShowcase starts its camera push at 36% of its animation duration.
  const duration = (stars.startFrame - audioOffsetFrames) / 0.36;
  return (
    <Scene style={{alignItems: 'center'}}>
      <Freeze frame={Math.max(0, frame - audioOffsetFrames)}>
        <RepoDetailShowcase screenshot={repoScreenshot} screenshotSize={repoSize}
          starsFocus={starsFocus} stars={project.stars} gain={project.weeklyGain}
          height={654} durationInFrames={duration} />
      </Freeze>
    </Scene>
  );
};

export const SellbirdRank = () => <W51RepoRank project={project} />;

const connect = (
  <StickerTag variant="ink" fontSize={22} rotateDeg={-2} style={{...mono, gap: 10}}>
    <TerminalIcon size={23} />sellbird connect
  </StickerTag>
);

const assistants = [
  {name: 'Claude Desktop', logo: 'Claude Code', src: images.inClaude},
  {name: 'Codex', logo: 'Codex', src: images.inCodex},
];

export const SellbirdAgent = () => {
  const frame = useCurrentFrame();
  const {audioOffsetFrames, localSubtitles: [claude, codex, today]} = useCurrentSegment();
  const cues = [claude, codex];
  const reveal = ease(frame, today.startFrame, 12);
  return (
    <Scene style={{padding: '0 24px', gap: 20}}>
      <div style={grid('repeat(2, minmax(0, 1fr))', 40)}>
        {assistants.map(({name, logo, src}, index) => {
          const {startFrame, endFrame} = cues[index];
          const focus = spokenFocus(frame, Math.max(audioOffsetFrames, startFrame), endFrame - 8);
          return (
            <div key={name} style={{position: 'relative', borderRadius: 26, ...frameFocus(focus)}}>
              <RealImageFrame src={src} alt={name + ' 中的 Sellbird 待审批界面'}
                height={527} objectFit="contain" />
              <StickerTag variant="ink" fontSize={23} rotateDeg={index === 0 ? -2 : 2}
                style={{position: 'absolute', top: -17, left: 20, gap: 9}}>
                <BrandLogo name={logo} size={24} />{name}
              </StickerTag>
            </div>
          );
        })}
      </div>
      <div style={{...row, justifyContent: 'center', gap: 25, height: 60}}>
        {connect}
        <div style={{opacity: reveal, scale: 0.88 + 0.12 * reveal, translate: `0 ${10 * (1 - reveal)}px`}}>
          <StickerTag fontSize={25} rotateDeg={2} style={{gap: 9}}>
            <BrandLogo name="sellbird" size={25} />Today · 待拍板
          </StickerTag>
        </div>
      </div>
    </Scene>
  );
};

// Source crop measurement: x=368–516, y=1390–1436 on the 2400×1566 capture.
const approveBox = {
  left: 368 / 2400 * 100, top: 1390 / 1566 * 100,
  width: 148 / 2400 * 100, height: 46 / 1566 * 100,
};
const approvalFacts = [
  {label: '本机运行', detail: '127.0.0.1:5555'},
  {label: '默认人工审批', detail: '草稿先进入待审队列'},
  {label: '零自动群发', detail: '默认由你逐封批准'},
];

export const SellbirdApprove = () => {
  const frame = useCurrentFrame();
  const {audioOffsetFrames, localSubtitles: [local, queue, approval, send]} = useCurrentSegment();
  const cues = [
    {from: Math.max(audioOffsetFrames, local.startFrame), to: local.endFrame},
    {from: queue.startFrame, to: send.startFrame},
    {from: send.startFrame, to: send.endFrame},
  ];
  return (
    <Scene style={{padding: '0 28px'}}>
      <div style={{...grid('972px minmax(0, 1fr)', 62), alignItems: 'center'}}>
        <RealImageFrame src={images.outbound} alt="Sellbird 本机 Outbound 待审邮件"
          height={12 + 960 * 1566 / 2400} objectFit="fill" dimOpacity={0.18}
          spotlights={[{from: approval.startFrame, to: send.endFrame - 1,
            box: approveBox, label: '点 Approve 才发送', labelPlacement: 'top'}]} />
        <div style={{display: 'grid', gap: 20}}>
          {approvalFacts.map(({label, detail}, index) => {
            const {from, to} = cues[index];
            const focus = spokenFocus(frame, from, to);
            return (
              <Panel key={label} variant={index === 1 ? 'ink' : 'paper'} style={{
                ...row, ...frameFocus(focus), gap: 20, minHeight: 135, padding: '18px 26px',
                border: '6px solid ' + COLORS.paper, boxShadow: '0 7px 0 ' + alpha(COLORS.ink, 0.18),
              }}>
                <div style={{color: COLORS.accent}}><CheckIcon size={35} /></div>
                <div>
                  <div style={{fontSize: 35, fontWeight: 880}}>{label}</div>
                  <div style={{fontSize: 22, marginTop: 4, fontWeight: 650, ...(index === 0 ? mono : {})}}>
                    {detail}
                  </div>
                </div>
              </Panel>
            );
          })}
        </div>
      </div>
    </Scene>
  );
};

const pipeline = [
  {src: images.today, title: '找公司与拍板人', detail: 'Today'},
  {src: images.outbound, title: '验证邮箱', next: '写外联邮件', detail: 'Outbound'},
  {src: images.numbers, title: '跟进回复与转化', detail: 'Numbers'},
];

export const SellbirdPipeline = () => {
  const frame = useCurrentFrame();
  const {audioOffsetFrames, localSubtitles: [find, verify, write, follow]} = useCurrentSegment();
  const cues = [
    {from: Math.max(audioOffsetFrames, find.startFrame), to: find.endFrame},
    {from: verify.startFrame, to: write.endFrame},
    {from: follow.startFrame, to: follow.endFrame},
  ];
  const writing = ease(frame, write.startFrame, 8);
  return (
    <Scene style={{padding: '0 22px', gap: 24}}>
      <div style={{...grid('minmax(0, 1fr) 36px minmax(0, 1fr) 36px minmax(0, 1fr)', 12), alignItems: 'center'}}>
        {pipeline.map(({src, title, next, detail}, index) => {
          const {from, to} = cues[index];
          const focus = spokenFocus(frame, from, to);
          return (
            <Fragment key={detail}>
              {index > 0 && <ArrowIcon size={30} color={COLORS.accent} />}
              <Panel style={{padding: 9, border: '6px solid ' + COLORS.paper, ...frameFocus(focus),
                boxShadow: '0 7px 0 ' + alpha(COLORS.ink, 0.18)}}>
                <RealImageFrame src={src} alt={detail + ' · ' + title} height={309} objectFit="contain" />
                <div style={{padding: '13px 15px 18px', display: 'grid', gap: 4}}>
                  <span style={{...mono, fontSize: 20, fontWeight: 680}}>{detail}</span>
                  <div style={{...row, gap: 8, fontSize: 28, fontWeight: 880, whiteSpace: 'nowrap'}}>
                    {title}
                    {next && <>
                      <ArrowIcon size={19} color={alpha(COLORS.accent, writing)} />
                      <span style={{opacity: writing, color: COLORS.accent}}>{next}</span>
                    </>}
                  </div>
                </div>
              </Panel>
            </Fragment>
          );
        })}
      </div>
      <div style={{display: 'flex', justifyContent: 'flex-end', paddingRight: 12}}>{connect}</div>
    </Scene>
  );
};

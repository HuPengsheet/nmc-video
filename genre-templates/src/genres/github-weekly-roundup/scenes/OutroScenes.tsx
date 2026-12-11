import { useCurrentFrame } from 'remotion';
import { RealImageFrame } from '../components/MediaFrame';
import { alpha } from '../engine/color';
import { content, type Project } from '../schema';
import { ArrowIcon, BrandLogo, CheckIcon, StarIcon, numberLabel } from '../styles/tactile-canvas/icons';
import { CursorPointer, Panel, StickerTag } from '../styles/tactile-canvas/primitives';
import { COLORS } from '../styles/tactile-canvas/tokens';
import { ease, Example, GlyphTile, grid, Heading, ramp, row, Scene, useCurrentSegment, WindowBar } from './SceneKit';

const shortNames = ['Orca', 'Strata', 'Design MD', 'OpenUI', 'Archify'];
const RecapCard = ({ project, active, focus }: {
  project: Project; active: boolean; focus: number;
}) => (
  <Panel style={{
    height: 286, padding: 10, position: 'relative', border: '6px solid ' + COLORS.paper,
    scale: 1 + 0.07 * focus, translate: '0 ' + (-12 * focus) + 'px',
    outline: '3px solid ' + alpha(COLORS.accent, focus),
    zIndex: active ? 2 : 1,
  }}>
    <RealImageFrame src={project.media.thumbnail} alt={project.name + ' 项目预览'} height={157} />
    <div style={{padding: '14px 4px 0'}}>
      <div style={{...row, gap: 8, fontSize: project.id === 'design' ? 22 : 27,
        fontWeight: 890, letterSpacing: '-0.035em', whiteSpace: 'nowrap'}}>
        <BrandLogo name={project.id} size={26} />{project.name}
      </div>
      <div style={{...row, gap: 7, marginTop: 8,
        fontSize: 31, fontWeight: 890, letterSpacing: '-0.04em'}}>
        <StarIcon size={22} color={COLORS.star} />+{numberLabel(project.gain)}
      </div>
    </div>
  </Panel>
);

export const Recap = () => {
  const frame = useCurrentFrame();
  const { localSubtitles } = useCurrentSegment();
  const active = localSubtitles.findIndex(({startFrame, endFrame}) => frame >= startFrame && frame < endFrame);
  const last = localSubtitles.length - 1;
  const settled = frame >= localSubtitles[last].endFrame;
  const label = settled ? last : active;
  const project = content.projects[label];
  const lift = project ? ease(frame, localSubtitles[label].startFrame, 10) : 0;
  return (
    <Scene style={{gap: 35}}>
      <Heading title="五个开源项目，五种用法" />
      <div style={grid('repeat(5, minmax(0, 1fr))', 25)}>
        {content.projects.map((item, i) => {
          const { startFrame, endFrame } = localSubtitles[i];
          const focus = ease(frame, startFrame, 9) * (1 - ease(frame, endFrame, 8));
          return <RecapCard key={item.id} project={item} active={i === active} focus={focus} />;
        })}
      </div>
      <div style={{display: 'flex', justifyContent: 'center', minHeight: 70}}>
        {project && <StickerTag variant="ink" rotateDeg={0} fontSize={33} style={{
          gap: 12, borderRadius: 999, opacity: 0.65 + 0.35 * lift,
          scale: 0.93 + lift * 0.07, translate: '0 ' + (8 * (1 - lift)) + 'px',
        }}>
          <BrandLogo name={project.id} size={33} />{shortNames[label]} · {project.summary}
        </StickerTag>}
      </div>
    </Scene>
  );
};

const installPrompt = [...content.archify.installPrompt];

const InstallPrompt = () => {
  const frame = useCurrentFrame();
  const { localSubtitles: [, project, link, request] } = useCurrentSegment();
  const sendFrame = Math.round((link.startFrame + link.endFrame) / 2);
  const typeStart = project.startFrame;
  const typeEnd = Math.round((link.startFrame + sendFrame) / 2);
  const ready = Math.round((request.startFrame + request.endFrame) / 2);
  const typed = installPrompt.slice(0, Math.floor(installPrompt.length * ramp(frame, typeStart, typeEnd - typeStart))).join('');
  const sent = frame >= sendFrame;
  const cursor = ease(frame, typeEnd, sendFrame - typeEnd);
  return (
    <Panel style={{position: 'relative', width: 1260, border: '6px solid ' + COLORS.paper}}>
      <WindowBar label="编程助手" right={<BrandLogo name="Cursor" size={26} />} />
      <div style={{...row, height: 122, justifyContent: 'space-between', gap: 23, padding: '0 24px'}}>
        <div style={{fontSize: 26, fontWeight: 700, minWidth: 0, lineHeight: 1.4, overflowWrap: 'anywhere'}}>
          {typed}
          {!sent && <span style={{color: COLORS.accent, opacity: (frame - typeStart) % 16 < 10 ? 1 : 0.45}}>▎</span>}
        </div>
        <StickerTag variant={sent ? 'ink' : 'accent'} rotateDeg={0} fontSize={23}
          style={{width: 178, height: 58, padding: 0, flexShrink: 0, gap: 9, borderRadius: 999}}>
          {sent ? <CheckIcon size={22} /> : <ArrowIcon size={22} />}
          {sent ? '已发送' : '发送给助手'}
        </StickerTag>
      </div>
      <div style={{...row, height: 67, padding: '0 24px', borderTop: '1px solid ' +
        alpha(COLORS.ink, 0.13), fontSize: 24, fontWeight: 790}}>
        <span style={{...row, gap: 10, opacity: ease(frame, ready, 14)}}>
          <BrandLogo name="archify" size={26} />Archify 已就绪<CheckIcon size={23} color={COLORS.accent} />
        </span>
      </div>
      {frame >= typeEnd && frame < request.startFrame && <div style={{opacity: 1 - ramp(frame, sendFrame, request.startFrame - sendFrame)}}>
        <CursorPointer x={935 + 193 * cursor} y={155 - 40 * cursor} size={48} click={ramp(frame, sendFrame, 15)} />
      </div>}
    </Panel>
  );
};

export const InstallDemo = () => {
  const frame = useCurrentFrame();
  const { localSubtitles: [choice, archify, link] } = useCurrentSegment();
  const selectFrame = archify.startFrame;
  const move = ease(frame, choice.startFrame, selectFrame - choice.startFrame);
  const prompt = ease(frame, selectFrame, 13);
  const cursorEnd = Math.round((archify.startFrame + link.startFrame) / 2);
  return (
    <Scene style={{gap: 25}}>
      <Heading title="先挑一个你想试的" aside={<Example>安装流程演示</Example>} />
      <div style={{position: 'relative', display: 'grid', gap: 26}}>
        <div style={grid('repeat(5, minmax(0, 1fr))', 18)}>
          {content.projects.map((project, i) => {
            const selected = project.id === 'archify' && frame >= selectFrame;
            return (
              <Panel key={project.id} style={{...row, height: 93, padding: '8px 18px', gap: 13,
                border: '5px solid ' + (selected ? COLORS.accent : COLORS.paper)}}>
                <GlyphTile name={project.id} size={53} dark={selected} />
                <span style={{fontSize: 26, fontWeight: 880, letterSpacing: '-0.035em'}}>
                  {shortNames[i]}
                </span>
                {selected && <CheckIcon size={25} color={COLORS.accent} style={{marginLeft: 'auto'}} />}
              </Panel>
            );
          })}
        </div>
        <div style={{display: 'flex', justifyContent: 'center', opacity: prompt, translate: `0 ${18 * (1 - prompt)}px`}}>
          <InstallPrompt />
        </div>
        {frame >= choice.startFrame && frame < cursorEnd &&
          <div style={{opacity: ease(frame, choice.startFrame, 8) * (1 - ramp(frame, selectFrame, cursorEnd - selectFrame))}}>
            <CursorPointer x={466 + 1040 * move} y={108 - 54 * move} click={ramp(frame, selectFrame, 20)} />
          </div>}
      </div>
    </Scene>
  );
};

export const Signoff = () => {
  const frame = useCurrentFrame();
  const { localSubtitles: [intro, projects, farewell] } = useCurrentSegment();
  const fan = ease(frame, intro.startFrame, projects.endFrame - intro.startFrame);
  const title = ease(frame, intro.startFrame, 18);
  const goodbye = ease(frame, farewell.startFrame, Math.min(16, farewell.endFrame - farewell.startFrame));
  return (
    <Scene style={{alignItems: 'center', gap: 0}}>
      <div style={{position: 'relative', width: 1200, height: 249}}>
        {content.projects.map((project, i) => {
          const distance = i - 2;
          return <div key={project.id} style={{
            position: 'absolute', left: 485 + distance * (210 - 42 * fan),
            top: 37 + Math.abs(distance) * (22 + 7 * fan) + Math.sin(frame / 24 + i * 0.7) * 6 * fan,
            rotate: distance * (1 + fan * 4.2) + 'deg',
          }}>
            <Panel variant={i % 2 === 1 ? 'paper' : 'ink'} style={{
              display: 'grid', placeItems: 'center', width: 219, height: 204,
              border: '6px solid ' + COLORS.paper,
            }}><BrandLogo name={project.id} size={92} /></Panel>
          </div>;
        })}
      </div>
      <div style={{translate: `0 ${18 * (1 - title)}px`, opacity: title}}>
        <Panel style={{position: 'relative', padding: '28px 99px 39px', textAlign: 'center', border: '5px solid ' + COLORS.paper}}>
          <div style={{...row, justifyContent: 'center', fontSize: 23, fontWeight: 820, color: alpha(COLORS.ink, 0.74)}}>
            <BrandLogo name="GitHub" size={29} />{content.issue}
          </div>
          <div style={{fontSize: 78, fontWeight: 940, letterSpacing: '-0.056em', lineHeight: 1.22, margin: '8px 0 21px'}}>
            GitHub 本周热榜 <span style={{color: COLORS.accent}}>Top 5</span>
          </div>
          <StickerTag variant="ink" fontSize={25} rotateDeg={-2}
            style={{opacity: goodbye, scale: 0.9 + 0.1 * goodbye}}>下期见</StickerTag>
        </Panel>
      </div>
    </Scene>
  );
};

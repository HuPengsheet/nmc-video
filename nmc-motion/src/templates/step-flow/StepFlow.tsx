import { SharedElement } from '../../lib/SharedElements';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { sampleCamera, sampleTrack } from '../../lib/camera';
import { Stage } from '../../lib/Stage';
import { AppTile, StickerTag, popSpring, SPRING_SNAP } from '../../lib/tactile';
import { COLORS, FONT_STACK } from '../../theme';
import { scatter, tilePitch, tileSize } from './layout';
import type { StepFlowProps } from './schema';
import { buildTimeline } from './timeline';

const Glyph = ({index, lit}: {index: number; lit: boolean}) => {
  const spot = lit ? COLORS.ink : COLORS.accent;
  const paths = [
    <><rect x="22" y="17" width="55" height="67" rx="7"/><path d="m31 40 4 4 8-10m7 6h15m-34 21 4 4 8-10m7 6h15"/><rect x="36" y="12" width="26" height="10" rx="4" fill={spot} stroke="none"/></>,
    <><path d="m50 14 36 23-36 23-36-23Z"/><path d="m15 51 35 23 35-23m-70 15 35 23 35-23"/><circle cx="50" cy="37" r="8" fill={spot} stroke="none"/></>,
    <><path d="m50 13 33 18v38L50 88 17 69V31Z M17 31l33 19 33-19M50 50v38"/><path d="m35 23 32 18v15" stroke={spot}/></>,
    <><path d="M50 12c11 8 20 11 33 12v26c0 17-12 30-33 39-20-9-32-22-32-39V24c12-1 22-4 32-12Z"/><path d="m33 48 12 13 23-27" stroke={spot}/></>,
    <><circle cx="46" cy="44" r="24"/><path d="m65 64 20 20" stroke={spot}/></>,
    <><path d="M17 49h64M55 23l26 26-26 26"/><circle cx="17" cy="49" r="7" fill={spot}/></>,
  ];
  return <svg width="94" height="94" viewBox="0 0 100 100" fill="none" stroke={COLORS.paper} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">{paths[index]}</svg>;
};

export const StepFlow = (props: StepFlowProps & { handoffAge?: number; cleanLabels?: boolean }) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {shots, progress, ignite} = buildTimeline(props);
  const pitch = tilePitch(props.steps.length);
  const travel = sampleTrack(frame, progress);
  const reveal = (start: number) => {
    if (props.handoffAge === undefined) return 1;
    const t = Math.max(0, Math.min(1, (props.handoffAge - start) / 7));
    return t * t * (3 - 2 * t);
  };
  return <Stage camera={sampleCamera(frame, shots)} grid={42} gridAlpha={0.1}>
      <header style={{position: 'absolute', left: 118, top: 86, width: 860, fontFamily: FONT_STACK, color: COLORS.ink}}>
        {!props.cleanLabels && <div style={{font: '700 19px monospace', letterSpacing: 2, display: 'flex', alignItems: 'center', gap: 14}}>
          <i style={{width: 14, height: 14, backgroundColor: COLORS.accent}} />步骤流程　/　WORKFLOW
        </div>}
        <h1 style={{margin: '18px 0 0', fontSize: 52, lineHeight: 1.13, letterSpacing: -2, whiteSpace: 'pre-line', fontWeight: 900}}>{props.headline}</h1>
      </header>
      <SharedElement id="step-flow-hero" style={{
        position: 'absolute', left: 960 - (props.steps.length - 1) * pitch / 2 - 85,
        top: 475, width: (props.steps.length - 1) * pitch + tileSize, height: tileSize,
      }}>
      {props.steps.map(({title}, i) => {
        const [dx, dy, angle] = scatter[i];
        const enter = popSpring(frame, i * 3 - 7, fps);
        const snap = popSpring(frame, 42 + i * 1.5, fps, SPRING_SNAP);
        const lit = frame >= ignite[i];
        const stamp = popSpring(frame, ignite[i], fps);
        const relax = popSpring(frame, ignite[i] + 8, fps);
        const x = 85 + i * pitch;
        const gap = pitch - tileSize - 18;
        return <div key={i} style={{position:'absolute', left:x, top:85, opacity: i === 0 ? 1 : reveal(10 + i * 3)}}>
          {i < props.steps.length - 1 && <div style={{position:'absolute', left:tileSize / 2 + 9, top:-2, width:gap, height:4, borderRadius:3, backgroundColor: COLORS.accent, scale: `${Math.max(0, snap) * reveal(10 + i * 3)} 1`, transformOrigin: props.handoffAge === undefined ? undefined : 'left center', opacity: Math.min(1,snap)}}>
            {travel > i && travel < i + 1 && <i style={{position:'absolute', left:gap * (travel-i)-9, top:-7, width:18, height:18, borderRadius:20, background:COLORS.accent, outline:`4px solid ${COLORS.paper}`}}/>}
          </div>}
          <AppTile sharedId={i === 0 ? 'step-node-0' : i === props.steps.length - 1 ? 'step-flow-accent' : undefined} size={tileSize} variant={lit && (frame < ignite[i]+23 || i === props.steps.length-1) ? 'accent' : 'ink'} badge={String(i+1).padStart(2,'0')} rotateDeg={angle * (1-snap)} scaleValue={enter * (1 + 0.16*(stamp-relax))} style={{position:'absolute', left:-85 + dx*(1-snap), top:-85 + (dy + 8*Math.sin(frame/12+i))*(1-snap) - 14*(stamp-relax)}}>
            <Glyph index={i} lit={lit && (frame < ignite[i]+23 || i === props.steps.length-1)}/>
          </AppTile>
          <div style={{position:'absolute', top:118 + 20*(1-stamp), left:-125, width:250, textAlign:'center'}}><StickerTag sharedId={i === props.steps.length - 1 ? 'step-flow-stamp' : undefined} rotateDeg={i % 2 ? 3 : -4} fontSize={30} scaleValue={stamp}>{title}</StickerTag></div>
        </div>;
      })}
      </SharedElement>
    </Stage>;
};

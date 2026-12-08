import { useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, alpha } from '../../theme';
import { Stage } from '../../lib/Stage';
import { sampleCamera } from '../../lib/camera';
import { popSpring, SPRING_SNAP, StickerTag, TactileCard } from '../../lib/tactile';
import { DialFace } from './components/DialFace';
import { Medallion } from './components/Medallion';
import { centered, HUB, ORBIT, TILE } from './layout';
import { buildTimeline } from './timeline';
import type { ParallelDialOrbitProps } from './schema';

export const ParallelDialOrbit = ({headline, items}: ParallelDialOrbitProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const count = items.length;
  const {turns, returnAt} = buildTimeline(count);
  const open = popSpring(frame, 0, fps);
  const bloom = popSpring(frame, 5, fps);
  const steps = turns.reduce((sum, start) => sum + popSpring(frame, start, fps, SPRING_SNAP), 0);
  const degrees = -steps * 360 / count;
  const nearest = Math.round(steps);
  const atDock = Math.abs(steps - nearest) < .12;
  const dockIndex = nearest % count;
  const dockAt = nearest === 0 ? 10 : turns[nearest - 1] + 5;
  const engage = atDock ? popSpring(frame, dockAt, fps) : 0;
  const camera = sampleCamera(frame, [
    {at:0, focusX:0, focusY:0, zoom:.94},
    {at:34, focusX:0, focusY:0, zoom:1},
    {at:66, focusX:0, focusY:-35, zoom:1.1},
    {at:returnAt, focusX:0, focusY:-35, zoom:1.1},
    {at:returnAt+22, focusX:0, focusY:0, zoom:1},
  ]);
  const lines = headline.split('\n');
  const headlineSize = Math.min(36, 176 / Math.max(1,...lines.map(s => Array.from(s).length)), 130 / lines.length);
  const pulse = (Math.sin(frame * Math.PI / 29) + 1) / 2;
  return <Stage camera={camera} grid={68} gridAlpha={.105}>
    <div style={{position:'absolute', scale:open}}>
      <DialFace degrees={degrees} />
      {items.map(({title}, i) => {
        // Project each spinning station into world coordinates to cancel its angular orientation.
        const theta = (i - steps) * 2 * Math.PI / count;
        const radius = 163 + (ORBIT - 163) * bloom;
        const active = i === dockIndex && atDock;
        return <div key={i} style={{...centered(TILE),
          translate:`${radius * Math.sin(theta)}px ${-radius * Math.cos(theta)}px`}}>
          <Medallion index={i} title={title} active={active} scale={bloom * (1 + (active ? .18 * engage : 0))} />
        </div>;
      })}
      <svg width="36" height="48" viewBox="0 0 36 48" style={{position:'absolute',left:-18,top:-150}}>
        <path d="M15 5q3-6 6 0l13 32q3 7-5 7H7q-8 0-5-7Z" fill={COLORS.accent} stroke={COLORS.paper} strokeWidth="3"/>
      </svg>
      <TactileCard variant="ink" radius={HUB} style={{...centered(HUB), borderWidth:9, display:'grid', placeItems:'center'}}>
        <div style={{position:'absolute',inset:8, borderRadius:'50%', border:`1px solid ${alpha(COLORS.paper,.16)}`}}/>
        <div style={{whiteSpace:'pre', textAlign:'center', fontSize:headlineSize, fontWeight:800, lineHeight:1.18}}>{headline}</div>
        <div style={{position:'absolute', bottom:30, display:'flex', gap:6}}>
          {items.map((_, i) => <div key={i} style={{width:6,height:6,borderRadius:6,
            background:atDock && i === dockIndex ? COLORS.accent : alpha(COLORS.paper,.32)}}/>)}
        </div>
      </TactileCard>
      {engage > 0 && <StickerTag variant="paper" fontSize={20} scaleValue={engage} rotateDeg={-4}
        style={{position:'absolute',left:66,top:-204, gap:9,fontVariantNumeric:'tabular-nums'}}>
        <span style={{width:10,height:10,borderRadius:10,background:COLORS.accent,
          boxShadow:`0 0 0 ${2 + pulse * 3}px ${alpha(COLORS.accent,.16)}`}}/>
        {String(dockIndex+1).padStart(2,'0')} / {String(count).padStart(2,'0')}
      </StickerTag>}
    </div>
  </Stage>;
};

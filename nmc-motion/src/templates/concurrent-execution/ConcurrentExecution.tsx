import { useCurrentFrame, useVideoConfig } from 'remotion';
import { sampleCamera, sampleTrack } from '../../lib/camera';
import { Stage } from '../../lib/Stage';
import { StickerTag, TactileCard, popSpring } from '../../lib/tactile';
import { COLORS, FONT_STACK, alpha } from '../../theme';
import { dock, trackLeft, trackWidth, trackTop, trackHeight } from './layout';
import type { ConcurrentExecutionProps } from './schema';
import { buildTimeline } from './timeline';

const Wave = ({width, lane, frame, active}: {width:number; lane:number; frame:number; active:boolean}) => {
  const bars = Math.ceil(width / 7);
  return <svg width="100%" height="70%" viewBox={`0 0 ${width} 48`} preserveAspectRatio="none">
    {Array.from({length:bars}, (_, i) => {
      const phase = i * 0.14 + lane * 2;
      const envelope = 0.16 + Math.abs(Math.sin(phase) * Math.cos(phase*0.63)) * 0.84;
      const height = 4 + 40 * envelope * (0.72 + 0.28 * Math.sin(i * 1.3 + (active ? frame/4 : 0)));
      return <rect key={i} x={i*7} y={(48-height)/2} width="4" height={height} rx="2" fill={active ? COLORS.paper : COLORS.ink}/>;
    })}
  </svg>;
};

export const ConcurrentExecution = (props: ConcurrentExecutionProps) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {shots, progress, start, end} = buildTimeline(props);
  const position = sampleTrack(frame, progress);
  const enter = popSpring(frame, -4, fps);
  const lanePitch = trackHeight / props.lanes.length;
  const finished = props.lanes.filter(lane => position >= lane.endRatio && frame >= start).length;
  return <Stage camera={sampleCamera(frame,shots)} grid={42} gridAlpha={0.1}>
    <header style={{position: 'absolute', left: 118, top: 86, width: 860, fontFamily: FONT_STACK, color: COLORS.ink}}>
        <div style={{font: '700 19px monospace', letterSpacing: 2, display: 'flex', alignItems: 'center', gap: 14}}>
          <i style={{width: 14, height: 14, backgroundColor: COLORS.accent}} />并发执行　/　MULTITRACK
        </div>
        <h1 style={{margin: '18px 0 0', fontSize: 52, lineHeight: 1.13, letterSpacing: -2, whiteSpace: 'pre-line', fontWeight: 900}}>{props.headline}</h1>
      </header>
    <div style={{position:'absolute', left:1340, top:169, display:'flex', alignItems:'center', gap:18}}>
      <StickerTag variant="paper" scaleValue={popSpring(frame, 3, fps)} rotateDeg={-5} fontSize={25}>{props.lanes.length} 路并发</StickerTag>
      <StickerTag rotateDeg={5} scaleValue={popSpring(frame,10,fps)} fontSize={25}>{finished} / {props.lanes.length} 完成</StickerTag>
    </div>
    <TactileCard variant="ink" rotateDeg={-3*(1-enter)} style={{position:'absolute', ...dock, translate:`0 ${84*(1-enter)}px`, borderWidth:9, fontFamily:FONT_STACK}}>
      <div style={{position:'absolute', top:29, left:29, display:'flex', gap:10, alignItems:'center', font:'bold 19px monospace'}}><span style={{color:COLORS.accent}}>▶</span> TRACKS</div>
      {[0,2,4,6].map(second => <span key={second} style={{position:'absolute', top:29, left:trackLeft + trackWidth*second/6, translate:second===6 ? '-100% 0' : '0 0', font:'20px monospace', color:alpha(COLORS.paper,0.75)}}>00:0{second}</span>)}
      {props.lanes.map((lane,i) => {
        const active = frame >= start && position >= lane.startRatio && position < lane.endRatio;
        const done = frame >= start && position >= lane.endRatio;
        const width = Math.max(10,trackWidth*(lane.endRatio-lane.startRatio));
        const blockX = Math.min(trackWidth-width,trackWidth*lane.startRatio);
        const appear = popSpring(frame, 3+i*3, fps);
        return <div key={i} style={{position:'absolute', left:0, right:0, top:trackTop+i*lanePitch, height:lanePitch-10, display:'flex',alignItems:'center'}}>
          <div style={{paddingLeft:28, fontSize:25,fontWeight:800}}><small style={{display:'block',font:'bold 15px monospace',color:alpha(COLORS.paper,0.55),marginBottom:3}}>CH {String(i+1).padStart(2,'0')}</small>{lane.title}</div>
          <div style={{position:'absolute', left:trackLeft, width:trackWidth,height:'100%',borderRadius:10,background:alpha(COLORS.paper,0.07)}}>
            <div style={{position:'absolute',left:blockX,width,height:'100%',borderRadius:10,boxSizing:'border-box',padding:'0 8px',overflow:'hidden',display:'flex',alignItems:'center',background: active ? COLORS.accent : alpha(COLORS.paper,done ? 0.94 : 0.63),scale:`${Math.min(1,appear)} 1`,transformOrigin:'left center'}}>
              <Wave width={width} lane={i} frame={frame} active={active}/>
            </div>
          </div>
        </div>;
      })}
      <div style={{position:'absolute',left:trackLeft+position*trackWidth-2,top:69,height:trackTop+trackHeight-69,width:4, background:COLORS.accent, boxShadow:`0 0 7px ${alpha(COLORS.ink,0.5)}`}}>
        <svg width="24" height="20" style={{position:'absolute',left:-10,top:-8}}><path d="M0 0h24L12 18Z" fill={COLORS.accent}/></svg>
      </div>
      <StickerTag rotateDeg={-6} scaleValue={popSpring(frame,end,fps)} fontSize={34} style={{position:'absolute',right:-44,bottom:-40}}>{props.joinLabel}</StickerTag>
    </TactileCard>
  </Stage>;
};

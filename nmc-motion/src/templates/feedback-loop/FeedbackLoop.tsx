import {useCurrentFrame,useVideoConfig} from 'remotion';
import {Stage} from '../../lib/Stage';
import {AppTile, popSpring, SPRING_GENTLE, StickerTag, TactileCard} from '../../lib/tactile';
import {alpha,COLORS} from '../../theme';
import {onOrbit} from './layout';
import type {FeedbackLoopProps} from './schema';
import {buildTimeline} from './timeline';

const LoopMark = () => <path d="M13 29a20 20 0 0 1 34-11l5 6 M52 13v11H41 M51 35a20 20 0 0 1-34 11l-5-6 M12 51V40h11"/>;

const Glyph = ({index}: {index:number}) => <svg width="76" height="76" viewBox="0 0 64 64" fill="none" stroke={COLORS.paper} strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round">
  {[
    <g key="eye"><path d="M5 32s10-17 27-17 27 17 27 17-10 17-27 17S5 32 5 32Z"/><circle cx="32" cy="32" r="7" fill={COLORS.paper}/></g>,
    <g key="chip"><rect x="15" y="15" width="34" height="34" rx="8"/><rect x="25" y="25" width="14" height="14" rx="3" fill={COLORS.paper}/><path d="M25 8v7m14-7v7m-14 34v7m14-7v7M8 25h7m-7 14h7m34-14h7m-7 14h7"/></g>,
    <path key="bolt" d="M36 5 13 35h17l-3 24 25-33H35Z" fill={COLORS.paper}/>,
    <LoopMark key="loop"/>,
    <path key="wave" d="M5 34h12l7-20 13 37 8-24 5 7h9"/>,
  ][index]}
</svg>;

const orbitRadius = 300;
const startTurn = -1/8;

export const FeedbackLoop = (props: FeedbackLoopProps) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {nodes,centerTitle} = props;
  const {firstHit,interval,period,pullback} = buildTimeline(props);
  const turn = startTurn+(frame-firstHit)/period;
  const head = onOrbit(turn,orbitRadius);
  const tail = onOrbit(turn-0.15,orbitRadius);
  const wide = popSpring(frame,pullback,fps,SPRING_GENTLE);
  const discIn = popSpring(frame,-5,fps);
  return <Stage camera={{x:0,y:0,zoom:1.09-0.09*wide}} grid={34} gridAlpha={0.09}>
    <svg width="660" height="660" viewBox="-330 -330 660 660" style={{position:'absolute',left:-330,top:-330}} fill="none">
      <circle r={orbitRadius} stroke={alpha(COLORS.ink,0.14)} strokeWidth="8"/>
      <path d={`M ${tail.x} ${tail.y} A ${orbitRadius} ${orbitRadius} 0 0 1 ${head.x} ${head.y}`}
        stroke={COLORS.accent} strokeWidth="9" strokeLinecap="round"/>
      <circle cx={head.x} cy={head.y} r="23" fill={alpha(COLORS.accent,0.16)}/>
      <circle cx={head.x} cy={head.y} r="14" fill={COLORS.accent} stroke={COLORS.paper} strokeWidth="4"/>
    </svg>
    <TactileCard radius={140} scaleValue={discIn} style={{position:'absolute',left:-140,top:-140,width:280,height:280,
      display:'grid',placeItems:'center',border:`8px solid ${COLORS.paper}`}}>
      <div style={{position:'absolute',inset:6,border:`2px solid ${alpha(COLORS.ink,0.09)}`,borderRadius:'50%'}}/>
      <div style={{display:'grid',justifyItems:'center',gap:9}}>
        <svg width="77" height="77" viewBox="0 0 64 64" stroke={COLORS.accent} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"
          fill="none" style={{rotate:`${frame*0.33}deg`}}><LoopMark/></svg>
        <div style={{fontSize:44,fontWeight:900,letterSpacing:-2}}>{centerTitle}</div>
      </div>
    </TactileCard>
    {nodes.map(({title},i)=>{
      const station = startTurn+i/nodes.length;
      const {x,y} = onOrbit(station,orbitRadius);
      const hitFrame = firstHit+interval*i;
      const age = (frame-hitFrame)%period;
      const impact = frame<hitFrame ? 0 : popSpring(age,-1,fps)*(1-popSpring(age,10,fps,SPRING_GENTLE));
      const tag = popSpring(frame,hitFrame+2,fps);
      const land = popSpring(frame,i*3-4,fps);
      // Position long labels beyond the tile's silhouette, including nearly vertical stations.
      const vertical = Math.abs(x)<105;
      const labelX = vertical ? 0 : Math.sign(x)*105;
      const labelY = vertical ? Math.sign(y)*109 : 0;
      return <div key={i} style={{position:'absolute',left:x,top:y}}>
        <AppTile size={148} badge={String(i+1).padStart(2,'0')} rotateDeg={(i%2?4:-4)*(1-impact)+6*(1-land)}
          scaleValue={land*(1+0.12*impact)} variant={impact>0.18?'accent':'ink'} style={{left:-74,top:-74}}>
          <Glyph index={i}/>
        </AppTile>
        <div style={{position:'absolute',left:labelX,top:labelY,translate:`${vertical?'-50%':x<0?'-100%':'0'} -50%`}}>
          <StickerTag scaleValue={tag*(1+0.04*impact)} rotateDeg={i%2?3:-3} variant={impact>0.18?'accent':'paper'} fontSize={30}>{title}</StickerTag>
        </div>
      </div>;
    })}
  </Stage>;
};

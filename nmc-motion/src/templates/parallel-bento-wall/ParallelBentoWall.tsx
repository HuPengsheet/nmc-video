import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Stage} from '../../lib/Stage';
import {EASE_SETTLE, sampleCamera, travelRoll, type Shot} from '../../lib/camera';
import {popSpring, SPRING_SNAP, SPRING_GENTLE, TactileCard, StickerTag, SHADOW_CARD} from '../../lib/tactile';
import {COLORS, FONT_STACK, alpha} from '../../theme';
import {Instruments} from './components/Instruments';
import {WIDTH, HEIGHT, layoutWall} from './layout';
import type {ParallelBentoWallProps} from './schema';
import {buildTimeline} from './timeline';

export const ParallelBentoWall = ({headline,items}: ParallelBentoWallProps) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {cells,wideZoom,headerTop} = layoutWall(items.length);
  const {starts,reveal} = buildTimeline(items.length);
  const wide = {focusX:960,focusY:540,zoom:wideZoom};
  const shots: Shot[] = [{...wide,at:0}];
  const trips = starts.map((start) => ({start, end:start+14}));
  cells.forEach(({x,y},i) => {
    const pose = {focusX:x,focusY:y,zoom:1.45,screenX:i%2===0?740:1080,screenY:y<540?340:y>540?728:540};
    const previous = shots[shots.length-1];
    shots.push({...previous,at:starts[i]}, {...pose,at:starts[i]+14});
  });
  shots.push({...shots[shots.length-1],at:reveal},{...wide,at:reveal+31,ease:EASE_SETTLE});
  const heading = popSpring(frame,reveal+4,fps,SPRING_GENTLE);
  return <Stage camera={sampleCamera(frame,shots)} roll={travelRoll(frame,trips,.75)} grid={58} gridAlpha={.095}>
    <div style={{position:'absolute',left:165,top:headerTop,width:335,whiteSpace:'pre-line',overflowWrap:'anywhere',
      fontFamily:FONT_STACK,fontWeight:800,fontSize:Math.min(52,270 / Math.max(1,...headline.split('\n').map(s=>Array.from(s).length))),
      lineHeight:1.14,letterSpacing:'-.045em',color:COLORS.ink,opacity:Math.min(1,heading),translate:'0 '+(1-heading)*18+'px'}}>
      {headline}
    </div>
    {cells.map(({x,y,dark},i) => {
      const arrive = popSpring(frame+2,i*3,fps);
      const leave = starts[i+1] ?? reveal;
      const focus = popSpring(frame,starts[i]+4,fps,SPRING_SNAP)*(1-Math.min(1,popSpring(frame,leave,fps,SPRING_SNAP)));
      const glow = Math.max(0,Math.min(1,focus));
      const sticker = popSpring(frame,starts[i]+9,fps)*glow;
      const motion = popSpring(frame,starts[i]+10,fps,SPRING_GENTLE);
      const tone = dark ? COLORS.paper : COLORS.ink;
      const title = items[i].title;
      return <TactileCard key={i} variant={dark?'ink':'paper'} radius={32} scaleValue={.78+.22*arrive+.03*focus}
        rotateDeg={(1-arrive)*(i%2?4:-4)} opacity={Math.min(1,arrive)}
        style={{position:'absolute',width:WIDTH,height:HEIGHT,left:x-WIDTH/2,top:y-HEIGHT/2,
          translate:'0 '+(1-arrive)*32+'px',boxShadow:`0 0 0 ${4*glow}px ${alpha(COLORS.accent,glow)}, 0 0 ${22*glow}px ${alpha(COLORS.accent,.23*glow)}, ${SHADOW_CARD}`}}>
        <div style={{position:'absolute',left:30,top:26,padding:'5px 13px',borderRadius:20,color:tone,
          backgroundColor:dark?alpha(COLORS.paper,.12):COLORS.canvas,fontSize:19,fontWeight:750,lineHeight:1.2,fontVariantNumeric:'tabular-nums'}}>
          {String(i+1).padStart(2,'0')}
        </div>
        <div style={{position:'absolute',left:31,bottom:25,width:193,lineHeight:1.04,overflowWrap:'anywhere',
          fontSize:Math.min(48, Math.max(9,178/Math.ceil(Math.sqrt(Array.from(title).length*1.3)))),fontWeight:800,letterSpacing:'-.04em',
          maxHeight:170,overflow:'hidden'}}>{title}</div>
        <Instruments index={i} frame={frame} dark={dark} progress={motion}/>
        <StickerTag scaleValue={sticker} opacity={Math.min(1,sticker)} rotateDeg={7} style={{position:'absolute',right:16,top:-12,padding:'5px 9px'}}>
          <svg width="18" height="18" viewBox="0 0 18 18"><path d="M3 9l4 4 8-9" fill="none" stroke={COLORS.paper} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round"/></svg>
        </StickerTag>
      </TactileCard>;
    })}
  </Stage>;
};

import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Stage} from '../../lib/Stage';
import {popSpring, SHADOW_CARD, SHADOW_TILE, SPRING_GENTLE, StickerTag, TactileCard} from '../../lib/tactile';
import {alpha, COLORS, FONT_STACK} from '../../theme';
import type {StateChangeProps} from './schema';
import {buildTimeline, tokenPhase} from './timeline';

const DeviceSwitch = ({position, pulse, engaged}: {position: number; pulse: number; engaged: boolean}) => {
  const travel = 184 * position;
  return <div style={{position:'relative', width:302, height:118, borderRadius:65,
    background: engaged ? COLORS.accent : COLORS.canvas,
    boxShadow:`inset 0 5px 11px ${alpha(COLORS.ink,0.18)}, inset 0 -3px 2px ${alpha(COLORS.paper,0.55)}`}}>
    <div style={{position:'absolute',left:9+travel,top:9,width:100,height:100,borderRadius:'50%',
      background:COLORS.paper,boxShadow:SHADOW_TILE,display:'grid',placeItems:'center'}}>
      <svg width="65" height="65" viewBox="0 0 64 64" fill="none" stroke={engaged ? COLORS.accent : COLORS.ink} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        {engaged ? <path d="m13 33 13 13 25-28" pathLength="1" strokeDasharray="1" strokeDashoffset={1-Math.min(1,position)}/> :
          position > 0.005 ? <>
            <circle cx="32" cy="32" r={19+pulse*6} strokeOpacity={0.65-pulse*0.5}/>
            <circle cx="32" cy="32" r="12" stroke={COLORS.accent}/>
            <circle cx="32" cy="32" r="4" fill={COLORS.accent} stroke="none"/>
          </> : <path d="M19 17a21 21 0 1 0 26 0 M32 10v19"/>}
      </svg>
    </div>
  </div>;
};

export const StateChange = (props: StateChangeProps & { liveLabel?: string }) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const timeline = buildTimeline(props);
  const phase = tokenPhase(frame,timeline);
  const spread = popSpring(frame,timeline.outro,fps,SPRING_GENTLE);
  const count = props.states.length;
  return <Stage camera={{x:0,y:0,zoom:1}} grid={34} gridAlpha={0.09}>
    <div style={{position:'absolute',left:-850,top:-446,color:COLORS.ink,fontFamily:FONT_STACK,
      fontSize:46,fontWeight:850,whiteSpace:'pre-line',width:1180,lineHeight:1.25}}>{props.headline}</div>
    <TactileCard radius={50} style={{position:'absolute',right:-850,top:-438,display:'flex',gap:9,padding:'14px 17px'}}>
      {props.states.map((_,i)=>{
        const weight = Math.max(0,1-Math.abs(phase-i));
        return <div key={i} style={{width:17+51*weight,height:14,borderRadius:9,background:weight>0.5?COLORS.accent:COLORS.canvas,
          boxShadow:`0 0 12px ${alpha(COLORS.accent,weight*0.4)}`}}/>;
      })}
    </TactileCard>
    {props.states.map(({title},i)=>{
      const distance = i-phase;
      const focus = Math.max(0,1-Math.abs(distance));
      const last = i===count-1;
      const live = i>0 && !last;
      const signal = popSpring(frame,timeline.cues[i].arrive+7,fps);
      const landing = popSpring(frame,i*3-4,fps);
      const pulse = (1+Math.sin((frame-i*12)/7))/2;
      const fan = i-(count-1)/2;
      const x = (1-spread)*Math.tanh(distance)*310 + spread*fan*(count===4?420:485);
      const y = (1-spread)*(-70*(1-focus)) + spread*(Math.abs(fan)*26);
      const size = (1-spread)*(0.76+0.46*focus) + spread*(count===4?0.87:1);
      return <TactileCard key={i} variant={last?'ink':'paper'} radius={42}
        rotateDeg={(1-spread)*(distance*4-2*focus)+spread*fan*5+(1-landing)*12}
        scaleValue={size*landing} style={{position:'absolute',left:x-212,top:y-137,width:424,height:346,
          padding:'28px 34px',zIndex:Math.round(focus*50)+i,display:'flex',flexDirection:'column',
          justifyContent:'space-between',border:`7px solid ${live?alpha(COLORS.accent,0.54+pulse*0.46):COLORS.paper}`,
          boxShadow: live ? `${SHADOW_CARD}, 0 0 ${12+18*pulse}px ${alpha(COLORS.accent,0.18)}`:SHADOW_CARD}}>
        <div style={{fontWeight:800,fontSize:23,letterSpacing:2,opacity:0.55}}>0{i+1} / 0{count}</div>
        <div style={{alignSelf:'center'}}><DeviceSwitch position={signal*i/(count-1)} pulse={pulse} engaged={last}/></div>
        <div style={{fontWeight:900,fontSize:40,letterSpacing:-1}}>{title}</div>
        {live && <StickerTag rotateDeg={8} scaleValue={signal} style={{position:'absolute',top:-23,right:-19}}>{props.liveLabel ?? 'LIVE'}</StickerTag>}
      </TactileCard>;
    })}
  </Stage>;
};

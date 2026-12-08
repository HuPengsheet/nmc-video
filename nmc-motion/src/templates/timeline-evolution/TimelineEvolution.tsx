import { useCurrentFrame, useVideoConfig } from 'remotion';
import { sampleCamera } from '../../lib/camera';
import { Stage } from '../../lib/Stage';
import { TactileCard, StickerTag, popSpring } from '../../lib/tactile';
import { COLORS, FONT_STACK, alpha } from '../../theme';
import { epochPositions } from './layout';
import type { TimelineEvolutionProps } from './schema';
import { buildTimeline } from './timeline';

const EraArt = ({index, flagship, frame}: {index:number; flagship:boolean; frame:number}) => {
  const ink = flagship ? COLORS.paper : COLORS.ink;
  const phase = frame * 0.035;
  const nodes = [[35,61],[82,25],[138,42],[127,100],[63,97]];
  return <svg width="100%" height="100%" viewBox="0 0 172 128" fill="none">
    {flagship ? <>
      <circle cx="86" cy="64" r="37" fill={alpha(COLORS.accent,0.16)}/>
      {[0,60,120].map((angle,i)=><g key={angle} style={{rotate:`${angle+frame*0.24}deg`,transformOrigin:'86px 64px'}}>
        <ellipse cx="86" cy="64" rx="61" ry="23" stroke={alpha(ink,0.65)} strokeWidth="2"/>
        <circle cx={86+61*Math.cos(phase+i*2)} cy={64+23*Math.sin(phase+i*2)} r="5" fill={i===0 ? COLORS.accent : ink}/>
      </g>)}
      <circle cx="86" cy="64" r={13+1.5*Math.sin(phase*2)} fill={COLORS.accent}/><circle cx="83" cy="60" r="4" fill={ink}/>
    </> : index===0 ? <>
      <circle cx="86" cy="64" r="38" stroke={alpha(ink,0.15)} strokeWidth="2" strokeDasharray="3 5"/>
      <circle cx="86" cy="64" r="18" fill={ink}/><circle cx="82" cy="60" r="5" fill={COLORS.accent}/>
    </> : index===1 ? <>
      <path d="M39 85h87c27 0 26-34 3-37-5-31-50-34-62-7-19-5-32 6-33 19-16 4-15 21 5 25Z" fill={COLORS.paper} stroke={ink} strokeWidth="4"/>
      <path d="M56 72 82 52l31 20" stroke={ink} strokeWidth="3"/>
      {[[56,72],[82,52],[113,72]].map(([x,y],i)=><circle key={x} cx={x} cy={y} r="7" fill={i===1 ? COLORS.accent : ink}/>)}
    </> : <>
      {nodes.map(([x,y],i)=><g key={x}><path d={`M${x} ${y} 86 62`} stroke={ink} strokeWidth="3"/><circle cx={x} cy={y} r="7" fill={i%2 ? COLORS.accent : ink}/></g>)}
      <path d="m86 35 7 18 19 9-19 8-7 18-8-18-18-8 18-9Z" fill={COLORS.accent} stroke={COLORS.paper} strokeWidth="4"/>
    </>}
  </svg>;
};

export const TimelineEvolution = (props: TimelineEvolutionProps) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {shots,cursor} = buildTimeline(props);
  const cards = epochPositions(props.eras);
  return <Stage camera={sampleCamera(frame,shots)} grid={42} gridAlpha={0.1}>
    <header style={{position: 'absolute', left: 118, top: 86, width: 860, fontFamily: FONT_STACK, color: COLORS.ink}}>
        <div style={{font: '700 19px monospace', letterSpacing: 2, display: 'flex', alignItems: 'center', gap: 14}}>
          <i style={{width: 14, height: 14, backgroundColor: COLORS.accent}} />时间演进　/　EVOLUTION
        </div>
        <h1 style={{margin: '18px 0 0', fontSize: 52, lineHeight: 1.13, letterSpacing: -2, whiteSpace: 'pre-line', fontWeight: 900}}>{props.headline}</h1>
      </header>
    {cards.slice(1).map((next,i) => {
      const prior = cards[i];
      const x = prior.left + prior.width - 4;
      const y = prior.top + prior.height*0.55;
      const endY = next.top+next.height*0.64-y;
      const width = next.left-x+5;
      const reveal = Math.min(1,popSpring(frame,cursor[i+1].at-10,fps));
      return <svg key={i} width={width} height="2" style={{position:'absolute',left:x,top:y,overflow:'visible',opacity:reveal,scale:`${reveal} 1`,transformOrigin:'left center'}}>
        <path d={`M0 0 Q ${width*0.5} ${endY-45} ${width} ${endY}`} fill="none" stroke={COLORS.accent} strokeWidth="3.5" strokeLinecap="round" strokeDasharray="1 10"/>
      </svg>;
    })}
    {props.eras.map((era,i) => {
      const hero = i===props.eras.length-1;
      const entrance = popSpring(frame,cursor[i].at,fps);
      const box = cards[i];
      return <TactileCard key={i} variant={hero ? 'ink':'paper'} scaleValue={entrance} rotateDeg={[-3,2,-2,2,-1][i] + 9*(1-entrance)} style={{position:'absolute',...box,padding:20,display:'flex',flexDirection:'column',gap:13,translate:`0 ${44*(1-entrance)}px`,transformOrigin:'center bottom'}}>
        <div style={{height:36,display:'flex',alignItems:'center',justifyContent:'space-between',font:'bold 17px monospace',color:hero ? COLORS.canvas : alpha(COLORS.ink,0.53)}}>
          {hero ? <StickerTag rotateDeg={-6} scaleValue={popSpring(frame,cursor[i].at+8,fps)} style={{position:'absolute',top:-25,left:14,boxShadow:`0 6px 22px ${alpha(COLORS.accent,0.36)}`}}>{era.year}</StickerTag> : <span style={{padding:'5px 12px',borderRadius:10,color:COLORS.paper,background:COLORS.ink,fontSize:23}}>{era.year}</span>}
          <span style={{marginLeft:'auto'}}>/{String(i+1).padStart(2,'0')}</span>
        </div>
        <div style={{flex:1,minHeight:0,borderRadius:16,background:hero ? alpha(COLORS.paper,0.07) : COLORS.canvas}}><EraArt index={i} flagship={hero} frame={frame}/></div>
        <div style={{fontFamily:FONT_STACK,fontWeight:850,fontSize:Math.min(34,(box.width-44)/era.title.length),lineHeight:1.15}}>{era.title}</div>
        <div style={{height:7,width:'100%',background:alpha(hero ? COLORS.paper : COLORS.ink,0.1),borderRadius:6}}><div style={{height:'100%',width:`${era.scale*Math.min(1,entrance)}%`,background:COLORS.accent,borderRadius:6}}/></div>
      </TactileCard>;
    })}
  </Stage>;
};

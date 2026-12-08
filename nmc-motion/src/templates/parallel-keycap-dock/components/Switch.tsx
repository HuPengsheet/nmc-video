import { SharedElement } from '../../../lib/SharedElements';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {popSpring, SPRING_SNAP} from '../../../lib/tactile';
import {COLORS, alpha} from '../../../theme';
import {Indicator} from './Indicator';

export const Switch = ({index, title, size, at, outro}: {
  index: number; title: string; size: number; at: number; outro: number;
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const press = Math.min(1, popSpring(frame, at, fps, SPRING_SNAP)) - popSpring(frame, at + 13, fps);
  const lift = 18 - 14 * press;
  const lit = frame >= at;
  const hot = (lit && frame < at + 17) || (index === 0 && frame >= outro);
  const {paper, ink, accent} = COLORS;
  return <SharedElement id={`keycap-${index}`} style={{position: 'relative', width: size, height: size, borderRadius: 32,
    background: ink, boxShadow: `0 5px 8px ${alpha(ink,.30)}, inset 0 -3px 3px ${alpha(paper,.15)}`}}>
    <Indicator index={index} progress={popSpring(frame, at, fps)} bob={2 * Math.sin(frame / 13 + index)}/>
    <div style={{position:'absolute', inset:'2px 3px 18px', translate: `0 ${18 - lift}px`, borderRadius: '29px 29px 31px 31px',
      backgroundColor: hot ? accent : ink,
      backgroundImage: `linear-gradient(125deg, ${alpha(paper,.24)}, ${alpha(paper,.03)} 48%, ${alpha(ink,.18)})`,
      boxShadow: `inset 0 2px 2px ${alpha(paper,.58)}, inset 0 -6px 8px ${alpha(ink,.30)}`}}>
      <div style={{position:'absolute',inset:'8px 10px 10px',borderRadius:23, color:paper, display:'grid', placeItems:'center',
        backgroundColor:hot ? accent : ink, backgroundImage:`radial-gradient(ellipse at 80% 105%, ${alpha(paper,.13)}, ${alpha(paper,.02)} 85%)`}}>
        <span style={{position:'absolute',top:14,left:16,fontSize:17,fontWeight:650,letterSpacing:1}}> {String(index + 1).padStart(2,'0')} </span>
        <span style={{fontWeight:850,fontSize:Math.min(60,(size-40)/Math.max(1,Array.from(title).length)),lineHeight:1.05,whiteSpace:'nowrap'}}>{title}</span>
        <span style={{position:'absolute',width:size*.19,height:9,bottom:17,borderRadius:8,
          border:`2px solid ${alpha(ink,.75)}`,backgroundColor:lit ? accent : alpha(paper,.25),
          boxShadow:lit ? `inset 0 2px 1px ${alpha(paper,.87)}, 0 0 9px ${alpha(accent,.75)}` : undefined}}/>
      </div>
    </div>
  </SharedElement>;
};

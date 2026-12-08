import { COLORS } from '../../theme';
import { box } from './motion';

export function CameraHud({ f }: { f: number }) {
  const clock = [Math.floor(f / 1800), Math.floor(f / 30) % 60, f % 30]
    .map(n => String(n).padStart(2, '0')).join(':');
  return <>
    <div style={{...box(28,24), fontSize: 24, fontWeight: 700, color: COLORS.accent}}>
      <span style={{opacity: .65 + .35 * Math.cos(f / 7)}}>●</span> REC
    </div>
    <div style={{position:'absolute', right:28, top:24,fontSize:24}}>{clock}</div>
    <div style={{position:'absolute', right:28, bottom:24, display:'flex', alignItems:'center', gap:4,height:42}}>
      {Array.from({length:18}, (_,i) => <i key={i} style={{width:5, borderRadius:4,
        height: 5 + (14 + 16 * Math.sin(Math.PI * i / 17)) * (.5 + .5 * Math.sin(f * .18 + i * 1.1)),
        background: [5,12,13].includes(i) ? COLORS.accent : COLORS.paper}}/>)}
    </div>
  </>;
}

import {COLORS, alpha} from '../../../theme';

const {paper, ink, accent, canvas} = COLORS;
type InstrumentProps = {index: number; frame: number; progress: number; dark: boolean};

const dialPoint = (angle: number, radius: number) => {
  const radians = angle * Math.PI / 180;
  return {x: 141 + radius * Math.cos(radians), y: 113 + radius * Math.sin(radians)};
};

const Speed = ({value}: {value: number}) => {
  const angle = 145 + 247 * value;
  const tip = dialPoint(angle, 78);
  return <>
    <circle cx="141" cy="118" r="96" fill={canvas}/>
    <circle cx="141" cy="111" r="93" fill={ink}/>
    {Array.from({length: 34}, (_, i) => {
      const a = 145 + i * 250 / 33;
      const inner = dialPoint(a, i % 3 === 0 ? 63 : 69);
      const outer = dialPoint(a, 79);
      return <line key={i} x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y}
        stroke={a <= angle ? accent : alpha(paper, .48)} strokeWidth={4} strokeLinecap="round"/>;
    })}
    <circle cx="141" cy="113" r="49" stroke={alpha(paper,.16)} fill="none"/>
    <line x1="141" y1="113" x2={tip.x} y2={tip.y} stroke={paper} strokeWidth="6" strokeLinecap="round"/>
    <circle cx="141" cy="113" r="11" fill={accent}/><circle cx="141" cy="113" r="4" fill={paper}/>
    <path d="M120 168 l8 -11 h7 l-8 11z M133 168 l8 -11 h7 l-8 11z M146 168 l8 -11 h7 l-8 11z" fill={paper}/>
  </>;
};

const Target = ({frame, lock}: {frame: number; lock: number}) => {
  const x = 140 + Math.cos(frame / 10) * (25 * (1-lock) + 1.5);
  const y = 110 + Math.sin(frame / 13) * (19 * (1-lock) + 1.5);
  return <>
    {[87,68,46,25].map((r,i) => <circle key={r} cx="140" cy="110" r={r}
      fill={alpha(paper,.035)} stroke={alpha(canvas, .27 + i*.1)} strokeWidth={i===0 ? 3 : 1.5}/>)}
    {[0,90,180,270].map(a => <g key={a} style={{rotate:a+'deg',transformOrigin:'140px 110px'}}>
      <rect x="137" y="17" width="6" height="15" rx="3" fill={canvas}/>
    </g>)}
    <svg x={x-40} y={y-40} width="80" height="80" viewBox="0 0 80 80">
      <path d="M6 26V8H24 M56 8H74V26 M74 54V72H56 M24 72H6V54" fill="none" stroke={accent} strokeWidth="7" strokeLinejoin="round"/>
      <circle cx="40" cy="40" r="9" fill={accent}/><circle cx="40" cy="40" r="3" fill={paper}/>
    </svg>
  </>;
};

const Shield = ({frame,lock}:{frame:number;lock:number}) => {
  const points = Array.from({length:141},(_,i) => {
    const envelope = Math.sin(Math.PI*i/140)**2;
    return (70+i)+','+(105 + envelope * (33*(1-lock)+2) * Math.sin(i*.15-frame*.16));
  }).join(' ');
  return <>
    <path d="M140 16L219 44V96Q219 164 140 203Q61 164 61 96V44Z" fill={canvas}/>
    <path d="M140 25L211 50V96Q211 156 140 193Q69 156 69 96V50Z" fill={ink}/>
    <path d="M140 39L198 59V95Q198 145 140 177Q82 145 82 95V59Z" fill={alpha(paper,.09)} stroke={alpha(paper,.4)}/>
    <polyline points={points} fill="none" stroke={accent} strokeWidth="8" strokeLinejoin="round" strokeLinecap="round"/>
    <circle cx="140" cy="105" r="6" fill={paper}/>
  </>;
};

const Coins = ({frame, lock}:{frame:number;lock:number}) => {
  return <>
    {[0,1,2].map((stack) => {
      const count = 5-stack;
      const cx = 56+stack*76;
      const step = 14 - 5*lock + Math.sin(frame*.06+stack)*.7;
      return <g key={cx}>{Array.from({length:count},(_,i) => {
        const y = 162-i*step;
        return <g key={i}>
          <path d={`M${cx-35} ${y}a35 12 0 0 1 70 0v8a35 12 0 0 1 -70 0z`} fill={ink}/>
          <ellipse cx={cx} cy={y} rx="35" ry="12" fill={canvas} stroke={ink} strokeWidth="2.5"/>
          <ellipse cx={cx} cy={y} rx="24" ry="7" fill="none" stroke={alpha(ink,.32)}/>
        </g>;
      })}</g>;
    })}
    <g style={{translate:'0 '+(Math.sin(frame*.08)*3+lock*10)+'px'}}>
      <path d="M163 58L181 39H221L239 58L201 98Z" fill={accent}/>
      <path d="M163 58H239M181 39L188 58L201 98L214 58L221 39" stroke={alpha(paper,.82)} strokeWidth="2" fill="none"/>
    </g>
  </>;
};

const Orbit = ({frame,tone}:{frame:number;tone:string}) => <>
  {[0,60,120].map((angle,i) => <g key={angle} style={{rotate:angle+'deg',transformOrigin:'140px 110px'}}>
    <ellipse cx="140" cy="110" rx="98" ry="38" stroke={alpha(tone,.55)} strokeWidth="3" fill="none"/>
    <circle cx={140+98*Math.cos(frame*.037+i*2)} cy={110+38*Math.sin(frame*.037+i*2)} r="9" fill={i===0?accent:tone}/>
  </g>)}
  <circle cx="140" cy="110" r="19" fill={accent} stroke={paper} strokeWidth="4"/>
</>;

const Prisms = ({frame}:{frame:number}) => <>
  {[2,1,0].map(i => {
    const y = 51+i*(34+3*Math.sin(frame*.07));
    return <g key={i}>
      <path d={`M42 ${y+30}l98 -36 98 36 -98 40z`} fill={i===0?accent:canvas} stroke={ink} strokeWidth="2"/>
      <path d={`M42 ${y+30}v11l98 40v-11z`} fill={i===0?accent:paper} stroke={ink} strokeWidth="2"/>
      <path d={`M238 ${y+30}v11l-98 40v-11z`} fill={i===0?accent:canvas} stroke={ink} strokeWidth="2"/>
    </g>;
  })}
</>;

export const Instruments = ({index,frame,progress,dark}:InstrumentProps) => {
  const lock = Math.min(1,Math.max(0,progress));
  const graphics = [
    <Speed value={.42+.50*lock+.065*Math.sin(frame*.10)}/>,
    <Target frame={frame} lock={lock}/>,
    <Shield frame={frame} lock={lock}/>,
    <Coins frame={frame} lock={lock}/>,
    <Orbit frame={frame} tone={dark?paper:ink}/>,
    <Prisms frame={frame}/>,
  ];
  return <svg viewBox="0 0 280 220" width="305" height="245" style={{position:'absolute',right:10,top:24}}>
    {graphics[index]}
  </svg>;
};

import {alpha, COLORS} from '../../theme';
import {box, mono, motion, ramp} from './motion';

export const rows = [
  ['高亮字卡','KEY POINT'], ['大字 · 进度条','数据可视化'], ['清单 · 章节标题','章节导航'],
];
export const metrics = [
  {label:'开场留存', value:92}, {label:'平均完播', value:78}, {label:'互动转化', value:61},
];
const muted = alpha(COLORS.paper,.68);

// Sample the cubic's arc length so the label follows the dash reveal exactly.
const curve = Array.from({length:161}, (_,i) => {
  const t=i/160, s=1-t;
  return {x:8*s**3+3*210*s*s*t+3*405*s*t*t+664*t**3,
    y:18*s**3+3*4*s*s*t+3*163*s*t*t+166*t**3, length:0};
});
for(let i=1;i<curve.length;i++) {
  curve[i].length=curve[i-1].length+Math.hypot(curve[i].x-curve[i-1].x,curve[i].y-curve[i-1].y);
}
export function Problem({ f, enter = 0, enterFrames = 18, draw = 50, drawEnd = 88, leave = 90, top = 210 }: {
  f: number; enter?: number; enterFrames?: number; draw?: number; drawEnd?: number; leave?: number; top?: number;
}) {
  const p=ramp(f,draw,drawEnd);
  const tip=curve.find(point=>point.length>=curve[160].length*p) ?? curve[160];
  const exit=motion(f,leave,22);
  return <div style={{opacity:1-exit,translate:`${-100*exit}px 0`}}>
    {['全程只有','对着镜头讲'].map((text,i)=>{
      const show=motion(f,enter+4*i,enterFrames);
      return <div key={text} style={{...box(112,top+i*101),fontSize:88,lineHeight:1.15,fontWeight:900,
        opacity:show,translate:`0 ${18*(1-show)}px`}}>{text}{i===0 && <span style={{color:COLORS.accent}}>一个人</span>}</div>;
    })}
    <svg width="820" height="240" style={{...box(112,top+250),opacity:ramp(f,draw,draw+4)}}>
      <path d="M8 18 C210 4 405 163 664 166" fill="none" stroke={COLORS.accent} strokeWidth="6"
        strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1-p}/>
      <circle cx={tip.x} cy={tip.y} r="8" fill={COLORS.accent}/>
      <rect x={tip.x+16} y={tip.y-22} rx="22" width="112" height="44" fill={COLORS.accent}/>
      <text x={tip.x+72} y={tip.y+8} textAnchor="middle" fontSize="23" fontWeight="800" fill={COLORS.paper}>注意力</text>
    </svg>
  </div>;
}
export function DataAct({ f, start = 274, leave = 448, countStart = 284, countEnd = 344, barStart = 284, barFrames = 65, top = 208, barTop = 237, barGap = 137 }: {
  f: number; start?: number; leave?: number; countStart?: number; countEnd?: number; barStart?: number; barFrames?: number; top?: number; barTop?: number; barGap?: number;
}) {
  const show=motion(f,start,24);
  const exit=motion(f,leave,14);
  const count=ramp(f,countStart,countEnd);
  return <div style={{opacity:show*(1-exit),translate:`0 ${24*(1-show)-35*exit}px`}}>
    <div style={{...box(140,top),fontFamily:mono,fontSize:200,fontWeight:900,letterSpacing:-14,
      fontVariantNumeric:'tabular-nums',scale:1+.07*Math.sin(Math.PI*ramp(f,countEnd,countEnd+14)),transformOrigin:'left bottom'}}>
      {Math.round(78*count)}<span style={{color:COLORS.accent,fontSize:116}}>%</span>
    </div>
    <div style={{...box(153,top+267),fontSize:34,color:muted,fontWeight:700}}>平均完播率</div>
    <div style={{...box(152,top+342),padding:'8px 22px',fontSize:28,fontWeight:800,background:COLORS.accent,borderRadius:40}}>▲ 21%</div>
    {metrics.map(({label,value},i)=>{
      const start=barStart+4*i;
      const amount=motion(f,start,barFrames);
      const color=i===1?COLORS.accent:COLORS.paper;
      return <div key={label} style={{...box(860,barTop+i*barGap,890,100),opacity:motion(f,start,18)}}>
        <div style={{fontSize:30,fontWeight:700}}>{label}</div>
        <div style={{...box(0,70,753,10),borderRadius:10,background:alpha(COLORS.paper,.06)}}>
          {Array.from({length:11},(_,k)=><i key={k} style={{...box(k*75,-5,1,20),background:alpha(COLORS.paper,.06)}}/>)}
          <div style={{width:`${amount*value}%`,height:'100%',background:color,borderRadius:10,position:'relative'}}>
            <i style={{position:'absolute',right:-6,top:-3,width:16,height:16,borderRadius:16,background:color,
              boxShadow:`0 0 16px ${alpha(color,.5)}`}}/>
          </div>
        </div>
        <b style={{position:'absolute',right:0,top:48,fontFamily:mono,fontSize:38,color}}>{Math.round(value*amount)}%</b>
      </div>;
    })}
  </div>;
}

export function Checklist({ f, start = 450, titleDelay = 12, barDelay = 8, leave = 630, exitFrames = 25, titleY = 144, numberY = 73, rowTop = 360, rowGap = 124, navY = 385 }: {
  f: number; start?: number; titleDelay?: number; barDelay?: number; leave?: number; exitFrames?: number; titleY?: number; numberY?: number; rowTop?: number; rowGap?: number; navY?: number;
}) {
  const exit=motion(f,leave,exitFrames);
  const title=motion(f,start+titleDelay,24);
  return <div style={{opacity:1-exit,translate:`${-120*exit}px 0`}}>
    <svg width="370" height="266" style={{...box(360,numberY),opacity:title}}>
      <text x="0" y="222" fontFamily={mono} fontSize="240" fontWeight="800" fill="none"
        stroke={alpha(COLORS.paper,.10)} strokeWidth="2">03</text>
    </svg>
    <i style={{...box(140,titleY+6,6,146*motion(f,start+barDelay,18)),background:COLORS.accent}}/>
    <div style={{...box(174-65*(1-title),titleY),opacity:title}}>
      <b style={{fontFamily:mono,fontSize:44,color:COLORS.accent,letterSpacing:2}}>CHAPTER 03</b>
      <div style={{fontSize:72,fontWeight:900}}>动效清单</div>
    </div>
    {rows.map(([label,tag],i)=>{
      const show=motion(f,start+26+i*4,25);
      return <div key={label} style={{...box(174-130*(1-show),rowTop+rowGap*i,1486,108),display:'flex',alignItems:'center',
        gap:32,opacity:show,borderBottom:`1px solid ${alpha(COLORS.paper,.12)}`}}>
        <i style={{width:5,height:34,background:COLORS.accent,opacity:motion(f,start+32+i*4,14)}}/>
        <b style={{color:COLORS.accent,fontFamily:mono,fontSize:32}}>0{i+1}</b>
        <b style={{fontSize:46}}>{label}</b>
        <span style={{marginLeft:'auto',fontFamily:mono,fontSize:24,color:muted}}>{tag}</span>
      </div>;
    })}
    <div style={{...box(1790,navY),opacity:title}}>
      {rows.map((row,i)=><div key={row[0]} style={{padding:'12px 15px',fontFamily:mono,fontSize:22,color:i===2?COLORS.accent:muted,
        borderLeft:`2px solid ${i===2?COLORS.accent:alpha(COLORS.paper,.15)}`}}>0{i+1}</div>)}
    </div>
  </div>;
}

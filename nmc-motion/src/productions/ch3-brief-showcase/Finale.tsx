import type {CSSProperties} from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS,alpha} from '../../theme';
import {KeywordCard} from './Keyword';
import {metrics,rows} from './Acts';
import {box,mono,motion,ramp} from './motion';

export function Constellation({ f, start = 648, cardX = 120, cardY = 112, dataY = 520 }: {
  f: number; start?: number; cardX?: number; cardY?: number; dataY?: number;
}) {
  function flight(i:number,x:number,y:number):CSSProperties {
    const enter=motion(f,start+4*i,48);
    return {translate:`${(1-enter)*x}px ${(1-enter)*y+4*Math.sin(f/18+i)}px`,
      opacity:ramp(f,start+i*4,start+12+i*4)};
  }
  const panel:CSSProperties={background:alpha(COLORS.paper,.035),border:`2px solid ${alpha(COLORS.paper,.22)}`,
    borderRadius:18,boxSizing:'border-box'};
  return <>
    <div style={{...box(cardX,cardY,1240,380),...flight(0,-720,-220), scale:.425,rotate:'-4deg',transformOrigin:'top left'}}>
      <KeywordCard mark={.95+.05*Math.sin(f/17)}/>
    </div>
    <div style={{...box(1320,cardY,440,224),...panel,...flight(1,760,-240),padding:'15px 26px',rotate:'2deg'}}>
      {rows.map(([label],i)=><div key={label} style={{height:62,display:'flex',alignItems:'center',gap:18,
        borderBottom:i<2?`1px solid ${alpha(COLORS.paper,.14)}`:undefined}}>
        <i style={{width:9,height:9,borderRadius:9,background:COLORS.accent,opacity:.8+.2*Math.sin(f/10+i)}}/>
        <b style={{fontFamily:mono,color:COLORS.accent,fontSize:22}}>0{i+1}</b>
        <b style={{fontSize:25}}>{label}</b>
      </div>)}
    </div>
    <div style={{...box(1300,dataY,460,215),...panel,...flight(2,840,0),padding:'15px 30px',rotate:'-2deg'}}>
      <b style={{fontSize:76,fontFamily:mono}}>{Math.round(76+2*motion(f,start+20,34))}<span style={{color:COLORS.accent}}>%</span></b>
      {metrics.map(({value},i)=><div key={value} style={{background:alpha(COLORS.paper,.09),height:6,marginTop:15,borderRadius:6}}>
        <div style={{height:6,borderRadius:6,width:`${value+1.6*Math.sin(f/13+i)}%`,background:i===1?COLORS.accent:COLORS.paper}}/>
      </div>)}
    </div>
  </>;
}
export function Finale({ f, start = 714, titleY = 425, scrim = 0.8 }: {
  f: number; start?: number; titleY?: number; scrim?: number;
}) {
  const title=motion(f,start+4,32,true);
  return <AbsoluteFill style={{background:alpha(COLORS.ink,scrim*motion(f,start,32))}}>
    <div style={{...box(310,titleY,1300),textAlign:'center',opacity:ramp(f,start+4,start+17),scale:.86+.14*title}}>
      <div style={{fontSize:86,fontWeight:900,lineHeight:1.25}}>AI 给口播加动效</div>
      <div style={{width:278,height:5,background:COLORS.accent,margin:'13px auto 23px',
        scale:`${motion(f,start+21,28)} 1`,transformOrigin:'left'}}/>
      <div style={{fontSize:30,color:alpha(COLORS.paper,.78),opacity:motion(f,start+8,28)}}>重点词句 · 数据 · 分点，全部自动生成</div>
    </div>
  </AbsoluteFill>;
}

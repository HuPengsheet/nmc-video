import type {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, alpha, FONT_STACK} from '../../theme';
import {StudioCamera} from '../../lib/StudioCamera';
import {TactileCard, StickerTag, SHADOW_TILE, popSpring, SPRING_SNAP} from '../../lib/tactile';
import {CONSOLE_RECT, MONITOR_INNER_RECT, MONITOR_RECT, TIMELINE_RECT, place} from './layout';
import {deskFrame, ramp, speakerFraming} from './timeline';
import type {MotionDeskProps} from './schema';

const {accent, ink, paper, canvas} = COLORS;
const labels = ['高亮字卡', '跳动数字', '清单与章标题'];
const shortLabels = ['字卡', '数字', '清单'];
const pill: CSSProperties = {display: 'inline-flex', alignItems: 'center', borderRadius: 30, padding: '7px 18px', background: canvas, fontSize: 22, fontWeight: 700};
const row: CSSProperties = {display: 'flex', alignItems: 'center'};
const activeClip = (f: number) => f < 419 ? 3 : f < 582 ? 7 : 10;

function Check({done}: {done: boolean}) {
  return <span style={{...row, justifyContent: 'center', width: 36, height: 36, borderRadius: '50%',
    color: paper, background: done ? accent : alpha(ink, 0.09), fontSize: 24}}>{done ? '✓' : ''}</span>;
}

function Console({f, real}: {f: number; real?: boolean}) {
  const checks = real ? [267, 422, 649] : [211, 420, 585];
  const status = f < 141 ? '读稿分析中…' : f < 179 ? '检测到 0 个动效' : f < checks[2] ? '正在自动配齐' : '已配齐 3 类动效';
  const active = f < 264 ? -1 : f < 419 ? 0 : f < 582 ? 1 : 2;
  return <TactileCard style={{...place(CONSOLE_RECT), padding: 38}}>
    <div style={{...row, gap: 18}}>
      <b style={{borderRadius: 15, background: accent, color: paper, padding: '7px 13px', fontSize: 36}}>AI</b>
      <b style={{fontSize: 44}}>动效生成</b>
      <span style={{...pill, marginLeft: 'auto', fontSize: 17, padding: '8px 12px'}}>{status}</span>
    </div>
    <div style={{...row, justifyContent: 'space-between', background: ink, color: paper, padding: '20px 24px', borderRadius: 16, margin: '30px 0 23px'}}>
      <span style={{fontSize: 21, opacity: 0.7}}>文稿定位</span>
      <b style={{fontSize: 25}}>{f < 179 ? '正在读取口播' : '读到：第 ' + activeClip(f) + ' 句'}</b>
    </div>
    {labels.map((label, i) => <div key={label} style={{...row, gap: 22, height: 80, padding: '0 20px', marginBottom: 13,
      borderRadius: 18, background: active === i ? ink : canvas, color: active === i ? paper : ink}}>
      <span style={{opacity: 0.56, fontSize: 20}}>0{i + 1}</span>
      <b style={{fontSize: 32, flex: 1}}>{label}</b>
      <Check done={f >= checks[i]} />
    </div>)}
    <div style={{...pill, marginTop: 12}}>12 段口播 · 自动生成</div>
  </TactileCard>;
}

function Timeline({f, waveforms}: {f: number; waveforms?: readonly (readonly number[])[]}) {
  const scan = ramp(f, 188, 260);
  const open = popSpring(f, 179, 30, SPRING_SNAP);
  const warning = f >= 141 && f < 179;
  const focus = f < 264 ? 11 * (f < 179 ? ramp(f, 72, 141) : scan) :
    11 - 9 * ramp(f, 264, 276) + 4 * ramp(f, 419, 431) + 3 * ramp(f, 582, 594);
  const step = 130;
  const trackTop = 68;
  return <TactileCard style={{...place(TIMELINE_RECT), translate: `0 ${(1 - ramp(f, 28, 55)) * 260}px`, opacity: ramp(f, 28, 55)}}>
    <div style={{position: 'absolute', left: 28, top: 16, fontSize: 24, fontWeight: 800}}>剪辑时间轴</div>
    <span style={{position: 'absolute', right: 31, top: 17, fontSize: 20, color: warning ? accent : alpha(ink, 0.65), fontWeight: 750}}>
      {warning ? '检测到：0 个动效 / 12 段' : '12 段口播'}
    </span>
    <b style={{position: 'absolute', left: 30, top: 88, fontSize: 23}}>口播轨</b>
    <b style={{position: 'absolute', left: 30, top: 159, fontSize: 23, opacity: open}}>动效轨</b>
    <div style={{position: 'absolute', left: 155, top: trackTop}}>
      {Array.from({length: 12}, (_, i) => {
        const type = i === 2 ? 0 : i === 6 ? 1 : i === 9 ? 2 : i % 3;
        const clipPeaks = waveforms?.[i];
        const spawned = waveforms ? f >= [267, 422, 649][type] : f >= 188 && i <= scan * 11;
        return <div key={i} style={{position: 'absolute', left: step * i, width: step - 9}}>
          <div style={{position: 'relative', height: 64, borderRadius: 10, background: ink,
            opacity: warning ? 0.72 : 0.28 + 0.72 * ramp(f, 72 + i * 5, 78 + i * 5), overflow: 'hidden'}}>
            {clipPeaks ? <svg viewBox="0 0 112 42" width="100%" height="42" style={{position:'absolute', left:0,bottom:2}} fill={alpha(paper,0.74)}>
              {clipPeaks.map((peak, bin) => <rect key={bin} x={5 + 102 * bin / clipPeaks.length} y={21 - 17 * peak}
                width={Math.max(1, 102 / clipPeaks.length - 1)} height={Math.max(1, 34 * peak)} rx="1"/>)}
            </svg> : <svg viewBox="0 0 60 64" height="60" style={{position:'absolute', right:18,bottom:0}} fill={alpha(paper,0.55)}>
              <circle cx="30" cy="22" r="13"/><path d="M4 64Q4 39 30 38Q56 39 56 64Z"/>
            </svg>}
            <b style={{position: 'absolute', left: 8, top: 4, color: paper, fontSize: 15}}>{String(i+1).padStart(2,'0')}</b>
          </div>
          <div style={{marginTop: 13, height: 47, ...row, justifyContent: 'center', scale: `1 ${open}`, transformOrigin: 'top',
            borderRadius: 9, background: spawned ? [ink, alpha(accent,0.17), canvas][type] : alpha(ink,0.05),
            color: type === 0 ? paper : ink, fontSize: 20, fontWeight: 800}}>{spawned && shortLabels[type]}</div>
        </div>;
      })}
      <div style={{position:'absolute', top:-5, left: step * focus - 4, width: step - 9, height: 66,
        border: `3px solid ${accent}`, borderRadius: 13, opacity: f >= 264 ? 1 : 0}}/>
      <div style={{position:'absolute', left: step * focus, top: -10, height: 78 + 55 * open, width:3, background:accent, opacity: f >= 72 ? 1 : 0}}>
        {f >= 179 && f < 264 && <b style={{position:'absolute',bottom:'100%',left:-10, borderRadius:6,padding:'1px 8px',background:accent,color:paper}}>AI</b>}
      </div>
    </div>
  </TactileCard>;
}

type RecordingDesk = {
  frame: number;
  footage: ReactNode;
  overlay: ReactNode;
  waveforms: readonly (readonly number[])[];
};

export function MotionDeskBackdrop(props: MotionDeskProps & { recording?: Pick<RecordingDesk, 'frame' | 'waveforms'>; entranceFrame?: number }) {
  const nativeFrame = deskFrame(useCurrentFrame(), props);
  const {fps} = useVideoConfig();
  const f = props.recording?.frame ?? nativeFrame;
  const consoleIn = props.entranceFrame === undefined ? 1 : popSpring(props.entranceFrame, 1, fps, SPRING_SNAP);
  const timelineIn = props.entranceFrame === undefined ? 1 : popSpring(props.entranceFrame, 4, fps, SPRING_SNAP);
  return <AbsoluteFill style={{backgroundColor: canvas, backgroundImage: `radial-gradient(${alpha(ink,0.09)} 1px, transparent 1px)`, backgroundSize:'42px 42px', fontFamily: FONT_STACK,color:ink}}>
    <div style={{...place(MONITOR_RECT),background:ink,border:`6px solid ${paper}`,boxShadow:SHADOW_TILE}}>
      {!props.recording && <div style={{...row, justifyContent:'space-between',padding:'0 26px',fontSize:10,lineHeight:'12px',fontWeight:800,letterSpacing:1.4,color:paper}}>
        <span>▮▮ 1080p</span><span>AI ●</span>
      </div>}
    </div>
    <AbsoluteFill style={{opacity: Math.min(1, consoleIn), translate: `${106 * (1 - consoleIn)}px 0`}}>
      <Console f={f} real={Boolean(props.recording)}/>
    </AbsoluteFill>
    <AbsoluteFill style={{opacity: Math.min(1, timelineIn), translate: `0 ${75 * (1 - timelineIn)}px`}}>
      <Timeline f={f} waveforms={props.recording?.waveforms}/>
    </AbsoluteFill>
  </AbsoluteFill>;
}

function Highlight({f, props}: {f:number; props:MotionDeskProps}) {
  const pin = popSpring(f,322);
  return <div style={{position:'absolute',right:44,bottom:53,width:414,height:220,boxSizing:'border-box',padding:'30px 30px',
    color:paper,background:alpha(ink,0.45+0.55*Math.min(1,pin)),borderRadius:26,border:`6px solid ${alpha(paper, Math.min(1,pin))}`,
    rotate:`${-2 * pin}deg`,scale:0.95+0.05*popSpring(f,267), fontWeight:800}}>
    <div style={{fontSize:34}}>{props.sentenceLead}</div>
    <div style={{position:'relative',display:'inline-block',fontSize:55,marginTop:6,padding:'0 10px'}}>
      <span style={{position:'absolute',inset:0,background:accent,borderRadius:8,clipPath:`inset(0 ${100*(1-ramp(f,280,305))}% 0 0)`}}/>
      <span style={{position:'relative'}}>{props.keyword}</span>
    </div>
    <StickerTag style={{position:'absolute',right:12,bottom:-20}} scaleValue={pin} rotateDeg={4}>抓重点</StickerTag>
  </div>;
}

function Metric({f, target}: {f:number;target:number}) {
  const split = ramp(f,498,524);
  const steps = [422,433,445];
  const values = [18,29,16];
  const fraction = steps.reduce((v,start,i)=>v+values[i]*Math.min(1,popSpring(f,start,30,SPRING_SNAP)),0)/63;
  const value = Math.round(target*fraction);
  const pulse = steps.reduce((v,start)=>v + Math.sin(Math.PI*ramp(f,start,start+10)),0);
  return <>
    <TactileCard style={{position:'absolute',left:374-338*split,top:119+40*split,width:680,height:360,padding:'36px 44px',
      scale:(1-0.29*split)*popSpring(f,422),transformOrigin:'0 0'}}>
      <span style={pill}>来自文稿 · 第 7 句</span>
      <div style={{fontSize:138,lineHeight:1.4,fontWeight:850,fontVariantNumeric:'tabular-nums',scale:1+0.05*pulse,transformOrigin:'left center'}}>
        {value}<span style={{fontSize:64,color:accent}}>%</span>
      </div>
      <div style={{background:canvas,borderRadius:15,height:19,overflow:'hidden'}}><div style={{width:value+'%',height:'100%',background:accent}}/></div>
    </TactileCard>
    <TactileCard style={{position:'absolute',right:38,top:159,width:470,height:256,display:'grid',placeItems:'center',opacity:split,background:canvas,color:alpha(ink,0.65),fontSize:28,fontWeight:700}}>纯口播 · 无数据图形</TactileCard>
  </>;
}

export function MotionDeskMonitorOverlay(props:MotionDeskProps) {
  const f = deskFrame(useCurrentFrame(),props);
  return <div style={{...place(MONITOR_INNER_RECT),overflow:'hidden',fontFamily:FONT_STACK,color:ink}}>
    {f>=267 && f<419 && <Highlight f={f} props={props}/>}
    {f>=422 && f<582 && <Metric f={f} target={props.metricPercent}/>}
    {f>=585 && <div style={{position:'absolute',left:'52%',right:'4%',top:87}}>
      <StickerTag variant="ink" scaleValue={popSpring(f,585)} fontSize={26}>{props.chapterLabel}</StickerTag>
      {['高亮字卡','跳动数字','清单章标'].map((label,i)=>{
        const p = popSpring(f,648+i*5);
        return <TactileCard key={label} style={{...row,gap:20,height:84,marginTop:14,padding:'0 24px',
          opacity:Math.min(1,p),translate:`0 ${(1-p)*32}px`,fontWeight:800,fontSize:34}}>
          <span style={{fontSize:18,opacity:0.55}}>0{i+1}</span><span style={{flex:1}}>{label}</span><Check done/>
        </TactileCard>;
      })}
    </div>}
  </div>;
}

export function MotionDesk(props: MotionDeskProps & { recording?: RecordingDesk }) {
  const f = deskFrame(useCurrentFrame(),props);
  const framing = speakerFraming(f);
  return <AbsoluteFill>
    <MotionDeskBackdrop {...props}/>
    <div style={{...place(MONITOR_INNER_RECT),overflow:'hidden',background:ink}}>
      {props.recording ? props.recording.footage : <AbsoluteFill style={{scale: framing.scale, translate: `${framing.x}px 0`}}><StudioCamera docked={0} monitor={1}/></AbsoluteFill>}
    </div>
    {props.recording ? <div style={{...place(MONITOR_INNER_RECT),overflow:'hidden',fontFamily:FONT_STACK,color:ink}}>{props.recording.overlay}</div>
      : <MotionDeskMonitorOverlay {...props}/>}
  </AbsoluteFill>;
}

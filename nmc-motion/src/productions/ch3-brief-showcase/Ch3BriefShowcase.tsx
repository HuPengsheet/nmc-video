import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {COLORS,alpha,FONT_STACK} from '../../theme';
import {Problem,DataAct,Checklist} from './Acts';
import {TalkingHeadCard} from './TalkingHeadCard';
import {Keyword} from './Keyword';
import {Constellation,Finale} from './Finale';

const cues = [
  [0,'如果全程只有一个人对着镜头讲，观众很容易看累。'],
  [90,'说到重点词句时，屏幕自动弹出高亮字卡，方便观众抓重点。'],
  [270,'提到具体数字或数据，AI 会做成跳动增长的大字或者进度条，看着更直观。'],
  [450,'讲到分点内容或切换话题，旁边还能自动加上清单和章节标题。'],
  [630,'让 AI 给口播加上各种动效，重点词句、数据、分点全部自动生成。'],
] as const;

export function Ch3BriefShowcase() {
  const f=useCurrentFrame();
  const subtitle=cues.filter(([start])=>f>=start).at(-1)?.[1];
  return <AbsoluteFill style={{background:COLORS.ink,color:COLORS.paper,fontFamily:FONT_STACK,overflow:'hidden'}}>
    {f<112 && <Problem f={f}/>}
    {f>=100 && f<282 && <Keyword f={f}/>}
    {f>=270 && f<462 && <DataAct f={f}/>}
    {f>=450 && f<655 && <Checklist f={f}/>}
    {f>=648 && <Constellation f={f}/>}
    <TalkingHeadCard/>
    {f>=714 && <Finale f={f}/>}
    <div style={{position:'absolute',left:'50%',top:838,translate:'-50% 0',whiteSpace:'nowrap',fontWeight:700,fontSize:32,
      padding:'13px 28px',borderRadius:50,background:alpha(COLORS.ink,.94),border:`1px solid ${alpha(COLORS.paper,.17)}`}}>
      {subtitle}
    </div>
  </AbsoluteFill>;
}

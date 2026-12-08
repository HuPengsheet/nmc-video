import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Stage} from '../../lib/Stage';
import {sampleCamera, travelRoll} from '../../lib/camera';
import {popSpring, SHADOW_CARD, TactileCard} from '../../lib/tactile';
import {COLORS, FONT_STACK, alpha} from '../../theme';
import {Switch} from './components/Switch';
import {dockLayout} from './layout';
import type {ParallelKeycapDockProps} from './schema';
import {buildTimeline} from './timeline';

export const ParallelKeycapDock = ({headline, items}: ParallelKeycapDockProps) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {size, gap, plateWidth, width, height} = dockLayout(items.length);
  const {presses, outro} = buildTimeline(items.length);
  const land = popSpring(frame, 0, fps);
  const focus = {focusX:0, focusY:0, zoom:1};
  const shots = [{...focus, at: 20}, ...presses.map((at,i) => ({
    at:at+7, focusX:(i-(items.length-1)/2)*(size+gap)*.25, focusY:34, zoom:1.16,
  })), {...focus, at:outro+13}];
  const {ink, paper, accent} = COLORS;

  return <AbsoluteFill style={{fontFamily:FONT_STACK}}>
    <Stage camera={sampleCamera(frame,shots)} roll={travelRoll(frame,presses.map(at=>({start:at-7,end:at+7})),.42)} grid={48} gridAlpha={.10}>
      <TactileCard radius={52} rotateDeg={-1.5 - 2 * (1-land)} scaleValue={.91+.09*land}
        style={{position:'absolute', left:-width/2, top:74-height/2, width,height,
          translate:`0 ${-150*(1-land)}px`,boxShadow:`inset 0 -9px 3px ${alpha(ink,.10)}, 0 6px 0 ${COLORS.canvas}, ${SHADOW_CARD}`}}>
        {[false,true].map(right => <div key={String(right)} style={{position:'absolute',top:21,
          ...(right ? {right:31} : {left:31}),width:12,height:12,borderRadius:'50%',
          backgroundColor:COLORS.canvas,boxShadow:`inset 0 1px 3px ${alpha(ink,.35)}`,display:'grid',placeItems:'center'}}>
          <div style={{width:6,height:2,backgroundColor:alpha(ink,.4),rotate:'-35deg'}}/>
        </div>)}
        <div style={{position:'absolute',left:49,top:50,width:plateWidth,display:'flex',gap,padding:16,
          boxSizing:'border-box',borderRadius:42,backgroundColor:alpha(ink,.08),
          boxShadow:`inset 1px 4px 7px ${alpha(ink,.27)},0 1px 1px ${paper}`}}>
          {items.map(({title},index)=><Switch key={index} {...{title,index,size,outro}} at={presses[index]}/>)}
        </div>
        <div style={{position:'absolute',bottom:29,right:58,display:'flex',gap:6}}>
          {presses.map(at=><div key={at} style={{width:14,height:5,borderRadius:3,backgroundColor:frame>=at ? accent : alpha(ink,.20)}}/>)}
        </div>
      </TactileCard>
    </Stage>
    <div style={{position:'absolute',left:116,top:95,display:'flex',gap:18,color:ink}}>
      <span style={{width:11,height:11,borderRadius:'50%',backgroundColor:accent,marginTop:20}}/>
      <div style={{whiteSpace:'pre-line',fontWeight:850,fontSize:48,lineHeight:1.15,letterSpacing:'-.045em'}}>{headline}</div>
    </div>
  </AbsoluteFill>;
};

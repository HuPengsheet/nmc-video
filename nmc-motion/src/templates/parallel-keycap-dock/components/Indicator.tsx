import {StickerTag} from '../../../lib/tactile';
import {COLORS} from '../../../theme';

const {paper, ink, canvas, accent} = COLORS;
const glyphs = [
  <><path fill={ink} d="M12 45a22 22 0 1 1 40 0l-7-4a14 14 0 1 0-26 0z"/><path fill={accent} d="M35 9 20 36h11l-3 19 18-30H34z"/></>,
  <><circle cx="32" cy="32" r="23" fill={ink}/><circle cx="32" cy="32" r="16" fill={paper}/><circle cx="32" cy="32" r="10" fill={ink}/><circle cx="32" cy="32" r="4" fill={accent}/><path stroke={accent} strokeWidth="5" d="m32 32 19-20"/></>,
  <><path fill={ink} d="m32 5 22 8v15q0 18-22 30Q10 46 10 28V13z"/><path fill={accent} d="m32 12 15 6v11q0 12-15 21z"/><path d="m21 30 8 8 15-17" fill="none" stroke={paper} strokeWidth="5"/></>,
  <>{[38,29,20].map((y,i)=><g key={y}><path d={`M10 ${y}a22 8 0 0 1 44 0v6a22 8 0 0 1-44 0z`} fill={ink}/><ellipse cx="32" cy={y} rx="21" ry="8" fill={i===2 ? accent : canvas}/></g>)}<ellipse cx="32" cy="20" rx="9" ry="3" fill={paper}/></>,
  <><path fill={ink} d="M9 51V34h10v17zm17 0V24h10v27z"/><path fill={accent} d="M43 51V10h10v41z"/></>,
  <><path fill={ink} d="m32 5 24 14v27L32 60 8 46V19z"/><path fill={accent} d="m13 20 19-11 19 11-19 11z"/><path stroke={paper} strokeWidth="3" d="M32 34v19"/></>,
];

export const Indicator = ({index, progress, bob}: {index: number; progress: number; bob: number}) => (
  <StickerTag variant="paper" rotateDeg={index % 2 ? 3.5 : -3.5} scaleValue={progress}
    style={{width: 119, height: 88, padding: 0, borderRadius: 27, backgroundColor: canvas,
      position: 'absolute', bottom: '100%', left: '50%', translate: `-50% ${-84 * progress + bob}px`,
      transformOrigin: '50% 100%', gap: 7, boxSizing: 'border-box'}}>
    <svg width="61" height="61" viewBox="0 0 64 64">{glyphs[index]}</svg>
    <span style={{width: 8, height: 8, marginTop: 35, borderRadius: '50%', backgroundColor: accent}}/>
  </StickerTag>
);

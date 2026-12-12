import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { COLORS, FONT_STACK } from '../../theme';
import { Checklist, DataAct, Problem } from './Acts';
import { Constellation, Finale } from './Finale';
import { Keyword } from './Keyword';

export function Ch3BriefBackdrop() {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: COLORS.ink, color: COLORS.paper, fontFamily: FONT_STACK }}>
    {f < 265 && <Problem f={f} enter={4} enterFrames={16} draw={78} drawEnd={162} leave={238} top={186} />}
    {f >= 265 && f < 419 && <Keyword f={f} start={265} focusFrames={37} scanStart={296} scanEnd={322}
      pop={322} markStart={348} markEnd={392} leave={405} focusY={266} cardY={178} />}
    {f >= 419 && f < 583 && <DataAct f={f} start={419} leave={569} countStart={430} countEnd={495}
      barStart={434} barFrames={62} top={188} barTop={216} barGap={134} />}
    {f >= 583 && f < 740 && <Checklist f={f} start={583} titleDelay={0} barDelay={0} leave={720} exitFrames={20} titleY={126}
      numberY={58} rowTop={330} rowGap={116} navY={356} />}
    {f >= 746 && <Constellation f={f} start={746} cardX={110} cardY={96} dataY={500} />}
  </AbsoluteFill>;
}

export function Ch3BriefOverlay() {
  const f = useCurrentFrame();
  if (f < 806) return null;
  return <AbsoluteFill style={{ color: COLORS.paper, fontFamily: FONT_STACK }}>
    <Finale f={f} start={806} titleY={385} scrim={0.82} />
  </AbsoluteFill>;
}

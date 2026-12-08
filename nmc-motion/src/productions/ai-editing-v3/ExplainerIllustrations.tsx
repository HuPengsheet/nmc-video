import { interpolate } from 'remotion';
import { alpha } from '../../lib/color';
import { COLORS } from '../../styles/tactile-canvas/theme';

const { accent, ink, paper } = COLORS;

export function comparisonIllustration(right: boolean, frame: number) {
  const motion = interpolate(frame, [70, 154], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return <svg viewBox="0 0 516 74" width="100%" height="74" aria-hidden>
    {right ? <>
      <path d="M80 37h356" fill="none" stroke={alpha(paper, 0.5)} strokeWidth="5" />
      <path d={`M80 37h${356 * motion}`} fill="none" stroke={accent} strokeWidth="5" strokeLinecap="round" />
      {[80, 258, 436].map((x, index) => <g key={x}>
        <circle cx={x} cy="37" r="23" fill={index <= 2 * motion ? accent : ink} stroke={paper} strokeWidth="4" />
        <path d={`M${x - 7} 37l5 5 10-12`} fill="none" stroke={paper} strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" />
      </g>)}
    </> : [31, 210, 390].map((x, index) => <g key={x}>
      <rect x={x} y="13" width="95" height="48" rx="11" fill={alpha(ink, 0.10)} />
      {[12, 23, 16, 34, 27, 18, 12].map((height, bar) => {
        const h = height * (0.85 + Math.sin(frame / 7 - bar - index * 2) * 0.12);
        return <rect key={bar} x={x + 14 + 10 * bar} y={37 - h / 2} width="5" height={h} rx="2.5" fill={alpha(ink, 0.63)} />;
      })}
    </g>)}
  </svg>;
}

export const parcelEmblems = [
  <svg key="pack" viewBox="0 0 80 80" width="76" height="76" fill="none" stroke={paper} strokeWidth="4" strokeLinejoin="round">
    <path d="M16 38h48v27H16zM16 38l8-13h32l8 13M31 49h18" />
    <path d="M40 9v20m-7-7 7 7 7-7" stroke={accent} strokeLinecap="round" />
  </svg>,
  <svg key="address" viewBox="0 0 80 80" width="76" height="76" fill="none" stroke={paper} strokeWidth="4" strokeLinejoin="round">
    <path d="M13 30 42 12h22v24L37 64 13 41z" />
    <circle cx="54" cy="24" r="4" fill={accent} stroke="none" />
    <path d="m27 38 10 10m-4-17 11 11" strokeLinecap="round" />
  </svg>,
  <svg key="deliver" viewBox="0 0 80 80" width="76" height="76" fill="none" stroke={paper} strokeWidth="4" strokeLinejoin="round">
    <path d="m13 36 27-15 27 15-27 16zM13 36v20l27 15 27-15V36M40 52v19" />
    <path d="m31 15 6 5L48 8" stroke={accent} strokeLinecap="round" />
  </svg>,
];

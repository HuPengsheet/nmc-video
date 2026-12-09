import type { ReactNode } from 'react';
import { alpha } from '../../../lib/color';
import { COLORS } from '../../../styles/tactile-canvas/theme';
import type { ShowcaseCard } from '../schema';

type Props = {
  motif: ShowcaseCard['motif'];
  variant: ShowcaseCard['variant'];
  seconds: number;
};

const wave = (seconds: number, ink: string, accent: string) => (
  <>
    <path d="M19 96H161M19 62H161M19 130H161" stroke={alpha(ink, 0.13)} strokeWidth="1.2" strokeDasharray="2 4" />
    {[21, 31, 48, 65, 97, 65, 48, 31, 21, 13, 9].map((base, index) => {
      const height = base * (0.75 + 0.24 * Math.sin(seconds * 4.6 + index * 0.71));
      return <rect key={index} x={24 + index * 12.6} y={96 - height / 2} width="6" height={height} rx="3" fill={index === 4 ? accent : ink} />;
    })}
  </>
);

const dial = (seconds: number, ink: string, accent: string) => {
  const sweep = 0.69 + 0.085 * Math.sin(seconds * 2.7);
  return (
    <>
      <circle cx="90" cy="94" r="57" fill="none" stroke={alpha(ink, 0.22)} strokeDasharray="1 4" />
      <circle cx="90" cy="94" r="41" fill="none" stroke={alpha(ink, 0.22)} strokeWidth="9" />
      <circle cx="90" cy="94" r="41" pathLength="100" fill="none" stroke={accent} strokeWidth="9" strokeLinecap="round"
        strokeDasharray={`${sweep * 100} 100`} style={{ rotate: '-90deg', transformOrigin: '90px 94px' }} />
      <circle cx="90" cy="94" r="5" fill={ink} />
      <circle cx={90 + Math.sin(sweep * 2 * Math.PI) * 41} cy={94 - Math.cos(sweep * 2 * Math.PI) * 41} r="2.6" fill={ink} />
    </>
  );
};

const bars = (seconds: number, ink: string, accent: string) => (
  <>
    <path d="M22 145H158M22 110H158M22 75H158M22 40H158" stroke={alpha(ink, 0.16)} strokeWidth="1.1" />
    {[45, 72, 61, 101, 118].map((base, index) => {
      const height = base + 8 * Math.sin(seconds * 4.2 - index * 0.71);
      return (
        <g key={index}>
          <rect x={28 + index * 26} y={145 - height} width="16" height={height} rx="5" fill={index === 4 ? accent : ink} />
          <circle cx={36 + index * 26} cy="155" r="1.8" fill={alpha(ink, 0.41)} />
        </g>
      );
    })}
  </>
);

const stickers = (seconds: number, ink: string, accent: string) => (
  <>
    <rect x="32" y="37" width="116" height="116" rx="16" fill="none" stroke={alpha(ink, 0.19)} strokeWidth="1.5" />
    {Array.from({ length: 9 }, (_, index) => {
      const x = 40 + index % 3 * 35;
      const y = 45 + Math.floor(index / 3) * 35;
      const floating = (1 + Math.sin(seconds * 3.5 - index * 0.7)) / 2;
      return (
        <g key={index} style={{ translate: `0 ${-floating * (index === 4 ? 8 : 3)}px` }}>
          <rect x={x} y={y} width="30" height="30" rx="7" fill={index === 4 ? accent : alpha(ink, 0.18)} stroke={ink} strokeOpacity={index === 4 ? 1 : 0.47} strokeWidth="1.8" />
          <circle cx={x + 15} cy={y + 15} r={index === 4 ? 4 : 2.7} fill={ink} />
        </g>
      );
    })}
  </>
);

const comparison = (seconds: number, ink: string, accent: string) => (
  <>
    <g style={{ rotate: `${-12 + Math.sin(seconds * 2.5) * 4}deg`, transformOrigin: '65px 93px' }}>
      <rect x="29" y="42" width="67" height="98" rx="10" fill={alpha(ink, 0.24)} stroke={ink} strokeWidth="3.4" />
      <rect x="42" y="56" width="21" height="4" rx="2" fill={ink} />
      <path d="M45 100L54 91L60 96L76 79" fill="none" stroke={ink} strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    <g style={{ rotate: `${10 - Math.sin(seconds * 2.5) * 4}deg`, transformOrigin: '116px 98px' }}>
      <rect x="83" y="51" width="67" height="98" rx="10" fill={ink} />
      <rect x="97" y="65" width="21" height="4" rx="2" fill={accent} />
      <path d="M99 112L109 101L116 107L135 87" fill="none" stroke={accent} strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="135" cy="87" r="3.4" fill={accent} />
    </g>
  </>
);

const orbit = (seconds: number, ink: string, accent: string) => {
  const angle = seconds * 1.24;
  const x = 90 + Math.cos(angle) * 49;
  const y = 94 + Math.sin(angle) * 49;
  return (
    <>
      <circle cx="90" cy="94" r="55" fill="none" stroke={alpha(ink, 0.21)} strokeDasharray="1 5" />
      <circle cx="90" cy="94" r="49" fill="none" stroke={alpha(ink, 0.52)} strokeWidth="1.5" />
      <circle cx="90" cy="94" r="32" fill={alpha(ink, 0.13)} stroke={alpha(ink, 0.3)} />
      <path d="M90 77V94L102 102" fill="none" stroke={ink} strokeWidth="3.7" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="90" cy="94" r="3.5" fill={ink} />
      <circle cx={x} cy={y} r="9" fill={alpha(accent, 0.27)} />
      <circle cx={x} cy={y} r="5.7" fill={accent} stroke={ink} strokeWidth="1.8" />
    </>
  );
};

const nodes = (seconds: number, ink: string, accent: string) => {
  const gap = 18 + 4 * Math.sin(seconds * 3.1);
  return (
    <>
      <path d={`M90 64V105M90 86H${55 - gap}V120M90 86H${125 + gap}V120`}
        stroke={alpha(ink, 0.65)} strokeWidth="2.3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="63" y="44" width="54" height="24" rx="7" fill={ink} />
      <rect x="76" y="53.5" width="28" height="5" rx="2.5" fill={COLORS.paper} />
      {[55 - gap, 90, 125 + gap].map((x, index) => (
        <g key={index}>
          <rect x={x - 13} y={index === 1 ? 102 : 115} width="26" height="27" rx="7" fill={index === 1 ? accent : ink} />
          <circle cx={x} cy={index === 1 ? 115 : 128} r="3" fill={COLORS.paper} />
        </g>
      ))}
    </>
  );
};

const ARTWORK = { wave, dial, bars, stickers, comparison, orbit, nodes } satisfies Record<Props['motif'], (...args: [number, string, string]) => ReactNode>;

export const CardMotif = ({ motif, variant, seconds }: Props) => {
  const ink = variant === 'paper' ? COLORS.ink : COLORS.paper;
  const accent = variant === 'accent' ? COLORS.ink : COLORS.accent;

  return (
    <svg viewBox="0 0 180 190" width="100%" height="100%" aria-hidden>
      <rect x="3" y="3" width="174" height="184" rx="16" fill={alpha(ink, variant === 'paper' ? 0.042 : 0.09)} stroke={alpha(ink, 0.16)} />
      {ARTWORK[motif](seconds, ink, accent)}
    </svg>
  );
};

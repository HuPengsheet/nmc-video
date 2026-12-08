import { popSpring } from '../../../lib/tactile';
import { COLORS, alpha } from '../../../theme';

const { paper, ink, accent, canvas } = COLORS;

const Illustration = ({ index, age }: { index: number; age: number }) => {
  const pulse = Math.sin(age / 12);
  switch (index % 8) {
    case 0:
      return <>
        <path d="M15 85a66 66 0 1 1 130 0l-13 14H28Z" fill={ink} />
        <path d="M29 78a51 51 0 0 1 102 0" fill="none" stroke={canvas} strokeWidth="9" />
        <path d="M112 39q18 14 19 39" fill="none" stroke={accent} strokeWidth="9" />
        {[0, 1, 2, 3, 4, 5, 6].map(i => <path key={i} d="M80 22v10" stroke={ink} strokeWidth="4"
          transform={`rotate(${(i - 3) * 28} 80 78)`} />)}
        <g transform={`rotate(${-30 + 66 * popSpring(age, 6) + pulse * 9} 80 77)`}>
          <path d="m74 78 6-47 6 47Z" fill={accent} />
        </g>
        <circle cx="80" cy="77" r="8" fill={paper} /><rect x="54" y="87" width="52" height="4" rx="2" fill={canvas} />
      </>;
    case 1:
      return <>
        <ellipse cx="67" cy="63" rx="44" ry="46" fill={ink} />
        <ellipse cx="64" cy="59" rx="38" ry="40" fill={canvas} />
        <ellipse cx="64" cy="59" rx="27" ry="29" fill="none" stroke={ink} strokeWidth="8" />
        <circle cx="64" cy="59" r="13" fill={accent} />
        <g style={{ translate: `${(1 - popSpring(age, 6)) * 20}px ${(popSpring(age, 6) - 1) * 13}px` }}>
          <path d="m65 58 54-32" stroke={paper} strokeWidth="12" strokeLinecap="round" />
          <path d="m65 58 54-32" stroke={ink} strokeWidth="6" strokeLinecap="round" />
          <path d="m101 36 7-17 22-10-3 12 15 1-23 14Z" fill={accent} />
        </g>
      </>;
    case 2:
      return <>
        <path d="M80 7q22 14 47 16l-3 37q-3 24-44 49-39-22-44-49l-4-37Q60 20 80 7Z" fill={ink} />
        <path d="M80 19q20 11 36 13l-3 27q-4 22-33 39Z" fill={canvas} />
        <path d="M80 19v79Q50 80 47 59l-3-27q20-3 36-13Z" fill={paper} />
        <path d="m80 34 24 14v22L80 84 56 70V48Z" fill={accent} />
        <path d="m68 59 8 8 17-19" fill="none" stroke={paper} strokeWidth="6" />
      </>;
    case 3:
      return <>
        {[0, 1, 2].map(i => <g key={i} transform={`translate(${i * 4} ${-i * 15})`}>
          <path d="M23 76q0-13 45-13t45 13v13q-3 14-45 14T23 89Z" fill={ink} />
          <ellipse cx="68" cy="76" rx="45" ry="12" fill={canvas} stroke={ink} strokeWidth="3" />
          <path d="M38 87v6m10-4v6m10-5v6" stroke={paper} strokeWidth="3" />
        </g>)}
        <g transform="rotate(24 106 36)">
          <ellipse cx="106" cy="36" rx="23" ry="31" fill={ink} />
          <ellipse cx="102" cy="34" rx="21" ry="29" fill={accent} />
          <path d="m102 17 9 17-9 17-9-17Z" fill={paper} />
        </g>
      </>;
    case 4:
      return <g transform={`rotate(${pulse * 8} 80 58)`}>
        {Array.from({ length: 8 }, (_, i) => <rect key={i} x="70" y="8" width="20" height="29" rx="4"
          fill={ink} transform={`rotate(${i * 45} 80 58)`} />)}
        <circle cx="80" cy="58" r="39" fill={ink} /><circle cx="80" cy="58" r="25" fill={canvas} />
        <circle cx="80" cy="58" r="12" fill={accent} />
      </g>;
    case 5:
      return <>
        <rect x="9" y="18" width="142" height="80" rx="17" fill={ink} />
        <path d="M20 59h23l11-15 16 35 18-55 14 44 11-9h26" fill="none" stroke={paper} strokeWidth="6" />
        <circle cx="88" cy="24" r="7" fill={accent} />
      </>;
    case 6:
      return <g stroke={ink} strokeLinejoin="round" strokeWidth="5">
        <path d="m80 8 46 23-46 24-46-24Z" fill={paper} />
        <path d="m34 31 46 24v50L34 79Z" fill={ink} />
        <path d="m80 55 46-24v48l-46 26Z" fill={accent} />
      </g>;
    default:
      return <>
        <path d="M68 9q6 37 40 49-33 8-40 49Q59 67 25 58 59 49 68 9Z" fill={accent} />
        <path d="M119 10q3 19 21 26-17 4-21 26-5-21-22-26 17-6 22-26Z" fill={ink} />
      </>;
  }
};

export const StickerProp = ({ index, age }: { index: number; age: number }) => {
  const pop = popSpring(age, 4);
  const outline = `sticker-outline-${index}`;
  return (
    <svg viewBox="0 0 160 120" width="184" height="138" style={{
      position: 'absolute', left: '50%', bottom: '100%', marginBottom: 6,
      translate: `-50% ${(1 - pop) * 24 + Math.sin(age / 15) * 2}px`, scale: pop,
      rotate: `${Math.sin(age / 19 + index) * 2}deg`,
      filter: `drop-shadow(0 5px 4px ${alpha(ink, 0.16)})`,
    }}>
      <defs><filter id={outline} x="-15%" y="-15%" width="130%" height="130%">
        <feMorphology in="SourceAlpha" operator="dilate" radius="4" result="rim" />
        <feFlood floodColor={paper} />
        <feComposite operator="in" in2="rim" />
        <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter></defs>
      <g filter={`url(#${outline})`}><Illustration index={index} age={age} /></g>
    </svg>
  );
};

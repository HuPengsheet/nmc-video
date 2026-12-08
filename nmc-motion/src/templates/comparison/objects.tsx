import { COLORS } from '../../theme';
import type { Shot } from '../../lib/camera';

export function sequenceShots(shots: Shot[], end: number) {
  const cues = shots.map(({ at }, i) => ({
    arrive: at,
    leave: shots[i + 1]?.at ?? end,
  }));
  const travels = shots
    .slice(1)
    .map((shot, i) => ({ start: shots[i].at, end: shot.at }));
  return { shots, cues, travels, duration: end + 1 };
}

// Compact object illustrations for the relationship compositions.
export function Graphic({
  kind,
  size = 90,
  dark = false,
}: {
  kind:
    'chip' | 'stack' | 'nodes' | 'window' | 'hub' | 'eye' | 'bolt' | 'layers';
  size?: number;
  dark?: boolean;
}) {
  const base = dark ? COLORS.paper : COLORS.ink;
  const cut = dark ? COLORS.ink : COLORS.paper;
  const red = COLORS.accent;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0 }}
    >
      {kind === 'chip' && (
        <g stroke={base} strokeWidth={6}>
          {[30, 42, 54, 66].map((x) => (
            <path key={x} d={`M${x} 12v9 M${x} 75v9 M12 ${x}h9 M75 ${x}h9`} />
          ))}
          <rect x="21" y="21" width="54" height="54" rx="11" fill={base} />
          <rect
            x="34"
            y="34"
            width="28"
            height="28"
            rx="5"
            fill={red}
            stroke={cut}
            strokeWidth="4"
          />
        </g>
      )}
      {kind === 'stack' &&
        [64, 46, 28].map((y, i) => (
          <g key={y}>
            <path d={`M15 ${y}v9a33 13 0 0 0 66 0v-9`} fill={base} />
            <ellipse
              cx="48"
              cy={y}
              rx="33"
              ry="13"
              fill={i === 2 ? red : base}
              stroke={cut}
              strokeWidth="3"
            />
          </g>
        ))}
      {kind === 'nodes' && (
        <g stroke={base} strokeWidth="6">
          <path d="M20 22l45 24-45 27 M20 46h46" />
          {[22, 46, 73].map((y) => (
            <circle key={y} cx="20" cy={y} r="8" fill={base} />
          ))}
          <rect
            x="58"
            y="32"
            width="28"
            height="28"
            rx="8"
            stroke={cut}
            strokeWidth="3"
            fill={red}
          />
        </g>
      )}
      {kind === 'window' && (
        <g>
          <rect x="8" y="18" width="80" height="60" rx="8" fill={base} />
          <path d="M16 33h64" stroke={cut} strokeWidth="4" />
          <circle cx="20" cy="25" r="3" fill={red} />
          <rect x="18" y="42" width="23" height="26" rx="3" fill={red} />
          <path d="M50 46h23m-23 11h17" stroke={cut} strokeWidth="5" />
        </g>
      )}
      {kind === 'layers' &&
        [62, 47, 32].map((y, i) => (
          <path
            key={y}
            d={`M8 ${y}l40 -20 40 20 -40 20Z`}
            fill={i === 2 ? red : base}
            stroke={cut}
            strokeWidth="3"
          />
        ))}
      {kind === 'hub' && (
        <g fill={base}>
          <path d="M9 27l22 13 17-24 17 24 22-13-12 40H21z" />
          <rect x="23" y="73" width="50" height="7" rx="3" />
          <path d="m48 41 8 9-8 9-8-9z" fill={cut} />
        </g>
      )}
      {kind === 'eye' && (
        <g>
          <path d="M5 48Q48 -9 91 48Q48 105 5 48Z" fill={base} />
          <circle cx="48" cy="48" r="17" fill={cut} />
          <circle cx="48" cy="48" r="9" fill={red} />
        </g>
      )}
      {kind === 'bolt' && (
        <g>
          <path d="M53 6 16 55h26l-5 35 43-54H54z" fill={base} />
          <path d="m18 20 7 8m48 35 6 7" stroke={red} strokeWidth="6" />
        </g>
      )}
    </svg>
  );
}

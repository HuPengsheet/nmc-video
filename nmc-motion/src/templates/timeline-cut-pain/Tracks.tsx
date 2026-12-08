import {COLORS, alpha} from '../../theme';
import type {TimelineCutPainProps} from './schema';

const {paper, ink, accent} = COLORS;
export const trackWidth = 1460;
export const zoneCenter = (index: number, count: number) =>
  (trackWidth * (index + 0.5)) / count;

function waveform(x: number, issues: TimelineCutPainProps['issues']) {
  const index = Math.floor((x / trackWidth) * issues.length);
  const offset = x - zoneCenter(index, issues.length);
  if (Math.abs(offset) < 63) {
    switch (issues[index].kind) {
      case 'pause':
        return 0;
      case 'retake':
        return (
          5 +
          42 *
            Math.abs(
              Math.sin((offset * Math.PI) / 36) *
                Math.cos((offset * Math.PI) / 9),
            )
        );
      case 'filler':
        return Math.cos(offset * 0.24) > 0
          ? 4 + 12 * Math.abs(Math.sin(offset))
          : 0;
    }
  }
  return (
    4 +
    60 *
      Math.abs(Math.cos(x * 0.032) * Math.sin(x * 0.41) * Math.cos(x * 0.007))
  );
}

export function Tracks({issues, thumbnail}: Pick<TimelineCutPainProps, 'issues'> & { thumbnail?: string }) {
  return (
    <svg width={trackWidth} height={176} viewBox={`0 0 ${trackWidth} 176`}>
      <defs>
        <pattern id="perfs" width="18" height="8" patternUnits="userSpaceOnUse">
          <rect
            x="4"
            y="2"
            width="7"
            height="4"
            rx="1"
            fill={alpha(paper, 0.6)}
          />
        </pattern>
      </defs>
      <rect width={trackWidth} height="80" rx="8" fill={ink} />
      {Array.from({length: 18}, (_, i) => {
        const lean = Math.sin(i * 0.7) * 3;
        return (
          <svg
            key={i}
            x={(i * trackWidth) / 18 + 3}
            y="11"
            width={trackWidth / 18 - 6}
            height="58"
            viewBox="0 0 76 58"
            preserveAspectRatio="none"
          >
            {thumbnail ? <image href={thumbnail} width="76" height="58" preserveAspectRatio="xMidYMid slice" /> : <>
              <rect width="76" height="58" rx="3" fill={alpha(paper, 0.72)} />
              <path d="M4 0h12v44H4zm18 0h5v44h-5z" fill={alpha(ink, 0.18)} />
              <path d="M10 60q2-19 19-21l4-3h11l5 3q16 3 18 21z" fill={ink} />
              <ellipse cx={38 + lean} cy="24" rx="9" ry="12" fill={ink} />
              <path d="m56 46 4-9 3 1-2 10" fill={alpha(paper, 0.74)} />
            </>}
          </svg>
        );
      })}
      <rect width={trackWidth} height="8" fill="url(#perfs)" />
      <rect y="72" width={trackWidth} height="8" fill="url(#perfs)" />
      <rect y="90" width={trackWidth} height="86" rx="10" fill={ink} />
      {Array.from({length: 365}, (_, i) => {
        const x = i * 4;
        const h = waveform(x, issues);
        return (
          <rect
            key={i}
            x={x + 1}
            y={133 - h / 2}
            width="2.6"
            height={h}
            rx="1.3"
            fill={paper}
          />
        );
      })}
    </svg>
  );
}

export function Scissors({
  size,
  closure = 0,
}: {
  size: number;
  closure?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.4"
    >
      {[-1, 1].map((side) => (
        <g
          key={side}
          style={{
            rotate: `${-side * closure * 21}deg`,
            transformOrigin: '24px 22px',
          }}
        >
          <circle cx={24 + side * 8} cy="8" r="5.4" />
          <path
            d={`M${24 + side * 5.5} 12.5 24 22 l${-side * 9} 19 q-1 2 -2 0 L23 21`}
            fill="currentColor"
            strokeLinejoin="round"
          />
        </g>
      ))}
      <circle cx="24" cy="22" r="2.4" stroke="none" fill={accent} />
    </svg>
  );
}

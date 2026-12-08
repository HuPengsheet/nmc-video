import {COLORS, alpha} from '../../theme';
import type {ChaosToClarityProps} from './schema';

const {accent, paper, ink, canvas} = COLORS;
const cables = [ink, alpha(ink, 0.38), accent];

// Share the same samples between the looped cable and its unknotted lane.
export function CableBed({
  straighten,
  frame,
}: {
  straighten: number;
  frame: number;
}) {
  return (
    <svg width="100%" height="100%" viewBox="0 0 1100 350">
      {cables.map((color, i) => {
        const lane = 72 + 103 * i;
        const path = Array.from({length: 311}, (_, k) => {
          const t = k / 310;
          const envelope = Math.sin(Math.PI * t);
          const base = 48 + 1004 * t;
          const wave = t * Math.PI * 8 + 1.9 * i;
          const bend = envelope * (1 - straighten);
          const x = base + 156 * Math.sin(wave) * bend;
          const y =
            lane +
            (175 -
              lane +
              112 *
                Math.sin(wave * 1.4 + 0.5 * i + 0.1 * Math.sin(frame / 20))) *
              bend;
          return (k ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
        }).join(' ');
        return (
          <g key={i} strokeLinecap="round" strokeLinejoin="round">
            <path d={path} fill="none" stroke={canvas} strokeWidth={16} />
            <path d={path} fill="none" stroke={color} strokeWidth={8} />
            <path
              d={path}
              fill="none"
              stroke={paper}
              strokeWidth={3}
              pathLength={100}
              strokeDasharray="0.6 13"
              strokeDashoffset={-frame * 0.21}
            />
            {[48, 1052].map((cx) => (
              <g key={cx}>
                <circle
                  cx={cx}
                  cy={lane}
                  r={14}
                  fill={paper}
                  stroke={color}
                  strokeWidth={5}
                />
                <circle cx={cx} cy={lane} r={5} fill={color} />
              </g>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

export function Diagram({
  type,
}: {
  type: ChaosToClarityProps['items'][number]['visualType'];
}) {
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 320 200"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {type === 'flow' && (
        <g>
          <path
            d="M54 135 H92 Q104 135 104 123 V110 Q104 100 116 100 H199 Q214 100 214 85 V77 Q214 64 227 64 H266"
            fill="none"
            stroke={ink}
            strokeWidth={7}
          />
          {[
            [52, 135],
            [160, 100],
            [268, 64],
          ].map(([x, y], i) => (
            <g key={i}>
              <rect
                x={x - 28}
                y={y - 22}
                width={56}
                height={54}
                rx={15}
                fill={alpha(ink, 0.2)}
              />
              <rect
                x={x - 28}
                y={y - 28}
                width={56}
                height={54}
                rx={15}
                fill={i === 2 ? accent : ink}
              />
              {i === 2 ? (
                <path
                  d={`M${x - 11} ${y} l8 8 15 -16`}
                  fill="none"
                  stroke={paper}
                  strokeWidth={6}
                />
              ) : (
                <circle cx={x} cy={y} r={8} fill={paper} />
              )}
            </g>
          ))}
        </g>
      )}
      {type === 'principle' && (
        <g>
          {[123, 85, 47].map((y, i) => (
            <g key={y}>
              <path
                d={`M69 ${y} l91 -30 91 30 v12 l-91 30 -91 -30 Z`}
                fill={i === 2 ? accent : ink}
              />
              <path
                d={`M69 ${y} l91 -30 91 30 -91 30 Z`}
                fill={i === 2 ? accent : paper}
                stroke={i === 2 ? accent : ink}
                strokeWidth={4}
              />
              <ellipse
                cx={160}
                cy={y}
                rx={27}
                ry={9}
                fill={i === 2 ? paper : canvas}
              />
            </g>
          ))}
        </g>
      )}
      {type === 'compare' &&
        [0, 1].map((i) => (
          <g key={i}>
            <rect
              x={27 + 140 * i}
              y={35}
              width={127}
              height={131}
              rx={14}
              fill={paper}
              stroke={i ? accent : ink}
              strokeWidth={4}
            />
            <path
              d={`M${31 + 140 * i} 60 h119`}
              stroke={i ? accent : ink}
              strokeWidth={4}
            />
            <circle cx={43 + 140 * i} cy={48} r={4} fill={i ? accent : ink} />
            {(i ? [41, 51, 72] : [29, 44, 40]).map((h, k) => (
              <rect
                key={k}
                x={46 + 140 * i + 31 * k}
                y={150 - h}
                width={22}
                height={h}
                rx={5}
                fill={i && k === 2 ? accent : ink}
              />
            ))}
          </g>
        ))}
      {type === 'metaphor' && (
        <g>
          <path
            d="M52 111 C26 70 112 49 101 107 S47 117 87 88 S139 89 138 100 H224"
            fill="none"
            stroke={ink}
            strokeWidth={9}
          />
          <path
            d="M191 87 l16 13 -16 13"
            stroke={ink}
            strokeWidth={7}
            fill="none"
          />
          <path
            d="M252 51 Q257 93 291 100 Q257 107 252 149 Q245 108 212 100 Q246 91 252 51"
            fill={accent}
          />
        </g>
      )}
    </svg>
  );
}

import {COLORS} from '../../theme';
import type {Task} from './schema';
const {ink, accent, paper, canvas} = COLORS;

export const Waveform = ({
  color = paper,
  phase = 0,
}: {
  color?: string;
  phase?: number;
}) => (
  <svg viewBox="0 0 200 64" width="100%" height="100%">
    {Array.from({length: 36}, (_, i) => {
      const h =
        4 +
        46 *
          Math.abs(
            Math.sin(i * 0.48 + phase) * Math.cos(i * 0.87 - phase * 0.2),
          );
      return (
        <rect
          key={i}
          x={2 + i * 5.5}
          y={32 - h / 2}
          width={3.5}
          height={h}
          rx={1.75}
          fill={color}
        />
      );
    })}
  </svg>
);
export const Clock = ({size = 30}: {size?: number}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
  >
    <circle cx="16" cy="16" r="12" />
    <path d="M16 7v10l6 3" strokeLinecap="round" />
  </svg>
);
export const Spark = () => (
  <svg width="24" height="24" viewBox="0 0 32 32" fill={paper}>
    <path d="M15 1q1 13 14 14-13 1-14 15Q14 17 1 15 14 14 15 1Z" />
  </svg>
);

export const TaskArt = ({icon}: {icon: Task['icon']}) => {
  const art = {
    trim: (
      <>
        <path fill={ink} d="M12 45l108-9-8 47-100 8zm121-8 72-7v47l-79 7z" />
        {Array.from({length: 29}, (_, i) => {
          const h = 6 + 22 * Math.abs(Math.sin(i * 1.23));
          return (
            <path
              key={i}
              stroke={paper}
              strokeWidth="3"
              d={`M${19 + i * 6.4} ${67 - i * 0.49 - h / 2}v${h}`}
            />
          );
        })}
        <path
          d="m132 22-22 80"
          stroke={accent}
          strokeWidth="4"
          strokeDasharray="6 5"
        />
        <path
          d="M64 114l59-55-25 41 49-9-70 29"
          fill={paper}
          stroke={ink}
          strokeLinejoin="round"
          strokeWidth="4"
        />
        <g fill={canvas} stroke={accent} strokeWidth="8">
          <ellipse cx="63" cy="118" rx="13" ry="10" />
          <ellipse cx="86" cy="129" rx="12" ry="8" />
        </g>
        <circle cx="97" cy="98" r="4" fill={ink} />
      </>
    ),
    motion: (
      <>
        <path
          d="M20 115C48 114 50 26 93 36s8 91 46 66 25-58 53-51"
          stroke={ink}
          strokeWidth="6"
          fill="none"
        />
        <path
          d="m21 101 13 14-13 14-14-14zm118-14 14 14-14 14-14-14z"
          fill={paper}
          stroke={ink}
          strokeWidth="4"
        />
        <path
          d="m92 18 19 19-19 19-19-19z"
          fill={accent}
          stroke={paper}
          strokeWidth="4"
        />
        <path
          d="m186 32 6-20m8 28 12-8"
          stroke={accent}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle cx="192" cy="51" r="7" fill={accent} />
      </>
    ),
    package: (
      <>
        <path d="m31 35 132-17 12 91-132 18z" fill={ink} />
        <rect
          x="51"
          y="42"
          width="132"
          height="84"
          rx="8"
          fill={paper}
          stroke={ink}
          strokeWidth="4"
        />
        <path d="M64 56h57v11H64zm0 21h37v5H64zm0 12h26v5H64z" fill={ink} />
        <path d="m107 109 17-25 16 15 10-10 20 20z" fill={canvas} />
        <circle cx="159" cy="74" r="7" fill={ink} />
        <path
          d="m152 14 11 6 12-3 4 10 12 5-3 11 5 11-12 6-5 11-12-2-11 6-8-10-12-2 1-12-7-9 9-9 1-12 13-1z"
          fill={accent}
          stroke={paper}
          strokeWidth="4"
        />
        <path
          d="m149 42 8 6 13-16"
          fill="none"
          stroke={paper}
          strokeWidth="4"
        />
      </>
    ),
    script: (
      <>
        <path d="m50 24 105-9 10 113-105 8z" fill={ink} />
        <rect
          x="66"
          y="24"
          width="98"
          height="109"
          rx="5"
          fill={paper}
          stroke={ink}
          strokeWidth="4"
        />
        <path
          d="M80 46h53m-53 16h69m-69 16h42m-42 17h57"
          stroke={ink}
          strokeWidth="5"
        />
        <path
          d="m114 110 8-20 50-48 13 14-51 49z"
          fill={accent}
          stroke={paper}
          strokeWidth="3"
        />
      </>
    ),
    caption: (
      <>
        <rect x="20" y="26" width="177" height="101" rx="10" fill={ink} />
        <path d="m96 42 22 14-22 14z" fill={paper} />
        <rect x="35" y="82" width="146" height="29" rx="5" fill={accent} />
        <path d="M45 96h34m8 0h54m8 0h22" stroke={paper} strokeWidth="6" />
      </>
    ),
    audio: (
      <>
        <rect x="24" y="23" width="169" height="109" rx="12" fill={ink} />
        {[65, 109, 153].map((x, i) => (
          <g key={x}>
            <path d={`M${x} 39v77`} stroke={canvas} strokeWidth="3" />
            <rect
              x={x - 13}
              y={[55, 82, 43][i]}
              width="26"
              height="16"
              rx="4"
              fill={i === 1 ? accent : paper}
            />
          </g>
        ))}
      </>
    ),
  };
  return (
    <svg viewBox="0 0 220 148" width="100%" height="100%">
      {art[icon]}
    </svg>
  );
};

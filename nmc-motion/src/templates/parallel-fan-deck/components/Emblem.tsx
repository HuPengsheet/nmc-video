import { COLORS } from '../../../theme';

const { ink, paper, accent, canvas } = COLORS;

const Gauge = () => (
  <>
    <path d="M23 140a77 77 0 1 1 154 0l-24-7a52 52 0 1 0-106 0Z" fill={ink} />
    <path
      d="M145 58a77 77 0 0 1 32 82l-24-7a52 52 0 0 0-22-55Z"
      fill={accent}
    />
    {Array.from({ length: 9 }, (_, i) => {
      const a = Math.PI * (1 - i / 8);
      return (
        <line
          key={i}
          x1={100 + 59 * Math.cos(a)}
          y1={119 - 59 * Math.sin(a)}
          x2={100 + 68 * Math.cos(a)}
          y2={119 - 68 * Math.sin(a)}
          stroke={paper}
          strokeWidth={3}
        />
      );
    })}
    <path d="m86 132 56-58-32 75Z" fill={accent} />
    <circle cx="98" cy="131" r="16" fill={ink} />
    <circle cx="98" cy="131" r="6" fill={paper} />
  </>
);

const Target = () => (
  <>
    <ellipse cx="94" cy="105" rx="66" ry="62" fill={ink} />
    {[57, 44, 30, 14].map((r, i) => (
      <circle
        key={r}
        cx="88"
        cy="99"
        r={r}
        fill={[paper, ink, paper, accent][i]}
      />
    ))}
    <path
      d="m88 99 59-57"
      stroke={ink}
      strokeWidth="10"
      strokeLinecap="round"
    />
    <path d="m132 55 1-19 23-20-1 19 19-1-22 21Z" fill={accent} />
  </>
);

const Shield = () => (
  <>
    <path d="m100 18 70 27-8 65q-5 31-62 61-57-30-62-61l-8-65Z" fill={ink} />
    <path d="m100 32 54 22-6 51q-5 24-48 50Z" fill={accent} />
    <path d="m100 32-54 22 54 45Z" fill={paper} />
    <path d="m46 54 6 51 48 50V99Z" fill={canvas} />
    <path d="m100 99 54-45-54 101Z" fill={ink} />
  </>
);

const Coins = () => (
  <>
    {[0, 1, 2].map((i) => {
      const x = 31 + i * 5;
      const y = 131 - i * 17;
      return (
        <g key={i}>
          <path
            d={`M${x} ${y}a60 19 0 0 1 120 0v11a60 19 0 0 1-120 0Z`}
            fill={ink}
          />
          <ellipse
            cx={x + 60}
            cy={y}
            rx="59"
            ry="17"
            fill={i === 2 ? accent : paper}
          />
          {[80, 90, 100].map((mark) => (
            <path
              key={mark}
              d={`M${x + mark} ${y + 17}v6`}
              stroke={paper}
              strokeWidth="2"
            />
          ))}
        </g>
      );
    })}
    <path d="m105 19 39 23-39 43-38-43Z" fill={ink} />
    <path d="m105 19 13 23H67Z" fill={accent} />
    <path d="m118 42 26 0-39 43Z" fill={paper} />
  </>
);

const Orbit = () => (
  <>
    <circle cx="100" cy="95" r="42" fill={ink} />
    <ellipse
      cx="100"
      cy="95"
      rx="84"
      ry="27"
      fill="none"
      stroke={accent}
      strokeWidth="8"
      style={{ rotate: '-29deg', transformOrigin: '100px 95px' }}
    />
    <ellipse
      cx="100"
      cy="95"
      rx="34"
      ry="75"
      fill="none"
      stroke={ink}
      strokeWidth="4"
      style={{ rotate: '-29deg', transformOrigin: '100px 95px' }}
    />
    <circle cx="166" cy="53" r="10" fill={paper} stroke={ink} strokeWidth="4" />
  </>
);

const Layers = () => (
  <>
    {[0, 1, 2].map((i) => (
      <g key={i} style={{ translate: `0px ${42 - i * 22}px` }}>
        <path d="m100 30 72 40v11l-72 41-72-41V70Z" fill={ink} />
        <path
          d="m100 30 72 40-72 40-72-40Z"
          fill={[paper, canvas, accent][i]}
        />
        {i === 2 && <path d="m100 52 32 18-32 18-32-18Z" fill={paper} />}
      </g>
    ))}
  </>
);

const emblems = [Gauge, Target, Shield, Coins, Orbit, Layers];
export const Emblem = ({ index }: { index: number }) => {
  const Shape = emblems[index];
  return (
    <svg viewBox="0 0 200 184" width="200" height="184" aria-hidden="true">
      <Shape />
    </svg>
  );
};

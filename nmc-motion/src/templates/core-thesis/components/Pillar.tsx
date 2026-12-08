import { TactileCard, popSpring } from '../../../lib/tactile';
import { COLORS } from '../../../theme';

export const Pillar = ({
  title,
  index,
  x,
  y,
  age,
}: {
  title: string;
  index: number;
  x: number;
  y: number;
  age: number;
}) => {
  const p = popSpring(age + 2, 0);
  return (
    <TactileCard sharedId={`thesis-pillar-${index}`}
      radius={22}
      rotateDeg={[-2.5, 1.8, -2, 2][index] - 9 * (1 - p)}
      scaleValue={p}
      style={{
        position: 'absolute',
        left: x,
        top: y - 54,
        width: 340,
        height: 108,
        padding: 14,
        display: 'flex',
        alignItems: 'center',
        gap: 19,
        translate: `${-45 * (1 - p)}px ${28 * (1 - p)}px`,
      }}
    >
      <svg width="78" height="78" viewBox="0 0 78 78">
        <rect
          width="78"
          height="78"
          rx="16"
          fill={index % 2 ? COLORS.accent : COLORS.ink}
        />
        {index === 0 ? (
          [0, 1, 2].map((n) => (
            <path
              key={n}
              d={`m14 ${49 - n * 10} 25-13 25 13-25 13Z`}
              fill={n === 1 ? COLORS.accent : COLORS.paper}
              stroke={COLORS.ink}
              strokeWidth="2"
            />
          ))
        ) : index === 1 ? (
          [0, 1, 2, 3].map((n) => (
            <rect
              key={n}
              x={14 + 13 * n}
              y={47 - 9 * n}
              width="9"
              height={14 + 9 * n}
              rx="3"
              fill={n === 3 ? COLORS.ink : COLORS.paper}
            />
          ))
        ) : index === 2 ? (
          <>
            <ellipse
              cx="39"
              cy="39"
              rx="28"
              ry="15"
              fill="none"
              stroke={COLORS.paper}
              strokeWidth="4"
              style={{ rotate: '-35deg', transformOrigin: 'center' }}
            />
            <circle cx="39" cy="39" r="7" fill={COLORS.accent} />
            <circle cx="60" cy="22" r="5" fill={COLORS.paper} />
          </>
        ) : (
          <path d="M17 55 36 18l10 23 14-12v26Z" fill={COLORS.paper} />
        )}
      </svg>
      <span style={{ fontSize: 34, fontWeight: 850 }}>{title}</span>
    </TactileCard>
  );
};

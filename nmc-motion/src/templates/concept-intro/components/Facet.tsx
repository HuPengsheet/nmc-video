import type { ReactNode } from 'react';
import { TactileCard, popSpring } from '../../../lib/tactile';
import { COLORS, alpha } from '../../../theme';
import { stations } from '../layout';

const Emblem = ({ index, frame }: { index: number; frame: number }) => (
  <svg
    viewBox="0 0 90 90"
    width="90"
    height="90"
    fill="none"
    stroke={COLORS.paper}
    strokeWidth="4"
    strokeLinejoin="round"
  >
    {index === 0 ? (
      <>
        <path d="m15 32 30-17 30 17-30 18Z M15 32v32l30 17 30-17V32 M45 50v31" />
        <path
          d="m28 32 17-10 16 10-16 10Z"
          fill={COLORS.accent}
          stroke="none"
        />
      </>
    ) : index === 1 ? (
      <>
        <circle cx="45" cy="45" r="31" />
        <circle cx="45" cy="45" r={15 + 3 * Math.sin(frame / 8)} opacity=".6" />
        <path d="M45 45 67 23" stroke={COLORS.accent} />
        <circle cx="62" cy="29" r="6" fill={COLORS.accent} stroke="none" />
      </>
    ) : index === 2 ? (
      <>
        <path
          d="M21 45a26 26 0 0 1 39-30 M31 44a16 16 0 0 1 23-18"
          stroke={COLORS.accent}
        />
        <path d="m41 36 35 18-15 6-7 15Z" fill={COLORS.paper} />
      </>
    ) : (
      <>
        <rect x="15" y="16" width="42" height="42" rx="8" />
        <rect
          x="36"
          y="36"
          width="39"
          height="39"
          rx="8"
          fill={COLORS.accent}
        />
      </>
    )}
  </svg>
);

export const Facet = ({
  index,
  title,
  frame,
  start,
  leave,
  cleanLabels,
  emblem,
}: {
  index: number;
  title: string;
  frame: number;
  start: number;
  leave: number;
  cleanLabels?: boolean;
  emblem?: ReactNode;
}) => {
  const p = popSpring(frame, start);
  const light =
    Math.min(1, popSpring(frame, start + 8)) *
    (1 - Math.min(1, popSpring(frame, leave)));
  const { x, y, tilt } = stations[index];
  const drift = Math.sin(frame / 23 + index) * 2;
  return (
    <TactileCard
      scaleValue={p}
      rotateDeg={tilt - 12 * (1 - p)}
      style={{
        position: 'absolute',
        left: x * p - 170,
        top: y * p - 77 - 72 * Math.sin(Math.PI * p) + drift,
        width: 340,
        height: 154,
        display: 'flex',
        alignItems: 'center',
        gap: 20,
        padding: 18,
        border: `3px solid ${alpha(COLORS.accent, light)}`,
      }}
    >
      <div
        style={{
          background: COLORS.ink,
          borderRadius: 20,
          width: 100,
          height: 104,
          display: 'grid',
          placeItems: 'center',
        }}
      >
        {emblem ?? <Emblem index={index} frame={frame} />}
      </div>
      <div>
        {!cleanLabels && <div
          style={{
            fontSize: 17,
            fontWeight: 750,
            letterSpacing: 2,
            opacity: 0.56,
          }}
        >
          0{index + 1} / FACET
        </div>}
        <div style={{ fontSize: 34, fontWeight: 850, marginTop: 6 }}>
          {title}
        </div>
      </div>
      <i
        style={{
          position: 'absolute',
          right: 17,
          top: 15,
          width: 10,
          height: 10,
          borderRadius: 8,
          background: COLORS.accent,
          opacity: 0.32 + 0.68 * light,
        }}
      />
    </TactileCard>
  );
};

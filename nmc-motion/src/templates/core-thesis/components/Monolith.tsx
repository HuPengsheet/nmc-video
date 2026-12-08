import {
  StickerTag,
  TactileCard,
  popSpring,
  SHADOW_TILE,
} from '../../../lib/tactile';
import { COLORS, alpha } from '../../../theme';

export const Monolith = ({
  text,
  size,
  age,
}: {
  text: string;
  size: number;
  age: number;
}) => {
  const p = popSpring(age, 0);
  return (
    <TactileCard sharedId="thesis-hero-card"
      variant="ink"
      radius={37}
      rotateDeg={1.2 + 6 * (1 - p)}
      scaleValue={p}
      style={{
        position: 'absolute',
        left: -75,
        top: -169,
        width: 680,
        height: 338,
        borderWidth: 9,
        boxShadow: SHADOW_TILE,
        padding: '40px 42px',
        display: 'flex',
        alignItems: 'center',
        translate: `${75 * (1 - p)}px 0`,
      }}
    >
      <StickerTag
        fontSize={28}
        rotateDeg={-6}
        scaleValue={popSpring(age, 4)}
        style={{ position: 'absolute', left: 28, top: -37 }}
      >
        核心观点
      </StickerTag>
      <div
        style={{
          fontSize: size,
          fontWeight: 850,
          letterSpacing: '-.02em',
          whiteSpace: 'pre-wrap',
          overflowWrap: 'anywhere',
          width: 525,
          lineHeight: 1.32,
        }}
      >
        {text}
      </div>
      <svg
        width="92"
        height="84"
        viewBox="0 0 92 84"
        style={{
          position: 'absolute',
          right: 17,
          bottom: 14,
          rotate: `${3 * Math.sin(age / 25)}deg`,
        }}
      >
        {[0, 1, 2].map((n) => (
          <path
            key={n}
            d={`m8 ${51 - n * 11} 38-21 38 21-38 21Z`}
            fill={n === 2 ? COLORS.accent : COLORS.ink}
            stroke={alpha(COLORS.paper, 0.64)}
            strokeWidth="2"
          />
        ))}
      </svg>
    </TactileCard>
  );
};

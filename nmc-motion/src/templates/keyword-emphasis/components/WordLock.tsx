import { StickerTag, popSpring } from '../../../lib/tactile';
import { COLORS } from '../../../theme';

export const WordLock = ({
  word,
  suffix,
  frame,
  beat,
}: {
  word: string;
  suffix?: string;
  frame: number;
  beat: number;
}) => {
  const hit = popSpring(frame, beat);
  return (
    <div
      style={{
        position: 'absolute',
        left: -480,
        top: 50,
        display: 'flex',
        alignItems: 'center',
        gap: 26,
      }}
    >
      <div
        style={{
          position: 'relative',
          translate: `${-80 * (1 - hit)}px ${75 * (1 - hit)}px`,
          rotate: `${-3 - 13 * (1 - hit)}deg`,
          scale: 0.4 + 0.6 * hit,
          opacity: Math.min(1, hit * 4),
        }}
      >
        <StickerTag
          rotateDeg={0}
          fontSize={68}
          style={{ padding: '21px 44px', borderWidth: 8, borderRadius: 26 }}
        >
          {word}
        </StickerTag>
        {[0, 1, 2].map((i) => (
          <i
            key={i}
            style={{
              position: 'absolute',
              right: -14 - i * 10,
              top: -27 + i * 12,
              height: 18 - i * 2,
              width: 6,
              borderRadius: 4,
              background: COLORS.accent,
              rotate: `${22 + i * 22}deg`,
              scale: popSpring(frame, beat + 3 + i),
            }}
          />
        ))}
      </div>
      {suffix && (
        <StickerTag
          variant="paper"
          fontSize={Math.min(38, 350 / Array.from(suffix).length)}
          rotateDeg={2.3}
          scaleValue={popSpring(frame, beat + 9)}
        >
          {suffix}
        </StickerTag>
      )}
    </div>
  );
};

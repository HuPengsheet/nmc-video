import { useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_STACK, alpha } from '../../../theme';
import { popSpring, SHADOW_CARD, StickerTag } from '../../../lib/tactile';
import { sampleTrack } from '../../../lib/camera';
import { CARD_WIDTH, CARD_HEIGHT, cardPose } from '../layout';
import { Emblem } from './Emblem';

type CardProps = {
  index: number;
  count: number;
  title: string;
  fanAt: number;
  start: number;
  end: number;
  outro: number;
};

export const DeckCard = ({
  index,
  count,
  title,
  fanAt,
  start,
  end,
  outro,
}: CardProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pose = cardPose(index, count);
  const drop = popSpring(frame, count - index, fps);
  const fan = popSpring(frame, fanAt + index * 0.65, fps);
  const release = sampleTrack(frame, [
    { at: end - 9, value: 1 },
    { at: end, value: 0 },
  ]);
  const lift = popSpring(frame, start, fps) * release;
  const selected = lift > 0.18;
  const hero = frame >= outro && index % 2 === 0;
  const accent = selected || hero ? COLORS.accent : COLORS.ink;
  const id = String(index + 1).padStart(2, '0');
  const stackAngle = index % 2 === 0 ? -2 : 2;
  const angle = (stackAngle * (1 - fan) + pose.angle * fan) * (1 - lift * 0.93);
  const x = pose.x * fan + (index - (count - 1) / 2) * 8 * (1 - fan);
  const y = pose.y * fan + index * 3 * (1 - fan) - (1 - drop) * 250 - 64 * lift;
  const titleSize = Math.min(46, 226 / Math.max(1, Array.from(title).length));

  return (
    <article
      style={{
        position: 'absolute',
        left: -CARD_WIDTH / 2,
        top: -CARD_HEIGHT / 2,
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        boxSizing: 'border-box',
        borderRadius: 32,
        fontFamily: FONT_STACK,
        backgroundColor: selected ? COLORS.ink : COLORS.paper,
        color: selected ? COLORS.paper : COLORS.ink,
        border: `5px solid ${selected ? COLORS.accent : COLORS.paper}`,
        boxShadow: selected
          ? `${SHADOW_CARD}, 0 8px 26px ${alpha(COLORS.accent, 0.2)}`
          : SHADOW_CARD,
        translate: `${x}px ${y}px`,
        scale: pose.scale * (0.9 + drop * 0.1) * (1 + lift * 0.09),
        rotate: `${angle}deg`,
        zIndex: selected ? 20 : count - index,
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 21,
          left: 25,
          display: 'flex',
          gap: 10,
          alignItems: 'center',
          fontWeight: 750,
          fontSize: 21,
        }}
      >
        {id}
        <span
          style={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            backgroundColor: COLORS.accent,
          }}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          top: 64,
          left: 23,
          right: 23,
          height: 201,
          borderRadius: 19,
          backgroundColor: COLORS.canvas,
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <Emblem index={index} />
      </div>
      <div
        style={{
          position: 'absolute',
          top: 277,
          left: 27,
          right: 24,
          height: 76,
          display: 'flex',
          alignItems: 'center',
          fontWeight: 850,
          lineHeight: 1.08,
          fontSize: titleSize,
          whiteSpace: 'pre',
        }}
      >
        {title}
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 27,
          left: 27,
          width: hero ? 74 : 47,
          height: 7,
          borderRadius: 8,
          backgroundColor: accent,
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: 26,
          bottom: 26,
          display: 'flex',
          gap: 4,
        }}
      >
        {Array.from({ length: count }, (_, i) => (
          <span
            key={i}
            style={{
              width: 5,
              height: 12,
              borderRadius: 2,
              backgroundColor:
                i === index
                  ? COLORS.accent
                  : alpha(selected ? COLORS.paper : COLORS.ink, 0.19),
            }}
          />
        ))}
      </div>
      {selected && (
        <StickerTag
          fontSize={24}
          rotateDeg={8}
          scaleValue={lift}
          style={{ position: 'absolute', right: -17, top: -19 }}
        >
          {id}
        </StickerTag>
      )}
    </article>
  );
};

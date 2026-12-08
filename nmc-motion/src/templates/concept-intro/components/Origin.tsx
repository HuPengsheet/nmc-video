import { SharedElement } from '../../../lib/SharedElements';
import { AppTile, StickerTag, popSpring } from '../../../lib/tactile';
import { COLORS, FONT_STACK } from '../../../theme';

export const Origin = ({ term, frame }: { term: string; frame: number }) => {
  const p = popSpring(frame + 3, 0);
  return (
    <SharedElement id="concept-origin-badge"
      style={{
        position: 'absolute',
        left: -110,
        top: -162,
        width: 220,
        textAlign: 'center',
        translate: `0 ${-150 * (1 - p) + Math.sin(frame / 20) * 2}px`,
        rotate: `${-9 * (1 - p)}deg`,
        scale: p,
      }}
    >
      <AppTile size={220} badge="01">
        <svg
          width="130"
          height="136"
          viewBox="0 0 130 136"
          fill="none"
          strokeLinejoin="round"
        >
          <path d="M65 18 118 47 65 78 12 47Z" fill={COLORS.paper} />
          <path d="m12 51 50 29v52L12 103Z" fill={COLORS.canvas} />
          <path d="m69 80 49-29v52l-49 29Z" fill={COLORS.accent} />
          <path d="m65 35 21 12-21 12-21-12Z" fill={COLORS.ink} />
          <path d="m25 74 22 13v19L25 93Z" fill={COLORS.ink} />
          <circle cx="94" cy="90" r="7" fill={COLORS.paper} />
        </svg>
      </AppTile>
      <StickerTag
        fontSize={24}
        rotateDeg={8}
        scaleValue={popSpring(frame, 13)}
        style={{ position: 'absolute', right: -66, top: -22 }}
      >
        概念
      </StickerTag>
      <div
        style={{
          fontFamily: FONT_STACK,
          color: COLORS.ink,
          fontSize: Math.min(52, 520 / Array.from(term).length),
          width: 540,
          marginLeft: -160,
          marginTop: 14,
          fontWeight: 900,
          overflowWrap: 'anywhere',
        }}
      >
        {term}
      </div>
    </SharedElement>
  );
};

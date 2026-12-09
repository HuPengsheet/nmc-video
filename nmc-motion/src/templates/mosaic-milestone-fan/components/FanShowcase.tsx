import { Interactive, useCurrentFrame, useVideoConfig } from 'remotion';
import { alpha } from '../../../lib/color';
import { popSpring, StickerTag, TactileCard } from '../../../styles/tactile-canvas/tactile';
import { COLORS, FONT_STACK, MONO_FONT_STACK, SHADOWS } from '../../../styles/tactile-canvas/theme';
import { CENTER } from '../layout';
import type { ShowcaseCard } from '../schema';
import { progress } from '../timeline';
import { CardMotif } from './CardMotif';

const CARD_WIDTH = 254;
const CARD_HEIGHT = 402;

const FanCard = ({ card, seconds, x, y, rotate, scale, opacity, contents, layer }: {
  card: ShowcaseCard; seconds: number; x: number; y: number; rotate: number;
  scale: number; opacity: number; contents: number; layer: number;
}) => {
  const foreground = card.variant === 'paper' ? COLORS.ink : COLORS.paper;
  const highlight = card.variant === 'accent' ? COLORS.ink : COLORS.accent;

  return (
    <TactileCard variant={card.variant === 'paper' ? 'paper' : 'ink'} radius={27} rotateDeg={rotate} scaleValue={scale} opacity={opacity}
      style={{
        position: 'absolute', left: x - CARD_WIDTH / 2, top: y - CARD_HEIGHT / 2, width: CARD_WIDTH, height: CARD_HEIGHT,
        color: foreground, backgroundColor: COLORS[card.variant], border: `7px solid ${COLORS.paper}`, boxShadow: SHADOWS.tile,
        zIndex: layer, overflow: 'hidden',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', flexDirection: 'column', opacity: contents }}>
        <div style={{
          marginTop: 19, padding: '4px 10px', border: `1px solid ${alpha(foreground, 0.23)}`, borderRadius: 10,
          display: 'flex', alignItems: 'center', gap: 6, color: foreground, fontSize: 14, fontWeight: 730, fontFamily: MONO_FONT_STACK,
        }}>
          <span style={{ width: 5, height: 5, borderRadius: 4, backgroundColor: highlight }} />{card.code}
        </div>
        <div style={{
          display: 'grid', placeItems: 'center', textAlign: 'center', width: 172, minHeight: 66, lineHeight: 1.1,
          fontSize: card.title.length > 7 ? 23 : 30, fontWeight: 840, letterSpacing: '-0.04em', overflowWrap: 'anywhere',
        }}>{card.title}</div>
        <div style={{ width: 170, height: 190 }}>
          <CardMotif motif={card.motif} variant={card.variant} seconds={seconds} />
        </div>
        <div style={{
          borderRadius: 16, padding: '5px 12px', marginTop: 18,
          color: card.variant === 'accent' ? COLORS.ink : foreground,
          backgroundColor: card.variant === 'accent' ? COLORS.paper : alpha(foreground, 0.11),
          fontSize: Math.min(16, 148 / card.tag.length), fontWeight: 750, maxWidth: 170, whiteSpace: 'nowrap',
        }}>{card.tag}</div>
      </div>
    </TactileCard>
  );
};

type ShowcaseProps = { headline: string; badge: string; cards: ShowcaseCard[] };

export const FanShowcase = ({ headline, badge, cards }: ShowcaseProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const elapsed = frame / fps;
  const midpoint = (cards.length - 1) / 2;
  const focalIndex = Math.round(midpoint + 0.5);
  const badgePop = popSpring(frame, 0.16 * fps, fps);
  const cruise = progress(frame, 0.90 * fps, 1.75 * fps);
  const radius = 2080;
  const rolling = Math.sin((elapsed - 0.85) * 1.78) * 0.008 * cruise;

  return (
    <>
      <Interactive.Div name="展卡标题" style={{
        position: 'absolute', top: 136, left: 80, right: 80, textAlign: 'center',
        color: COLORS.ink, fontFamily: FONT_STACK, fontSize: 59, fontWeight: 850,
        letterSpacing: '-0.035em', lineHeight: 1.12,
        opacity: progress(frame, 0, 0.23 * fps),
        translate: `0 ${18 * (1 - progress(frame, 0, 0.30 * fps))}px`,
        zIndex: 10,
      }}>{headline}</Interactive.Div>
      <div style={{ position: 'absolute', top: 220, left: 0, right: 0, display: 'flex', justifyContent: 'center', zIndex: 10 }}>
        <StickerTag fontSize={25} rotateDeg={-1.8 - (1 - badgePop) * 4.2} scaleValue={0.78 + 0.22 * badgePop}
          opacity={Math.min(1, badgePop * 1.6)}>{badge}</StickerTag>
      </div>
      {cards.map((card, index) => {
        const offset = index - midpoint;
        const edge = Math.abs(offset) / midpoint;
        const angle = offset / midpoint * 0.325 * (cards.length === 5 ? 0.88 : 1);
        const delay = (0.18 + 0.12 * Math.abs(offset) + 0.024 * index) * fps;
        const enter = popSpring(frame, delay, fps);
        if (enter === 0) return null;

        const focal = index === focalIndex;
        const travelAngle = angle * (0.68 + 0.32 * Math.min(enter, 1.04)) + rolling;
        const lift = focal ? 22 + 6 * Math.sin(elapsed * 2.4) * cruise : 0;
        const x = CENTER.x + radius * Math.sin(travelAngle);
        const y = 537 + radius * (1 - Math.cos(travelAngle)) + (1 - enter) * (158 + 32 * edge) - lift * enter;
        const rotate = travelAngle * 180 / Math.PI + Math.sign(offset) * (1 - enter) * 9;
        const scale = (0.55 + 0.45 * enter) * (1 - 0.075 * edge + (focal ? 0.035 : 0));

        return <FanCard key={index} card={card} seconds={elapsed + index * 0.31} x={x} y={y} rotate={rotate}
          scale={scale} opacity={progress(enter, 0, 0.46)} contents={progress(enter, 0.50, 0.88)}
          layer={focal ? 9 : 7 - Math.round(edge * 4)} />;
      })}
    </>
  );
};

import { interpolate, useCurrentFrame } from 'remotion';
import { AppTile, popSpring } from '../../../lib/tactile';
import { COLORS, FONT_STACK, alpha } from '../../../theme';
import { PITCH, SIZE } from '../layout';
import { StickerProp } from './StickerProp';

type Props = { index: number; title: string; start: number; wideAt: number };

export const ParallelTile = ({ index, title, start, wideAt }: Props) => {
  const frame = useCurrentFrame();
  if (frame < start) return null;
  const pop = popSpring(frame, start);
  const label = String(index + 1).padStart(2, '0');
  const length = Math.max(1, [...title].length);
  const fontSize = [116, 86, 64, 52][length - 1] ?? 210 / length;
  const reveal = index === 0 ? interpolate(frame, [wideAt + 9, wideAt + 15], [0, 100],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;
  return (
    <div style={{ position: 'absolute', left: index * PITCH - SIZE / 2, top: -SIZE / 2,
      width: SIZE, scale: pop, rotate: `${-7 * (1 - pop)}deg`, fontFamily: FONT_STACK }}>
      <StickerProp index={index} age={frame - start} />
      <AppTile size={SIZE} style={{ borderRadius: 40, borderWidth: 12, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundColor: COLORS.accent,
          clipPath: `inset(0 ${100 - reveal}% 0 0)` }} />
        <span style={{ position: 'absolute', left: 15, top: 10, fontSize: 24,
          color: alpha(COLORS.paper, 0.52), lineHeight: 1 }}>{label}</span>
        <span style={{ position: 'relative', fontSize, lineHeight: 1, whiteSpace: 'nowrap' }}>{title}</span>
      </AppTile>
      <div style={{ marginTop: 17, textAlign: 'center', fontWeight: 700, fontSize: 17,
        color: COLORS.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        <span style={{ letterSpacing: 3, color: alpha(COLORS.ink, 0.55) }}>{label} · </span>{title}
      </div>
    </div>
  );
};

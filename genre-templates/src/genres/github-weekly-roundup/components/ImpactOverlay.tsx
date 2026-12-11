import { useCurrentFrame, useVideoConfig } from 'remotion';
import { alpha } from '../engine/color';
import { clamp01, enter } from '../engine/springs';
import { COLORS } from '../styles/tactile-canvas/tokens';
import { StickerTag } from '../styles/tactile-canvas/primitives';

export const ImpactOverlay = ({ before, accent, after, start, end }: {
  before: string; accent: string; after?: string; start: number; end: number;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < start || frame >= end) return null;
  const open = enter(frame, start, fps);
  const fade = clamp01((end - frame) / 12) * clamp01(open * 1.5);
  return (
    <div style={{
      position: 'absolute', left: 170, top: 236, width: 1580, height: 505,
      borderRadius: 54, display: 'grid', placeItems: 'center', zIndex: 2, opacity: fade,
      background: alpha(COLORS.canvas, 0.42), backdropFilter: 'blur(9px)',
    }}>
      <StickerTag variant="paper" fontSize={107} rotateDeg={-2} style={{scale: 0.73 + open * 0.27}}>
        {before}<span style={{color: COLORS.accent}}>{accent}</span>{after}
      </StickerTag>
    </div>
  );
};

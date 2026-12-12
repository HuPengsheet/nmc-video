import type { Caption } from '@remotion/captions';
import { useCurrentFrame } from 'remotion';
import { alpha, COLORS, FONT_STACK, VIDEO } from '../../theme';
import captions from './captions.json';

export const CAPTION_HEIGHT = 94;

const cues = (captions satisfies Caption[]).map(({ startMs, endMs, text }, index) => ({
  from: Math.round(startMs * VIDEO.fps / 1000),
  until: Math.round(endMs * VIDEO.fps / 1000),
  text,
  index,
}));

export function CaptionBand({ wording }: { wording?: Readonly<Record<number, string>> } = {}) {
  const frame = useCurrentFrame();
  const cue = cues.find(({ from, until }) => frame >= from && frame < until);
  return (
    <div style={{
      position: 'absolute', inset: `${VIDEO.height - CAPTION_HEIGHT}px 0 0 0`, height: CAPTION_HEIGHT,
      boxSizing: 'border-box', display: 'grid', placeItems: 'center',
      background: COLORS.ink, borderTop: `2px solid ${alpha(COLORS.paper, 0.14)}`,
      color: COLORS.paper, fontFamily: FONT_STACK, fontSize: 34, fontWeight: 750,
      whiteSpace: 'nowrap', lineHeight: 1.25,
    }}>
      {cue && (wording?.[cue.index] ?? cue.text)}
    </div>
  );
}

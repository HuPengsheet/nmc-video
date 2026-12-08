import { useCurrentFrame } from 'remotion';
import { AppTile, popSpring, StickerTag } from '../../../lib/tactile';
import { INTRO_X } from '../layout';

export const Headline = ({ text, count }: { text: string; count: number }) => {
  const frame = useCurrentFrame();
  const lines = text.split(/\r?\n/);
  const fontSize = Math.min(90, 860 / Math.max(1, ...lines.map(line => [...line].length)), 360 / lines.length);
  return (
    <div style={{ position: 'absolute', left: INTRO_X, top: 0, translate: '-50% -50%',
      display: 'flex', alignItems: 'flex-end', gap: 22 }}>
      <div style={{ display: 'grid', justifyItems: 'start', gap: 12 }}>
        {lines.map((line, i) => (
          <StickerTag key={i} variant={i % 2 ? 'ink' : 'paper'} fontSize={fontSize}
            rotateDeg={i % 2 ? 2 : -4} scaleValue={popSpring(frame + 2, Math.min(i * 5, 14))}
            style={{ marginLeft: i % 2 ? 48 : 0 }}>
            {line}
          </StickerTag>
        ))}
      </div>
      <AppTile size={164} variant="accent" rotateDeg={-7} scaleValue={popSpring(frame, 9)}
        style={{ fontSize: 96, marginBottom: -18 }}>{count}</AppTile>
    </div>
  );
};

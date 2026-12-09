import { useCurrentFrame, useVideoConfig } from 'remotion';
import { popSpring, StickerTag } from '../../../styles/tactile-canvas/tactile';
import { COLORS } from '../../../styles/tactile-canvas/theme';
import { progress } from '../timeline';

export const MilestoneCaption = ({ text, top, exitAt }: { text: string; top: number; exitAt: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrance = popSpring(frame, 0, fps);
  const exit = progress(frame, exitAt, exitAt + 0.27 * fps);
  const parts = text.split(/\s*·\s*/);
  const dot = <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: COLORS.accent }} />;

  return (
    <div style={{ position: 'absolute', top, width: '100%', display: 'flex', justifyContent: 'center' }}>
      <StickerTag variant="paper" rotateDeg={0} fontSize={28}
        scaleValue={0.87 + 0.13 * entrance - 0.08 * exit}
        opacity={Math.min(1, entrance * 1.8) * (1 - exit)}
        style={{ gap: 15, borderRadius: 18, padding: '11px 22px', translate: `0 ${(1 - entrance) * 16 - 7 * exit}px` }}
      >
        {parts.length === 1 ? dot : null}
        {parts.map((part, index) => <span key={index} style={{ display: 'inline-flex', alignItems: 'center', gap: 15 }}>{index > 0 ? dot : null}{part}</span>)}
      </StickerTag>
    </div>
  );
};

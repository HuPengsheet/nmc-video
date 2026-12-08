import { useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_STACK } from '../../theme';
import { Stage } from '../../lib/Stage';
import { sampleCamera, travelRoll } from '../../lib/camera';
import { popSpring, StickerTag } from '../../lib/tactile';
import { DeckCard } from './components/DeckCard';
import { cardPose } from './layout';
import { ParallelFanDeckProps } from './schema';
import { buildTimeline } from './timeline';

export const ParallelFanDeck = ({ headline, items }: ParallelFanDeckProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const count = items.length;
  const { fan, open, cues, outro } = buildTimeline(count);
  const wideZoom = 1 - Math.max(0, count - 4) * 0.035;
  const camera = sampleCamera(frame, [
    { at: 0, focusX: 0, focusY: -25, zoom: 1.06 },
    { at: fan, focusX: 0, focusY: -25, zoom: 1.06 },
    { at: open, focusX: 0, focusY: -25, zoom: wideZoom },
    ...items.map((_, i) => ({
      at: cues[i] + 10,
      focusX: cardPose(i, count).x * 0.045,
      focusY: -28,
      zoom: wideZoom * 1.03,
    })),
    { at: outro + 17, focusX: 0, focusY: -25, zoom: wideZoom * 0.985 },
  ]);
  return (
    <>
      <Stage
        camera={camera}
        roll={travelRoll(frame, [{ start: fan, end: open }], 0.6)}
        grid={30}
        gridAlpha={0.075}
      >
        {items.map(({ title }, index) => (
          <DeckCard
            key={index}
            {...{ index, count, title, outro }}
            fanAt={fan}
            start={cues[index]}
            end={cues[index + 1]}
          />
        ))}
      </Stage>
      <div
        style={{
          position: 'absolute',
          left: 110,
          top: 83,
          display: 'flex',
          alignItems: 'flex-start',
          gap: 16,
          color: COLORS.ink,
          fontFamily: FONT_STACK,
          fontSize: 48,
          fontWeight: 830,
          lineHeight: 1.13,
          whiteSpace: 'pre-line',
        }}
      >
        {headline}
        <StickerTag
          fontSize={23}
          rotateDeg={-8}
          scaleValue={popSpring(frame, 4, fps)}
        >
          {count}
        </StickerTag>
      </div>
    </>
  );
};

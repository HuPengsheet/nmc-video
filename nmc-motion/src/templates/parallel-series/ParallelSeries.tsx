import { useCurrentFrame } from 'remotion';
import { Stage } from '../../lib/Stage';
import { sampleCamera, travelRoll } from '../../lib/camera';
import { ParallelSeriesProps } from './schema';
import { Headline } from './components/Headline';
import { ParallelTile } from './components/ParallelTile';
import { buildTimeline } from './timeline';

export const ParallelSeries = ({ headline, items }: ParallelSeriesProps) => {
  const frame = useCurrentFrame();
  const { shots, travels, cues, wideAt } = buildTimeline(items.length);
  return (
    <Stage camera={sampleCamera(frame, shots)} roll={travelRoll(frame, travels, 1.5)} grid={24} gridAlpha={0.09}>
      <Headline text={headline} count={items.length} />
      {items.map(({ title }, i) => (
        <ParallelTile key={i} index={i} title={title} start={cues[i]} wideAt={wideAt} />
      ))}
    </Stage>
  );
};

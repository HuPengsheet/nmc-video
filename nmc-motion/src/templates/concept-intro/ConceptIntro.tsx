import { useCurrentFrame } from 'remotion';
import { Stage } from '../../lib/Stage';
import { sampleCamera, travelRoll } from '../../lib/camera';
import { popSpring } from '../../lib/tactile';
import { Origin } from './components/Origin';
import { Facet } from './components/Facet';
import { ConceptIntroProps } from './schema';
import { buildTimeline } from './timeline';

export const ConceptIntro = (props: ConceptIntroProps) => {
  const frame = useCurrentFrame();
  const { shots, cues, travels } = buildTimeline(props);
  const camera = sampleCamera(frame, shots);
  camera.zoom += 0.1 * (1 - popSpring(frame + 2, 0));
  return (
    <Stage
      camera={camera}
      roll={travelRoll(frame, travels, 0.75)}
      grid={34}
      gridAlpha={0.13}
    >
      {props.facets.map(({ title }, i) => (
        <Facet key={i} title={title} index={i} frame={frame} {...cues[i]} />
      ))}
      <Origin term={props.concept} frame={frame} />
    </Stage>
  );
};

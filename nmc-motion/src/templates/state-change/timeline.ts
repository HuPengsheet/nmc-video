import { sampleTrack } from '../../lib/camera';
import type { StateChangeProps } from './schema';

export const buildTimeline = ({states}: StateChangeProps) => {
  const cues = states.map((_, i) => ({ arrive: 12 + i * 62, leave: 56 + i * 62 }));
  const outro = cues[cues.length - 1].leave + 8;
  return { cues, outro, duration: outro + 65 };
};

export const tokenPhase = (frame: number, timeline: ReturnType<typeof buildTimeline>) =>
  sampleTrack(frame, timeline.cues.flatMap(({arrive, leave}, i) => [
    {at: arrive, value: i}, {at: leave, value: i},
  ]));

export const totalFrames = (props: StateChangeProps) => buildTimeline(props).duration;

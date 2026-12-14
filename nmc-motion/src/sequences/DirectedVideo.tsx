import { Sequence, useCurrentFrame } from 'remotion';
import { Editing } from '../scenes/Editing';
import { Prompt } from '../scenes/Prompt';
import { StyleProvider } from '../styles/context';
import { DEFAULT_STYLE_ID } from '../styles/types';
import { direct, type Shot } from '../timeline/direct';

export type VideoProps = { shots: Shot[]; style?: string };

export function DirectedVideo({ shots, style }: VideoProps) {
  const frame = useCurrentFrame();
  const { groups } = direct(shots, style);
  return (
    <StyleProvider style={DEFAULT_STYLE_ID}>
      {groups.map(({ id, scene, start, end, beats }) => {
        const Scene = scene === 'editing' ? Editing : Prompt;
        return (
          <Sequence key={id} name={id} from={start} durationInFrames={end - start}>
            <Scene frame={frame} beats={beats} />
          </Sequence>
        );
      })}
    </StyleProvider>
  );
}

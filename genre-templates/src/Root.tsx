import { Composition } from 'remotion';
import { GithubProjectIntro } from './genres/github-project-intro/GithubProjectIntro';
import { VIDEO } from './genres/github-project-intro/engine/video';
import {
  githubProjectIntroDefaults,
  githubProjectIntroSchema,
} from './genres/github-project-intro/schema';
import { TOTAL_FRAMES } from './genres/github-project-intro/timeline';

export const RemotionRoot = () => (
  <Composition
    id="GithubProjectIntro"
    component={GithubProjectIntro}
    schema={githubProjectIntroSchema}
    defaultProps={githubProjectIntroDefaults}
    width={VIDEO.width}
    height={VIDEO.height}
    fps={VIDEO.fps}
    durationInFrames={TOTAL_FRAMES}
  />
);

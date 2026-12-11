import { Composition } from 'remotion';
import { GithubProjectIntro } from './genres/github-project-intro/GithubProjectIntro';
import { VIDEO } from './genres/github-project-intro/engine/video';
import {
  githubProjectIntroDefaults,
  githubProjectIntroSchema,
} from './genres/github-project-intro/schema';
import { TOTAL_FRAMES as INTRO_FRAMES } from './genres/github-project-intro/timeline';
import { GithubWeeklyRoundup } from './genres/github-weekly-roundup/GithubWeeklyRoundup';
import { TOTAL_FRAMES } from './genres/github-weekly-roundup/timeline';
import { GithubWeeklyRoundupW51 } from './genres/github-weekly-roundup/episodes/2026-w51/GithubWeeklyRoundupW51';
import { W51_TOTAL_FRAMES } from './genres/github-weekly-roundup/episodes/2026-w51/timeline';

export const RemotionRoot = () => (
  <>
    <Composition
      id="GithubProjectIntro"
      component={GithubProjectIntro}
      schema={githubProjectIntroSchema}
      defaultProps={githubProjectIntroDefaults}
      width={VIDEO.width}
      height={VIDEO.height}
      fps={VIDEO.fps}
      durationInFrames={INTRO_FRAMES}
    />
    <Composition
      id="GithubWeeklyRoundup"
      component={GithubWeeklyRoundup}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={TOTAL_FRAMES}
    />
    <Composition
      id="GithubWeeklyRoundupW51"
      component={GithubWeeklyRoundupW51}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={W51_TOTAL_FRAMES}
    />
  </>
);

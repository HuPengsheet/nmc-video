import { Composition, Still } from 'remotion';
import { GithubProjectIntro } from './genres/github-project-intro/GithubProjectIntro';
import { VIDEO } from './genres/github-project-intro/engine/video';
import {
  githubProjectIntroDefaults,
  githubProjectIntroSchema,
} from './genres/github-project-intro/schema';
import {
  buildTimeline as buildIntroTimeline,
  TOTAL_FRAMES as INTRO_FRAMES,
} from './genres/github-project-intro/timeline';
import { GithubWeeklyRoundup } from './genres/github-weekly-roundup/GithubWeeklyRoundup';
import {
  githubWeeklyRoundupDefaults,
  githubWeeklyRoundupSchema,
} from './genres/github-weekly-roundup/schema';
import {
  buildTimeline as buildWeeklyTimeline,
  TOTAL_FRAMES as WEEKLY_FRAMES,
} from './genres/github-weekly-roundup/timeline';
import { TechExplainer, TechExplainerCover } from './genres/tech-explainer/TechExplainer';
import { defaults, techExplainerSchema } from './genres/tech-explainer/schema';
import { duration, TOTAL_FRAMES as TECH_FRAMES } from './genres/tech-explainer/timeline';
import { VIDEO as TECH_VIDEO } from './genres/tech-explainer/engine/video';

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
      calculateMetadata={({ props }) => ({
        durationInFrames: buildIntroTimeline(
          githubProjectIntroSchema.parse(props).sceneFrames,
        ).totalFrames,
      })}
    />
    <Composition
      id="GithubWeeklyRoundup"
      component={GithubWeeklyRoundup}
      schema={githubWeeklyRoundupSchema}
      defaultProps={githubWeeklyRoundupDefaults}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={WEEKLY_FRAMES}
      calculateMetadata={({ props }) => {
        const parsed = githubWeeklyRoundupSchema.parse(props);
        return {props: parsed, durationInFrames: buildWeeklyTimeline(parsed).totalFrames};
      }}
    />
    <Composition
      id="TechExplainer"
      component={TechExplainer}
      {...TECH_VIDEO}
      schema={techExplainerSchema}
      defaultProps={defaults}
      durationInFrames={TECH_FRAMES}
      calculateMetadata={({ props }) => ({
        durationInFrames: duration(techExplainerSchema.parse(props)),
      })}
    />
    <Still
      id="TechExplainerCover"
      component={TechExplainerCover}
      width={TECH_VIDEO.width}
      height={TECH_VIDEO.height}
      schema={techExplainerSchema}
      defaultProps={defaults}
    />
  </>
);

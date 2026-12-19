import { AbsoluteFill, Sequence } from 'remotion';
import { Chrome } from './components/Chrome';
import { SceneStage } from './components/SceneStage';
import { AgentsScene } from './scenes/Agents';
import { CtaScene } from './scenes/Cta';
import { HookScene } from './scenes/Hook';
import { InstallScene } from './scenes/Install';
import { KernelScene } from './scenes/Kernel';
import { PositioningScene } from './scenes/Positioning';
import { StatsScene } from './scenes/Stats';
import { TiersScene } from './scenes/Tiers';
import type { GithubProjectIntroProps } from './schema';
import { buildTimeline } from './timeline';
import { COLORS } from './styles/tactile-canvas/tokens';

/**
 * github-project-intro 竖屏正片：
 * 八个分镜、八种画面形态，时长不限，由 sceneFrames 或默认帧数决定。
 */
export const GithubProjectIntro = (props: GithubProjectIntroProps) => {
  const { frames, start, totalFrames } = buildTimeline(props.sceneFrames);

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.canvas }}>
      <Sequence from={start.hook} durationInFrames={frames.hook} name="01 开场">
        <SceneStage start={start.hook} totalFrames={totalFrames}>
          <HookScene hook={props.hook} repo={props.repo} />
        </SceneStage>
      </Sequence>

      <Sequence from={start.positioning} durationInFrames={frames.positioning} name="02 定位">
        <SceneStage start={start.positioning} totalFrames={totalFrames}>
          <PositioningScene positioning={props.positioning} capabilities={props.capabilities} />
        </SceneStage>
      </Sequence>

      <Sequence from={start.tiers} durationInFrames={frames.tiers} name="03 整机">
        <SceneStage start={start.tiers} totalFrames={totalFrames}>
          <TiersScene capabilities={props.capabilities} />
        </SceneStage>
      </Sequence>

      <Sequence from={start.kernel} durationInFrames={frames.kernel} name="04 编译">
        <SceneStage start={start.kernel} totalFrames={totalFrames}>
          <KernelScene capabilities={props.capabilities} />
        </SceneStage>
      </Sequence>

      <Sequence from={start.agents} durationInFrames={frames.agents} name="05 接入">
        <SceneStage start={start.agents} totalFrames={totalFrames}>
          <AgentsScene capabilities={props.capabilities} />
        </SceneStage>
      </Sequence>

      <Sequence from={start.stats} durationInFrames={frames.stats} name="06 数据">
        <SceneStage start={start.stats} totalFrames={totalFrames}>
          <StatsScene stats={props.stats} />
        </SceneStage>
      </Sequence>

      <Sequence from={start.install} durationInFrames={frames.install} name="07 上手">
        <SceneStage start={start.install} totalFrames={totalFrames}>
          <InstallScene install={props.install} />
        </SceneStage>
      </Sequence>

      <Sequence from={start.cta} durationInFrames={frames.cta} name="08 结尾">
        <SceneStage start={start.cta} totalFrames={totalFrames}>
          <CtaScene repo={props.repo} stats={props.stats} cta={props.cta} />
        </SceneStage>
      </Sequence>

      <Chrome
        owner={props.repo.owner}
        name={props.repo.name}
        stars={props.stats.stars}
        start={start}
        totalFrames={totalFrames}
      />
    </AbsoluteFill>
  );
};

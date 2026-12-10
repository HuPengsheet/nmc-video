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
import { SCENE_FRAMES, SCENE_START } from './timeline';
import { COLORS } from './styles/tactile-canvas/tokens';

/**
 * github-project-intro 竖屏正片：
 * 八个固定分镜，八种画面形态，避免同一套卡片动效重复。
 */
export const GithubProjectIntro = (props: GithubProjectIntroProps) => (
  <AbsoluteFill style={{ backgroundColor: COLORS.canvas }}>
    <Sequence from={SCENE_START.hook} durationInFrames={SCENE_FRAMES.hook} name="01 开场">
      <SceneStage start={SCENE_START.hook}>
        <HookScene hook={props.hook} repo={props.repo} />
      </SceneStage>
    </Sequence>

    <Sequence from={SCENE_START.positioning} durationInFrames={SCENE_FRAMES.positioning} name="02 定位">
      <SceneStage start={SCENE_START.positioning}>
        <PositioningScene positioning={props.positioning} capabilities={props.capabilities} />
      </SceneStage>
    </Sequence>

    <Sequence from={SCENE_START.tiers} durationInFrames={SCENE_FRAMES.tiers} name="03 整机">
      <SceneStage start={SCENE_START.tiers}>
        <TiersScene capabilities={props.capabilities} />
      </SceneStage>
    </Sequence>

    <Sequence from={SCENE_START.kernel} durationInFrames={SCENE_FRAMES.kernel} name="04 编译">
      <SceneStage start={SCENE_START.kernel}>
        <KernelScene capabilities={props.capabilities} />
      </SceneStage>
    </Sequence>

    <Sequence from={SCENE_START.agents} durationInFrames={SCENE_FRAMES.agents} name="05 接入">
      <SceneStage start={SCENE_START.agents}>
        <AgentsScene capabilities={props.capabilities} />
      </SceneStage>
    </Sequence>

    <Sequence from={SCENE_START.stats} durationInFrames={SCENE_FRAMES.stats} name="06 数据">
      <SceneStage start={SCENE_START.stats}>
        <StatsScene stats={props.stats} />
      </SceneStage>
    </Sequence>

    <Sequence from={SCENE_START.install} durationInFrames={SCENE_FRAMES.install} name="07 上手">
      <SceneStage start={SCENE_START.install}>
        <InstallScene install={props.install} />
      </SceneStage>
    </Sequence>

    <Sequence from={SCENE_START.cta} durationInFrames={SCENE_FRAMES.cta} name="08 结尾">
      <SceneStage start={SCENE_START.cta}>
        <CtaScene repo={props.repo} stats={props.stats} cta={props.cta} />
      </SceneStage>
    </Sequence>

    <Chrome owner={props.repo.owner} name={props.repo.name} stars={props.stats.stars} />
  </AbsoluteFill>
);

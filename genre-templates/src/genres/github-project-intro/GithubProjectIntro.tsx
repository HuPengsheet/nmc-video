import { AbsoluteFill, Sequence } from 'remotion';
import { Chrome } from './components/Chrome';
import { SceneStage } from './components/SceneStage';
import { CapabilitiesScene } from './scenes/Capabilities';
import { CtaScene } from './scenes/Cta';
import { HookScene } from './scenes/Hook';
import { InstallScene } from './scenes/Install';
import { PositioningScene } from './scenes/Positioning';
import { StatsScene } from './scenes/Stats';
import type { GithubProjectIntroProps } from './schema';
import { COLORS } from './styles/tactile-canvas/tokens';
import { SCENE_FRAMES, SCENE_START } from './timeline';

/**
 * github-project-intro 正片：
 * 六个固定分镜按固定顺序拼接，外层只保留仓库身份、章节序号与进度线。
 */
export const GithubProjectIntro = (props: GithubProjectIntroProps) => (
  <AbsoluteFill style={{ backgroundColor: COLORS.canvas }}>
    <Sequence from={SCENE_START.hook} durationInFrames={SCENE_FRAMES.hook} name="01 开场">
      <SceneStage start={SCENE_START.hook}>
        <HookScene repo={props.repo} hook={props.hook} stats={props.stats} />
      </SceneStage>
    </Sequence>

    <Sequence from={SCENE_START.positioning} durationInFrames={SCENE_FRAMES.positioning} name="02 定位">
      <SceneStage start={SCENE_START.positioning}>
        <PositioningScene positioning={props.positioning} />
      </SceneStage>
    </Sequence>

    <Sequence from={SCENE_START.capabilities} durationInFrames={SCENE_FRAMES.capabilities} name="03 能力">
      <SceneStage start={SCENE_START.capabilities}>
        <CapabilitiesScene capabilities={props.capabilities} />
      </SceneStage>
    </Sequence>

    <Sequence from={SCENE_START.stats} durationInFrames={SCENE_FRAMES.stats} name="04 数据">
      <SceneStage start={SCENE_START.stats}>
        <StatsScene stats={props.stats} />
      </SceneStage>
    </Sequence>

    <Sequence from={SCENE_START.install} durationInFrames={SCENE_FRAMES.install} name="05 上手">
      <SceneStage start={SCENE_START.install}>
        <InstallScene install={props.install} />
      </SceneStage>
    </Sequence>

    <Sequence from={SCENE_START.cta} durationInFrames={SCENE_FRAMES.cta} name="06 结尾">
      <SceneStage start={SCENE_START.cta}>
        <CtaScene repo={props.repo} stats={props.stats} cta={props.cta} />
      </SceneStage>
    </Sequence>

    <Chrome owner={props.repo.owner} name={props.repo.name} stars={props.stats.stars} />
  </AbsoluteFill>
);

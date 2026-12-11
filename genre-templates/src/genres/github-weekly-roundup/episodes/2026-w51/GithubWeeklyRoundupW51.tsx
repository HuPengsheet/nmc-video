import type { ComponentType } from 'react';
import { AbsoluteFill, Html5Audio as Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ProjectCornerPill } from '../../components/ProjectCornerPill';
import { SubtitleBar } from '../../components/SubtitleBar';
import { EASE_CAMERA, EASE_SETTLE, sampleCamera } from '../../engine/camera';
import { Stage } from '../../engine/Stage';
import { clamp01 } from '../../engine/springs';
import { CurrentSegmentContext } from '../../scenes/SceneKit';
import { COLORS, FONT_STACK, STAGE_PALETTE } from '../../styles/tactile-canvas/tokens';
import { w51Projects, type W51SceneId } from './schema';
import { Hook, Overview } from './scenes/IntroScenes';
import {
  UnslothRank, UnslothDesktop, UnslothPain, UnslothModels, UnslothAgents,
  UnslothSandbox, UnslothTrain, UnslothExport, UnslothInstall, UnslothValue,
} from './scenes/UnslothScenes';
import { SellbirdRank, SellbirdAgent, SellbirdApprove, SellbirdPipeline } from './scenes/SellbirdScenes';
import { LangBotRank, LangBotChannels, LangBotWorkflow, LangBotStart } from './scenes/LangBotScenes';
import { FframesRank, FframesSpeed, FframesGallery, FframesSkill } from './scenes/FframesScenes';
import { Recap, InstallDemo, Signoff } from './scenes/OutroScenes';
import { W51_SEGMENTS, W51_SFX, W51_TOTAL_FRAMES, type W51PacedSegment } from './timeline';

const scenes: Record<W51SceneId, ComponentType> = {
  '01-hook': Hook, '02-overview': Overview,
  '03-unsloth-rank': UnslothRank, '04-unsloth-desktop': UnslothDesktop,
  '05-unsloth-pain': UnslothPain, '06-unsloth-models': UnslothModels,
  '07-unsloth-agents': UnslothAgents, '08-unsloth-sandbox': UnslothSandbox,
  '09-unsloth-train': UnslothTrain, '10-unsloth-export': UnslothExport,
  '11-unsloth-install': UnslothInstall, '12-unsloth-value': UnslothValue,
  '13-sellbird-rank': SellbirdRank, '14-sellbird-agent': SellbirdAgent,
  '15-sellbird-approve': SellbirdApprove, '16-sellbird-pipeline': SellbirdPipeline,
  '17-langbot-rank': LangBotRank, '18-langbot-channels': LangBotChannels,
  '19-langbot-workflow': LangBotWorkflow, '20-langbot-start': LangBotStart,
  '21-fframes-rank': FframesRank, '22-fframes-speed': FframesSpeed,
  '23-fframes-gallery': FframesGallery, '24-fframes-skill': FframesSkill,
  '25-recap': Recap, '26-install-demo': InstallDemo, '27-signoff': Signoff,
};

const chapterStarts = W51_SEGMENTS.filter(({isChapterStart}) => isChapterStart);
const projectChapters = chapterStarts.flatMap(({chapter, startFrame}, index) => {
  if (chapter === 'intro' || chapter === 'outro') return [];
  const endFrame = chapterStarts[index + 1]?.startFrame ?? W51_TOTAL_FRAMES;
  return [{project: w51Projects[chapter], startFrame, durationFrames: endFrame - startFrame}];
});

const foregroundPalette = { ...STAGE_PALETTE, background: 'transparent' };

const Shot = ({ segment }: { segment: W51PacedSegment }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const rank = segment.id.endsWith('-rank');
  const signoff = segment.id === '27-signoff';
  const lastFrame = segment.durationFrames - 1;
  const cameraEnd = signoff ? lastFrame - segment.postHoldFrames : lastFrame;
  const cameraFrame = Math.min(frame, cameraEnd);
  const camera = sampleCamera(cameraFrame, [
    {at: 0, focusX: width / 2 - 6, focusY: height / 2 + 1, zoom: 0.994},
    {at: cameraEnd, focusX: width / 2 + (rank ? 13 : 5), focusY: height / 2 - 4,
      zoom: rank ? 1.025 : 1.012, ease: EASE_CAMERA},
  ]);
  const transitionFrames = segment.isChapterStart ? 10 : 8;
  const enter = EASE_SETTLE(clamp01(frame / transitionFrames));
  const exit = signoff ? 1 : EASE_CAMERA(clamp01((lastFrame - frame) / transitionFrames));
  const Scene = scenes[segment.id];

  return (
    <CurrentSegmentContext.Provider value={segment}>
      <AbsoluteFill style={{
        opacity: enter * exit,
        translate: `0 ${14 * (1 - enter)}px`,
        scale: (0.988 + 0.012 * enter) * (0.992 + 0.008 * exit),
      }}>
        <Stage camera={{
          x: camera.x + Math.sin(cameraFrame / 44) * 4,
          y: camera.y + Math.cos(cameraFrame / 45) * 4,
          zoom: camera.zoom,
        }} palette={foregroundPalette} dotPattern={false}><Scene /></Stage>
      </AbsoluteFill>
      <SubtitleBar segment={segment} />
    </CurrentSegmentContext.Provider>
  );
};

export const GithubWeeklyRoundupW51 = () => {
  const { fps, durationInFrames, width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{
      color: COLORS.ink, background: COLORS.canvas, fontFamily: FONT_STACK,
      fontVariantNumeric: 'tabular-nums', WebkitFontSmoothing: 'antialiased',
    }}>
      <Stage camera={{x: width / 2, y: height / 2, zoom: 1}} palette={STAGE_PALETTE}>{null}</Stage>
      <Audio name="背景音乐" src={staticFile('audio/common/bgm-upbeat-clean.mp3')} loop
        loopVolumeCurveBehavior="extend"
        volume={(frame) => 0.13 * Math.min(
          clamp01(frame / (0.5 * fps)), clamp01((durationInFrames - 1 - frame) / (1.5 * fps)),
        )} />
      {W51_SEGMENTS.map((segment) => (
        <Sequence key={segment.id} name={segment.id} from={segment.startFrame} durationInFrames={segment.durationFrames}>
          <Shot segment={segment} />
          <Sequence from={segment.audioOffsetFrames} durationInFrames={segment.audioDurationFrames} layout="none">
            <Audio name="人声" src={staticFile(segment.path)} volume={1} />
          </Sequence>
        </Sequence>
      ))}
      {projectChapters.map(({project, startFrame, durationFrames}) => (
        <Sequence key={project.id} name={`${project.name} · 项目胶囊`} from={startFrame}
          durationInFrames={durationFrames} layout="none">
          <ProjectCornerPill project={project} animate />
        </Sequence>
      ))}
      {W51_SFX.map((cue) => (
        <Sequence key={cue.frame + cue.path} name={cue.path.split('/').pop()} from={cue.frame}
          durationInFrames={cue.duration} layout="none">
          <Audio src={staticFile(cue.path)} volume={cue.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

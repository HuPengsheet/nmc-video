import type { ComponentType } from 'react';
import { AbsoluteFill, Html5Audio as Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ProjectCornerPill } from './components/ProjectCornerPill';
import { SubtitleBar } from './components/SubtitleBar';
import { EASE_CAMERA, EASE_SETTLE, sampleCamera } from './engine/camera';
import { Stage } from './engine/Stage';
import { clamp01 } from './engine/springs';
import { projects, type SceneId } from './schema';
import { SEGMENTS, SFX, TOTAL_FRAMES, type PacedSegment } from './timeline';
import { FONT_STACK, STAGE_PALETTE, COLORS } from './styles/tactile-canvas/tokens';
import { Hook, Overview } from './scenes/IntroScenes';
import {
  OrcaRank, OrcaPosition, OrcaPain, OrcaAgents, OrcaDelegate, OrcaWorktrees, OrcaBot,
  OrcaReview, OrcaRemote, OrcaGet, OrcaValue,
} from './scenes/OrcaScenes';
import { StrataRank, StrataQwen, StrataInkling, StrataTools } from './scenes/StrataScenes';
import { DesignRank, DesignCatalog, DesignCopy, DesignUi } from './scenes/DesignMdScenes';
import { OpenUiRank, OpenUiTokens, OpenUiStream, OpenUiStart } from './scenes/OpenUiScenes';
import { ArchifyRank, ArchifyMap, ArchifyTypes, ArchifyInstalls } from './scenes/ArchifyScenes';
import { Recap, InstallDemo, Signoff } from './scenes/OutroScenes';
import { CurrentSegmentContext } from './scenes/SceneKit';

const scenes: Record<SceneId, ComponentType> = {
  '01-hook': Hook, '02-overview': Overview,
  '03-orca-rank': OrcaRank, '04-orca-position': OrcaPosition, '05-orca-pain': OrcaPain,
  '06-orca-agents': OrcaAgents, '07-orca-delegate': OrcaDelegate, '08-orca-worktrees': OrcaWorktrees,
  '09-orca-bot': OrcaBot, '10-orca-review': OrcaReview, '11-orca-remote': OrcaRemote,
  '12-orca-get': OrcaGet, '13-orca-value': OrcaValue,
  '14-strata-rank': StrataRank, '15-strata-qwen': StrataQwen, '16-strata-inkling': StrataInkling,
  '17-strata-tools': StrataTools, '18-design-rank': DesignRank, '19-design-catalog': DesignCatalog,
  '20-design-copy': DesignCopy, '21-design-ui': DesignUi, '22-openui-rank': OpenUiRank,
  '23-openui-tokens': OpenUiTokens, '24-openui-stream': OpenUiStream, '25-openui-start': OpenUiStart,
  '26-archify-rank': ArchifyRank, '27-archify-map': ArchifyMap, '28-archify-types': ArchifyTypes,
  '29-archify-installs': ArchifyInstalls, '30-recap': Recap, '31-install-demo': InstallDemo,
  '32-signoff': Signoff,
};

const chapterStarts = SEGMENTS.filter(({isChapterStart}) => isChapterStart);
const projectChapters = chapterStarts.flatMap((segment, index) => {
  const { chapter, startFrame } = segment;
  if (chapter === 'intro' || chapter === 'outro') return [];
  const endFrame = chapterStarts[index + 1]?.startFrame ?? TOTAL_FRAMES;
  return [{project: projects[chapter], startFrame, durationFrames: endFrame - startFrame}];
});

const foregroundPalette = { ...STAGE_PALETTE, background: 'transparent' };

const Shot = ({ segment }: { segment: PacedSegment }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const rank = segment.id.endsWith('-rank');
  const camera = sampleCamera(frame, [
    {at: 0, focusX: width / 2 - 6, focusY: height / 2 + 1, zoom: 0.994},
    {at: segment.durationFrames - 1, focusX: width / 2 + (rank ? 13 : 5),
      focusY: height / 2 - 4, zoom: rank ? 1.025 : 1.012, ease: EASE_CAMERA},
  ]);
  const Scene = scenes[segment.id];
  const enter = EASE_SETTLE(clamp01(frame / (segment.isChapterStart ? 10 : 8)));
  const exit = segment.id === '32-signoff'
    ? 1
    : EASE_CAMERA(clamp01((segment.durationFrames - 1 - frame) / 7));

  return (
    <CurrentSegmentContext.Provider value={segment}>
      <AbsoluteFill style={{
        opacity: enter * exit,
        translate: `0 ${14 * (1 - enter)}px`,
        scale: (0.988 + 0.012 * enter) * (0.992 + 0.008 * exit),
      }}>
        <Stage camera={{
          x: camera.x + Math.sin(frame / 44) * 4,
          y: camera.y + Math.cos(frame / 45) * 4,
          zoom: camera.zoom,
        }} palette={foregroundPalette} dotPattern={false}><Scene /></Stage>
      </AbsoluteFill>
      <SubtitleBar segment={segment} />
    </CurrentSegmentContext.Provider>
  );
};

export const GithubWeeklyRoundup = () => {
  const { fps, durationInFrames, width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{
      color: COLORS.ink, background: COLORS.canvas, fontFamily: FONT_STACK,
      fontVariantNumeric: 'tabular-nums', WebkitFontSmoothing: 'antialiased',
    }}>
      <Stage camera={{x: width / 2, y: height / 2, zoom: 1}} palette={STAGE_PALETTE}>{null}</Stage>
      <Audio src={staticFile('audio/common/bgm-upbeat-clean.mp3')} loop
        loopVolumeCurveBehavior="extend"
        volume={(frame) => 0.13 * Math.min(
          clamp01(frame / (0.5 * fps)), clamp01((durationInFrames - 1 - frame) / (1.5 * fps)),
        )} />
      {SEGMENTS.map((segment) => (
        <Sequence key={segment.id} name={segment.id} from={segment.startFrame} durationInFrames={segment.durationFrames}>
          <Shot segment={segment} />
          <Sequence from={segment.audioOffsetFrames} durationInFrames={segment.audioDurationFrames} layout="none">
            <Audio name="人声" src={staticFile(segment.path)} volume={1.0} />
          </Sequence>
        </Sequence>
      ))}
      {projectChapters.map(({project, startFrame, durationFrames}) => (
        <Sequence key={project.id} name={`${project.name} · 项目胶囊`} from={startFrame}
          durationInFrames={durationFrames} layout="none">
          <ProjectCornerPill project={project} animate />
        </Sequence>
      ))}
      {SFX.map((cue) => (
        <Sequence key={cue.frame + cue.path} name={cue.path.split('/').pop()} from={cue.frame} durationInFrames={cue.duration} layout="none">
          <Audio src={staticFile(cue.path)} volume={cue.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

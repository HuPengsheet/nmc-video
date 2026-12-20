import {
  AbsoluteFill,
  Html5Audio as Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ProjectCornerPill } from './components/ProjectCornerPill';
import { SubtitleBar } from './components/SubtitleBar';
import { EASE_CAMERA, EASE_SETTLE } from './engine/camera';
import { Stage } from './engine/Stage';
import { clamp01 } from './engine/springs';
import type { GithubWeeklyRoundupProps, Project } from './schema';
import { buildTimeline, type PacedSegment } from './timeline';
import { FONT_STACK, STAGE_PALETTE, COLORS } from './styles/tactile-canvas/tokens';
import { CurrentSegmentContext } from './scenes/SceneKit';
import { WeeklyScene } from './scenes/WeeklyScenes';

const foregroundPalette = { ...STAGE_PALETTE, background: 'transparent' };

const Shot = ({
  segment,
  content,
  project,
  isLast,
}: {
  segment: PacedSegment;
  content: GithubWeeklyRoundupProps;
  project?: Project;
  isLast: boolean;
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const enter = segment.shot.seamlessFromPrev
    ? 1
    : EASE_SETTLE(clamp01(frame / (segment.isChapterStart ? 8 : 6)));
  const exit =
    isLast || segment.seamlessToNext ? 1 : EASE_CAMERA(clamp01((segment.durationFrames - 1 - frame) / 6));

  return (
    <CurrentSegmentContext.Provider value={segment}>
      <AbsoluteFill style={{ opacity: enter * exit }}>
        <Stage
          camera={{ x: width / 2, y: height / 2, zoom: 1 }}
          roll={0}
          palette={foregroundPalette}
          dotPattern={false}
        >
          <WeeklyScene shot={segment.shot} content={content} project={project} />
        </Stage>
      </AbsoluteFill>
      <SubtitleBar segment={segment} />
    </CurrentSegmentContext.Provider>
  );
};

export const GithubWeeklyRoundup = (props: GithubWeeklyRoundupProps) => {
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const { segments, projectChapters, sfxCues } = buildTimeline(props);
  const projectMap = new Map(props.projects.map((p) => [p.id, p]));
  const bgmVolume = props.bgm?.volume ?? 0.13;

  return (
    <AbsoluteFill
      style={{
        color: COLORS.ink,
        background: COLORS.canvas,
        fontFamily: FONT_STACK,
        fontVariantNumeric: 'tabular-nums',
        WebkitFontSmoothing: 'antialiased',
      }}
    >
      <Stage camera={{ x: width / 2, y: height / 2, zoom: 1 }} palette={STAGE_PALETTE}>
        {null}
      </Stage>
      {props.bgm && (
        <Audio
          src={staticFile(props.bgm.src)}
          loop
          loopVolumeCurveBehavior="extend"
          volume={(frame) =>
            bgmVolume *
            Math.min(clamp01(frame / (0.5 * fps)), clamp01((durationInFrames - 1 - frame) / (1.5 * fps)))
          }
        />
      )}
      {segments.map((segment, index) => {
        const projectId = 'projectId' in segment.shot ? segment.shot.projectId : segment.chapter;
        const project = projectMap.get(projectId);
        return (
          <Sequence
            key={segment.id}
            name={segment.id}
            from={segment.startFrame}
            durationInFrames={segment.durationFrames}
          >
            <Shot
              segment={segment}
              content={props}
              project={project}
              isLast={index === segments.length - 1}
            />
            {segment.shot.audio && (
              <Sequence
                from={segment.audioOffsetFrames}
                durationInFrames={segment.audioDurationFrames}
                layout="none"
              >
                <Audio name="人声" src={staticFile(segment.shot.audio.src)} volume={1.0} />
              </Sequence>
            )}
          </Sequence>
        );
      })}
      {projectChapters.map(({ project, startFrame, durationFrames }) => (
        <Sequence
          key={`${project.id}-${startFrame}`}
          name={`${project.name} · 项目胶囊`}
          from={startFrame}
          durationInFrames={durationFrames}
          layout="none"
        >
          <ProjectCornerPill project={project} animate />
        </Sequence>
      ))}
      {sfxCues.map((cue, index) => (
        <Sequence
          key={`${cue.frame}-${cue.path}-${index}`}
          name={cue.path.split('/').pop()}
          from={cue.frame}
          durationInFrames={cue.duration}
          layout="none"
        >
          <Audio src={staticFile(cue.path)} volume={cue.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

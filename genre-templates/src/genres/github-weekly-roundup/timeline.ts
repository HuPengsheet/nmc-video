import {
  githubWeeklyRoundupDefaults,
  type GithubWeeklyRoundupProps,
  type Project,
  type WeeklyShot,
} from './schema';
import type { PacedSegmentBase } from './scenes/SceneKit';

export type PacedSegment = PacedSegmentBase & {
  shot: WeeklyShot;
  seamlessToNext: boolean;
};

export type ProjectChapter = {
  project: Project;
  startFrame: number;
  durationFrames: number;
};

const sounds = {
  whoosh: { volume: 0.25, duration: 9 },
  pop: { volume: 0.2, duration: 5 },
  tick: { volume: 0.18, duration: 4 },
  chime: { volume: 0.24, duration: 12 },
} as const;

export type SfxCue = {
  frame: number;
  path: string;
  volume: number;
  duration: number;
};

export const buildTimeline = (props: GithubWeeklyRoundupProps) => {
  const projectMap = new Map(props.projects.map((p) => [p.id, p]));
  let cursor = 0;

  const segments: PacedSegment[] = props.shots.map((shot, index) => {
    const previous = props.shots[index - 1];
    const isChapterStart = index > 0 && previous.chapter !== shot.chapter;
    const startFrame = cursor;
    const durationFrames = shot.frames;
    const audioOffsetFrames = shot.audio?.offsetFrames ?? 0;
    const audioDurationFrames = shot.audio?.durationFrames ?? Math.max(1, durationFrames - audioOffsetFrames);
    const postHoldFrames = Math.max(0, durationFrames - audioOffsetFrames - audioDurationFrames);
    cursor += durationFrames;

    return {
      id: shot.id,
      chapter: shot.chapter,
      startFrame,
      durationFrames,
      audioOffsetFrames,
      audioDurationFrames,
      postHoldFrames,
      isChapterStart,
      localSubtitles: shot.subtitles,
      shot,
      seamlessToNext: Boolean(props.shots[index + 1]?.seamlessFromPrev),
    };
  });

  const projectChapters: ProjectChapter[] = [];
  for (const segment of segments) {
    const project = projectMap.get(segment.chapter);
    if (!project) continue;
    const last = projectChapters[projectChapters.length - 1];
    if (
      last &&
      last.project.id === project.id &&
      last.startFrame + last.durationFrames === segment.startFrame
    ) {
      last.durationFrames += segment.durationFrames;
    } else {
      projectChapters.push({
        project,
        startFrame: segment.startFrame,
        durationFrames: segment.durationFrames,
      });
    }
  }

  const sfxCues: SfxCue[] = segments.flatMap((segment) =>
    segment.shot.sfx.map(({ at, sound }) => ({
      frame: segment.startFrame + Math.min(at, Math.max(0, segment.durationFrames - 1)),
      path: `audio/common/sfx/${sound}.wav`,
      ...sounds[sound],
    })),
  );

  return {
    segments,
    projectChapters,
    sfxCues,
    totalFrames: cursor,
  };
};

export const TOTAL_FRAMES = buildTimeline(githubWeeklyRoundupDefaults).totalFrames;

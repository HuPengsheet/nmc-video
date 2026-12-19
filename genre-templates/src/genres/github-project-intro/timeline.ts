/**
 * 片种时间轴：分镜顺序固定，总时长与单镜时长不限。
 * 默认帧数仅作参考，可通过 content.json 的 sceneFrames 按内容或配音自由调整。
 */
export const SCENE_ORDER = [
  'hook',
  'positioning',
  'tiers',
  'kernel',
  'agents',
  'stats',
  'install',
  'cta',
] as const;

export type SceneId = (typeof SCENE_ORDER)[number];
export type SceneFramesOverride = Partial<Record<SceneId, number>>;

/** 每个分镜的默认帧数（30fps）。可通过 sceneFrames 覆盖，不限时长。 */
export const DEFAULT_SCENE_FRAMES: Readonly<Record<SceneId, number>> = {
  hook: 105,
  positioning: 150,
  tiers: 135,
  kernel: 135,
  agents: 135,
  stats: 120,
  install: 180,
  cta: 150,
};

export const SCENE_FRAMES: Readonly<Record<SceneId, number>> = DEFAULT_SCENE_FRAMES;

export const SCENE_LABELS: Readonly<Record<SceneId, string>> = {
  hook: '开场',
  positioning: '定位',
  tiers: '整机',
  kernel: '编译',
  agents: '接入',
  stats: '数据',
  install: '上手',
  cta: '结尾',
};

export const buildTimeline = (overrides?: SceneFramesOverride) => {
  const frames = {} as Record<SceneId, number>;
  const start = {} as Record<SceneId, number>;
  let cursor = 0;

  for (const id of SCENE_ORDER) {
    const duration = overrides?.[id] ?? DEFAULT_SCENE_FRAMES[id];
    frames[id] = duration;
    start[id] = cursor;
    cursor += duration;
  }

  return {
    frames: frames as Readonly<Record<SceneId, number>>,
    start: start as Readonly<Record<SceneId, number>>,
    totalFrames: cursor,
  };
};

const defaultTimeline = buildTimeline();

export const SCENE_START: Readonly<Record<SceneId, number>> = defaultTimeline.start;

export const TOTAL_FRAMES = defaultTimeline.totalFrames;

export const sceneAt = (
  frame: number,
  start: Readonly<Record<SceneId, number>> = SCENE_START,
): SceneId => {
  let current: SceneId = SCENE_ORDER[0];
  for (const id of SCENE_ORDER) {
    if (frame >= start[id]) current = id;
  }
  return current;
};

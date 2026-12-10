/**
 * 片种时间轴：分镜顺序与时长全部写死。
 * 内容只影响文案，不影响镜头数量、顺序和时长。
 */
export const SCENE_ORDER = [
  'hook',
  'positioning',
  'capabilities',
  'stats',
  'install',
  'cta',
] as const;

export type SceneId = (typeof SCENE_ORDER)[number];

/** 每个分镜的固定帧数（30fps）。合计 1980 帧 = 66 秒。 */
export const SCENE_FRAMES: Readonly<Record<SceneId, number>> = {
  hook: 165,
  positioning: 270,
  capabilities: 540,
  stats: 300,
  install: 420,
  cta: 285,
};

export const SCENE_LABELS: Readonly<Record<SceneId, string>> = {
  hook: '开场',
  positioning: '定位',
  capabilities: '能力',
  stats: '数据',
  install: '上手',
  cta: '结尾',
};

export const SCENE_START: Readonly<Record<SceneId, number>> = SCENE_ORDER.reduce(
  (acc, id) => {
    const prev = SCENE_ORDER[SCENE_ORDER.indexOf(id) - 1];
    acc[id] = prev ? acc[prev] + SCENE_FRAMES[prev] : 0;
    return acc;
  },
  {} as Record<SceneId, number>,
);

export const TOTAL_FRAMES = SCENE_ORDER.reduce((sum, id) => sum + SCENE_FRAMES[id], 0);

export const sceneAt = (frame: number): SceneId => {
  let current: SceneId = SCENE_ORDER[0];
  for (const id of SCENE_ORDER) {
    if (frame >= SCENE_START[id]) current = id;
  }
  return current;
};

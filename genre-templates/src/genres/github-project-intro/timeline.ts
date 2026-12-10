/**
 * 片种时间轴：分镜顺序与时长全部写死。
 * 竖屏节奏：8 个切点，单镜不超过 6 秒，前 3.5 秒完成钩子。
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

/** 每个分镜的固定帧数（30fps）。合计 1110 帧 = 37 秒。 */
export const SCENE_FRAMES: Readonly<Record<SceneId, number>> = {
  hook: 105,
  positioning: 150,
  tiers: 135,
  kernel: 135,
  agents: 135,
  stats: 120,
  install: 180,
  cta: 150,
};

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

export const SCENE_START: Readonly<Record<SceneId, number>> = SCENE_ORDER.reduce(
  (acc, id, i) => {
    acc[id] = i === 0 ? 0 : acc[SCENE_ORDER[i - 1]] + SCENE_FRAMES[SCENE_ORDER[i - 1]];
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

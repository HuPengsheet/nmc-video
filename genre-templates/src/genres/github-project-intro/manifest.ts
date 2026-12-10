import { VIDEO } from './engine/video';
import { STYLE_LOCK } from './styles/tactile-canvas/tokens';
import { SCENE_FRAMES, SCENE_LABELS, SCENE_ORDER, TOTAL_FRAMES } from './timeline';

/**
 * 片种清单：给 AI 配片管线与人工复制模板时读的元数据。
 * 渲染层不依赖本文件，改这里不会影响画面。
 */
export const manifest = {
  id: 'github-project-intro',
  zhName: 'GitHub 项目介绍',
  desc: '竖屏八段式：冲突开场 → 三层塔定位 → 整机 / 编译 / 接入三能力 → 全屏数据 → 终端上手 → 仓库地址。',
  compositionId: 'GithubProjectIntro',
  video: VIDEO,
  durationInFrames: TOTAL_FRAMES,
  durationSeconds: TOTAL_FRAMES / VIDEO.fps,
  style: STYLE_LOCK,
  /** 片种内唯一风格目录：一个风格一个文件夹 */
  stylePath: 'styles/tactile-canvas',
  scenes: SCENE_ORDER.map((id, i) => ({
    order: i + 1,
    id,
    label: SCENE_LABELS[id],
    frames: SCENE_FRAMES[id],
    seconds: SCENE_FRAMES[id] / VIDEO.fps,
  })),
  /** 内容槽位数量写死，schema.ts 是唯一真源 */
  slots: {
    capabilities: 3,
    before: 2,
    after: 2,
    installSteps: 3,
    stats: 4,
    capabilityLines: 3,
  },
} as const;

export type GenreManifest = typeof manifest;

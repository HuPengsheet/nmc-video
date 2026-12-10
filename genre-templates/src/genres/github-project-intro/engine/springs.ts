import { spring } from 'remotion';

export const SPRING_POP = { damping: 13, stiffness: 190, mass: 0.85 } as const;
export const SPRING_SNAP = { damping: 16, stiffness: 220, mass: 0.8 } as const;
export const SPRING_GENTLE = { damping: 18, stiffness: 120, mass: 1.0 } as const;

export type SpringPreset = { damping: number; stiffness: number; mass: number };

/** 统一入场弹簧：0 → 1，可带帧延迟。 */
export const enter = (
  frame: number,
  delay: number,
  fps: number,
  config: SpringPreset = SPRING_POP,
) =>
  spring({
    frame: Math.max(0, frame - delay),
    fps,
    config,
  });

export const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

export const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);

/**
 * 分镜预滚帧数：除开场外，所有分镜的入场都提前这么多帧。
 * 这样硬切点落在动效中段，不会出现"切过来先空一帧"的闪烁。
 */
export const SCENE_PREROLL = 18;

import type { ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage } from '../engine/Stage';
import { STAGE_PALETTE } from '../styles/tactile-canvas/tokens';
import { TOTAL_FRAMES } from '../timeline';

type SceneStageProps = {
  /** 本分镜在全片中的起始帧，用于把推镜做成跨分镜连续的 */
  start: number;
  children: ReactNode;
};

/** 分镜统一舞台：中心坐标系 + 全片连续的缓慢推近。 */
export const SceneStage = ({ start, children }: SceneStageProps) => {
  const frame = useCurrentFrame();
  const zoom = 1 + 0.02 * Math.min(1, (start + frame) / TOTAL_FRAMES);

  return (
    <Stage camera={{ x: 0, y: 0, zoom }} palette={STAGE_PALETTE} grid={96} gridAlpha={0.13}>
      <div
        style={{
          position: 'absolute',
          left: -960,
          top: -540,
          width: 1920,
          height: 1080,
        }}
      >
        {children}
      </div>
    </Stage>
  );
};

import { ReactNode } from 'react';
import { Camera } from './camera';
import { alpha } from './color';
import { useStyle } from '../styles/context';

/** 画布比画框大一圈，横滚时不会露边。 */
const PAD = 240;
const RIG_W = 1920 + PAD * 2;
const RIG_H = 1080 + PAD * 2;
const CX = RIG_W / 2;
const CY = RIG_H / 2;

const DEFAULT_GRID = 96;
const DEFAULT_GRID_ALPHA = 0.15;

export type StageProps = {
  camera: Camera;
  roll?: number;
  opacity?: number;
  grid?: number;
  gridAlpha?: number;
  children: ReactNode;
};

/**
 * 无限画布舞台：相机容器与可选点阵表面。
 * 配色与点阵表面参数来自当前上下文 StylePack（默认 tactile-canvas）。
 */
export const Stage = ({
  camera,
  roll = 0,
  opacity = 1,
  grid,
  gridAlpha,
  children,
}: StageProps) => {
  const { palette, surface } = useStyle();
  const effectiveGrid = grid ?? surface?.gridSize ?? DEFAULT_GRID;
  const effectiveGridAlpha = gridAlpha ?? surface?.gridAlpha ?? DEFAULT_GRID_ALPHA;
  const showDots = surface?.dotPattern ?? false;
  const dotRadius = Math.min(1.7, Math.max(0.85, camera.zoom * 1.3));
  const offsetX = CX - camera.x * camera.zoom;
  const offsetY = CY - camera.y * camera.zoom;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        backgroundColor: palette.background,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: -PAD,
          top: -PAD,
          width: RIG_W,
          height: RIG_H,
          transformOrigin: '50% 50%',
          rotate: `${roll}deg`,
          opacity,
        }}
      >
        {showDots && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `radial-gradient(circle, ${alpha(
                palette.foreground,
                effectiveGridAlpha,
              )} ${dotRadius}px, transparent ${dotRadius}px)`,
              backgroundSize: `${effectiveGrid * camera.zoom}px ${effectiveGrid * camera.zoom}px`,
              backgroundPosition: `${offsetX}px ${offsetY}px`,
            }}
          />
        )}

        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 0,
            height: 0,
            transformOrigin: '0 0',
            translate: `${offsetX}px ${offsetY}px`,
            scale: `${camera.zoom}`,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

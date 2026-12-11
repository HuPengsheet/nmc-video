import type { ReactNode } from 'react';
import type { Camera } from './camera';
import { alpha } from './color';
import { VIDEO } from './video';

const PAD = 240;
const RIG_W = VIDEO.width + PAD * 2;
const RIG_H = VIDEO.height + PAD * 2;
const CX = RIG_W / 2;
const CY = RIG_H / 2;

export type StageProps = {
  camera: Camera;
  palette: { background: string; foreground: string };
  roll?: number;
  grid?: number;
  gridAlpha?: number;
  dotPattern?: boolean;
  children: ReactNode;
};

/** 无限画布舞台：相机容器 + 可选点阵表面。 */
export const Stage = ({
  camera,
  palette,
  roll = 0,
  grid = 96,
  gridAlpha = 0.13,
  dotPattern = true,
  children,
}: StageProps) => {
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
        }}
      >
        {dotPattern && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `radial-gradient(circle, ${alpha(
                palette.foreground,
                gridAlpha,
              )} ${dotRadius}px, transparent ${dotRadius}px)`,
              backgroundSize: `${grid * camera.zoom}px ${grid * camera.zoom}px`,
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

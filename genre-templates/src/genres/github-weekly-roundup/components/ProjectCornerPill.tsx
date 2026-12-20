import { useCurrentFrame, useVideoConfig } from 'remotion';
import { EASE_CAMERA, EASE_SETTLE } from '../engine/camera';
import { clamp01 } from '../engine/springs';
import { BrandLogo } from '../styles/tactile-canvas/icons';
import { COLORS, SHADOWS } from '../styles/tactile-canvas/tokens';

export const ProjectCornerPill = ({
  project,
  animate,
}: {
  project: { id: string; rank: number; name: string; icon?: string };
  animate: boolean;
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const enter = animate ? EASE_SETTLE(clamp01(frame / 8)) : 1;
  const exit = EASE_CAMERA(clamp01((durationInFrames - 1 - frame) / 6));
  return (
    <div
      data-project-pill
      style={{
        position: 'absolute',
        zIndex: 3,
        width: 'max-content',
        minWidth: 210,
        maxWidth: 460,
        height: 64,
        left: 64,
        top: 48,
        opacity: enter * exit,
        display: 'flex',
        alignItems: 'center',
        gap: 13,
        padding: '0 22px',
        border: '5px solid ' + COLORS.paper,
        borderRadius: 999,
        boxSizing: 'border-box',
        color: COLORS.paper,
        background: COLORS.ink,
        boxShadow: SHADOWS.sticker,
        fontSize: 27,
        fontWeight: 850,
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{ fontSize: 17, opacity: 0.69 }}>{String(project.rank).padStart(2, '0')}</span>
      <BrandLogo name={project.icon ?? project.id} size={27} />
      <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>{project.name}</span>
    </div>
  );
};

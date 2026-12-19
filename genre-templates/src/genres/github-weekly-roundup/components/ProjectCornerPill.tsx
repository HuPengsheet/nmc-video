import { useCurrentFrame, useVideoConfig, spring } from 'remotion';
import { EASE_CAMERA, EASE_SETTLE } from '../engine/camera';
import { clamp01, SPRING_SNAP } from '../engine/springs';
import { BrandLogo } from '../styles/tactile-canvas/icons';
import { COLORS, SHADOWS } from '../styles/tactile-canvas/tokens';

export const ProjectCornerPill = ({ project, animate }: {
  project: { id: string; rank: number; name: string; icon?: string };
  animate: boolean;
}) => {
  const frame = useCurrentFrame();
  const { fps, width: canvasWidth, height: canvasHeight, durationInFrames } = useVideoConfig();
  const pop = animate && frame < 55 ? spring({ frame, fps, config: SPRING_SNAP }) : 1;
  const move = animate ? EASE_SETTLE(clamp01((frame - 18) / 37)) : 1;
  const compact = project.name.length > 10;
  const width = Math.max(220, Math.min(420, 118 + project.name.length * (compact ? 17 : 20)));
  const scale = (1.92 - 0.92 * move) * (0.72 + 0.28 * pop);
  const exit = EASE_CAMERA(clamp01((durationInFrames - 1 - frame) / 7));

  return (
    <div data-project-pill style={{
      position: 'absolute', zIndex: 3, width, height: 64, left: 64, top: 48,
      translate: `${((canvasWidth - width) / 2 - 64) * (1 - move)}px ${((canvasHeight - 64) / 2 - 48) * (1 - move)}px`,
      scale, opacity: clamp01(pop * 2.1) * exit,
      display: 'flex', alignItems: 'center', gap: 13, padding: '0 16px',
      border: '5px solid ' + COLORS.paper, borderRadius: 999, boxSizing: 'border-box',
      color: COLORS.paper, background: COLORS.ink, boxShadow: SHADOWS.sticker,
      fontSize: compact ? 24 : 27, fontWeight: 850, whiteSpace: 'nowrap',
    }}>
      <span style={{fontSize: 17, opacity: 0.69}}>{String(project.rank).padStart(2, '0')}</span>
      <BrandLogo name={project.icon ?? project.id} size={27} />
      {project.name}
    </div>
  );
};

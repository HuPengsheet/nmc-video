import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { alpha } from '../../../lib/color';
import { popSpring } from '../../../styles/tactile-canvas/tactile';
import { COLORS } from '../../../styles/tactile-canvas/theme';
import { CELLS, CENTER, GRID_LEFT, GRID_WIDTH, TILE, type makeMosaic } from '../layout';
import { clamped, progress, type Timeline } from '../timeline';
import { ThumbnailArtwork, thumbnailColors } from './ThumbnailArtwork';

const RECESS_FILL = alpha(COLORS.ink, 0.028);
const RECESS_EDGE = alpha(COLORS.ink, 0.052);
const MINI_SHADOW = `0 2px 5px ${alpha(COLORS.ink, 0.15)}, 0 1px 1px ${alpha(COLORS.ink, 0.12)}`;
const LIT_SHADOW = `0 3px 7px ${alpha(COLORS.ink, 0.17)}, 0 1px 2px ${alpha(COLORS.ink, 0.10)}`;
const FOCUS_SHADOW = `0 3px 10px ${alpha(COLORS.ink, 0.24)}, 0 1px 3px ${alpha(COLORS.ink, 0.16)}`;

export const MosaicWall = ({ mosaic, timing }: { mosaic: ReturnType<typeof makeMosaic> | null; timing: Timeline }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const zoom = interpolate(frame, [timing.cameraPause, timing.cameraWide], [5.05, 1], {
    ...clamped,
    easing: Easing.bezier(0.52, 0.13, 0.24, 0.98),
    output: 'perceptual-scale',
  });
  const closeup = 1 - progress(frame, 0.09 * fps, 0.63 * fps);
  const panX = 24 * (zoom - 1) / 4.05;
  const panY = 63 * (zoom - 1) / 4.05;
  const scan = progress(frame, timing.scanStart, timing.scanStart + timing.scanTravel);
  const reliefFade = 1 - progress(frame, timing.scatterStart, timing.scatterStart + 0.39 * fps);
  const trace = progress(frame, timing.scanStart + 0.2 * fps, timing.scanStart + timing.scanTravel + 0.2 * fps);
  const outlineEnd = 1 - progress(frame, timing.scatterStart, timing.scatterStart + 0.20 * fps);

  return (
    <div style={{
      position: 'absolute', left: 0, top: 0, width, height,
      scale: `${zoom}`, translate: `${panX}px ${panY}px`,
    }}>
      {mosaic && frame >= timing.scanStart && reliefFade > 0 ? (
        <svg width={width} height={height} style={{ position: 'absolute', inset: 0, opacity: reliefFade }} aria-hidden>
          {CELLS.map(({ id, x, y }) => mosaic.ids.has(id) ? null : (
            <rect key={id} x={x - TILE.width / 2} y={y - TILE.height / 2} width={TILE.width} height={TILE.height} rx="6"
              fill={RECESS_FILL} stroke={RECESS_EDGE} opacity={Math.min(1, Math.max(0, scan * 1.48 - (x - GRID_LEFT) / GRID_WIDTH * 0.48))} />
          ))}
        </svg>
      ) : null}
      {mosaic && trace > 0 && outlineEnd > 0 ? (
        <svg width={width} height={height} style={{
          position: 'absolute', inset: 0, opacity: outlineEnd,
          clipPath: `inset(0 ${Math.max(0, width - GRID_LEFT - GRID_WIDTH * trace - 31)}px 0 0)`,
        }} aria-hidden>
          <path d={mosaic.outline} fill="none" stroke={COLORS.accent} strokeWidth="1.8" strokeLinecap="round" opacity={0.75} />
        </svg>
      ) : null}
      {CELLS.map((cell) => {
        const { x, y, hero, id, phase, drift } = cell;
        const dx = x - CENTER.x;
        const dy = y - CENTER.y;
        if (Math.abs(dx * zoom + panX) > width / 2 + 35 * zoom || Math.abs(dy * zoom + panY) > height / 2 + 35 * zoom) return null;

        const lit = mosaic?.ids.has(id) ?? false;
        const sweepStart = timing.scanStart + ((x - GRID_LEFT) / GRID_WIDTH * timing.scanTravel) + (phase - 0.5) * 0.10 * fps;
        const reveal = mosaic ? progress(frame, sweepStart, sweepStart + timing.scanSettle) : 0;
        if (!lit && reveal >= 1) return null;

        const radius = Math.hypot(dx / 860, (dy + 57) / 360);
        const scatterCue = mosaic ? timing.scatterStart + (radius * 0.125 + phase * 0.18) * fps : sweepStart;
        const scatter = progress(frame, scatterCue, scatterCue + (0.32 + drift * 0.23) * fps);
        if (scatter >= 1) return null;

        const lift = lit && frame >= sweepStart ? popSpring(frame, sweepStart, fps) : 0;
        const shimmer = 0.012 * Math.sin(frame / fps * 4.6 - dx / 130 + phase * 2);
        const focusScale = hero ? 1.49 * closeup : 0;
        const nearFocus = Math.max(0, 1 - Math.hypot(dx / 240, dy / 190));
        const dim = hero ? 1 : 1 - closeup * (0.075 + nearFocus * 0.67);
        const slide = Math.sign(dx || phase - 0.5) * (18 + drift * (mosaic ? 100 : 56)) * scatter;
        const deflect = (Math.sign(dy + 57 || phase - 0.5) * (16 + phase * 64) + 28) * scatter;
        const { background } = thumbnailColors(cell);

        return (
          <div key={id} aria-hidden style={{
            position: 'absolute', left: x - TILE.width / 2, top: y - TILE.height / 2,
            width: TILE.width, height: TILE.height, borderRadius: 6, overflow: 'hidden',
            backgroundColor: background, boxSizing: 'border-box',
            border: `${1.3 + (hero ? closeup * 0.6 : 0) + lift * 1.0}px solid ${COLORS.paper}`,
            boxShadow: hero && closeup > 0 ? FOCUS_SHADOW : lit && reveal > 0.1 ? LIT_SHADOW : MINI_SHADOW,
            scale: `${1 + focusScale + lift * (0.062 + shimmer) - scatter * 0.42}`,
            translate: `${slide}px ${deflect - lift * 1.7}px`,
            rotate: `${(phase - 0.5) * (scatter * 34 + (hero ? closeup * 7 : 0))}deg`,
            opacity: dim * (lit ? 1 : 1 - reveal) * (1 - scatter),
            zIndex: hero && closeup > 0 ? 3 : lit && reveal > 0.02 ? 2 : 1,
          }}>
            <ThumbnailArtwork cell={cell} />
          </div>
        );
      })}
    </div>
  );
};

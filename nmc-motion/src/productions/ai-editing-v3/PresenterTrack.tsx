import { Easing, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { interpolateSharedRect, type SharedRect } from '../../lib/SharedElements';
import { VIDEO } from '../../lib/video';
import { alpha } from '../../lib/color';
import { COLORS } from '../../styles/tactile-canvas/theme';
import { CAPTION_HEIGHT } from '../feishu-ai-editing/CaptionBand';
import { MONITOR_INNER_RECT } from '../../templates/motion-desk/layout';
import { presenterTransitions, shots, type PresenterPosition } from './timeline';

export const DESK_SCALE = 0.92;
export const DESK_Y = 32;

type Pose = { rect: SharedRect; border: number; shadow: number };
const { width, height } = VIDEO;
const poses: Record<PresenterPosition, Pose> = {
  full: { rect: { x: 0, y: 0, width, height: height - CAPTION_HEIGHT, borderRadius: 0 }, border: 0, shadow: 0 },
  sticker: { rect: { x: 1432, y: 684, width: 388, height: 218, borderRadius: 26 }, border: 7, shadow: 1 },
  rough: { rect: { x: 1372, y: 650, width: 454, height: 252, borderRadius: 28 }, border: 7, shadow: 0 },
  monitor: {
    rect: {
      x: width / 2 + (MONITOR_INNER_RECT.x - width / 2) * DESK_SCALE,
      y: height / 2 + (MONITOR_INNER_RECT.y - height / 2) * DESK_SCALE + DESK_Y,
      width: MONITOR_INNER_RECT.width * DESK_SCALE,
      height: MONITOR_INNER_RECT.height * DESK_SCALE,
      borderRadius: MONITOR_INNER_RECT.borderRadius * DESK_SCALE,
    },
    border: 0,
    shadow: 0,
  },
};

const flights = Object.values(presenterTransitions);
const placements = [
  { first: 1, last: 1, pose: 'full' },
  { first: 4, last: 4, pose: 'full' },
  { first: 5, last: 5, pose: 'rough' },
  { first: 8, last: 8, pose: 'full' },
  { first: 9, last: 9, pose: 'monitor' },
  { first: 12, last: 12, pose: 'full' },
  { first: 15, last: 15, pose: 'full' },
] as const;

const ease = Easing.bezier(0.65, 0, 0.35, 1);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

export function presenterPoseAt(frame: number): (Pose & { opacity: number }) | undefined {
  const flight = flights.find(({ from, lead, duration }) => frame >= from - lead && frame < from + duration);
  if (flight) {
    const source = poses[flight.start];
    if (frame < flight.from) {
      const p = Easing.out(Easing.cubic)((frame - flight.from + flight.lead + 1) / flight.lead);
      return { ...source, rect: { ...source.rect, y: source.rect.y + 20 * (1 - p) }, opacity: p };
    }

    const target = poses[flight.end];
    const p = ease((frame - flight.from) / (flight.duration - 1));
    return {
      rect: interpolateSharedRect(source.rect, target.rect, p, -14),
      border: flight.end === 'monitor' ? 6 * Math.sin(Math.PI * p) : lerp(source.border, target.border, p),
      shadow: lerp(source.shadow, target.shadow, p) + 0.38 * Math.sin(Math.PI * p),
      opacity: 1,
    };
  }

  const shot = placements.find(({ first, last }) => frame >= shots[first - 1].from && frame < shots[last].from);
  if (shot) return { ...poses[shot.pose], opacity: 1 };
}

function roundedMask(width: number, height: number, radius: number) {
  if (radius <= 0) return undefined;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none"><rect width="100%" height="100%" rx="${radius}" fill="${COLORS.paper}"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** One decoder on the composition's absolute clock, independent of shot sequences. */
export function PresenterTrack() {
  const pose = presenterPoseAt(useCurrentFrame());
  if (!pose) return null;
  const { rect, border, opacity, shadow } = pose;
  const radius = rect.borderRadius ?? 0;
  return <div style={{ position: 'absolute', left: rect.x, top: rect.y, width: rect.width, height: rect.height, opacity,
    borderRadius: radius, boxShadow: shadow > 0 ? `0 14px 34px ${alpha(COLORS.ink, shadow * 0.20)}` : undefined }}>
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: COLORS.paper,
      maskImage: roundedMask(rect.width, rect.height, radius), maskSize: '100% 100%', maskRepeat: 'no-repeat' }}>
      <div style={{ position: 'absolute', inset: border, overflow: 'hidden',
        maskImage: roundedMask(rect.width - 2 * border, rect.height - 2 * border, radius - border), maskSize: '100% 100%', maskRepeat: 'no-repeat' }}>
        <OffthreadVideo src={staticFile('ai-editing-v3/recording-crop.mp4')} muted style={{
          display: 'block', width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top',
        }} />
      </div>
    </div>
  </div>;
}

export function presenterMoveProgress(localFrame: number, from: number, until: number) {
  return interpolate(localFrame, [from, until], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
}

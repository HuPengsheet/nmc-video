import { spring } from 'remotion';
import { Shot, TravelSegment } from '../../lib/camera';
import { VIDEO } from '../../theme';
import { INTRO_X, PITCH, SIZE } from './layout';

const INTRO = 42;
const STEP = 32;
const PULLBACK = 28;
const whip = (t: number) => spring({
  fps: VIDEO.fps, frame: t * 18, durationInFrames: 18,
  config: { damping: 17, stiffness: 175, mass: 0.85 },
});

export const totalFrames = (count: number) => INTRO + STEP * count + 76;

export const buildTimeline = (count: number) => {
  const intro = { focusX: INTRO_X, focusY: 0, zoom: 1.25 };
  const shots: Shot[] = [{ ...intro, at: 0 }, { ...intro, at: INTRO }];
  const travels: TravelSegment[] = [];
  const cues = Array.from({ length: count }, (_, i) => {
    const start = INTRO + i * STEP;
    const focus = { focusX: i * PITCH, focusY: 0, zoom: 1.72 };
    shots.push({ ...focus, at: start + 18, ease: whip }, { ...focus, at: start + STEP });
    travels.push({ start, end: start + 18 });
    return start + 5;
  });
  const wideAt = INTRO + count * STEP + PULLBACK;
  const span = (count - 1) * PITCH;
  shots.push({
    at: wideAt, focusX: span / 2, focusY: -26,
    zoom: Math.min(1.18, VIDEO.width * 0.81 / (span + SIZE)),
  });
  return { shots, travels, cues, wideAt, duration: totalFrames(count) };
};

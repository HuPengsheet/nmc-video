import { CameraHud } from '../ch3-brief-showcase/CameraHud';
import { mono, ramp } from '../ch3-brief-showcase/motion';
import { StudioCamera } from '../../lib/StudioCamera';
import { OffthreadVideo, useCurrentFrame } from 'remotion';
import { MagicMoveBridgeLayer, interpolateSharedRect, type SharedBridgeItem, type SharedRect } from '../../lib/SharedElements';
import { SHADOW_TILE } from '../../lib/tactile';
import { alpha, COLORS, FONT_STACK, VIDEO } from '../../theme';
import { CAPTION_HEIGHT } from './CaptionBand';
import { RECORDING } from './RealTalkingHead';
import { CHAPTERS, SHOTS } from './timeline';

const full: SharedRect = { x: 0, y: 0, width: VIDEO.width, height: VIDEO.height - CAPTION_HEIGHT, borderRadius: 0 };
const dock: SharedRect = { x: 1612, y: 796, width: 276, height: 162, borderRadius: 24 };
const tags = ['开场', '01 粗剪', '02 动效', '03 讲解动画', '收尾'];
const fullShots = new Set(['intro-camera', 'rough-cut-camera', 'rough-cut-result', 'motion-camera', 'explainer-camera']);

const heroRight = { x: 1064, y: 174, width: 760, height: 428, borderRadius: 24 };
const centerHero = { x: 700, y: 204, width: 520, height: 292, borderRadius: 24 };

function poseFor(id: string, local: number) {
  if (id !== 'ch3-brief') return { rect: fullShots.has(id) ? full : dock, hud: 0 };
  const docking = local < 740;
  const travel = 1 - (1 - (docking ? ramp(local, 238, 260) : ramp(local, 740, 762))) ** 3;
  return {
    rect: docking ? interpolateSharedRect(heroRight, dock, travel) : interpolateSharedRect(dock, centerHero, travel),
    hud: docking ? 1 - travel : travel,
  };
}

// An explicit alpha mask keeps Chromium's rounded video corners consistent when
// a rendering tab seeks directly to a docked frame or arrives there from fullscreen.
function roundedMask(width: number, height: number, radius: number) {
  if (radius === 0) return undefined;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" rx="${radius}" fill="${COLORS.paper}"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

function PresenterSurface({ rect, tag, heroHud, useRealRecording }: { heroHud: number; rect: SharedRect; tag: string; useRealRecording: boolean }) {
  const frame = useCurrentFrame();
  const docked = (full.width - rect.width) / (full.width - dock.width);
  const border = 6 * docked * (1 - heroHud) + 3 * heroHud;
  const radius = rect.borderRadius ?? 0;
  return <>
    <div style={{ position: 'absolute', inset: 0, borderRadius: radius, boxShadow: docked > 0 ? SHADOW_TILE : undefined }} />
    <div data-presenter-pip={docked > 0 ? '' : undefined} style={{
      position: 'absolute', inset: 0, overflow: 'hidden', background: COLORS.paper,
      maskImage: roundedMask(rect.width, rect.height, radius), maskSize: '100% 100%',
    }}>
      <div style={{ position: 'absolute', inset: 0, background: COLORS.ink, opacity: heroHud,
        borderRadius: radius, boxShadow: `inset 0 0 0 1px ${alpha(COLORS.paper, 0.16)}` }} />
      <div style={{
        position: 'absolute', inset: border, overflow: 'hidden',
        maskImage: roundedMask(rect.width - 2 * border, rect.height - 2 * border, Math.max(0, radius - border)),
        maskSize: '100% 100%', background: COLORS.ink,
      }}>
        {useRealRecording ? <OffthreadVideo src={RECORDING} muted style={{
          width: '100%', height: `calc(100% + ${CAPTION_HEIGHT * (1 - docked)}px)`, objectFit: 'cover',
          scale: 1 + 0.52 * docked, transformOrigin: '50% 49%',
        }} /> : <StudioCamera docked={docked} />}
        {heroHud > 0 && <div style={{ position: 'absolute', left: 0, top: 0, width: 760, height: 428,
          scale: `${(rect.width - 2 * border) / 760} ${(rect.height - 2 * border) / 428}`,
          transformOrigin: 'top left', color: COLORS.paper, fontFamily: mono, opacity: heroHud }}>
          <CameraHud f={frame} />
        </div>}
        {docked > 0.72 && heroHud < 0.2 && <div style={{
          position: 'absolute', bottom: 7, left: 8, display: 'flex', alignItems: 'center', gap: 6,
          padding: '3px 9px', borderRadius: 16, font: `700 15px/20px ${FONT_STACK}`,
          color: COLORS.paper, background: alpha(COLORS.ink, 0.9), opacity: ramp(docked, 0.72, 1) * (1 - ramp(heroHud, 0, 0.2)),
        }}>
          <i style={{ width: 7, height: 7, borderRadius: '50%', background: COLORS.accent }} />
          {tag}
        </div>}
      </div>
    </div>
  </>;
}

/** One untrimmed, muted decoder on the global clock, including the flight frames. */
export function PresenterPiP({ useRealRecording }: { useRealRecording: boolean }) {
  const frame = useCurrentFrame();
  const index = SHOTS.findIndex(({ nextCut }) => frame < nextCut);
  const shot = SHOTS[index];
  const previous = SHOTS[index - 1];
  const age = frame - shot.startFrame;
  const toPose = poseFor(shot.id, age);
  const fromPose = previous ? poseFor(previous.id, frame - previous.startFrame) : toPose;
  const length = previous?.transitionOut?.durationInFrames ?? 0;
  const shutter = previous?.transitionOut?.kind === 'chapter-shutter';
  const moving = fromPose.rect !== toPose.rect && age < length && !shutter;
  const settled = shutter && age < length / 2 ? fromPose : toPose;
  const tag = tags[CHAPTERS.filter(({ start }) => frame >= start + (start > 0 ? 6 : 0)).length - 1];
  const item: SharedBridgeItem = {
    fromId: 'presenter', toId: 'presenter',
    from: (moving ? fromPose : settled).rect, to: (moving ? toPose : settled).rect,
    render: (p, rect) => <PresenterSurface heroHud={moving ? fromPose.hud * (1 - p) + toPose.hud * p : settled.hud} rect={rect} tag={tag} useRealRecording={useRealRecording} />,
  };
  const phase = moving ? age / (length - 1) : 1;
  // Clear the screen early when docking. Let the outgoing panel move first when expanding.
  const travel = toPose.rect === dock ? 1 - Math.pow(1 - phase, 1.65) : Math.pow(phase, 1.5);
  return <MagicMoveBridgeLayer bridges={[item]} length={moving ? length : 1} age={travel * (length - 1)} />;
}

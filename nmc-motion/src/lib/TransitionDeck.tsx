import type { CSSProperties, ReactNode } from 'react';
import {
  AbsoluteFill,
  Easing,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { alpha, COLORS } from '../theme';
import { EMPTY_SHARED_IDS, MagicMoveBridgeLayer, SharedElementContext, type SharedBridgeItem } from './SharedElements';
import type { CarrierId } from './manifest';
import { SHADOW_TILE } from './tactile';

export type TransitionKind =
  | 'magic-move'
  | 'none'
  | 'whip-left'
  | 'push-up'
  | 'zoom-into-card'
  | 'card-expand'
  | 'panel-retract'
  | 'chapter-shutter';

export interface ShotTransition {
  kind: TransitionKind;
  durationInFrames?: number;
  bridges?: readonly SharedBridgeItem[];
  backdrop?: 'shared-canvas' | 'crossfade';
  focalPoint?: { x: number; y: number };
}

export function inferTransition(
  fromCarrier: CarrierId,
  toCarrier: CarrierId,
  isChapterChange = false,
): ShotTransition {
  if (isChapterChange) return { kind: 'chapter-shutter' };
  if (fromCarrier === 'C1_fullscreen') {
    return {
      kind: toCarrier === 'C1_fullscreen' ? 'whip-left' : 'panel-retract',
    };
  }
  return { kind: toCarrier === 'C1_fullscreen' ? 'card-expand' : 'none' };
}

interface TimedShot {
  durationInFrames: number;
  transitionOut?: ShotTransition;
}
interface DeckShot extends TimedShot {
  name?: string;
  /** Camera overlays may sit above a persistent video carrier. */
  foreground?: boolean;
  overlay?: ReactNode;
  content: ReactNode;
}

function duration(seam?: ShotTransition) {
  if (!seam || seam.kind === 'none') return 0;
  if (seam.durationInFrames !== undefined) return seam.durationInFrames;
  if (seam.kind === 'magic-move') return 18;
  return seam.kind === 'zoom-into-card' ? 14 : 12;
}

export function computeDeckSchedule(shots: readonly TimedShot[]) {
  let totalFrames = 0;
  let incoming = 0;
  const startFrames = shots.map((shot, index) => {
    const start = totalFrames;
    const outgoing =
      index < shots.length - 1 ? duration(shot.transitionOut) : 0;
    if (
      !Number.isSafeInteger(shot.durationInFrames) ||
      shot.durationInFrames <= 0 ||
      !Number.isSafeInteger(outgoing) ||
      outgoing < 0 ||
      incoming + outgoing > shot.durationInFrames
    ) {
      throw new RangeError(
        `Invalid duration or overlapping transition windows in shot ${index}`,
      );
    }
    totalFrames += shot.durationInFrames - outgoing;
    incoming = outgoing;
    return start;
  });
  return { startFrames, totalFrames };
}

const ease = Easing.inOut(Easing.cubic);

function panelStyle(
  seam: ShotTransition,
  age: number,
  entering: boolean,
  fps: number,
): CSSProperties {
  const length = duration(seam);
  const p = ease(age / length);
  const displacement = entering ? 1 - p : -p;
  const distance = Math.abs(displacement);
  switch (seam.kind) {
    case 'magic-move': {
      const t = age / Math.max(1, length - 1);
      const fade = seam.backdrop === 'crossfade' ? ease(t) :
        ease(entering ? Math.max(0, (t - 0.45) / 0.55) : Math.min(1, t / 0.48));
      return { opacity: entering ? fade : 1 - fade, scale: entering ? 0.975 + 0.025 * fade : 1 - 0.03 * fade };
    }
    case 'whip-left':
      return {
        translate: `${100 * displacement}% 0`,
        rotate: `${1.4 * displacement}deg`,
        scale: 1 - 0.06 * distance,
      };
    case 'push-up':
      return {
        translate: `0 ${100 * displacement}%`,
        scale: 1 - 0.05 * distance,
        boxShadow: entering ? SHADOW_TILE : undefined,
      };
    case 'zoom-into-card': {
      const { x, y } = seam.focalPoint ?? { x: 0.5, y: 0.5 };
      return entering
        ? {
            scale:
              0.78 +
              0.22 *
                spring({
                  frame: age,
                  fps,
                  durationInFrames: length,
                  config: { damping: 18, stiffness: 180 },
                }),
            opacity: ease(Math.max(0, (p - 0.38) / 0.62)),
          }
        : {
            transformOrigin: `${x * 100}% ${y * 100}%`,
            scale: 1 + 1.4 * p,
            opacity: Math.min(1, 2 * (1 - p)),
          };
    }
    case 'card-expand':
      return entering
        ? {
            translate: `${21.875 * distance}% 0`,
            scale: 1 - 0.72 * distance,
            borderRadius: 44 * distance,
            opacity: ease(Math.min(1, age / Math.max(1, length / 4))),
            boxShadow: SHADOW_TILE,
            outline: `6px solid ${alpha(COLORS.accent, distance)}`,
          }
        : { scale: 1 - 0.04 * p, opacity: 1 - 0.13 * p };
    case 'panel-retract':
      return entering
        ? { scale: 1 + 0.04 * distance }
        : {
            translate: `${-87.5 * p}% 0`,
            rotate: `${-3.5 * p}deg`,
            scale: 1 - 0.32 * p,
            outline: `${10 * p}px solid ${COLORS.paper}`,
            borderRadius: 30 * p,
            boxShadow: SHADOW_TILE,
          };
    case 'chapter-shutter':
      return { opacity: entering === age >= length / 2 ? 1 : 0 };
    case 'none':
      return {};
  }
}

function SeamAccent({ seam }: { seam: ShotTransition }) {
  const p = ease(useCurrentFrame() / duration(seam));
  const pulse = 4 * p * (1 - p);
  switch (seam.kind) {
    case 'whip-left':
      return (
        <div
          style={{
            position: 'absolute',
            inset: '0 auto 0 0',
            left: `${100 * (1 - p)}%`,
            width: 6,
            background: COLORS.accent,
            opacity: 0.75 * pulse,
          }}
        />
      );
    case 'zoom-into-card': {
      const { x, y } = seam.focalPoint ?? { x: 0.5, y: 0.5 };
      return (
        <div
          style={{
            position: 'absolute',
            left: `${100 * x}%`,
            top: `${100 * y}%`,
            translate: '-50% -50%',
            width: 64 + 220 * p,
            aspectRatio: '1',
            borderRadius: '50%',
            border: `4px solid ${alpha(COLORS.paper, 0.7 * pulse)}`,
          }}
        />
      );
    }
    case 'chapter-shutter':
      return (
        <AbsoluteFill
          style={{
            width: '124%',
            left: `${-124 + 224 * p}%`,
            background: COLORS.accent,
            clipPath: 'polygon(4% 0,100% 0,96% 100%,0 100%)',
          }}
        >
          <AbsoluteFill
            style={{
              background: COLORS.ink,
              clipPath: 'polygon(0 0,85% 0,81% 100%,0 100%)',
            }}
          />
        </AbsoluteFill>
      );
    default:
      return null;
  }
}

export function TransitionDeck({ shots, carrier }: { shots: readonly DeckShot[]; carrier?: ReactNode }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { startFrames } = computeDeckSchedule(shots);
  const tabletop = shots.some(({ transitionOut }, i) => transitionOut?.kind === 'magic-move'
    && transitionOut.backdrop === 'shared-canvas' && frame >= startFrames[i + 1]
    && frame < startFrames[i + 1] + duration(transitionOut));
  return (
    <AbsoluteFill
      style={{
        backgroundImage: tabletop ? `radial-gradient(${alpha(COLORS.ink, 0.09)} 1px, transparent 1px)` : undefined,
        backgroundSize: '42px 42px',
        isolation: 'isolate',
        overflow: 'hidden',
        backgroundColor: COLORS.canvas,
      }}
    >
      {shots.map((shot, i) => {
        const start = startFrames[i];
        const previous = shots[i - 1]?.transitionOut;
        const entering = frame < start + duration(previous);
        const age = entering ? frame - start : frame - startFrames[i + 1];
        const seam = entering ? previous : shot.transitionOut;
        const active = seam && age >= 0 && age < duration(seam);
        const hidden = active && seam.kind === 'magic-move'
          ? new Set(seam.bridges?.map((item) => entering ? item.toId : item.fromId))
          : EMPTY_SHARED_IDS;
        return (
          <Sequence
            key={i}
            name={shot.name}
            from={start}
            durationInFrames={shot.durationInFrames}
            layout="none"
          >
            <AbsoluteFill style={{
              zIndex: shot.foreground ? 2 : active && !entering && seam.kind === 'panel-retract' ? 1 : 0,
            }}>
              <AbsoluteFill style={{ overflow: 'hidden', ...(active ? panelStyle(seam, age, entering, fps) : {}) }}>
                <SharedElementContext.Provider value={hidden}>{shot.content}</SharedElementContext.Provider>
              </AbsoluteFill>
            </AbsoluteFill>
            {shot.overlay && <AbsoluteFill style={{
              zIndex: 2, pointerEvents: 'none', overflow: 'hidden', ...(active ? panelStyle(seam, age, entering, fps) : {}),
            }}>
              <SharedElementContext.Provider value={hidden}>{shot.overlay}</SharedElementContext.Provider>
            </AbsoluteFill>}
          </Sequence>
        );
      })}
      {carrier && <AbsoluteFill style={{ zIndex: 1, pointerEvents: 'none' }}>{carrier}</AbsoluteFill>}
      {shots.slice(0, -1).map(
        ({ transitionOut }, i) =>
          transitionOut &&
          duration(transitionOut) > 0 && (
            <Sequence
              key={i}
              name={transitionOut.kind}
              from={startFrames[i + 1]}
              durationInFrames={duration(transitionOut)}
              style={{ zIndex: 3 }}
            >
              {transitionOut.kind === 'magic-move'
                ? <MagicMoveBridgeLayer bridges={transitionOut.bridges ?? []} length={duration(transitionOut)} />
                : <SeamAccent seam={transitionOut} />}
            </Sequence>
          ),
      )}
    </AbsoluteFill>
  );
}

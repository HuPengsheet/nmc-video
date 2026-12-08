import { createContext, useContext, type CSSProperties, type ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { COLORS, alpha, VIDEO } from '../theme';

export const EMPTY_SHARED_IDS: ReadonlySet<string> = new Set();
export const SharedElementContext = createContext<ReadonlySet<string>>(EMPTY_SHARED_IDS);
const ProjectionContext = createContext<string | null>(null);

export function useSharedElementHidden(id: string) {
  return useContext(SharedElementContext).has(id);
}

/** Replaces the original div, preserving its layout, paint and stacking order. */
export function SharedElement({ id, style, children }: {
  id?: string; style?: CSSProperties; children?: ReactNode;
}) {
  const hidden = useSharedElementHidden(id ?? '');
  const projected = useContext(ProjectionContext);
  return <div data-shared-element={id} style={{
    ...style, ...(hidden && { opacity: 0 }), ...(id && projected === id && { visibility: 'visible' }),
  }}>{children}</div>;
}

export interface SharedRect {
  x: number; y: number; width: number; height: number; borderRadius?: number; rotate?: number;
}

export interface SharedBridgeItem {
  fromId: string;
  toId: string;
  from: SharedRect;
  to: SharedRect;
  surface?: { fromBg: string; toBg: string; fromBorder?: string; toBorder?: string; shadow?: string; nativeFaces?: boolean };
  /** Shell morph exchanges complete faces on either side of a text-free material transition. */
  contentBlend?: 'dissolve' | 'wipe' | 'shell-morph';
  fromContent?: ReactNode;
  toContent?: ReactNode;
  /** The bridge owns positioning. Return content in local box coordinates. */
  render?: (progress: number, rect: SharedRect) => ReactNode;
  arcY?: number;
  arcX?: number;
  /** Bézier offsets from the two linear controls, in stage pixels. */
  route?: { leave: { x: number; y: number }; arrive: { x: number; y: number } };
  /** Shrink earlier (>1) when a large object travels through a narrow clearance. */
  sizeExponent?: number;
  delayFrames?: number;
  zIndex?: number;
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export function flightProgress(age: number, length: number, delay = 0) {
  if (length <= 1) return 1;
  const start = Math.max(0, Math.min(length - 2, delay));
  const t = Math.max(0, Math.min(1, (age - start) / (length - 1 - start)));
  // Minimum-jerk easing gives both endpoints zero velocity and acceleration.
  return t * t * t * (10 + t * (6 * t - 15));
}

export function interpolateSharedRect(from: SharedRect, to: SharedRect, p: number, arcY = 0, arcX = 0): SharedRect {
  return {
    x: mix(from.x, to.x, p) + arcX * 4 * p * (1 - p), y: mix(from.y, to.y, p) + arcY * 4 * p * (1 - p),
    width: mix(from.width, to.width, p), height: mix(from.height, to.height, p),
    borderRadius: mix(from.borderRadius ?? 0, to.borderRadius ?? 0, p),
    rotate: mix(from.rotate ?? 0, to.rotate ?? 0, p),
  };
}

const PreserveAspect = createContext(false);
const FlightRect = createContext<SharedRect | null>(null);

/** Repaint one marked object from a frozen native scene, including its fonts, children and shadow. */
export function SharedElementProjection({ id, bounds, children }: {
  id: string; bounds: SharedRect; children: ReactNode;
}) {
  const current = useContext(FlightRect) ?? bounds;
  const uniform = useContext(PreserveAspect);
  const sx = current.width / bounds.width, sy = current.height / bounds.height;
  const fit = Math.min(sx, sy);
  return <div style={{
    position: 'absolute', left: uniform ? (current.width - fit * bounds.width) / 2 : 0,
    top: uniform ? (current.height - fit * bounds.height) / 2 : 0, transformOrigin: '0 0',
    scale: uniform ? fit : `${sx} ${sy}`,
  }}>
    <div style={{
      position: 'absolute', left: -bounds.x, top: -bounds.y, width: VIDEO.width, height: VIDEO.height,
      visibility: 'hidden',
    }}>
      <SharedElementContext.Provider value={EMPTY_SHARED_IDS}>
        <ProjectionContext.Provider value={id}>{children}</ProjectionContext.Provider>
      </SharedElementContext.Provider>
    </div>
  </div>;
}

function BridgeContent({ item, blend, width }: { item: SharedBridgeItem; blend: number; width: number }) {
  // Leave room for sticker tags and shadows outside the authored bounds.
  const bleed = 80;
  const feather = 60;
  const edge = (width + 2 * bleed + feather) * blend - feather / 2;
  return <AbsoluteFill style={{ isolation: 'isolate' }}>
    {[false, true].map((target) => {
      const weight = target ? blend : 1 - blend;
      if (weight <= 0) return null;
      const wipe = item.contentBlend === 'wipe' && weight < 1;
      const opaque = COLORS.ink;
      const clear = alpha(COLORS.ink, 0);
      const mask = `linear-gradient(90deg, ${target ? opaque : clear} ${edge - feather / 2}px, ${target ? clear : opaque} ${edge + feather / 2}px)`;
      return <div key={String(target)} style={{
        position: 'absolute', inset: -bleed, opacity: wipe ? 1 : weight,
        mixBlendMode: 'plus-lighter', maskImage: wipe ? mask : undefined,
      }}>
        <div style={{ position: 'absolute', inset: bleed }}>{target ? item.toContent : item.fromContent}</div>
      </div>;
    })}
  </AbsoluteFill>;
}

function BridgeSurface({ surface, blend }: { surface: NonNullable<SharedBridgeItem['surface']>; blend: number }) {
  return <AbsoluteFill style={{ isolation: 'isolate', borderRadius: 'inherit' }}>
    {[false, true].map((target) => <AbsoluteFill key={String(target)} style={{
      opacity: target ? blend : 1 - blend, mixBlendMode: 'plus-lighter',
      borderRadius: 'inherit', boxSizing: 'border-box',
      background: target ? surface.toBg : surface.fromBg,
      border: target ? surface.toBorder : surface.fromBorder,
    }} />)}
  </AbsoluteFill>;
}

function smoothRange(p: number, start: number, end: number) {
  const t = Math.max(0, Math.min(1, (p - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

function ShellMorph({ item, progress }: { item: SharedBridgeItem; progress: number }) {
  const from = 1 - smoothRange(progress, 0.06, 0.44);
  const to = smoothRange(progress, 0.52, 0.92);
  const face = from || to;
  // A projected native face already paints its rotated edge, rim, tags and shadow.
  // Complement its alpha with the material so the first and last frames are exact.
  const material = item.surface?.nativeFaces ? 1 - face : 1;
  return <PreserveAspect.Provider value>
    {item.surface && material > 0 && <AbsoluteFill style={{
      borderRadius: 'inherit', overflow: 'hidden', opacity: material,
      boxShadow: item.surface.shadow, mixBlendMode: 'plus-lighter',
    }}>
      <BridgeSurface surface={item.surface} blend={progress} />
      <AbsoluteFill style={{ borderRadius: 'inherit',
        boxShadow: `inset 0 2px 2px ${alpha(COLORS.paper, 0.22)}, inset 0 -3px 4px ${alpha(COLORS.ink, 0.09)}`,
      }} />
    </AbsoluteFill>}
    {face > 0 && <AbsoluteFill data-flight-face={from ? 'from' : 'to'} style={{
      opacity: face, mixBlendMode: item.surface?.nativeFaces ? 'plus-lighter' : undefined,
      borderRadius: 'inherit', overflow: item.surface?.nativeFaces ? undefined : 'hidden',
    }}>{from ? item.fromContent : item.toContent}</AbsoluteFill>}
  </PreserveAspect.Provider>;
}

export function MagicMoveBridgeLayer({ bridges, length, age: controlledAge }: {
  bridges: readonly SharedBridgeItem[]; length: number; age?: number;
}) {
  const frame = useCurrentFrame();
  const age = controlledAge ?? frame;
  return <AbsoluteFill style={{ pointerEvents: 'none' }}>
    {bridges.map((item) => {
      const p = flightProgress(age, length, item.delayFrames);
      const rect = interpolateSharedRect(item.from, item.to, p, item.arcY, item.arcX);
      if (item.route) {
        const a = 3 * (1 - p) ** 2 * p, b = 3 * (1 - p) * p ** 2;
        rect.x += a * item.route.leave.x + b * item.route.arrive.x;
        rect.y += a * item.route.leave.y + b * item.route.arrive.y;
      }
      if (item.sizeExponent !== undefined) {
        const size = 1 - (1 - p) ** item.sizeExponent;
        rect.width = mix(item.from.width, item.to.width, size);
        rect.height = mix(item.from.height, item.to.height, size);
        rect.borderRadius = mix(item.from.borderRadius ?? 0, item.to.borderRadius ?? 0, size);
      }
      const shell = item.contentBlend === 'shell-morph';
      const blendPhase = Math.max(0, Math.min(1, (p - 0.2) / 0.6));
      const blend = blendPhase * blendPhase * (3 - 2 * blendPhase);
      return <div key={item.fromId + '/' + item.toId} data-flight-from={item.fromId} data-flight-to={item.toId} style={{
        position: 'absolute', left: rect.x, top: rect.y, width: rect.width, height: rect.height,
        borderRadius: rect.borderRadius, rotate: `${rect.rotate}deg`, zIndex: item.zIndex,
        isolation: 'isolate', boxShadow: shell ? undefined : item.surface?.shadow, overflow: item.surface && !shell ? 'hidden' : undefined,
      }}>
        <FlightRect.Provider value={rect}>
          {!shell && item.surface && <BridgeSurface surface={item.surface} blend={blend} />}
          {item.render ? item.render(p, rect) : shell ? <ShellMorph item={item} progress={p} /> : <BridgeContent item={item} blend={blend} width={rect.width} />}
        </FlightRect.Provider>
      </div>;
    })}
  </AbsoluteFill>;
}

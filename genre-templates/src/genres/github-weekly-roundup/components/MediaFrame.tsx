import { useLayoutEffect, useMemo, useRef, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { Freeze, Img, Loop, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { EASE_CAMERA, EASE_SETTLE } from '../engine/camera';
import { alpha } from '../engine/color';
import { clamp01, enter, SPRING_GENTLE } from '../engine/springs';
import type { MediaFocusBox } from '../schema';
import { StickerTag } from '../styles/tactile-canvas/primitives';
import { COLORS, FONT_STACK, SHADOWS } from '../styles/tactile-canvas/tokens';

export type HighlightBox = MediaFocusBox;
export const MEDIA_FRAME_BORDER = 6;

export type MediaSpotlight = {
  /** Inclusive shot-local frame interval. */
  from: number;
  to: number;
  /** Bounds in percent of the media plane, in the same coordinates as highlightBox. */
  box: MediaFocusBox;
  label?: string;
  labelPlacement?: 'top' | 'bottom' | 'inside-top-left' | 'inside-bottom-right';
  /** Additional zoom around the target, multiplied by the frame's scale. */
  zoom?: number;
};

type FrameProps = {
  src: string;
  width?: CSSProperties['width'];
  height?: CSSProperties['height'];
  style?: CSSProperties;
  objectFit?: CSSProperties['objectFit'];
  objectPosition?: CSSProperties['objectPosition'];
  scale?: number;
  panX?: number;
  panY?: number;
  transformOrigin?: CSSProperties['transformOrigin'];
  /** Optional sizing and position of the image plane before the camera transform. */
  mediaStyle?: CSSProperties;
  /** Initial tilt in degrees, smoothed to a level frame. */
  tilt?: number;
  blur?: number;
  sourceLabel?: string;
  topBar?: string;
  badge?: ReactNode;
  badgeVariant?: 'accent' | 'ink';
  badgeCorner?: 'top-right' | 'top-left';
  overlay?: ReactNode;
  /** Percentages on the media plane before scale and pan. Match its size to the source for pixel alignment. */
  highlightBox?: HighlightBox;
  highlightOpacity?: number;
  spotlights?: MediaSpotlight[];
  dimOpacity?: number;
};

export type RealImageFrameProps = FrameProps & { alt?: string };

export type RealVideoFrameProps = FrameProps & {
  /** Length of the source clip in frames at sourceFps. */
  durationInFrames: number;
  sourceFps?: number;
  /** Initial offset in source frames. */
  startFrom?: number;
  playbackRate?: number;
  /** Repeat from startFrom. The default holds the last played frame. */
  loop?: boolean;
};

const SPOTLIGHT_EASE_FRAMES = 8;
const MAX_MORPH_GAP = 10;
const MAX_SPOTLIGHT_DIM_OPACITY = 0.18;
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));
const lerp = (from: number, to: number, progress: number) => from + (to - from) * progress;
const centerX = (box: MediaFocusBox) => box.left + box.width / 2;
const centerY = (box: MediaFocusBox) => box.top + box.height / 2;

const spotlightTrack = (spotlights: MediaSpotlight[]) => {
  const ordered = [...spotlights].sort((a, b) => a.from - b.from);
  let group = { from: 0, to: 0 };
  return ordered.map((cue, index) => {
    const previous = ordered[index - 1];
    const morphFrom = previous && cue.from - previous.to <= MAX_MORPH_GAP ? previous : undefined;
    if (morphFrom) group.to = Math.max(group.to, cue.to);
    else group = { from: cue.from, to: cue.to };
    // Use the gap to start moving while keeping the dim layer up across both cues.
    const startsAt = morphFrom
      ? Math.max(morphFrom.from, cue.from - SPOTLIGHT_EASE_FRAMES, Math.min(morphFrom.to, cue.from))
      : cue.from;
    return { cue, group, morphFrom, startsAt };
  });
};

const sampleSpotlight = (track: ReturnType<typeof spotlightTrack>, frame: number) => {
  let index = track.length - 1;
  while (index >= 0 && frame < track[index].startsAt) index -= 1;
  if (index < 0) return null;

  const { cue, group, morphFrom, startsAt } = track[index];
  const next = track[index + 1];
  if (frame > group.to) return null;

  const moveFrames = Math.min(SPOTLIGHT_EASE_FRAMES, Math.max(1, (next?.startsAt ?? Infinity) - startsAt));
  const move = morphFrom ? EASE_CAMERA(clamp01((frame - startsAt) / moveFrames)) : 1;
  const fadeIn = EASE_SETTLE(clamp01((frame - group.from) / SPOTLIGHT_EASE_FRAMES));
  const fadeOut = EASE_CAMERA(clamp01((group.to + 1 - frame) / SPOTLIGHT_EASE_FRAMES));
  const progress = fadeIn * fadeOut;
  const box = morphFrom && move < 1 ? {
    left: lerp(morphFrom.box.left, cue.box.left, move),
    top: lerp(morphFrom.box.top, cue.box.top, move),
    width: lerp(morphFrom.box.width, cue.box.width, move),
    height: lerp(morphFrom.box.height, cue.box.height, move),
  } : cue.box;
  const labelCue = morphFrom && move < 0.5 ? morphFrom : cue;
  const revealLabel = EASE_SETTLE(clamp01((frame - labelCue.from + 1) / 4));
  return {
    box, progress,
    zoom: lerp(1, lerp(morphFrom?.zoom ?? cue.zoom ?? 1, cue.zoom ?? 1, move), progress),
    label: labelCue.label,
    labelPlacement: labelCue.labelPlacement,
    labelProgress: progress * Math.abs(1 - 2 * move) * revealLabel,
  };
};

const SpotlightSticker = ({
  planeRef, box, label, placement, progress, scale, zoom, panX, panY,
}: {
  planeRef: RefObject<HTMLDivElement | null>;
  box: MediaFocusBox;
  label: string;
  placement: MediaSpotlight['labelPlacement'];
  progress: number;
  scale: number;
  zoom: number;
  panX: number;
  panY: number;
}) => {
  const stickerRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const sticker = stickerRef.current;
    const plane = planeRef.current;
    const viewport = sticker?.parentElement;
    if (!sticker || !plane || !viewport) return;

    const position = () => {
      // Measure in viewport-local pixels so outer camera scale and frame tilt don't shift the sticker.
      const [originX, originY] = getComputedStyle(plane).transformOrigin.split(' ').map(parseFloat);
      const x = plane.offsetLeft + panX + originX + (centerX(box) * plane.clientWidth / 100 - originX) * scale;
      const y = plane.offsetTop + panY + originY + (centerY(box) * plane.clientHeight / 100 - originY) * scale;
      const halfWidth = box.width * plane.clientWidth / 200 * scale * zoom;
      const halfHeight = box.height * plane.clientHeight / 200 * scale * zoom;
      const { offsetWidth: width, offsetHeight: height } = sticker;
      const edge = 8;
      const gap = 7;
      const top = y - halfHeight;
      const bottom = y + halfHeight;
      const side = placement ?? (top >= height + gap + edge ? 'top' : 'bottom');
      const left = side === 'inside-top-left' ? x - halfWidth + gap
        : side === 'inside-bottom-right' ? x + halfWidth - width - gap : x - width / 2;
      const tops = {
        top: top - height - gap,
        bottom: bottom + gap,
        'inside-top-left': top + gap,
        'inside-bottom-right': bottom - height - gap,
      };
      sticker.style.left = `${clamp(left, edge, viewport.clientWidth - width - edge)}px`;
      sticker.style.top = `${clamp(tops[side], edge, viewport.clientHeight - height - edge)}px`;
    };

    position();
    const observer = new ResizeObserver(position);
    observer.observe(viewport);
    observer.observe(plane);
    observer.observe(sticker);
    return () => observer.disconnect();
  }, [box, label, panX, panY, placement, planeRef, scale, zoom]);

  return <div ref={stickerRef} data-media-spotlight-label style={{
    position: 'absolute', pointerEvents: 'none', boxSizing: 'border-box',
    width: 'max-content', maxWidth: 'calc(100% - 16px)', overflow: 'hidden',
    whiteSpace: 'nowrap', textOverflow: 'ellipsis',
    border: `2px solid ${COLORS.paper}`, borderRadius: 999, boxShadow: SHADOWS.sticker,
    color: COLORS.paper, background: COLORS.accent, padding: '4px 8px',
    fontFamily: FONT_STACK, fontSize: 16, fontWeight: 750, lineHeight: '19px',
    opacity: progress, scale: 0.88 + 0.12 * progress,
  }}>{label}</div>;
};

const MediaFrame = ({
  width = '100%',
  height,
  style,
  mediaStyle,
  scale = 1,
  panX = 0,
  panY = 0,
  transformOrigin,
  tilt = 0,
  sourceLabel,
  topBar,
  badge,
  badgeVariant = 'accent',
  badgeCorner = 'top-right',
  overlay,
  highlightBox,
  highlightOpacity = 1,
  spotlights,
  dimOpacity = MAX_SPOTLIGHT_DIM_OPACITY,
  children,
}: FrameProps & { children: ReactNode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const track = useMemo(() => spotlights ? spotlightTrack(spotlights) : [], [spotlights]);
  const spotlight = sampleSpotlight(track, frame);
  const planeRef = useRef<HTMLDivElement>(null);
  const zoom = spotlight?.zoom ?? 1;
  return (
    <div style={{
      position: 'relative', width, height, aspectRatio: height == null ? '16 / 9' : undefined,
      flexShrink: 0, display: 'flex', flexDirection: 'column', ...style,
      boxSizing: 'border-box', borderRadius: 26, border: `${MEDIA_FRAME_BORDER}px solid ${COLORS.paper}`,
      boxShadow: SHADOWS.card, background: COLORS.paper, overflow: 'hidden',
      rotate: tilt === 0 ? style?.rotate : `${tilt * (1 - enter(frame, 0, fps, SPRING_GENTLE))}deg`,
    }}>
      {topBar && <div style={{
        position: 'relative', flexShrink: 0, padding: '9px 18px', color: COLORS.ink,
        fontFamily: FONT_STACK, fontSize: 15, fontWeight: 650,
        borderBottom: `1px solid ${alpha(COLORS.ink, 0.13)}`,
      }}>{topBar}</div>}
      <div style={{position: 'relative', flex: 1, minHeight: 0, overflow: 'hidden'}}>
        <div ref={planeRef} style={{
          position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', ...mediaStyle,
          scale, translate: `${panX}px ${panY}px`, transformOrigin,
        }}>
          <div style={{
            position: 'absolute', inset: 0, scale: zoom === 1 ? undefined : zoom,
            transformOrigin: spotlight ? `${centerX(spotlight.box)}% ${centerY(spotlight.box)}%` : undefined,
          }}>
            {children}
            {highlightBox && <div aria-hidden style={{
              position: 'absolute', pointerEvents: 'none', boxSizing: 'border-box',
              left: `${highlightBox.left}%`, top: `${highlightBox.top}%`,
              width: `${highlightBox.width}%`, height: `${highlightBox.height}%`,
              border: `${4 / Math.max(1, scale)}px solid ${COLORS.accent}`,
              borderRadius: 11 / Math.max(1, scale),
              opacity: highlightOpacity * (1 - (spotlight?.progress ?? 0)),
            }} />}
            {spotlight && spotlight.progress > 0 && <div aria-hidden data-media-spotlight style={{
              position: 'absolute', pointerEvents: 'none',
              left: `${spotlight.box.left}%`, top: `${spotlight.box.top}%`,
              width: `${spotlight.box.width}%`, height: `${spotlight.box.height}%`,
              borderRadius: 10 / (scale * zoom),
              boxShadow: `0 0 0 9999px ${alpha(COLORS.ink, clamp(dimOpacity, 0, MAX_SPOTLIGHT_DIM_OPACITY) * spotlight.progress)}`,
            }}>
              <div style={{
                position: 'absolute', inset: 0, borderRadius: 'inherit',
                border: `${3 / (scale * zoom)}px solid ${COLORS.accent}`,
                boxShadow: `0 0 0 ${1 / (scale * zoom)}px ${alpha(COLORS.paper, 0.8)}`,
                opacity: spotlight.progress,
              }} />
            </div>}
          </div>
        </div>
        {sourceLabel && <div style={{
          position: 'absolute', left: 18, bottom: 16, padding: '5px 10px', borderRadius: 999,
          background: alpha(COLORS.ink, 0.78), color: COLORS.paper,
          fontFamily: FONT_STACK, fontSize: 15, fontWeight: 700, lineHeight: 1.3,
        }}>{sourceLabel}</div>}
        {badge && <StickerTag variant={badgeVariant} fontSize={23}
          rotateDeg={badgeCorner === 'top-right' ? 3 : -3} style={{
            position: 'absolute', top: 18,
            right: badgeCorner === 'top-right' ? 18 : undefined,
            left: badgeCorner === 'top-left' ? 18 : undefined,
          }}>{badge}</StickerTag>}
        {overlay}
        {spotlight?.label && spotlight.labelProgress > 0 && <SpotlightSticker
          planeRef={planeRef} box={spotlight.box} label={spotlight.label} placement={spotlight.labelPlacement}
          progress={spotlight.labelProgress} scale={scale} zoom={zoom} panX={panX} panY={panY} />}
      </div>
    </div>
  );
};

const assetStyle = ({objectFit = 'cover', objectPosition, blur}: FrameProps): CSSProperties => ({
  display: 'block', width: '100%', height: '100%', objectFit, objectPosition,
  filter: blur ? `blur(${blur}px)` : undefined,
});

export const RealImageFrame = ({ alt = '', ...props }: RealImageFrameProps) => (
  <MediaFrame {...props}>
    <Img src={staticFile(props.src)} alt={alt} style={assetStyle(props)} />
  </MediaFrame>
);

export const RealVideoFrame = ({
  durationInFrames, sourceFps = 30, startFrom = 0, playbackRate = 1, loop = false, ...props
}: RealVideoFrameProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!Number.isInteger(durationInFrames) || durationInFrames < 1 ||
      !Number.isFinite(sourceFps) || sourceFps <= 0 ||
      !Number.isFinite(playbackRate) || playbackRate <= 0 || !Number.isFinite(startFrom)) {
    throw new Error('RealVideoFrame requires valid source frame count, FPS, start offset and playback rate.');
  }

  const sourceEnd = durationInFrames * fps / sourceFps;
  const trimBefore = Math.min(Math.max(0, Math.round(startFrom * fps / sourceFps)), Math.ceil(sourceEnd) - 1);
  // A local frame n is playable as long as trimBefore + n * playbackRate is before sourceEnd.
  const playableFrames = Math.max(1, Math.ceil((sourceEnd - trimBefore) / playbackRate - 1e-9));
  const footage = <OffthreadVideo src={staticFile(props.src)} muted pauseWhenBuffering
    trimBefore={trimBefore} playbackRate={playbackRate} style={assetStyle(props)} />;

  return (
    <MediaFrame {...props}>
      {loop
        ? <Loop durationInFrames={playableFrames} layout="none">{footage}</Loop>
        : <Freeze frame={playableFrames - 1} active={frame >= playableFrames}>{footage}</Freeze>}
    </MediaFrame>
  );
};

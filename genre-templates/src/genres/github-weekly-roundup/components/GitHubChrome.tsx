import type { CSSProperties } from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp01, enter } from '../engine/springs';
import { content } from '../schema';
import { StarIcon, numberLabel } from '../styles/tactile-canvas/icons';
import { StickerTag } from '../styles/tactile-canvas/primitives';
import { COLORS } from '../styles/tactile-canvas/tokens';
import { MEDIA_FRAME_BORDER, RealImageFrame, type HighlightBox } from './MediaFrame';

type ScreenshotSize = { width: number; height: number };
const FRAME_INSET = MEDIA_FRAME_BORDER * 2;
const GITHUB_SOURCE = '来源：GitHub';

export type TrendingBoardCardProps = {
  screenshot?: string;
  screenshotSize?: ScreenshotSize;
  width?: number;
  height?: number;
  style?: CSSProperties;
  blur?: number;
  /** Downward scroll in rendered pixels. */
  scrollY?: number;
  scale?: number;
  highlightBox?: HighlightBox;
  sourceLabel?: string;
};

export const TrendingBoardCard = ({
  screenshot = content.media.trendingScreenshot,
  screenshotSize = content.media.trendingSize,
  width = 1150,
  height = 568,
  style,
  blur,
  scrollY = 0,
  scale = 1,
  highlightBox,
  sourceLabel = GITHUB_SOURCE,
}: TrendingBoardCardProps) => {
  const imageWidth = width - FRAME_INSET;
  const imageHeight = imageWidth * screenshotSize.height / screenshotSize.width;
  const maxScroll = Math.max(0, imageHeight * scale - (height - FRAME_INSET));

  return <RealImageFrame src={screenshot} alt="GitHub Trending 周榜" width={width} height={height}
    style={style} mediaStyle={{width: imageWidth, height: imageHeight}}
    transformOrigin="50% 0%" scale={scale} panY={-Math.min(Math.max(0, scrollY), maxScroll)}
    blur={blur} highlightBox={highlightBox} sourceLabel={sourceLabel} />;
};

export type RepoDetailShowcaseProps = {
  screenshot: string;
  stars: number;
  gain: number;
  screenshotSize?: ScreenshotSize;
  /** Bounds of the actual sidebar Stars line as percentages of the source screenshot. */
  starsFocus?: HighlightBox;
  width?: number;
  height?: number;
  style?: CSSProperties;
  durationInFrames?: number;
  sourceLabel?: string;
};

export const RepoDetailShowcase = ({
  screenshot, stars, gain, screenshotSize, starsFocus,
  width = 1584, height = 626, style, durationInFrames, sourceLabel = GITHUB_SOURCE,
}: RepoDetailShowcaseProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: sequenceDuration } = useVideoConfig();
  const knownCapture = content.projects.find(({media}) => media.repoScreenshot === screenshot)?.media;
  const sourceSize = screenshotSize ?? knownCapture?.repoSize ?? {width: 2880, height: 2300};
  const focus = starsFocus ?? knownCapture?.starsFocus ?? {left: 72, top: 64, width: 10, height: 4};
  const duration = durationInFrames ?? Math.min(sequenceDuration, fps * 6);
  const push = interpolate(frame, [duration * 0.36, duration * 0.68], [0, 1], {
    easing: Easing.inOut(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  const totalSticker = enter(frame, Math.round(duration * 0.51), fps);
  const gainSticker = enter(frame, Math.round(duration * 0.57), fps);

  const viewportHeight = height - FRAME_INSET;
  const maxViewportWidth = width - FRAME_INSET;
  const fit = Math.min(maxViewportWidth / sourceSize.width, viewportHeight / sourceSize.height);
  const imageWidth = sourceSize.width * fit;
  const imageHeight = sourceSize.height * fit;
  const viewportWidth = imageWidth + (maxViewportWidth - imageWidth) * push;
  const left = (viewportWidth - imageWidth) / 2;
  const top = (viewportHeight - imageHeight) / 2;
  const focusX = (focus.left + focus.width / 2) / 100;
  const focusY = (focus.top + focus.height / 2) / 100;
  const scale = 1 + 3.2 * push;
  const x = left + focusX * imageWidth;
  const y = top + focusY * imageHeight;

  // Keep the camera inside the actual screenshot as the Stars row moves inward.
  const panX = Math.min(Math.max(
    (viewportWidth * 0.48 - x) * push,
    Math.min(0, viewportWidth - x - (1 - focusX) * imageWidth * scale),
  ), Math.max(0, focusX * imageWidth * scale - x));
  const panY = Math.min(Math.max(
    (viewportHeight * 0.49 - y) * push,
    Math.min(0, viewportHeight - y - (1 - focusY) * imageHeight * scale),
  ), Math.max(0, focusY * imageHeight * scale - y));

  return (
    <div style={{width, height, display: 'grid', placeItems: 'center', ...style}}>
      <RealImageFrame src={screenshot} alt="GitHub 仓库主页" width={viewportWidth + FRAME_INSET} height={height}
        mediaStyle={{left, top, width: imageWidth, height: imageHeight}}
        transformOrigin={`${focusX * 100}% ${focusY * 100}%`}
        sourceLabel={sourceLabel} scale={scale} panX={panX} panY={panY}
        highlightBox={focus} highlightOpacity={clamp01(push * 1.45 - 0.3)}
        overlay={<div style={{
          position: 'absolute', right: 36, bottom: 35, display: 'flex',
          flexDirection: 'column', alignItems: 'flex-end', gap: 10, pointerEvents: 'none',
        }}>
          <StickerTag variant="ink" fontSize={37} rotateDeg={2} style={{
            opacity: clamp01(totalSticker * 1.6), scale: 0.8 + totalSticker * 0.2, borderWidth: 6,
          }}>快照总计 {numberLabel(stars)} Star</StickerTag>
          <StickerTag fontSize={43} rotateDeg={-3} style={{
            gap: 10, opacity: clamp01(gainSticker * 1.6), scale: 0.8 + gainSticker * 0.2, borderWidth: 6,
          }}>本周 <StarIcon size={34} color={COLORS.paper} /> +{numberLabel(gain)}</StickerTag>
        </div>} />
    </div>
  );
};

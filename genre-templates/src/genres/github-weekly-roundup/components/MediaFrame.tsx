import { stackHeight } from '../featureLayout';
import type { ReactNode } from 'react';
import {
  Freeze,
  Img,
  Loop,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { Crop, MediaAsset } from '../schema';
import { COLORS, SHADOWS } from '../styles/tactile-canvas/tokens';

export const MEDIA_FRAME_BORDER = 6;
type Size = { width: number; height: number };
type Video = Extract<MediaAsset, { kind: 'video' }>;
type View = { asset: MediaAsset } & Size;
export const MediaFrame = ({
  width,
  height,
  children,
  dark,
}: { children: ReactNode; dark?: boolean } & Size) => (
  <div
    data-media-frame
    style={{
      position: 'relative',
      width,
      height,
      flexShrink: 0,
      boxSizing: 'border-box',
      borderRadius: 26,
      border: MEDIA_FRAME_BORDER + 'px solid ' + COLORS.paper,
      boxShadow: SHADOWS.card,
      background: dark ? COLORS.ink : COLORS.paper,
      overflow: 'hidden',
    }}
  >
    {children}
  </div>
);

// Keep the source rectangle clipped independently of the outer letterbox.
const Viewport = ({ asset, width, height, crop, children }: View & { crop?: Crop; children: ReactNode }) => {
  if (!crop || !asset.sourceSize) return <>{children}</>;
  const ratio = (asset.fit === 'cover' ? Math.max : Math.min)(width / crop.width, height / crop.height);
  const w = crop.width * ratio,
    h = crop.height * ratio;
  return (
    <div
      style={{
        position: 'absolute',
        overflow: 'hidden',
        width: w,
        height: h,
        left: (width - w) / 2,
        top: (height - h) / 2,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: -crop.x * ratio,
          top: -crop.y * ratio,
          width: asset.sourceSize.width * ratio,
          height: asset.sourceSize.height * ratio,
        }}
      >
        {children}
      </div>
    </div>
  );
};
const sourceStyle = (asset: MediaAsset) => ({
  width: '100%',
  height: '100%',
  display: 'block',
  objectFit: asset.fit ?? 'contain',
});

const Footage = ({ asset }: { asset: Video }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const offset = (start: number) => Math.round((start * fps) / asset.sourceFps);
  const video = (start: number, rate = 1) => (
    <OffthreadVideo
      src={staticFile(asset.src)}
      muted
      pauseWhenBuffering
      trimBefore={offset(start)}
      playbackRate={rate}
      style={sourceStyle(asset)}
    />
  );
  if (asset.clips)
    return (
      <>
        {asset.clips.map((c) => (
          <Sequence key={c.from} layout="none" from={c.from} durationInFrames={c.to - c.from}>
            {c.freeze ? (
              <Freeze frame={0}>{video(c.sourceStart)}</Freeze>
            ) : (
              video(c.sourceStart, c.playbackRate)
            )}
          </Sequence>
        ))}
      </>
    );
  const start = asset.startFrom ?? 0,
    rate = asset.playbackRate ?? 1;
  const length = Math.max(
    1,
    Math.ceil(((asset.durationInFrames * fps) / asset.sourceFps - offset(start)) / rate - 1e-9),
  );
  return asset.loop ? (
    <Loop layout="none" durationInFrames={length}>
      {video(start, rate)}
    </Loop>
  ) : (
    <Freeze frame={length - 1} active={frame >= length}>
      {video(start, rate)}
    </Freeze>
  );
};

export const MediaPlane = ({ asset, width, height }: View) => {
  const frame = useCurrentFrame();
  const viewport = asset.kind === 'image' ? asset.viewport : undefined;
  const stack = asset.kind === 'image' ? asset.stackedCrops : undefined;
  const gap = asset.kind === 'image' ? (asset.stackGap ?? 0) : 0;
  const total = stack?.reduce((sum, c) => sum + c.height / c.width, 0) ?? 1;
  const source =
    asset.kind === 'image' ? (
      <Img src={staticFile(asset.src)} alt={asset.alt ?? ''} style={sourceStyle(asset)} />
    ) : (
      <Footage asset={asset} />
    );
  return (
    <div
      style={{
        position: 'relative',
        overflow: 'hidden',
        width,
        height,
        background: asset.dark ? COLORS.ink : COLORS.paper,
      }}
    >
      {stack ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap }}>
          {stack.map((crop, i) => {
            const h =
              asset.kind === 'image' && asset.integerStack
                ? stackHeight(width, crop)
                : ((height - gap * (stack.length - 1)) * (crop.height / crop.width)) / total;
            return (
              <div key={i} style={{ position: 'relative', width, height: h, overflow: 'hidden' }}>
                <Viewport asset={asset} width={width} height={h} crop={crop}>
                  {source}
                </Viewport>
              </div>
            );
          })}
        </div>
      ) : (
        <div
          style={{
            position: 'absolute',
            left: viewport?.x ?? 0,
            top: viewport?.y ?? 0,
            width: viewport?.width ?? width,
            height: viewport?.height ?? height,
            overflow: 'hidden',
          }}
        >
          <Viewport
            asset={asset}
            width={viewport?.width ?? width}
            height={viewport?.height ?? height}
            crop={asset.crop}
          >
            {source}
          </Viewport>
        </div>
      )}
      {asset.marks?.map((m, i) =>
        frame >= m.revealAtFrame && frame < (m.until ?? Infinity) ? (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: m.x,
              top: m.y,
              width: m.width,
              height: m.height,
              boxSizing: 'border-box',
              border: '4px solid ' + COLORS.accent,
              borderRadius: 12,
            }}
          />
        ) : null,
      )}
    </div>
  );
};

export const AssetFrame = ({ asset, width, height }: View) => (
  <MediaFrame width={width} height={height} dark={asset.dark}>
    <MediaPlane asset={asset} width={width - 12} height={height - 12} />
  </MediaFrame>
);
export const RealVideoFrame = ({ width, height, ...asset }: Size & Omit<Video, 'kind'>) => (
  <AssetFrame asset={{ ...asset, kind: 'video' }} width={width} height={height} />
);
export const RealImageFrame = ({
  width,
  height,
  ...asset
}: Size & Omit<Extract<MediaAsset, { kind: 'image' }>, 'kind'>) => (
  <AssetFrame asset={{ ...asset, kind: 'image' }} width={width} height={height} />
);

import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { alpha } from '../engine/color';
import {
  SCENE_LABELS,
  SCENE_ORDER,
  SCENE_START,
  sceneAt,
  type SceneId,
} from '../timeline';
import { COLORS, MONO_FONT_STACK } from '../styles/tactile-canvas/tokens';
import { StarIcon, formatCount } from '../styles/tactile-canvas/icons';

type ChromeProps = {
  owner: string;
  name: string;
  stars: number;
  start?: Readonly<Record<SceneId, number>>;
  totalFrames?: number;
};

/** 竖屏固定外围：仓库身份、章节序号、右侧竖向进度线。开场后淡入。 */
export const Chrome = ({
  owner,
  name,
  stars,
  start = SCENE_START,
  totalFrames,
}: ChromeProps) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const total = Math.max(1, totalFrames ?? durationInFrames);
  const fadeEnd = Math.min(84, start.positioning);
  const fadeStart = Math.max(0, fadeEnd - 24);
  const visible =
    fadeEnd <= fadeStart
      ? frame >= fadeEnd
        ? 1
        : 0
      : interpolate(frame, [fadeStart, fadeEnd], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
  if (visible <= 0) return null;

  const scene = sceneAt(frame, start);
  const index = SCENE_ORDER.indexOf(scene) + 1;
  const progress = Math.min(1, frame / total);

  return (
    <div style={{ position: 'absolute', inset: 0, opacity: visible, pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          left: 72,
          top: 104,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          fontFamily: MONO_FONT_STACK,
          fontSize: 21,
          fontWeight: 600,
          color: alpha(COLORS.ink, 0.42),
        }}
      >
        <span>
          {owner}/{name}
        </span>
        <span style={{ width: 2, height: 16, backgroundColor: alpha(COLORS.ink, 0.16) }} />
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
          <StarIcon size={19} color={COLORS.star} />
          {formatCount(stars)}
        </span>
      </div>

      <div
        style={{
          position: 'absolute',
          right: 72,
          top: 102,
          display: 'flex',
          alignItems: 'baseline',
          gap: 8,
          fontFamily: MONO_FONT_STACK,
          fontSize: 21,
          fontWeight: 700,
          letterSpacing: '0.1em',
        }}
      >
        <span style={{ color: COLORS.accent }}>{String(index).padStart(2, '0')}</span>
        <span style={{ color: alpha(COLORS.ink, 0.32) }}>/ {String(SCENE_ORDER.length).padStart(2, '0')}</span>
        <span
          style={{
            marginLeft: 4,
            fontSize: 18,
            fontWeight: 600,
            letterSpacing: '0.06em',
            color: alpha(COLORS.ink, 0.38),
          }}
        >
          {SCENE_LABELS[scene]}
        </span>
      </div>

      <div
        style={{
          position: 'absolute',
          right: 40,
          top: 300,
          width: 6,
          height: 1320,
          borderRadius: 999,
          backgroundColor: alpha(COLORS.ink, 0.08),
        }}
      >
        <div
          style={{
            width: '100%',
            height: `${progress * 100}%`,
            borderRadius: 999,
            backgroundColor: COLORS.accent,
          }}
        />
      </div>
    </div>
  );
};

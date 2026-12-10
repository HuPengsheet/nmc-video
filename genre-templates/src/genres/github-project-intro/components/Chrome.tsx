import { interpolate, useCurrentFrame } from 'remotion';
import { alpha } from '../engine/color';
import { SCENE_LABELS, SCENE_ORDER, SCENE_START, TOTAL_FRAMES, sceneAt } from '../timeline';
import { COLORS, MONO_FONT_STACK } from '../styles/tactile-canvas/tokens';
import { StarIcon, formatCount } from '../styles/tactile-canvas/icons';

type ChromeProps = {
  owner: string;
  name: string;
  stars: number;
};

/** 全片固定的外围信息：仓库身份、章节序号、总进度线。开场结束后淡入。 */
export const Chrome = ({ owner, name, stars }: ChromeProps) => {
  const frame = useCurrentFrame();
  const visible = interpolate(frame, [SCENE_START.hook + 120, SCENE_START.hook + 150], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  if (visible <= 0) return null;

  const scene = sceneAt(frame);
  const index = SCENE_ORDER.indexOf(scene) + 1;
  const progress = Math.min(1, frame / TOTAL_FRAMES);

  return (
    <div style={{ position: 'absolute', inset: 0, opacity: visible, pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 56,
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          fontFamily: MONO_FONT_STACK,
          fontSize: 22,
          fontWeight: 600,
          letterSpacing: '0.02em',
          color: alpha(COLORS.ink, 0.45),
        }}
      >
        <span>{owner}/{name}</span>
        <span style={{ width: 2, height: 18, backgroundColor: alpha(COLORS.ink, 0.16) }} />
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <StarIcon size={20} color={COLORS.star} />
          {formatCount(stars)}
        </span>
      </div>

      <div
        style={{
          position: 'absolute',
          right: 120,
          bottom: 52,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          fontFamily: MONO_FONT_STACK,
          fontSize: 22,
          fontWeight: 600,
          letterSpacing: '0.14em',
          color: alpha(COLORS.ink, 0.4),
        }}
      >
        <span style={{ color: COLORS.accent }}>{String(index).padStart(2, '0')}</span>
        <span>/ {String(SCENE_ORDER.length).padStart(2, '0')}</span>
        <span style={{ marginLeft: 6, letterSpacing: '0.08em' }}>{SCENE_LABELS[scene]}</span>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 6,
          backgroundColor: alpha(COLORS.ink, 0.08),
        }}
      >
        <div
          style={{
            width: `${progress * 100}%`,
            height: '100%',
            backgroundColor: COLORS.accent,
          }}
        />
      </div>
    </div>
  );
};

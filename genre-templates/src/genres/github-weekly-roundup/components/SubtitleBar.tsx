import { useCurrentFrame } from 'remotion';
import { EASE_CAMERA, EASE_SETTLE } from '../engine/camera';
import { clamp01 } from '../engine/springs';
import { COLORS, SHADOWS } from '../styles/tactile-canvas/tokens';
import type { PacedSegmentBase } from '../scenes/SceneKit';

export const SubtitleBar = ({ segment }: { segment: Pick<PacedSegmentBase, 'localSubtitles'> }) => {
  const frame = useCurrentFrame();
  const cues = segment.localSubtitles;
  const index = cues.findIndex(({startFrame, endFrame}) =>
    frame >= startFrame && frame < endFrame,
  );
  if (index === -1) return null;
  const cue = cues[index];
  const text = cue.text.trim().replace(/[，、。,.；;．]+$/u, '');
  if (!text) return null;
  const fadeIn = cues[index - 1]?.endFrame === cue.startFrame ? 1
    : EASE_SETTLE(clamp01((frame - cue.startFrame + 1) / 4));
  const fadeOut = cues[index + 1]?.startFrame === cue.endFrame ? 1
    : EASE_CAMERA(clamp01((cue.endFrame - frame) / 4));
  const units = [...text].reduce((count, char) => count + (/^[\x00-\x7F]$/.test(char) ? 0.64 : 1), 0);
  return (
    <div data-subtitle style={{
      position: 'absolute', left: '50%', bottom: 42, zIndex: 4, translate: '-50% 0',
      opacity: fadeIn * fadeOut,
      background: COLORS.ink, color: COLORS.paper, border: '5px solid ' + COLORS.paper,
      boxShadow: SHADOWS.sticker, borderRadius: 999, padding: '11px 32px 12px',
      fontSize: Math.min(34, Math.floor(1610 / Math.max(1, units))), fontWeight: 800,
      lineHeight: 1.3, boxSizing: 'border-box', textAlign: 'center',
      whiteSpace: 'nowrap', maxWidth: 1744,
    }}>{text}</div>
  );
};

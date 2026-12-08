import { CameraHud } from './CameraHud';
import {useCurrentFrame} from 'remotion';
import {alpha, COLORS} from '../../theme';
import {StudioCamera} from '../../lib/StudioCamera';
import {box, mono, motion} from './motion';

export function TalkingHeadCard() {
  const f = useCurrentFrame();
  const enter = motion(f, 0, 18, true);
  const dock = motion(f, 90, 22);
  const descend = motion(f, 95, 17);
  const raise = motion(f, 630, 20);
  const center = motion(f, 634, 21);
  const width = 760 - 472 * dock + 232 * center;
  const height = 428 - 266 * dock + 130 * center;
  return <div style={{...box(1064 + 516 * dock - 880 * center, 204 + 664 * descend - 614 * raise, 760, 428),
    scale: `${width / 760 * (0.88 + 0.12 * enter)} ${height / 428 * (0.88 + 0.12 * enter)}`,
    transformOrigin: 'top left', opacity: Math.min(1, enter), overflow: 'hidden', borderRadius: 24,
    border: `2px solid ${alpha(COLORS.paper, .16)}`, boxShadow: `0 24px 62px ${alpha(COLORS.ink, .8)}`,
    boxSizing: 'border-box', background: COLORS.ink, fontFamily: mono}}>
    <StudioCamera docked={0.55} />
    <CameraHud f={f} />
  </div>;
}

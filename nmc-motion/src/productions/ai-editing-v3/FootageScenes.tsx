import type { ReactNode } from 'react';
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { alpha } from '../../lib/color';
import { COLORS, FONT_STACK, MONO_FONT_STACK } from '../../styles/tactile-canvas/theme';
import { StickerTag, TactileCard, popSpring } from '../../styles/tactile-canvas/tactile';
import { MotionDeskBackdrop } from '../../templates/motion-desk/MotionDesk';
import { motionDeskDefaults } from '../../templates/motion-desk/schema';
import { cueFrame, presenterTransitions, shots } from './timeline';
import { DESK_SCALE, DESK_Y, presenterMoveProgress } from './PresenterTrack';

import { useWaveforms } from './waveforms';

const { ink, accent, paper, canvas } = COLORS;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export function RoughCutBoard({ children }: { children: ReactNode }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const waveforms = useWaveforms();
  const duration = shots[4].durationInFrames;
  const landing = presenterMoveProgress(frame, 0, presenterTransitions.toRough.duration - 1);
  const cursor = interpolate(frame, [0, duration - 1], [0, 1588], clamp);
  const markers = [
    { from: 2.76, until: 3.02, show: cueFrame(14) - shots[4].from, title: '空白停顿' },
    { from: 3.9, until: 5.15, show: cueFrame(14) - shots[4].from + 24, title: '说错重录 · 示意' },
    { from: 5.48, until: 6.77, show: cueFrame(15) - shots[4].from, title: '语气词 · 示意' },
  ];
  const markX = (seconds: number) => seconds * 1588 * fps / duration;
  return <AbsoluteFill style={{ background: canvas, backgroundImage: `radial-gradient(${alpha(ink, 0.13)} 1px, transparent 1px)`, backgroundSize: '44px 44px', color: ink, fontFamily: FONT_STACK }}>
    <TactileCard opacity={landing} style={{ position: 'absolute', left: 90, top: 159, width: 1740, height: 445, padding: '39px 48px',
      translate: `0 ${(1 - landing) * 66}px` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <div style={{ width: 51, height: 51, borderRadius: 13, background: ink, color: paper, display: 'grid', placeItems: 'center' }}>
          <svg viewBox="0 0 32 32" width="33" height="33" fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round"><path d="M4 13v6m6-10v14m6-20v26m6-20v14m6-10v6" /></svg>
        </div>
        <strong style={{ fontSize: 46 }}>原始口播时间轴</strong>
      </div>
      <div style={{ position: 'absolute', top: 174, left: 76, width: 1588, height: 184, background: ink, borderRadius: 20 }}>
        <svg viewBox="0 0 1588 184" width="1588" height="184" aria-hidden>
          <path d="M0 92h1588" stroke={alpha(paper, 0.24)} strokeWidth="2" />
          {waveforms?.rough.map((peak, index, all) => <rect key={index} x={index * 1588 / all.length} y={92 - 77 * peak}
            width="3.1" height={Math.max(2, 154 * peak)} rx="1.55" fill={alpha(paper, index * 1588 / all.length < cursor ? 0.98 : 0.58)} />)}
        </svg>
        {markers.map(({ from, until, show, title }) => {
          const p = popSpring(frame, show, fps);
          return <div key={title} style={{ position: 'absolute', top: 0, bottom: 0, left: markX(from), width: markX(until - from), opacity: Math.min(1, p),
            background: alpha(accent, 0.19), border: `3px solid ${accent}`, borderRadius: 12, boxSizing: 'border-box' }}>
            <StickerTag fontSize={22} rotateDeg={0} scaleValue={p} style={{ position: 'absolute', bottom: 'calc(100% + 10px)', left: '50%', translate: '-50% 0' }}>{title}</StickerTag>
          </div>;
        })}
        <div style={{ position: 'absolute', top: -9, left: cursor - 2, height: 204, width: 4, background: accent, borderRadius: 3,
          outline: `1px solid ${paper}` }} />
      </div>
      <div style={{ display: 'flex', position: 'absolute', top: 382, left: 76, right: 76, justifyContent: 'space-between', fontFamily: MONO_FONT_STACK, fontSize: 22, fontWeight: 700 }}>
        {['24.83s', '26.82s', '28.82s', '30.81s', '32.80s'].map((time) => <span key={time}>{time}</span>)}
      </div>
    </TactileCard>
    {children}
  </AbsoluteFill>;
}

const deskStart = shots[8].from;
const nativeDeskBeats: readonly (readonly [number, number])[] = [
  [0, 55],
  [cueFrame(35) - deskStart, 141],
  [cueFrame(37) - deskStart, 179],
  [cueFrame(38) - deskStart, 250],
];

export function PresenterMotionDesk({ chapter }: { chapter: ReactNode }) {
  const frame = useCurrentFrame();
  const waveforms = useWaveforms();
  const deskFrame = interpolate(frame, nativeDeskBeats.map(([source]) => source), nativeDeskBeats.map(([, native]) => native), clamp);
  return <AbsoluteFill style={{ background: canvas }}>
    <AbsoluteFill style={{ scale: DESK_SCALE, translate: `0 ${DESK_Y}px` }}>
      {waveforms && <MotionDeskBackdrop {...motionDeskDefaults} recording={{ frame: deskFrame, waveforms: waveforms.desk }} entranceFrame={frame} />}
    </AbsoluteFill>
    <Sequence durationInFrames={shots[8].durationInFrames} name="09 · 动效章标">{chapter}</Sequence>
  </AbsoluteFill>;
}

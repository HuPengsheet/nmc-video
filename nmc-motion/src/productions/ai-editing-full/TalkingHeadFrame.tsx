import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { FACE_EXCLUSION as face } from '../../lib/safeZones';
import { alpha, COLORS, FONT_STACK, VIDEO } from '../../theme';

export function TalkingHeadFrame({
  children,
  startFrame,
}: {
  children: ReactNode;
  startFrame: number;
}) {
  const frame = startFrame + useCurrentFrame();
  const { ink, paper, accent } = COLORS;
  const timecode = [
    Math.floor(frame / (60 * VIDEO.fps)),
    Math.floor(frame / VIDEO.fps) % 60,
    frame % VIDEO.fps,
  ]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
  return (
    <AbsoluteFill
      style={{
        backgroundColor: ink,
        color: paper,
        fontFamily: FONT_STACK,
        backgroundImage: `radial-gradient(ellipse at 50% 40%, ${alpha(paper, 0.13)}, ${alpha(ink, 0)} 60%)`,
      }}
    >
      <div
        style={{
          position: 'absolute',
          right: 78,
          top: 54,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          font: '600 19px monospace',
          letterSpacing: 2,
          color: alpha(paper, 0.7),
        }}
      >
        <i
          style={{
            width: 11,
            height: 11,
            borderRadius: 10,
            background: accent,
          }}
        />
        REC　{timecode}
      </div>
      <svg
        style={{ position: 'absolute', left: face.x, top: face.y }}
        width={face.width}
        height={face.height}
        viewBox="0 0 680 740"
      >
        <path
          d="M2 42V2H42 M638 2H678V42 M678 698V738H638 M42 738H2V698"
          fill="none"
          stroke={alpha(paper, 0.38)}
          strokeWidth="3"
        />
        <g style={{ translate: `0 ${3 * Math.sin(frame / 21)}px` }}>
          <path
            d="M101 590Q112 492 205 463L270 436Q285 425 286 395Q246 359 238 287Q227 181 310 155Q395 126 435 208Q458 252 435 326Q427 365 397 395Q397 422 415 437L478 461Q568 487 580 590Q485 634 341 635Q194 634 101 590Z"
            fill={alpha(paper, 0.15)}
            stroke={alpha(paper, 0.23)}
            strokeWidth="2"
          />
        </g>
      </svg>
      <div
        style={{
          position: 'absolute',
          alignSelf: 'center',
          top: 786,
          padding: '6px 22px',
          borderRadius: 28,
          border: `1px solid ${alpha(paper, 0.22)}`,
          fontSize: 18,
          letterSpacing: 3,
          color: alpha(paper, 0.65),
        }}
      >
        真人出镜位 · CAM A
      </div>
      {children}
    </AbsoluteFill>
  );
}

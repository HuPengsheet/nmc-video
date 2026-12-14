import { ease, progress } from '../actions/progress';
import { alpha } from '../lib/color';
import { Wave } from '../primitives/Wave';
import { Workspace } from '../primitives/Workspace';
import { useStyle } from '../styles/context';
import { mappedCutDemoDefaults } from '../templates/mapped-cut-demo/schema';
import type { Beat } from '../timeline/direct';

export function Editing({ beats, frame }: { beats: Beat[]; frame: number }) {
  const { palette: p, shadows, radii, monoFontStack } = useStyle();
  const [write, locate, remove, trim] = beats;
  const focus = ease(progress(frame, locate));
  const cut = ease(progress(frame, remove, 0.12, 0.86));
  const pause = ease(progress(frame, trim, 0.32, 1));
  const scan = progress(frame, write);
  const pairs = mappedCutDemoDefaults.pairs;
  const width = 1380 / pairs.length;
  const travel = ease(progress(frame, locate, 0, 0.72));
  const cursorX = 70 + width * (1.5 - cut + 2 * ease(progress(frame, trim, 0, 0.32)) - pause);
  return (
    <Workspace zoom={1 + 0.095 * focus * (1 - pause)} y={540 + 40 * focus * (1 - pause)}>
      <div style={{ position: 'absolute', left: 70, top: 52, fontSize: 38, fontWeight: 700 }}>
        口播素材.mp4
      </div>
      <div style={{ position: 'absolute', right: 70, top: 54, fontSize: 32 }}>
        {scan < 1 ? '正在转写  ' + Math.floor(scan * 100) + '%' : '文稿同步剪辑'}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 70,
          top: 155,
          width: 1380,
          height: 6,
          background: p.background,
        }}
      >
        <div style={{ width: scan * 100 + '%', height: '100%', background: p.accent }} />
      </div>
      {pairs.map(({ id, kind, text, durationLabel }, i) => {
        const shrink = kind === 'filler' ? cut : kind === 'pause' ? pause : 0;
        const selected =
          kind === 'filler' ? travel === 1 : kind === 'pause' && progress(frame, trim) > 0.25;
        const ink = selected ? p.accent : p.foreground;
        const left = 70 + width * (i - (i > 1 ? cut : 0) - (i > 3 ? pause : 0));
        const reveal = Math.max(0, Math.min(1, scan * pairs.length - i));
        return (
          <div
            key={id}
            style={{
              position: 'absolute',
              left,
              top: 246,
              width: width - 10,
              opacity: 1 - shrink,
              transformOrigin: 'left',
              scale: 1 - shrink + ' 1',
            }}
          >
            <div
              style={{
                fontSize: 34,
                textAlign: 'center',
                lineHeight: '90px',
                borderRadius: 18,
                fontWeight: 600,
                background: selected ? alpha(ink, 0.13) : p.background,
                color: ink,
                opacity: reveal,
                translate: '0 ' + (1 - reveal) * 16 + 'px',
              }}
            >
              {text}
            </div>
            <div
              style={{
                marginTop: 154,
                padding: '20px 14px',
                borderRadius: radii.card,
                background: ink,
                boxShadow: shadows.elevation3,
                color: p.surface,
                fontFamily: monoFontStack,
                fontSize: 26,
              }}
            >
              <Wave kind={kind} index={i} />
              {durationLabel}
            </div>
          </div>
        );
      })}
      <div
        style={{
          position: 'absolute',
          left:
            70 +
            width *
              (scan * pairs.length * (1 - focus) +
                focus * (1.5 - 0.5 * cut + ease(progress(frame, trim, 0, 0.32)))),
          top: 441,
          width: 5,
          height: 226,
          background: p.accent,
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: -9,
            width: 23,
            height: 23,
            background: p.accent,
            rotate: '45deg',
          }}
        />
      </div>
      <svg
        viewBox="0 0 60 72"
        width="60"
        height="72"
        style={{
          position: 'absolute',
          left: cursorX + 440 * (1 - travel),
          top: 318 + 90 * (1 - travel),
          opacity: focus * (1 - pause),
        }}
      >
        <path
          d="M5 5L53 39L32 40L44 63L32 69L20 46L5 60Z"
          fill={p.foreground}
          stroke={p.surface}
          strokeWidth={5}
          strokeLinejoin="round"
        />
      </svg>
    </Workspace>
  );
}

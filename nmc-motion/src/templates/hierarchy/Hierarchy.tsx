import { useCurrentFrame, useVideoConfig } from 'remotion';
import { Stage } from '../../lib/Stage';
import { sampleCamera } from '../../lib/camera';
import { AppTile, StickerTag, TactileCard, popSpring } from '../../lib/tactile';
import { COLORS, alpha } from '../../theme';
import { Graphic } from '../comparison/objects';
import type { HierarchyProps } from './schema';
import { buildTimeline } from './timeline';
import { branchX } from './layout';

export function Hierarchy(props: HierarchyProps) {
  const frame = useCurrentFrame(),
    { fps } = useVideoConfig();
  const { shots, cues } = buildTimeline(props),
    pop = (at: number) => popSpring(frame, at, fps);
  return (
    <Stage camera={sampleCamera(frame, shots)} grid={34} gridAlpha={0.1}>
      {props.branches.map((branch, i) => {
        const x = branchX(i, props.branches.length),
          at = cues[i + 1].arrive;
        const p = pop(at),
          focus = Math.max(0, Math.min(1, pop(at) - pop(at + 34)));
        const path =
          x === 960 ? 'M960 366V548' : `M960 366 C960 469 ${x} 411 ${x} 548`;
        return (
          <div key={i}>
            <svg width={1640} height={555} style={{ position: 'absolute' }}>
              <path
                d={path}
                fill="none"
                stroke={alpha(COLORS.ink, 0.48)}
                strokeWidth="4"
                pathLength="1"
                strokeDasharray="1"
                strokeDashoffset={1 - Math.min(1, pop(at - 10))}
              />
            </svg>
            <TactileCard
              scaleValue={p}
              rotateDeg={
                (i - (props.branches.length - 1) / 2) * 1.5 + 6 * (1 - p)
              }
              style={{
                position: 'absolute',
                left: x - 180,
                top: 540,
                width: 360,
                height: 140,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 20,
                border: `4px solid ${alpha(COLORS.accent, focus)}`,
              }}
            >
              <AppTile size={85}>
                <Graphic
                  kind={(['eye', 'nodes', 'bolt'] as const)[i]}
                  dark
                  size={53}
                />
              </AppTile>
              <strong style={{ fontSize: 34 }}>{branch.title}</strong>
            </TactileCard>
            <div
              style={{
                position: 'absolute',
                left: x - 235,
                width: 470,
                top: 721,
                display: 'flex',
                gap: 12,
                justifyContent: 'center',
              }}
            >
              {branch.children.map((child, j) => {
                const leaf = pop(at + 11 + j * 5);
                return (
                  <StickerTag
                    key={j}
                    variant={j === 0 ? 'ink' : 'paper'}
                    fontSize={27}
                    scaleValue={leaf}
                    rotateDeg={(j ? 3 : -3) * (1 + 3 * (1 - leaf))}
                    style={{ translate: `0 ${-48 * (1 - leaf)}px` }}
                  >
                    {child}
                  </StickerTag>
                );
              })}
            </div>
          </div>
        );
      })}
      <AppTile
        size={180}
        variant="accent"
        scaleValue={pop(0)}
        rotateDeg={-4 - 12 * (1 - pop(0))}
        style={{
          position: 'absolute',
          left: 870,
          top: 143,
          translate: `0 ${-90 * (1 - pop(0))}px`,
        }}
      >
        <Graphic kind="hub" size={98} dark />
      </AppTile>
      <div
        style={{
          position: 'absolute',
          left: 630,
          width: 660,
          top: 297,
          textAlign: 'center',
        }}
      >
        <StickerTag
          variant="ink"
          scaleValue={pop(8)}
          rotateDeg={1.5}
          fontSize={35}
        >
          {props.root}
        </StickerTag>
      </div>
    </Stage>
  );
}

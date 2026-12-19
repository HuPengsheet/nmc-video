import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Caption } from './components/Caption';
import type { Props, Shot } from './schema';
import { Hook } from './scenes/Hook';
import { Diagram } from './scenes/Diagram';
import { Experiment } from './scenes/Experiment';
import { timeline } from './timeline';
import { Back, box, paper, ramp, clamp } from './styles/technical-diagrams';

import { ContinuousStage } from './continuous/Stage';
function Art({ s, hook, f }: { s: Shot; hook: Props['hook']; f: number }) {
  const p = clamp(f / Math.max(1, s.frames - 1));
  return s.kind === 'hook' ? (
    <Hook embedded data={hook} t={5.5 * p} />
  ) : s.kind === 'diagram' ? (
    <Diagram s={s} frame={f} />
  ) : (
    <Experiment s={s} p={p} />
  );
}
function Stage({
  s,
  hook,
  before,
  after,
}: {
  s: Shot;
  hook: Props['hook'];
  before?: Shot;
  after?: Shot;
}) {
  const dark = (shot: Shot) =>
    shot.kind === 'hook'
      ? hook.dark !== false
      : shot.kind === 'merge' || (shot.kind === 'diagram' && shot.dark);
  const f = useCurrentFrame(),
    { width, height } = useVideoConfig();
  const minimal = s.kind === 'hook' ? hook.minimal : s.kind === 'diagram' && s.minimal;
  const cue = s.cues.filter((c) => c.at <= f).at(-1);
  const end = s.frames - f;
  // The two sides use the same 18-frame clock. Only artwork overlaps; speech and cues stay on their original frame.
  const left = before && f < 10,
    right = after && end <= 8;
  const outgoing = left ? before : right ? s : undefined;
  const incoming = left ? s : right ? after : undefined;
  const u = left ? f + 8 : 8 - end;
  const fade = ramp(u, 0, 17);
  const cross = !!(outgoing && incoming && dark(outgoing) !== dark(incoming));
  // Complementary feathered masks stagger each horizontal slice. Disjoint text masks
  // prevent old and new glyphs from being drawn on top of one another.
  const edge = -420 + fade * (height + 840);
  const captionDark = outgoing && incoming ? dark(edge > 1320 ? incoming : outgoing) : dark(s);
  return (
    <>
      <svg width={width} height={height}>
        {outgoing && incoming && (
          <defs>
            {['depart', 'arrive', 'paper'].map((mask, i) => {
              const reverse = i === 1 || (i === 2 && dark(outgoing));
              return (
                <g key={mask}>
                  <linearGradient
                    id={mask + '-fade'}
                    gradientUnits="userSpaceOnUse"
                    x1={0}
                    x2={0}
                    y1={edge - [0, 406, 335][i]}
                    y2={edge + [406, 0, 335][i]}
                  >
                    <stop stopColor={reverse ? 'white' : 'black'} />
                    <stop offset={1} stopColor={reverse ? 'black' : 'white'} />
                  </linearGradient>
                  <mask
                    id={mask}
                    maskUnits="userSpaceOnUse"
                    x={0}
                    y={0}
                    width={width}
                    height={height}
                  >
                    {box(0, 0, width, height, 'url(#' + mask + '-fade)', 0)}
                  </mask>
                </g>
              );
            })}
            <pattern id="lightDots" width={36} height={36} patternUnits="userSpaceOnUse">
              <circle cx={3} cy={3} r={1.55} fill="#dbdbe0" />
            </pattern>
          </defs>
        )}
        {cross ? (
          <>
            <Back dark />
            <g mask="url(#paper)">
              {box(0, 0, width, height, paper, 0)}
              <g opacity={0.65}>{box(0, 0, width, height, 'url(#lightDots)', 0)}</g>
            </g>
          </>
        ) : (
          <Back dark={dark(s)} />
        )}
        {minimal && !dark(s) && box(0, 0, width, height, paper, 0)}
        {outgoing && incoming ? (
          <>
            {[outgoing, incoming].map((shot, i) => {
              const a = i ? fade : 1 - fade;
              const dy = i ? (1 - a) * 22 : (a - 1) * 18;
              const z = 1 - (1 - a) * 0.02;
              return (
                a > 0 && (
                  <g key={i} mask={i ? 'url(#arrive)' : 'url(#depart)'} opacity={0.72 + 0.28 * a}>
                    <g transform={`translate(540 ${720 + dy}) scale(${z}) translate(-540 -720)`}>
                      <Art
                        s={shot}
                        hook={hook}
                        f={Math.max(0, Math.min(shot.frames - 1, i ? u - 8 : shot.frames - 8 + u))}
                      />
                    </g>
                  </g>
                )
              );
            })}
          </>
        ) : (
          <Art s={s} hook={hook} f={f} />
        )}
        {minimal && (
          <line x1={40} x2={1040} y1={1245.5} y2={1245.5} stroke="#d5d4ce" strokeWidth={1} />
        )}
      </svg>
      {cue && (
        <Caption
          minimal={minimal}
          text={cue.text}
          dark={captionDark}
          opacity={Math.min(1, (f - cue.at + 1) / 2)}
        />
      )}
    </>
  );
}
export function TechExplainer({ voice, shots, hook, continuity }: Props) {
  if (continuity) return <ContinuousStage data={continuity} shots={shots} voice={voice} />;
  const scenes = timeline(shots);
  return (
    <AbsoluteFill>
      {voice && <Audio src={staticFile(voice)} />}
      {scenes.map((s, i) => (
        <Sequence
          key={s.from}
          from={s.from}
          durationInFrames={s.frames}
          name={
            s.kind === 'hook'
              ? hook.topic
              : (s.title ?? (s.kind === 'diagram' ? s.beats[0].chart.type : s.kind))
          }
        >
          <Stage s={s} hook={hook} before={scenes[i - 1]} after={scenes[i + 1]} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
}
export function TechExplainerCover({ hook, shots, continuity }: Props) {
  if (continuity) return <ContinuousStage data={continuity} shots={shots} cover />;
  return (
    <svg width={1080} height={1440}>
      <Back dark={hook.dark !== false} />
      {hook.minimal && hook.dark === false && box(0, 0, 1080, 1440, paper, 0)}
      <Hook cover embedded data={hook} />
    </svg>
  );
}

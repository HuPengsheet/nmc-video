import type { Shot } from '../schema';
import {
  Arrow,
  Die,
  Dot,
  G,
  Header,
  N,
  T,
  Tag,
  V,
  W,
  box,
  ink,
  lerp,
  line,
  move,
  n,
  ramp,
} from '../styles/technical-diagrams';

type SceneProps<K extends Shot['kind']> = { s: Extract<Shot, { kind: K }>; p: number };
function Grid({ s, p }: SceneProps<'grid'>) {
  const count = Math.max(s.before, s.after),
    pitch = Math.min(112, 866 / count);
  return (
    <>
      <T y={437} s={76} w={660} c={V}>
        {s.before} {s.unit} → {s.after} {s.unit}
      </T>
      {n(6).map((i) => {
        const change = ramp(p, 0.27 + i * 0.047, 0.19);
        return (
          <g
            key={i}
            transform={move(540 - (count * pitch) / 2, 546 + i * 94)}
            opacity={0.3 + 0.7 * ramp(p, 0.025 * i, 0.08)}
          >
            {n(count).map((j) => (
              <g transform={move(j * pitch, 0)} key={j}>
                {box(2, 0, pitch - 5, 73, '#e5e3ef', 7)}
                {j < s.before && <g opacity={1 - change}>{box(2, 0, pitch - 5, 73, V, 7)}</g>}
                {j < s.after && <g opacity={change}>{box(2, 0, pitch - 5, 73, G, 7)}</g>}
              </g>
            ))}
          </g>
        );
      })}
      <T y={1196} w={600} s={Math.min(52, 910 / s.note.length)} opacity={ramp(p, 0.65, 0.16)}>
        {s.note}
      </T>
    </>
  );
}
function Ruler({ s, p }: SceneProps<'ruler'>) {
  const snap = ramp(p, 0.39, 0.24);
  const pitch = 816 / s.intervals;
  const format = (v: number) => String(+v.toFixed(3));
  const size = Math.min(
    45,
    (1.42 * pitch) /
      Math.max(...n(s.intervals + 1).map((i) => format(s.origin + s.step * i).length)),
  );
  return (
    <>
      {line(132, 745, 948, 745, ink, 6)}
      {n(s.intervals + 1).map((i) => (
        <g key={i} transform={move(132 + i * pitch, 745)}>
          {line(0, -20, 0, 26, ink, 5)}
          <T x={0} y={92} mono s={size}>
            {format(s.origin + i * s.step)}
          </T>
        </g>
      ))}
      {s.values.map((v, i) => {
        const u = (v - s.origin) / s.step,
          to = Math.round(u);
        const x = 132 + lerp(u, to, snap) * pitch,
          anchor = 305 + i * 470,
          c = i ? V : '#077e72';
        return (
          <g key={i} opacity={ramp(p, i * 0.1, 0.13)}>
            {line(anchor, 520, x, 727, c, 5)}
            <Tag x={anchor} y={473} w={298} s={48} c={c}>
              {v}
            </Tag>
            <Dot x={x} y={733} r={16} c={c} />
            <g opacity={snap}>
              <T x={anchor} y={1014} s={53} w={620} c={c}>
                {v} → {format(s.origin + to * s.step)}
              </T>
            </g>
          </g>
        );
      })}
      <T y={1187} s={45} w={580} opacity={ramp(p, 0.67, 0.16)}>
        {s.note}
      </T>
    </>
  );
}
function Bars({ s, p }: SceneProps<'bars'>) {
  const k = ramp(p, 0.4, 0.28),
    values = s.options.map((o) => lerp(o.before, o.after, k));
  const max = Math.max(...s.options.flatMap((o) => [o.before, o.after]));
  const top = values.indexOf(Math.max(...values));
  return (
    <>
      {box(95, 350, 890, 160, N, 22)}
      <T y={452} s={Math.min(65, 805 / (s.prompt.length + 4))} w={620} c={W}>
        {s.prompt}
        <tspan fill={G}>{s.options[top].label}</tspan>
      </T>
      {values.map((v, i) => {
        const x = 252 + i * 288,
          h = (v / max) * 399 * ramp(p, i * 0.045, 0.15);
        return (
          <g key={i} transform={move(x, 1060)}>
            {box(-85, -h, 170, h, i === top ? V : '#c4bfdc', 9)}
            <T x={0} y={-h - 26} s={51} w={640} mono>
              {Number(v.toFixed(2))}
            </T>
            <T x={0} y={86} s={55} w={600} c={i === top ? V : ink}>
              {s.options[i].label}
            </T>
          </g>
        );
      })}
      {line(109, 1060, 978, 1060, ink, 4)}
      <T y={1234} s={41} w={600}>
        {s.stages[k < 0.5 ? 0 : 1]}
      </T>
    </>
  );
}
function Merge({ s, p }: SceneProps<'merge'>) {
  return (
    <>
      {s.inputs.map((v, i) => (
        <g key={i} transform={move(303 + i * 474, 510)}>
          <Die w={354} glint={p * 6} />
          <T x={0} y={194} mono c={W} s={70} w={670}>
            {v}
          </T>
          <g opacity={ramp(p, 0.2, 0.25)}>
            <Arrow x={0} y={244} X={(i ? -1 : 1) * 198} Y={399} c={G} />
          </g>
        </g>
      ))}
      <g
        transform={move(540, 1046, 0.84 + 0.16 * ramp(p, 0.4, 0.21))}
        opacity={ramp(p, 0.39, 0.19)}
      >
        <Die w={546} p={2} glint={p * 6} />
        {box(-179, -60, 358, 120, N, 14)}
        <T x={0} y={26} s={Math.min(82, 326 / s.output.length)} w={670} c={G}>
          {s.output}
        </T>
      </g>
    </>
  );
}
export function Experiment({
  s,
  p,
}: {
  s: Exclude<Shot, { kind: 'hook' | 'diagram' }>;
  p: number;
}) {
  const dark = s.kind === 'merge';
  return (
    <>
      <Header top={s.overline} title={s.title} dark={dark} />
      {s.kind === 'grid' ? (
        <Grid s={s} p={p} />
      ) : s.kind === 'ruler' ? (
        <Ruler s={s} p={p} />
      ) : s.kind === 'bars' ? (
        <Bars s={s} p={p} />
      ) : (
        <Merge s={s} p={p} />
      )}
    </>
  );
}

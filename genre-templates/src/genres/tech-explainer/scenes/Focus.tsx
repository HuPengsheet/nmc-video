import {
  T,
  box,
  line,
  lerp,
  ramp,
  move,
  n,
  clamp,
  V,
  R,
  ink,
  teal,
  W,
} from '../styles/technical-diagrams';
import { size, shade, weight, type Motion } from './motion';
import type { Chart } from '../diagram-schema';
import type { Props } from '../schema';

const graphite = '#383d43',
  stroke = '#6e7479',
  smoke = '#e2e5e6';
const at = (x: number, y: number, z = 0) => [x * 0.83 - y * 0.67, x * 0.38 + y * 0.54 - z];
const plane = (x: number, y: number, z: number) =>
  `translate(${at(x, y, z).join(' ')}) matrix(.83 .38 -.67 .54 0 0)`;

// Extruded rectangles share one projection, so the contact pads and memory stacks
// remain registered as the plate separates or the camera approaches.
function slab(
  x: number,
  y: number,
  w: number,
  h: number,
  z: number,
  d: number,
  color: string,
  edge = stroke,
) {
  const p = (a: number, b: number, c: number) => at(x + a, y + b, z + c).join(',');
  return (
    <g stroke={edge} strokeWidth={1.45} strokeLinejoin="round">
      <polygon
        points={[p(w, 0, 0), p(w, h, 0), p(w, h, d), p(w, 0, d)].join(' ')}
        fill={shade(color, graphite, 0.27)}
      />
      <polygon
        points={[p(0, h, 0), p(w, h, 0), p(w, h, d), p(0, h, d)].join(' ')}
        fill={shade(color, graphite, 0.14)}
      />
      <polygon points={[p(0, 0, d), p(w, 0, d), p(w, h, d), p(0, h, d)].join(' ')} fill={color} />
    </g>
  );
}

export function FocusHook({
  h,
  a,
  t,
  cover,
}: {
  h: Props['hook'];
  a: number;
  t: number;
  cover: boolean;
}) {
  const surface = (x: number, y: number, depth: number, fill: string) => {
    const w = 296;
    return (
      <g transform={move(x, y, 0.974)}>
        {slab(-174, -174, 348, 348, -26, 25, smoke)}
        {n(17).map((i) => (
          <g key={i}>
            {slab(-156 + 18 * i, 151, 10, 18, -1, 5, W)}
            {slab(151, -156 + 18 * i, 18, 10, -1, 5, W)}
          </g>
        ))}
        {n(depth).map((i) => (
          <g key={i}>
            {slab(
              -w / 2,
              -w / 2,
              w,
              w,
              i * (18 + (55 * a) / depth),
              17,
              fill,
              fill === graphite ? '#24292d' : '#4330ac',
            )}
          </g>
        ))}
        <g transform={plane(-148, -148, (depth - 1) * (18 + (55 * a) / depth) + 17.8)}>
          {n(8).map((i) => (
            <g key={i}>
              {line(0, i * 37, 296, i * 37, '#ffffff44', 1.8)}
              {line(i * 37, 0, i * 37, 296, '#ffffff44', 1.8)}
            </g>
          ))}
        </g>
      </g>
    );
  };
  return (
    <>
      <T x={75} a="start" y={cover ? 211 : 218} w={750} c={ink} s={size(h.topic, 132, 928)}>
        {h.topic}
      </T>
      {cover && (
        <T x={81} a="start" y={344} w={640} c={V} s={size(h.question, 90, 935)}>
          {h.question}
        </T>
      )}
      <g transform={move(0, cover ? 100 : 0)}>
        {surface(281, 845, h.left.layers, graphite)}
        {surface(795, 845, h.right.layers, V)}
        {n(4).map((i) => (
          <g key={i}>
            <path
              d={`M442 ${558 + i * 47} Q551 ${670 + i * 8} 681 ${679 + i * 16}`}
              stroke={stroke}
              strokeWidth={1.6}
              strokeDasharray="5 7"
              fill="none"
            />
            {n(3).map((k) => {
              const q = (k / 3 + t * 0.52) % 1,
                b = 1 - q;
              return (
                <g key={k} opacity={Math.sin(Math.PI * q)}>
                  {slabAt(
                    442 * b * b + 1102 * b * q + 681 * q * q,
                    (558 + i * 47) * b * b + 2 * (670 + i * 8) * b * q + (679 + i * 16) * q * q,
                    q,
                  )}
                </g>
              );
            })}
          </g>
        ))}
        {[h.left, h.right].map((v, i) => (
          <T
            key={i}
            x={276 + 528 * i}
            y={1140}
            s={size(v.value, 78, 439)}
            w={680}
            c={i ? V : ink}
            mono
          >
            {v.value}
          </T>
        ))}
      </g>
    </>
  );
}
function slabAt(x: number, y: number, t: number) {
  return <g transform={move(x, y)}>{slab(-7, -7, 14, 14, 0, 9, shade(graphite, V, t))}</g>;
}

function processor(f: number, activity: number) {
  return (
    <g>
      {slab(-338, -283, 676, 566, -40, 22, '#e8e9e8')}
      {slab(-330, -275, 660, 550, -18, 9, '#fcfcfa')}
      {[-1, 1].map((i) => (
        <g key={i}>
          {n(14).map((k) => (
            <g key={k}>{slab(-274 + 40 * k, i * 224 - 15, 32, 38, -9, 11, '#f6f7f6')}</g>
          ))}
          {n(10).map((k) => (
            <g key={k}>{slab(i * 295 - 8, -183 + 36 * k, 16, 22, -9, 9, '#f3f4f3')}</g>
          ))}
          {[1, -1].map((j) => (
            <g key={j} transform={plane(294 * i, 236 * j, -8)}>
              <circle r={18} fill={smoke} stroke={graphite} strokeWidth={2} />
              <circle r={9} fill={graphite} />
            </g>
          ))}
        </g>
      ))}
      {slab(-250, -177, 500, 354, -8, 19, smoke)}
      {slab(-235, -160, 470, 320, 11, 9, '#fdfdfc')}
      {slab(-137, -135, 274, 270, 20, 32, '#e3e5e5')}
      <g transform={plane(-127, -125, 53)}>
        {n(64).map((i) => {
          const x = i % 8,
            y = Math.floor(i / 8);
          const k = Math.pow(Math.max(0, Math.cos(0.72 * (x + y) - f / 11)), 6);
          return (
            <g key={i}>
              {box(x * 32, y * 31, 28, 27, shade('#c7cbd0', V, activity * k), 1, '#92989f', 1)}
            </g>
          );
        })}
      </g>
      {[-1, 1].map((side) => (
        <g key={side}>
          {n(3).map((i) => (
            <g key={i}>
              {n(4).map((j) => (
                <g key={j}>
                  {slab(side * 185 - 36, -134 + 92 * i, 72, 84, 20 + j * 9, 8, graphite, '#222830')}
                </g>
              ))}
            </g>
          ))}
        </g>
      ))}
    </g>
  );
}

export function focusDrawing(c: Chart, m: Motion) {
  const { old, p, frame: f } = m;
  switch (c.type) {
    case 'capacity-fit': {
      const a = old?.type === c.type ? old : c;
      const limit = lerp(a.limit / a.max, c.limit / c.max, p),
        fill = lerp(a.amount / a.max, c.amount / c.max, p);
      const x = 84 + 912 * limit;
      return (
        <>
          <g transform={move(542, 514, 1.02 + 0.035 * ramp(f, 4, 135))}>{processor(f, fill)}</g>
          {box(84, 909, 912, 96, '#edeff0', 0, stroke, 2)}
          {n(36).map((i) => {
            const w = clamp(fill * 36 - i),
              high = i / 36 >= limit;
            const u = ramp(f, 4 + i * 0.68, 24);
            return (
              <g
                key={i}
                opacity={u}
                transform={move(
                  87 + (i * 912) / 36,
                  914 + 63 * (1 - u) - (high ? 22 + 8 * Math.sin(f / 9 - i * 0.38) : 0),
                )}
              >
                {box(0, 0, 20 * w, 86, high ? R : V, 1)}
              </g>
            );
          })}
          {line(x, 872, x, 1029, ink, 3)}
          <T x={84} a="start" y={1115} c={ink} mono s={67} w={660}>
            {Math.round(fill * c.max)} {c.unit}
          </T>
          <T x={994} a="end" y={1115} c={ink} s={42} w={560}>
            {c.name} {c.limit} {c.unit}
          </T>
        </>
      );
    }
    case 'transfer': {
      const a = old?.type === c.type ? old : c;
      const count = lerp(a.lanes, c.lanes, p);
      return (
        <>
          <g transform={move(523, 707, 1.29 + 0.06 * Math.sin(f / 80))}>
            {processor(f, count / 4)}
            {n(Math.ceil(count)).map((i) => (
              <g key={i} opacity={clamp(count - i)}>
                <g transform={plane(-184, (i - (count - 1) / 2) * 84, 67)}>
                  {line(0, 0, 200, 0, teal, 3, '6 6')}
                  {n(3).map((j) => (
                    <g key={j}>{box(198 * ((f / 48 + j / 3) % 1) - 9, -9, 20, 20, V, 1)}</g>
                  ))}
                </g>
              </g>
            ))}
          </g>
          {line(260, 321, 260, 550, ink, 2)}
          {line(260, 550, 315, 612, ink, 2)}
          <T x={260} y={279} mono s={68} w={620}>
            {c.left}
          </T>
          {line(766, 1051, 766, 856, ink, 2)}
          {line(766, 856, 580, 694, ink, 2)}
          <T x={766} y={1130} mono s={68} w={620}>
            {c.right}
          </T>
        </>
      );
    }
    case 'tracks': {
      const a = old?.type === c.type ? old : c;
      const step = 900 / Math.max(...c.rows.map((r) => r.cells));
      return c.rows.map((r, j) => {
        const k = weight(a.focus, c.focus, j, p),
          y = 353 + (j - (c.rows.length - 3) / 2) * 307;
        const fill = shade(graphite, V, k);
        return (
          <g key={j} transform={move(86, y)}>
            <T a="start" x={0} y={0} c={fill} mono w={660} s={87}>
              {r.value}
            </T>
            <T a="end" x={898} y={0} c={ink} w={520} s={54}>
              {r.name}
            </T>
            {box(0, 49, 900, 82, 'none', 0, stroke, 2)}
            {n(r.cells).map((i) => {
              const rise = ramp(f, 2 + i * 1.35 + j * 4, 19);
              return (
                <g key={i} opacity={rise}>
                  {box(
                    i * step,
                    49 + (1 - rise) * -54,
                    step - 3,
                    82,
                    shade(fill, W, k * 0.105 * (0.5 + 0.5 * Math.sin(f / 11 - i * 0.35))),
                    1,
                  )}
                </g>
              );
            })}
          </g>
        );
      });
    }
    case 'bandwidth-pipe': {
      if (c.comparisons) return null;
      const a = old?.type === c.type ? old : c;
      const busy = lerp(a.busy, c.busy, p),
        amount = lerp(a.packets, c.packets, p);
      return (
        <>
          <g transform="translate(540 676) rotate(21) skewX(-3)">
            {n(3).map((j) => (
              <g key={j}>{line(-230, -114 + 114 * j, 230, -114 + 114 * j, stroke, 3)}</g>
            ))}
            {n(16).map((i) => {
              const pos = (f / 16 - Math.floor(i / 2) + 12) % 12;
              return (
                <g key={i} opacity={clamp(amount - i) * ramp(pos, 0, 0.55) * (1 - ramp(pos, 6, 1))}>
                  {box(-249 + pos * 65, (i % 2) * 114 - 86, 59, 59, V, 3)}
                </g>
              );
            })}
            {[-1, 1].map((side, j) => (
              <g key={j} transform={move(341 * side, 0)}>
                {box(-116, -188, 232, 376, W, 4, stroke, 2)}
                {n(16).map((i) => (
                  <g key={i}>
                    {box(
                      -106 + 54 * (i % 4),
                      -174 + Math.floor(i / 4) * 88,
                      47,
                      80,
                      j
                        ? shade(smoke, teal, clamp(busy * 16 - i))
                        : shade(smoke, graphite, clamp(amount - i)),
                      1,
                    )}
                  </g>
                ))}
              </g>
            ))}
          </g>
          <T x={240} y={224} mono w={630} s={79}>
            {c.pool}
          </T>
          <T x={820} y={1126} mono w={630} s={79}>
            {c.core}
          </T>
        </>
      );
    }
    case 'mma-matrix': {
      const a = old?.type === c.type ? old : c;
      const mult = lerp(a.copies, c.copies, p),
        clock = f / 59;
      const row = Math.floor(clock) % 4,
        col = (Math.floor(clock) + 1) % 4;
      const u = clamp(mult - 1),
        v = clamp((mult - 2) / 2);
      return (
        <g transform="translate(538 726) rotate(12) skewX(-5)">
          {c.operands.map((name, j) => {
            const x = (j % 2) * 424 - 377,
              y = j < 2 ? -348 : 60;
            const selected = weight(a.focus, c.focus, j, p);
            return (
              <g key={j} transform={move(x, y - 10 * selected)}>
                <T x={0} a="start" y={-19} s={46} c={ink} mono w={600}>
                  {name}
                </T>
                {n(64).map((i) => {
                  const r = Math.floor(i / 8),
                    s = i % 8;
                  const lit =
                    j === 0
                      ? Math.floor(r / 2) === row
                      : j === 1
                        ? Math.floor(s / 2) === col
                        : Math.floor(r / 2) === row && Math.floor(s / 2) === col;
                  const spot = (j === 0 ? s : r) * 0.125;
                  const color = lit
                    ? shade(
                        j === 3 ? teal : V,
                        W,
                        0.44 * Math.pow(Math.max(0, Math.cos(6.28 * (clock - spot))), 5),
                      )
                    : j === 0
                      ? graphite
                      : j === 3
                        ? '#d5d8db'
                        : W;
                  return (
                    <g key={i} opacity={ramp(f, (r + s) * 0.9 + j * 3, 13)}>
                      {box(
                        s * 40 + (s % 2 ? u * 2 : 0),
                        r * 40 + (r % 2 ? v * 2 : 0),
                        40 - (s % 2 ? 6 : 2 * u),
                        40 - (r % 2 ? 6 : 2 * v),
                        color,
                        0,
                        lit || j === 0 ? color : stroke,
                        1.3,
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })}
          {n(4).map((i) => (
            <g
              key={i}
              transform={move(-(i % 2) * 26, -12 + Math.floor(i / 2) * 26)}
              opacity={clamp(mult - i)}
            >
              {box(-10, -10, 19, 19, V, 0)}
            </g>
          ))}
        </g>
      );
    }
    default:
      return null;
  }
}

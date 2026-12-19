import {
  Back,
  ink,
  V,
  teal,
  slate,
  T,
  Tag,
  G,
  C,
  box,
  move,
  line,
  n,
  ramp,
  N,
  W,
  Arrow,
} from '../styles/technical-diagrams';

import { FocusHook } from './Focus';
import { Tower } from '../components/Tower';
import type { Props } from '../schema';
export function Hook({
  data: h,
  t = 0,
  cover = false,
  embedded = false,
}: {
  data: Props['hook'];
  t?: number;
  cover?: boolean;
  embedded?: boolean;
}) {
  const dark = h.dark !== false;
  const text = dark ? W : ink,
    accent = dark ? G : V,
    grid = dark ? '#504576' : '#dcd8ea';
  const a = cover
    ? 0
    : ramp(t, 0.1, 1.1) - ramp(t, 1.4, 1.25) + 0.6 * ramp(t, 3, 1.2) - 0.6 * ramp(t, 4.2, 1.1);
  if (h.minimal && !dark) return <FocusHook h={h} a={a} t={t} cover={cover} />;
  return (
    <>
      {!embedded && <Back dark={dark} />}
      {n(26).map((i) => (
        <g key={i} opacity=".45">
          {line(-300, 560 + i * 48, 1390, 1337 + i * 48, grid, 1.7)}
          {line(1380, 560 + i * 48, -310, 1337 + i * 48, grid, 1.7)}
        </g>
      ))}
      <T y={166} s={Math.min(113, 905 / h.topic.length)} w={750} c={text}>
        {h.topic}
      </T>
      <T y={306} s={Math.min(96, 910 / h.question.length)} w={690} c={accent}>
        {h.question}
      </T>
      <T y={424} s={43} w={540} c={dark ? '#d7d1ef' : slate}>
        {h.context}
      </T>
      <Tower
        dark={dark}
        x={278}
        y={932}
        color={h.compression ? 4 : 1}
        bits={h.left.layers}
        t={t}
        z={0.94}
        spread={(a * 60) / h.left.layers}
      />
      <Tower
        dark={dark}
        x={802}
        y={932}
        color={dark ? 2 : 1}
        bits={h.right.layers}
        t={t}
        z={0.94}
        spread={(a * 60) / h.right.layers}
      />
      {cover || !h.compression ? (
        <Arrow x={456} y={675} X={642} Y={675} c={text} w={10} />
      ) : (
        <g>
          {[-1, 1].map((side) => (
            <path
              key={side}
              d={`M440 ${747 + side * 109} Q521 ${747 + side * 34} 641 ${747 + side * 34}`}
              stroke={dark ? '#eeeaff' : slate}
              strokeWidth={4}
              strokeDasharray="8 10"
              fill="none"
            />
          ))}
          {n(6).map((i) => {
            const q = (t * 0.69 + i / 6) % 1,
              squeeze = ramp(q, 0.08, 0.72);
            return (
              <g
                key={i}
                transform={move(439 + 204 * q, 747)}
                opacity={Math.sin(Math.PI * q) ** 0.5}
              >
                {n(4).map((k) => (
                  <g key={k}>
                    {box(
                      -11,
                      (k - 1.5) * (41 - 33 * squeeze) - 4,
                      22,
                      8,
                      squeeze > 0.76 ? accent : dark ? C : teal,
                      2,
                    )}
                  </g>
                ))}
              </g>
            );
          })}
        </g>
      )}
      {h.badge && (
        <Tag
          y={h.right.layers > 8 ? 500 : 597}
          x={787}
          w={Math.max(220, h.badge.length * 39 + 20)}
          s={38}
          c={accent}
          color={dark ? N : W}
        >
          {h.badge}
        </Tag>
      )}
      {[h.left, h.right].map((item, i) => (
        <g key={i}>
          <T
            x={278 + i * 524}
            y={1171}
            s={Math.min(83, 510 / item.value.length)}
            w={670}
            c={i ? accent : text}
          >
            {item.value}
          </T>
          <T x={278 + i * 524} y={1244} s={38} w={580} c={dark ? '#e5e0ff' : slate}>
            {item.label}
          </T>
        </g>
      ))}
      {cover && h.coverNote && (
        <T y={1350} s={32} c={dark ? '#a9a5c4' : slate}>
          {h.coverNote}
        </T>
      )}
    </>
  );
}

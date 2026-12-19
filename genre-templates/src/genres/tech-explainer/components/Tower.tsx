import { n, Plate, G, V, Die, W, move, box } from '../styles/technical-diagrams';
export function Tower({
  x,
  y,
  bits,
  t = 0,
  z = 1,
  spread = 0,
  dark = true,
  color = bits === 16 ? 1 : 2,
}: {
  x: number;
  y: number;
  bits: number;
  t?: number;
  z?: number;
  spread?: number;
  dark?: boolean;
  color?: 1 | 2 | 4;
}) {
  const c = dark ? color : color === 1 ? 1 : 6;
  return (
    <g transform={move(x, y, z)}>
      <Plate y={33} h={22} w={437} p={dark ? 5 : 7} />
      <Plate y={13} h={13} w={410} p={dark ? 3 : 7}>
        {n(16).map((i) => (
          <g key={i}>
            {box(-192 + 24 * i, 180, 13, 25, dark ? G : V, 2)}
            {box(180, -192 + 24 * i, 25, 13, dark ? G : V, 2)}
          </g>
        ))}
      </Plate>
      {n(bits).map((i) => (
        <g key={i} transform={move(0, -15 - i * (21 + spread))}>
          {i === bits - 1 ? (
            <Die w={355} h={19} p={c} glint={t} />
          ) : (
            <>
              <Plate w={355} h={19} p={c} />
              {n(3).map((j) => (
                <circle
                  key={j}
                  cx={-155 + j * 15}
                  cy={20 + j * 7}
                  r="3.7"
                  fill={Math.sin(j + 2 * t + i) > 0 ? W : dark ? '#211842' : V}
                />
              ))}
            </>
          )}
        </g>
      ))}
    </g>
  );
}

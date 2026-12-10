import type { CSSProperties } from 'react';
import { alpha } from '../engine/color';
import { Panel } from '../styles/tactile-canvas/primitives';
import { COLORS, FONT_STACK, MONO_FONT_STACK } from '../styles/tactile-canvas/tokens';

type StatTileProps = {
  label: string;
  value: string;
  hint?: string;
  emphasis?: boolean;
  rotateDeg?: number;
  style?: CSSProperties;
};

/** 数据格子：数值随入场计数，单位与说明用等宽小字。 */
export const StatTile = ({
  label,
  value,
  hint,
  emphasis = false,
  rotateDeg = 0,
  style,
}: StatTileProps) => {
  const fontSize = value.length > 10 ? 40 : value.length > 6 ? 52 : 84;
  return (
    <Panel
      rotateDeg={rotateDeg}
      style={{
        width: 396,
        height: 264,
        padding: '34px 36px 30px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        ...style,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontFamily: MONO_FONT_STACK,
          fontSize: 20,
          fontWeight: 600,
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          color: alpha(COLORS.ink, 0.5),
        }}
      >
        <span>{label}</span>
        {emphasis && (
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: 999,
              backgroundColor: COLORS.accent,
              display: 'inline-block',
            }}
          />
        )}
      </div>
      <div
        style={{
          fontFamily: FONT_STACK,
          fontSize,
          fontWeight: 800,
          letterSpacing: '-0.04em',
          lineHeight: 1,
          color: emphasis ? COLORS.accent : COLORS.ink,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontFamily: FONT_STACK,
          fontSize: 22,
          fontWeight: 500,
          color: alpha(COLORS.ink, 0.5),
          minHeight: 30,
        }}
      >
        {hint ?? ''}
      </div>
    </Panel>
  );
};

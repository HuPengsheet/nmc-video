import type { ReactNode } from 'react';
import { Stage } from '../lib/Stage';
import { useStyle } from '../styles/context';

export function Workspace({
  children,
  zoom = 1,
  y = 540,
}: {
  children: ReactNode;
  zoom?: number;
  y?: number;
}) {
  const { palette, shadows, radii, fontStack } = useStyle();
  return (
    <Stage camera={{ x: 960, y, zoom }}>
      <div
        style={{
          position: 'absolute',
          left: 200,
          top: 146,
          width: 1520,
          height: 788,
          background: palette.surface,
          color: palette.foreground,
          borderRadius: radii.card,
          fontFamily: fontStack,
          boxShadow: shadows.elevation1,
          overflow: 'hidden',
        }}
      >
        {children}
      </div>
    </Stage>
  );
}

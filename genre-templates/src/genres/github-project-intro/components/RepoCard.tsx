import type { CSSProperties, ReactNode } from 'react';
import { alpha } from '../engine/color';
import { Chip, Panel } from '../styles/tactile-canvas/primitives';
import { ForkIcon, StarIcon, formatCount } from '../styles/tactile-canvas/icons';
import {
  COLORS,
  FONT_STACK,
  MONO_FONT_STACK,
  RADII,
} from '../styles/tactile-canvas/tokens';

type RepoCardProps = {
  owner: string;
  name: string;
  description: string;
  stars: number;
  forks: number;
  license: string;
  width?: number;
  style?: CSSProperties;
};

const MetaItem = ({ children }: { children: ReactNode }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 9,
      color: alpha(COLORS.ink, 0.64),
      fontFamily: MONO_FONT_STACK,
      fontSize: 21,
      fontWeight: 600,
      whiteSpace: 'nowrap',
    }}
  >
    {children}
  </div>
);

const Divider = () => (
  <span style={{ width: 2, height: 18, backgroundColor: alpha(COLORS.ink, 0.14) }} />
);

/** 仓库身份卡：竖屏版，宽度 840 时字号最稳。 */
export const RepoCard = ({
  owner,
  name,
  description,
  stars,
  forks,
  license,
  width = 840,
  style,
}: RepoCardProps) => (
  <Panel style={{ width, padding: '38px 40px 34px', ...style }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
      <div
        style={{
          width: 92,
          height: 92,
          borderRadius: RADII.tile,
          backgroundColor: COLORS.ink,
          color: COLORS.paper,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONT_STACK,
          fontSize: 48,
          fontWeight: 800,
          letterSpacing: '-0.04em',
          flexShrink: 0,
        }}
      >
        {name.charAt(0).toUpperCase()}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontFamily: MONO_FONT_STACK,
            fontSize: 21,
            fontWeight: 500,
            color: alpha(COLORS.ink, 0.5),
          }}
        >
          {owner}
        </div>
        <div
          style={{
            fontFamily: FONT_STACK,
            fontSize: 50,
            fontWeight: 800,
            letterSpacing: '-0.04em',
            lineHeight: 1,
            color: COLORS.ink,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {name}
        </div>
      </div>
      <Chip>Public</Chip>
    </div>

    <div
      style={{
        marginTop: 24,
        fontFamily: FONT_STACK,
        fontSize: 27,
        fontWeight: 500,
        lineHeight: 1.5,
        color: alpha(COLORS.ink, 0.68),
      }}
    >
      {description}
    </div>

    <div
      style={{
        marginTop: 26,
        paddingTop: 22,
        borderTop: `1px solid ${alpha(COLORS.ink, 0.1)}`,
        display: 'flex',
        alignItems: 'center',
        gap: 22,
      }}
    >
      <MetaItem>
        <StarIcon size={22} color={COLORS.star} />
        {formatCount(stars)}
      </MetaItem>
      <MetaItem>
        <ForkIcon size={22} color={alpha(COLORS.ink, 0.55)} />
        {formatCount(forks)}
      </MetaItem>
      <Divider />
      <MetaItem>{license}</MetaItem>
    </div>
  </Panel>
);

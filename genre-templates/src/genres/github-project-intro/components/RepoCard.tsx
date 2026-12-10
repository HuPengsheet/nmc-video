import type { CSSProperties, ReactNode } from 'react';
import { alpha } from '../engine/color';
import { Chip, Panel } from '../styles/tactile-canvas/primitives';
import { ForkIcon, StarIcon, formatCount } from '../styles/tactile-canvas/icons';
import { COLORS, FONT_STACK, MONO_FONT_STACK, RADII } from '../styles/tactile-canvas/tokens';

type RepoCardProps = {
  owner: string;
  name: string;
  description: string;
  stars: number;
  forks: number;
  language: string;
  license: string;
  width?: number;
  style?: CSSProperties;
};

const MetaItem = ({ children }: { children: ReactNode }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      color: alpha(COLORS.ink, 0.66),
      fontFamily: MONO_FONT_STACK,
      fontSize: 22,
      fontWeight: 600,
      whiteSpace: 'nowrap',
    }}
  >
    {children}
  </div>
);

const Divider = () => (
  <span style={{ width: 2, height: 20, backgroundColor: alpha(COLORS.ink, 0.14) }} />
);

/** GitHub 仓库身份卡：全片复用同一个视觉锚点。 */
export const RepoCard = ({
  owner,
  name,
  description,
  stars,
  forks,
  language,
  license,
  width = 900,
  style,
}: RepoCardProps) => (
  <Panel style={{ width, padding: '44px 48px 40px', ...style }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
      <div
        style={{
          width: 104,
          height: 104,
          borderRadius: RADII.tile,
          backgroundColor: COLORS.ink,
          color: COLORS.paper,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONT_STACK,
          fontSize: 54,
          fontWeight: 800,
          letterSpacing: '-0.04em',
        }}
      >
        {name.charAt(0).toUpperCase()}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontFamily: MONO_FONT_STACK,
            fontSize: 24,
            fontWeight: 500,
            color: alpha(COLORS.ink, 0.5),
            letterSpacing: '0.02em',
          }}
        >
          {owner}
        </div>
        <div
          style={{
            fontFamily: FONT_STACK,
            fontSize: 58,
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
        marginTop: 28,
        fontFamily: FONT_STACK,
        fontSize: 30,
        fontWeight: 500,
        lineHeight: 1.5,
        color: alpha(COLORS.ink, 0.7),
      }}
    >
      {description}
    </div>

    <div
      style={{
        marginTop: 30,
        paddingTop: 24,
        borderTop: `1px solid ${alpha(COLORS.ink, 0.1)}`,
        display: 'flex',
        alignItems: 'center',
        gap: 26,
      }}
    >
      <MetaItem>
        <StarIcon size={24} color={COLORS.star} />
        {formatCount(stars)}
      </MetaItem>
      <MetaItem>
        <ForkIcon size={24} color={alpha(COLORS.ink, 0.55)} />
        {formatCount(forks)}
      </MetaItem>
      <Divider />
      <MetaItem>
        <span
          style={{
            width: 14,
            height: 14,
            borderRadius: 999,
            backgroundColor: COLORS.accent,
            display: 'inline-block',
          }}
        />
        {language}
      </MetaItem>
      <Divider />
      <MetaItem>{license}</MetaItem>
    </div>
  </Panel>
);

import { isEditorial, resolveFeatureLayout } from '../featureLayout';
import { Editorial } from './Editorial';
import { useCurrentFrame } from 'remotion';
import type { ShotOf, MediaAsset } from '../schema';
import { AgentPromptBox } from '../components/AgentPromptBox';
import { AssetFrame, MediaPlane } from '../components/MediaFrame';
import { alpha } from '../engine/color';
import { BrandLogo, ArrowIcon } from '../styles/tactile-canvas/icons';
import { Panel, CheckPill } from '../styles/tactile-canvas/primitives';
import { COLORS } from '../styles/tactile-canvas/tokens';
import { Chain, Heading, Scene, mono, muted, row, useCue } from './SceneKit';

type FeatureShot = ShotOf<'project-feature'>;
type Props = { shot: FeatureShot };
type InstallShot = ShotOf<'project-install'>;
type Node = NonNullable<FeatureShot['diagram']>['target'];
const line = (on: boolean) => '4px solid ' + (on ? COLORS.accent : 'transparent');
const Source = ({ asset }: { asset: MediaAsset }) => (
  <div
    style={{ height: 24, lineHeight: '24px', fontSize: 15, fontWeight: 650, color: alpha(COLORS.ink, 0.55) }}
  >
    {asset.sourceLabel}
  </div>
);
const useMedia = (shot: FeatureShot | InstallShot) => {
  const frame = useCurrentFrame(),
    { cue } = useCue(shot);
  return (
    (shot.kind === 'project-feature' && isEditorial(shot)
      ? undefined
      : shot.mediaStages?.[cue?.stageIndex ?? -1]?.media) ??
    shot.mediaStages?.filter((m) => m.revealAtFrame <= frame).at(-1)?.media ??
    shot.media
  );
};

const Notes = ({
  shot,
  asset,
  width,
  height,
}: Props & { asset: MediaAsset; width: number; height: number }) => {
  const frame = useCurrentFrame(),
    { cue } = useCue(shot);
  const value = shot.metrics
    ? shot.metrics.filter((m) => m.revealAtFrame <= frame).at(-1)?.text
    : shot.metricValue;
  const focus = cue?.stepIndex;
  return (
    <Panel
      style={{
        width,
        height,
        padding: '26px 32px 18px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {(shot.metricValue || shot.metrics) && (
        <div style={{ ...row, height: 88, gap: 18, visibility: value ? 'visible' : 'hidden' }}>
          <span
            style={{
              fontSize: width < 600 ? 54 : 64,
              letterSpacing: '-0.04em',
              fontWeight: 900,
              color: COLORS.accent,
            }}
          >
            {value}
          </span>
          <span style={{ fontSize: 24, color: muted, fontWeight: 730 }}>{shot.metricLabel}</span>
        </div>
      )}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: shot.layout === 'media-left' && shot.paired ? '1fr 1fr' : '1fr',
          gap: 14,
        }}
      >
        {shot.bullets.map((b, i) => (
          <div
            key={i}
            style={{
              ...row,
              gap: 14,
              padding: '0 14px',
              height: 68,
              boxSizing: 'border-box',
              border: line(focus === i || !!cue?.extraSteps?.includes(i)),
              borderRadius: 18,
              background: COLORS.canvas,
            }}
          >
            <span
              style={{
                ...mono,
                fontSize: 17,
                fontWeight: 800,
                color: COLORS.paper,
                background: COLORS.ink,
                borderRadius: 10,
                display: 'grid',
                placeItems: 'center',
                height: 34,
                width: 34,
                flexShrink: 0,
              }}
            >
              {String(i + 1).padStart(2, '0')}
            </span>
            <span style={{ fontSize: shot.paired ? 22 : 26, fontWeight: 750, lineHeight: 1.2 }}>{b}</span>
          </div>
        ))}
      </div>
      <div style={{ ...row, gap: 10 }}>
        {shot.tags.map((t) => (
          <CheckPill key={t}>{t}</CheckPill>
        ))}
      </div>
      <Source asset={asset} />
    </Panel>
  );
};

const NodeCard = ({
  node,
  dark = false,
  active = false,
}: {
  node: Node;
  dark?: boolean;
  active?: boolean;
}) => (
  <Panel
    variant={dark ? 'ink' : 'paper'}
    style={{
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
      border: line(active),
      fontWeight: 850,
      fontSize: 29,
    }}
  >
    {node.icon && <BrandLogo name={node.icon} size={44} />}
    <span>{node.label}</span>
    {node.note && <span style={{ fontSize: 21, fontWeight: 600, opacity: 0.78 }}>{node.note}</span>}
  </Panel>
);

const Diagram = ({ shot, asset }: Props & { asset?: MediaAsset }) => {
  const { cue } = useCue(shot);
  const hub = shot.layout === 'hub-flow',
    flow = shot.flow;
  const a = hub ? flow!.leftNodes : shot.diagram!.sources;
  const b = hub ? flow!.rightNodes : [shot.diagram!.target];
  const edges = hub ? flow!.edges : a.map((n) => ({ from: n.id, to: b[0].id }));
  const height = (n: number) => (n === 3 ? 148 : 208);
  const y = (nodes: Node[], id: string) =>
    256 +
    (nodes.findIndex((n) => n.id === id) - (nodes.length - 1) / 2) *
      (height(nodes.length) + (nodes.length === 3 ? 24 : 48));
  const lines = edges.map((e) => {
    const y1 = y(a, e.from),
      y2 = y(b, e.to);
    return hub
      ? 'M300 ' + y1 + ' C390 ' + y1 + ' 390 ' + y2 + ' 480 ' + y2
      : 'M400 ' + y1 + ' C464 ' + y1 + ' 464 ' + y2 + ' 528 ' + y2;
  });
  const column = (nodes: Node[], width: number, dark = false) => (
    <div style={{ width, display: 'grid', gap: nodes.length === 3 ? 24 : 48, alignContent: 'center' }}>
      {nodes.map((n, i) => (
        <div key={n.id} style={{ height: height(nodes.length) }}>
          <NodeCard node={n} dark={dark} active={dark ? cue?.stepIndex === 2 : cue?.stepIndex === i} />
        </div>
      ))}
    </div>
  );
  return (
    <div style={{ display: 'flex', height: 512, position: 'relative' }}>
      <Chain lines={lines} width={hub ? 840 : 1680} height={512} />
      {hub && shot.relation && (
        <span
          style={{
            position: 'absolute',
            left: 318,
            top: 232,
            width: 144,
            height: 48,
            lineHeight: '48px',
            textAlign: 'center',
            borderRadius: 24,
            background: COLORS.ink,
            color: COLORS.paper,
            fontWeight: 800,
            fontSize: 22,
          }}
        >
          {shot.relation}
        </span>
      )}
      {column(a, hub ? 300 : 400)}
      <div style={{ width: hub ? 180 : 128 }} />
      {column(b, hub ? 360 : 420, true)}
      {hub && asset ? (
        <>
          <div style={{ width: 28 }} />
          <AssetFrame asset={asset} width={812} height={512} />
          <div style={{ position: 'absolute', bottom: 0, left: 0 }}>
            <Source asset={asset} />
          </div>
        </>
      ) : (
        <>
          <div style={{ width: 112, display: 'grid', placeItems: 'center' }}>
            <ArrowIcon size={48} />
          </div>
          <div style={{ width: 620, display: 'grid', alignContent: 'center', gap: 24 }}>
            {shot.bullets.map((v, i) => (
              <Panel
                key={i}
                style={{
                  ...row,
                  height: 144,
                  padding: 28,
                  fontSize: 29,
                  fontWeight: 800,
                  border: line(cue?.stepIndex === i + 2),
                }}
              >
                <span style={{ ...mono, color: COLORS.accent }}>0{i + 1}</span>
                {v}
              </Panel>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

const Steps = ({ shot }: Props) => {
  const { cue } = useCue(shot);
  return (
    <div style={{ ...row, gap: 30 }}>
      {shot.steps!.map((s, i) => (
        <Panel
          key={i}
          style={{
            position: 'relative',
            width: 540,
            height: s.detail ? 480 : 430,
            padding: '16px 24px',
            border: '6px solid ' + (cue?.stepIndex === i ? COLORS.accent : COLORS.paper),
          }}
        >
          <div style={{ borderRadius: 16, overflow: 'hidden' }}>
            <MediaPlane asset={s.media} width={480} height={300} />
          </div>
          <div
            style={{
              ...row,
              height: s.detail ? 42 : 68,
              marginTop: 14,
              justifyContent: shot.hideIndex ? 'center' : undefined,
              fontWeight: 850,
              fontSize: shot.hideIndex ? 38 : 30,
            }}
          >
            {!shot.hideIndex && <span style={{ ...mono, fontSize: 24, color: COLORS.accent }}>0{i + 1}</span>}
            {s.title}
          </div>
          {s.detail && (
            <div style={{ fontSize: 24, lineHeight: '32px', marginTop: 8, fontWeight: 600, color: muted }}>
              {s.detail}
            </div>
          )}
          {i < 2 && <ArrowIcon size={20} style={{ position: 'absolute', right: -31, top: 224 }} />}
        </Panel>
      ))}
    </div>
  );
};

export const Feature = ({ shot }: Props) => {
  const asset = useMedia(shot),
    { cue } = useCue(shot);
  if (isEditorial(shot)) return <Editorial shot={shot} layout={resolveFeatureLayout(shot)} asset={asset} />;
  const dual = shot.layout === 'dual-media';
  const { width, height } = shot.window ?? { width: 844, height: 532 };
  const gap = shot.gap ?? 28;
  return (
    <Scene style={{ gap: shot.headingGap ?? (dual || shot.layout === 'steps-strip' ? 30 : 26) }}>
      <Heading
        title={shot.title}
        detail={shot.detail}
        aside={shot.callout && <CheckPill>{shot.callout}</CheckPill>}
      />
      {shot.layout === 'steps-strip' ? (
        <Steps shot={shot} />
      ) : shot.layout === 'hub-flow' || shot.layout === 'compare-diagram' ? (
        <Diagram shot={shot} asset={asset} />
      ) : dual ? (
        <div>
          <div style={{ ...row, gap: 32 }}>
            {[asset!, shot.secondaryMedia!].map((item, i) => (
              <div
                key={i}
                style={{ borderRadius: 26, outline: line(cue?.stageIndex === i), outlineOffset: -5 }}
              >
                <AssetFrame asset={item} width={824} height={500} />
              </div>
            ))}
          </div>
          <div
            style={{
              ...row,
              marginTop: 12,
              height: 32,
              justifyContent: 'space-between',
              fontSize: 23,
              fontWeight: 700,
            }}
          >
            <span>{shot.caption}</span>
            <Source asset={asset!} />
          </div>
        </div>
      ) : (
        asset && (
          <div
            style={{
              display: 'flex',
              flexDirection: shot.layout === 'media-right' ? 'row-reverse' : 'row',
              gap,
            }}
          >
            <AssetFrame asset={asset} width={width} height={height} />
            <Notes shot={shot} asset={asset} width={1680 - width - gap} height={height} />
          </div>
        )
      )}
    </Scene>
  );
};

export const Install = ({ shot }: { shot: InstallShot }) => {
  const asset = useMedia(shot);
  return (
    <Scene align={asset ? 'top' : 'center'} style={{ gap: asset ? 28 : 32 }}>
      <Heading title={shot.title} detail={shot.detail} />
      <div style={{ display: 'flex', gap: 28 }}>
        {asset && (
          <div>
            <AssetFrame asset={asset} width={732} height={512} />
            <Source asset={asset} />
          </div>
        )}
        <div style={{ width: asset ? 920 : 1680 }}>
          <AgentPromptBox shot={shot} compact={!!asset} />
          {(shot.tags.length > 0 || shot.reserveFooter !== false) && (
            <div style={{ ...row, marginTop: asset ? 18 : 24, height: 44 }}>
              {shot.tags.map((t) => (
                <CheckPill key={t}>{t}</CheckPill>
              ))}
            </div>
          )}
        </div>
      </div>
    </Scene>
  );
};

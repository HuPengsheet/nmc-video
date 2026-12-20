import { Img, staticFile, useCurrentFrame } from 'remotion';
import { EASE_CAMERA } from '../engine/camera';
import type { Project, ShotOf } from '../schema';
import { ease, ramp, muted, mono, row } from '../scenes/SceneKit';
import { StarIcon, numberLabel, BrandLogo } from '../styles/tactile-canvas/icons';
import { Panel } from '../styles/tactile-canvas/primitives';
import { COLORS } from '../styles/tactile-canvas/tokens';
import { MediaFrame } from './MediaFrame';

export const TrendingBoardCard = ({
  screenshot,
  screenshotSize = { width: 2880, height: 2000 },
  scrollY,
  blur,
}: {
  screenshot: string;
  screenshotSize?: { width: number; height: number };
  scrollY: number;
  blur: number;
}) => {
  const h = (1408 * screenshotSize.height) / screenshotSize.width;
  return (
    <MediaFrame width={1420} height={640}>
      <Img
        src={staticFile(screenshot)}
        alt="GitHub Trending"
        style={{
          position: 'absolute',
          left: 0,
          width: 1408,
          height: h,
          top: -Math.min(scrollY, Math.max(0, Math.floor(h - 628))),
          filter: blur ? 'blur(' + blur + 'px)' : undefined,
        }}
      />
    </MediaFrame>
  );
};

export const RepoDetailShowcase = ({
  project,
  push,
}: {
  project: Project;
  push?: ShotOf<'project-rank'>['push'];
}) => {
  const f = useCurrentFrame();
  const { width: w, height: h } = project.media?.repoSize ?? { width: 2880, height: 2300 };
  const box = project.media?.starsFocus ?? { left: 72, top: 64, width: 10, height: 4 };
  const from = push?.from ?? 36,
    to = push?.to ?? 84;
  const progress = EASE_CAMERA(ramp(f, from, to - from));
  const x =
    push?.viewport.x ??
    Math.max(0, Math.min(w - 1080, Math.round(((box.left + box.width / 2) * w) / 100 - 540)));
  const y =
    push?.viewport.y ??
    Math.max(0, Math.min(h - 528, Math.round(((box.top + box.height / 2) * h) / 100 - 264)));
  const rect = push?.highlight ?? {
    x: Math.round((box.left * w) / 100) - x,
    y: Math.round((box.top * h) / 100) - y,
    width: Math.round((box.width * w) / 100),
    height: Math.round((box.height * h) / 100),
  };
  const width = 1080 + (w - 1080) * progress;
  const gainAt = push?.gainAt ?? to + 6;
  return (
    <div style={{ display: 'flex', gap: 28 }}>
      <MediaFrame width={1092} height={540}>
        <Img
          src={staticFile(project.media!.repoScreenshot!)}
          alt={project.repo}
          style={{
            position: 'absolute',
            width,
            height: (width * h) / w,
            left: -x * progress,
            top: -y * progress,
          }}
        />
        {f >= to && (
          <div
            style={{
              position: 'absolute',
              left: rect.x,
              top: rect.y,
              width: rect.width,
              height: rect.height,
              border: '4px solid ' + COLORS.accent,
              borderRadius: 12,
              boxSizing: 'border-box',
              opacity: ease(f, to, 6),
            }}
          />
        )}
      </MediaFrame>
      <Panel
        style={{
          width: 560,
          height: 540,
          padding: '26px 32px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ height: 188, display: 'grid', alignContent: 'center', gap: 15 }}>
          <div style={{ ...row, fontSize: 40, fontWeight: 900 }}>
            <BrandLogo name={project.icon ?? project.id} size={42} />
            {project.name}
          </div>
          <div style={{ fontSize: 25, fontWeight: 700 }}>{project.summary}</div>
          <div style={{ ...mono, fontSize: 20, color: muted }}>
            {[
              project.language,
              project.license,
              project.forks != null ? numberLabel(project.forks) + ' forks' : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </div>
        </div>
        <div
          style={{
            ...row,
            height: 104,
            borderTop: '1px solid ' + COLORS.canvas,
            justifyContent: 'space-between',
            opacity: ease(f, to, 6),
          }}
        >
          <span style={{ fontSize: 23, fontWeight: 700, color: muted }}>快照总计</span>
          <span style={{ ...row, fontSize: 49, fontWeight: 900 }}>
            <StarIcon size={38} color={COLORS.star} />
            {numberLabel(project.stars)}
          </span>
        </div>
        <div
          style={{
            ...row,
            height: 116,
            padding: '0 22px',
            background: COLORS.ink,
            borderRadius: 20,
            color: COLORS.paper,
            justifyContent: 'space-between',
            opacity: ease(f, gainAt, 6),
          }}
        >
          <span style={{ fontSize: 24, fontWeight: 750 }}>本周新增</span>
          <span style={{ fontSize: 58, fontWeight: 900 }}>+{numberLabel(project.gain)}</span>
        </div>
        <div style={{ height: 24, fontSize: 16, color: muted, lineHeight: '24px' }}>
          来源 · GitHub 仓库页与 API 快照
        </div>
      </Panel>
    </div>
  );
};

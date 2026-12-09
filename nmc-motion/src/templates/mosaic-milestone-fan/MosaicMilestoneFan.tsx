import { useMemo } from 'react';
import { AbsoluteFill, Sequence, useVideoConfig } from 'remotion';
import { Stage } from '../../lib/Stage';
import { CounterBadge } from './components/CounterBadge';
import { FanShowcase } from './components/FanShowcase';
import { MilestoneCaption } from './components/MilestoneCaption';
import { MosaicWall } from './components/MosaicWall';
import { CENTER, makeMosaic } from './layout';
import type { MosaicMilestoneFanProps } from './schema';
import { buildTimeline } from './timeline';

const CAMERA = { ...CENTER, zoom: 1 };

export const MosaicMilestoneFan = ({
  counterLabel, targetCount, countSuffix, milestoneText, milestoneCaption, showcaseHeadline, showcaseBadge, cards,
}: MosaicMilestoneFanProps) => {
  const { fps } = useVideoConfig();
  const mosaic = useMemo(() => milestoneText ? makeMosaic(milestoneText) : null, [milestoneText]);
  const timing = buildTimeline(fps, mosaic !== null);

  return (
    <AbsoluteFill>
      <Stage camera={CAMERA}>
        <Sequence name="卡片墙 · 扫描与散开" layout="none" durationInFrames={timing.wallEnd}>
          <MosaicWall mosaic={mosaic} timing={timing} />
        </Sequence>
      </Stage>
      {counterLabel && (
        <Sequence name="产出计数" layout="none" durationInFrames={timing.counterEnd}>
          <CounterBadge label={counterLabel} target={targetCount} suffix={countSuffix} timing={timing} />
        </Sequence>
      )}
      {mosaic && (
        <Sequence name="里程碑说明" layout="none" from={timing.captionIn} durationInFrames={timing.captionEnd - timing.captionIn}>
          <MilestoneCaption text={milestoneCaption} top={mosaic.captionTop} exitAt={timing.scatterStart - timing.captionIn} />
        </Sequence>
      )}
      <Sequence name="扇形卡组" layout="none" from={timing.showcaseIn} durationInFrames={timing.duration - timing.showcaseIn}>
        <FanShowcase headline={showcaseHeadline} badge={showcaseBadge} cards={cards} />
      </Sequence>
    </AbsoluteFill>
  );
};

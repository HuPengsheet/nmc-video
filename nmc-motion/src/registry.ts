import { MotionDesk } from './templates/motion-desk/MotionDesk';
import { manifest as motionDeskManifest } from './templates/motion-desk/manifest';
import { motionDeskSchema, motionDeskDefaults } from './templates/motion-desk/schema';
import { totalFrames as motionDeskFrames } from './templates/motion-desk/timeline';
import type { CarrierId, DataRequirement, RegistryEntry, RelationId, TempoKind } from './lib/manifest';
import { resolveTemplateStyle } from './lib/manifest';
import { DEFAULT_STYLE_ID, type StyleId } from './styles/types';
import { ConceptIntro } from './templates/concept-intro/ConceptIntro';
import { manifest as conceptIntroManifest } from './templates/concept-intro/manifest';
import { conceptIntroSchema, conceptIntroDefaults } from './templates/concept-intro/schema';
import { totalFrames as conceptIntroFrames } from './templates/concept-intro/timeline';
import { KeywordEmphasis } from './templates/keyword-emphasis/KeywordEmphasis';
import { manifest as keywordEmphasisManifest } from './templates/keyword-emphasis/manifest';
import { keywordEmphasisSchema, keywordEmphasisDefaults } from './templates/keyword-emphasis/schema';
import { totalFrames as keywordEmphasisFrames } from './templates/keyword-emphasis/timeline';
import { CoreThesis } from './templates/core-thesis/CoreThesis';
import { manifest as coreThesisManifest } from './templates/core-thesis/manifest';
import { coreThesisSchema, coreThesisDefaults } from './templates/core-thesis/schema';
import { totalFrames as coreThesisFrames } from './templates/core-thesis/timeline';
import { Comparison } from './templates/comparison/Comparison';
import { manifest as comparisonManifest } from './templates/comparison/manifest';
import { comparisonSchema, comparisonDefaults } from './templates/comparison/schema';
import { totalFrames as comparisonFrames } from './templates/comparison/timeline';
import { CauseEffect } from './templates/cause-effect/CauseEffect';
import { manifest as causeEffectManifest } from './templates/cause-effect/manifest';
import { causeEffectSchema, causeEffectDefaults } from './templates/cause-effect/schema';
import { totalFrames as causeEffectFrames } from './templates/cause-effect/timeline';
import { Hierarchy } from './templates/hierarchy/Hierarchy';
import { manifest as hierarchyManifest } from './templates/hierarchy/manifest';
import { hierarchySchema, hierarchyDefaults } from './templates/hierarchy/schema';
import { totalFrames as hierarchyFrames } from './templates/hierarchy/timeline';
import { ParallelSeries } from './templates/parallel-series/ParallelSeries';
import { manifest as parallelSeriesManifest } from './templates/parallel-series/manifest';
import { parallelSeriesSchema, parallelSeriesDefaults } from './templates/parallel-series/schema';
import { totalFrames as parallelSeriesFrames } from './templates/parallel-series/timeline';
import { ParallelFanDeck } from './templates/parallel-fan-deck/ParallelFanDeck';
import { manifest as parallelFanDeckManifest } from './templates/parallel-fan-deck/manifest';
import { parallelFanDeckSchema, parallelFanDeckDefaults } from './templates/parallel-fan-deck/schema';
import { totalFrames as parallelFanDeckFrames } from './templates/parallel-fan-deck/timeline';
import { ParallelBentoWall } from './templates/parallel-bento-wall/ParallelBentoWall';
import { manifest as parallelBentoWallManifest } from './templates/parallel-bento-wall/manifest';
import { parallelBentoWallSchema, parallelBentoWallDefaults } from './templates/parallel-bento-wall/schema';
import { totalFrames as parallelBentoWallFrames } from './templates/parallel-bento-wall/timeline';
import { ParallelDialOrbit } from './templates/parallel-dial-orbit/ParallelDialOrbit';
import { manifest as parallelDialOrbitManifest } from './templates/parallel-dial-orbit/manifest';
import { parallelDialOrbitSchema, parallelDialOrbitDefaults } from './templates/parallel-dial-orbit/schema';
import { totalFrames as parallelDialOrbitFrames } from './templates/parallel-dial-orbit/timeline';
import { ParallelKeycapDock } from './templates/parallel-keycap-dock/ParallelKeycapDock';
import { manifest as parallelKeycapDockManifest } from './templates/parallel-keycap-dock/manifest';
import { parallelKeycapDockSchema, parallelKeycapDockDefaults } from './templates/parallel-keycap-dock/schema';
import { totalFrames as parallelKeycapDockFrames } from './templates/parallel-keycap-dock/timeline';
import { PartToWhole } from './templates/part-to-whole/PartToWhole';
import { manifest as partToWholeManifest } from './templates/part-to-whole/manifest';
import { partToWholeSchema, partToWholeDefaults } from './templates/part-to-whole/schema';
import { totalFrames as partToWholeFrames } from './templates/part-to-whole/timeline';
import { WorkloadHandover } from './templates/workload-handover/WorkloadHandover';
import { manifest as workloadHandoverManifest } from './templates/workload-handover/manifest';
import { workloadHandoverSchema, workloadHandoverDefaults } from './templates/workload-handover/schema';
import { totalFrames as workloadHandoverFrames } from './templates/workload-handover/timeline';
import { StepFlow } from './templates/step-flow/StepFlow';
import { manifest as stepFlowManifest } from './templates/step-flow/manifest';
import { stepFlowSchema, stepFlowDefaults } from './templates/step-flow/schema';
import { totalFrames as stepFlowFrames } from './templates/step-flow/timeline';
import { ConcurrentExecution } from './templates/concurrent-execution/ConcurrentExecution';
import { manifest as concurrentExecutionManifest } from './templates/concurrent-execution/manifest';
import { concurrentExecutionSchema, concurrentExecutionDefaults } from './templates/concurrent-execution/schema';
import { totalFrames as concurrentExecutionFrames } from './templates/concurrent-execution/timeline';
import { TimelineEvolution } from './templates/timeline-evolution/TimelineEvolution';
import { manifest as timelineEvolutionManifest } from './templates/timeline-evolution/manifest';
import { timelineEvolutionSchema, timelineEvolutionDefaults } from './templates/timeline-evolution/schema';
import { totalFrames as timelineEvolutionFrames } from './templates/timeline-evolution/timeline';
import { StateChange } from './templates/state-change/StateChange';
import { manifest as stateChangeManifest } from './templates/state-change/manifest';
import { stateChangeSchema, stateChangeDefaults } from './templates/state-change/schema';
import { totalFrames as stateChangeFrames } from './templates/state-change/timeline';
import { FeedbackLoop } from './templates/feedback-loop/FeedbackLoop';
import { manifest as feedbackLoopManifest } from './templates/feedback-loop/manifest';
import { feedbackLoopSchema, feedbackLoopDefaults } from './templates/feedback-loop/schema';
import { totalFrames as feedbackLoopFrames } from './templates/feedback-loop/timeline';
import { ValueComparison } from './templates/value-comparison/ValueComparison';
import { manifest as valueComparisonManifest } from './templates/value-comparison/manifest';
import { valueComparisonSchema, valueComparisonDefaults } from './templates/value-comparison/schema';
import { totalFrames as valueComparisonFrames } from './templates/value-comparison/timeline';
import { TrendChange } from './templates/trend-change/TrendChange';
import { manifest as trendChangeManifest } from './templates/trend-change/manifest';
import { trendChangeSchema, trendChangeDefaults } from './templates/trend-change/schema';
import { totalFrames as trendChangeFrames } from './templates/trend-change/timeline';
import { ProportionBreakdown } from './templates/proportion-breakdown/ProportionBreakdown';
import { manifest as proportionBreakdownManifest } from './templates/proportion-breakdown/manifest';
import { proportionBreakdownSchema, proportionBreakdownDefaults } from './templates/proportion-breakdown/schema';
import { totalFrames as proportionBreakdownFrames } from './templates/proportion-breakdown/timeline';
import { ProductShowcase } from './templates/product-showcase/ProductShowcase';
import { manifest as productShowcaseManifest } from './templates/product-showcase/manifest';
import { productShowcaseSchema, productShowcaseDefaults } from './templates/product-showcase/schema';
import { totalFrames as productShowcaseFrames } from './templates/product-showcase/timeline';
import { MosaicMilestoneFan } from './templates/mosaic-milestone-fan/MosaicMilestoneFan';
import { manifest as mosaicMilestoneFanManifest } from './templates/mosaic-milestone-fan/manifest';
import { mosaicMilestoneFanSchema, mosaicMilestoneFanDefaults } from './templates/mosaic-milestone-fan/schema';
import { totalFrames as mosaicMilestoneFanFrames } from './templates/mosaic-milestone-fan/timeline';
import { SpatialRelation } from './templates/spatial-relation/SpatialRelation';
import { manifest as spatialRelationManifest } from './templates/spatial-relation/manifest';
import { spatialRelationSchema, spatialRelationDefaults } from './templates/spatial-relation/schema';
import { totalFrames as spatialRelationFrames } from './templates/spatial-relation/timeline';
import { OverlayKeywordCard } from './templates/overlay-keyword-card/OverlayKeywordCard';
import { manifest as overlayKeywordCardManifest } from './templates/overlay-keyword-card/manifest';
import { overlayKeywordCardSchema, overlayKeywordCardDefaults } from './templates/overlay-keyword-card/schema';
import { totalFrames as overlayKeywordCardFrames } from './templates/overlay-keyword-card/timeline';
import { ChapterTitleBand } from './templates/chapter-title-band/ChapterTitleBand';
import { manifest as chapterTitleBandManifest } from './templates/chapter-title-band/manifest';
import { chapterTitleBandSchema, chapterTitleBandDefaults } from './templates/chapter-title-band/schema';
import { totalFrames as chapterTitleBandFrames } from './templates/chapter-title-band/timeline';
import { MappedCutDemo } from './templates/mapped-cut-demo/MappedCutDemo';
import { manifest as mappedCutDemoManifest } from './templates/mapped-cut-demo/manifest';
import { mappedCutDemoSchema, mappedCutDemoDefaults } from './templates/mapped-cut-demo/schema';
import { totalFrames as mappedCutDemoFrames } from './templates/mapped-cut-demo/timeline';
import { TimelineCutPain } from './templates/timeline-cut-pain/TimelineCutPain';
import { manifest as timelineCutPainManifest } from './templates/timeline-cut-pain/manifest';
import { timelineCutPainSchema, timelineCutPainDefaults } from './templates/timeline-cut-pain/schema';
import { totalFrames as timelineCutPainFrames } from './templates/timeline-cut-pain/timeline';
import { ChaosToClarity } from './templates/chaos-to-clarity/ChaosToClarity';
import { manifest as chaosToClarityManifest } from './templates/chaos-to-clarity/manifest';
import { chaosToClaritySchema, chaosToClarityDefaults } from './templates/chaos-to-clarity/schema';
import { totalFrames as chaosToClarityFrames } from './templates/chaos-to-clarity/timeline';

// Each descriptor is checked before erasing its props type for heterogeneous iteration.
export const TEMPLATE_REGISTRY: readonly RegistryEntry<any>[] = [
  {
    manifest: motionDeskManifest, component: MotionDesk, schema: motionDeskSchema,
    defaultProps: motionDeskDefaults, durationInFrames: motionDeskFrames,
  } satisfies RegistryEntry<typeof motionDeskDefaults>,
  {
    manifest: conceptIntroManifest,
    component: ConceptIntro,
    schema: conceptIntroSchema,
    defaultProps: conceptIntroDefaults,
    durationInFrames: conceptIntroFrames,
  } satisfies RegistryEntry<typeof conceptIntroDefaults>,
  {
    manifest: keywordEmphasisManifest,
    component: KeywordEmphasis,
    schema: keywordEmphasisSchema,
    defaultProps: keywordEmphasisDefaults,
    durationInFrames: keywordEmphasisFrames,
  } satisfies RegistryEntry<typeof keywordEmphasisDefaults>,
  {
    manifest: coreThesisManifest,
    component: CoreThesis,
    schema: coreThesisSchema,
    defaultProps: coreThesisDefaults,
    durationInFrames: coreThesisFrames,
  } satisfies RegistryEntry<typeof coreThesisDefaults>,
  {
    manifest: comparisonManifest,
    component: Comparison,
    schema: comparisonSchema,
    defaultProps: comparisonDefaults,
    durationInFrames: comparisonFrames,
  } satisfies RegistryEntry<typeof comparisonDefaults>,
  {
    manifest: causeEffectManifest,
    component: CauseEffect,
    schema: causeEffectSchema,
    defaultProps: causeEffectDefaults,
    durationInFrames: causeEffectFrames,
  } satisfies RegistryEntry<typeof causeEffectDefaults>,
  {
    manifest: hierarchyManifest,
    component: Hierarchy,
    schema: hierarchySchema,
    defaultProps: hierarchyDefaults,
    durationInFrames: hierarchyFrames,
  } satisfies RegistryEntry<typeof hierarchyDefaults>,
  {
    manifest: parallelSeriesManifest,
    component: ParallelSeries,
    schema: parallelSeriesSchema,
    defaultProps: parallelSeriesDefaults,
    durationInFrames: (props) => parallelSeriesFrames(props.items.length),
  } satisfies RegistryEntry<typeof parallelSeriesDefaults>,
  {
    manifest: parallelFanDeckManifest,
    component: ParallelFanDeck,
    schema: parallelFanDeckSchema,
    defaultProps: parallelFanDeckDefaults,
    durationInFrames: parallelFanDeckFrames,
  } satisfies RegistryEntry<typeof parallelFanDeckDefaults>,
  {
    manifest: parallelBentoWallManifest,
    component: ParallelBentoWall,
    schema: parallelBentoWallSchema,
    defaultProps: parallelBentoWallDefaults,
    durationInFrames: parallelBentoWallFrames,
  } satisfies RegistryEntry<typeof parallelBentoWallDefaults>,
  {
    manifest: parallelDialOrbitManifest,
    component: ParallelDialOrbit,
    schema: parallelDialOrbitSchema,
    defaultProps: parallelDialOrbitDefaults,
    durationInFrames: parallelDialOrbitFrames,
  } satisfies RegistryEntry<typeof parallelDialOrbitDefaults>,
  {
    manifest: parallelKeycapDockManifest,
    component: ParallelKeycapDock,
    schema: parallelKeycapDockSchema,
    defaultProps: parallelKeycapDockDefaults,
    durationInFrames: parallelKeycapDockFrames,
  } satisfies RegistryEntry<typeof parallelKeycapDockDefaults>,
  {
    manifest: partToWholeManifest,
    component: PartToWhole,
    schema: partToWholeSchema,
    defaultProps: partToWholeDefaults,
    durationInFrames: partToWholeFrames,
  } satisfies RegistryEntry<typeof partToWholeDefaults>,
  {
    manifest: workloadHandoverManifest,
    component: WorkloadHandover,
    schema: workloadHandoverSchema,
    defaultProps: workloadHandoverDefaults,
    durationInFrames: workloadHandoverFrames,
  } satisfies RegistryEntry<typeof workloadHandoverDefaults>,
  {
    manifest: stepFlowManifest,
    component: StepFlow,
    schema: stepFlowSchema,
    defaultProps: stepFlowDefaults,
    durationInFrames: stepFlowFrames,
  } satisfies RegistryEntry<typeof stepFlowDefaults>,
  {
    manifest: concurrentExecutionManifest,
    component: ConcurrentExecution,
    schema: concurrentExecutionSchema,
    defaultProps: concurrentExecutionDefaults,
    durationInFrames: concurrentExecutionFrames,
  } satisfies RegistryEntry<typeof concurrentExecutionDefaults>,
  {
    manifest: timelineEvolutionManifest,
    component: TimelineEvolution,
    schema: timelineEvolutionSchema,
    defaultProps: timelineEvolutionDefaults,
    durationInFrames: timelineEvolutionFrames,
  } satisfies RegistryEntry<typeof timelineEvolutionDefaults>,
  {
    manifest: stateChangeManifest,
    component: StateChange,
    schema: stateChangeSchema,
    defaultProps: stateChangeDefaults,
    durationInFrames: stateChangeFrames,
  } satisfies RegistryEntry<typeof stateChangeDefaults>,
  {
    manifest: feedbackLoopManifest,
    component: FeedbackLoop,
    schema: feedbackLoopSchema,
    defaultProps: feedbackLoopDefaults,
    durationInFrames: feedbackLoopFrames,
  } satisfies RegistryEntry<typeof feedbackLoopDefaults>,
  {
    manifest: valueComparisonManifest,
    component: ValueComparison,
    schema: valueComparisonSchema,
    defaultProps: valueComparisonDefaults,
    durationInFrames: valueComparisonFrames,
  } satisfies RegistryEntry<typeof valueComparisonDefaults>,
  {
    manifest: trendChangeManifest,
    component: TrendChange,
    schema: trendChangeSchema,
    defaultProps: trendChangeDefaults,
    durationInFrames: trendChangeFrames,
  } satisfies RegistryEntry<typeof trendChangeDefaults>,
  {
    manifest: proportionBreakdownManifest,
    component: ProportionBreakdown,
    schema: proportionBreakdownSchema,
    defaultProps: proportionBreakdownDefaults,
    durationInFrames: proportionBreakdownFrames,
  } satisfies RegistryEntry<typeof proportionBreakdownDefaults>,
  {
    manifest: productShowcaseManifest,
    component: ProductShowcase,
    schema: productShowcaseSchema,
    defaultProps: productShowcaseDefaults,
    durationInFrames: productShowcaseFrames,
  } satisfies RegistryEntry<typeof productShowcaseDefaults>,
  {
    manifest: mosaicMilestoneFanManifest,
    component: MosaicMilestoneFan,
    schema: mosaicMilestoneFanSchema,
    defaultProps: mosaicMilestoneFanDefaults,
    durationInFrames: mosaicMilestoneFanFrames,
  } satisfies RegistryEntry<typeof mosaicMilestoneFanDefaults>,
  {
    manifest: spatialRelationManifest,
    component: SpatialRelation,
    schema: spatialRelationSchema,
    defaultProps: spatialRelationDefaults,
    durationInFrames: spatialRelationFrames,
  } satisfies RegistryEntry<typeof spatialRelationDefaults>,
  {
    manifest: overlayKeywordCardManifest,
    component: OverlayKeywordCard,
    schema: overlayKeywordCardSchema,
    defaultProps: overlayKeywordCardDefaults,
    durationInFrames: overlayKeywordCardFrames,
  } satisfies RegistryEntry<typeof overlayKeywordCardDefaults>,
  {
    manifest: chapterTitleBandManifest,
    component: ChapterTitleBand,
    schema: chapterTitleBandSchema,
    defaultProps: chapterTitleBandDefaults,
    durationInFrames: chapterTitleBandFrames,
  } satisfies RegistryEntry<typeof chapterTitleBandDefaults>,
  {
    manifest: mappedCutDemoManifest,
    component: MappedCutDemo,
    schema: mappedCutDemoSchema,
    defaultProps: mappedCutDemoDefaults,
    durationInFrames: mappedCutDemoFrames,
  } satisfies RegistryEntry<typeof mappedCutDemoDefaults>,
  {
    manifest: timelineCutPainManifest,
    component: TimelineCutPain,
    schema: timelineCutPainSchema,
    defaultProps: timelineCutPainDefaults,
    durationInFrames: timelineCutPainFrames,
  } satisfies RegistryEntry<typeof timelineCutPainDefaults>,
  {
    manifest: chaosToClarityManifest,
    component: ChaosToClarity,
    schema: chaosToClaritySchema,
    defaultProps: chaosToClarityDefaults,
    durationInFrames: chaosToClarityFrames,
  } satisfies RegistryEntry<typeof chaosToClarityDefaults>,
];

export interface RouteQuery {
  /** 指定目标风格；缺省时默认仅匹配 DEFAULT_STYLE_ID 以防跨风格混片；传 '*' 表示显式跨风格查询 */
  style?: StyleId | '*' | readonly (StyleId | '*')[];
  carrier?: CarrierId | readonly CarrierId[];
  relation?: RelationId | readonly RelationId[];
  availableData?: readonly DataRequirement[];
  arity?: number;
  tempo?: TempoKind;
  requireAlpha?: boolean;
}

function matches<T extends string>(value: T, requested?: T | readonly T[]) {
  return requested === undefined || (typeof requested === 'string' ? value === requested : requested.includes(value));
}

function matchesStyle(templateStyle: StyleId | '*', requested: StyleId | '*' | readonly (StyleId | '*')[]) {
  if (templateStyle === '*') return true;
  if (requested === '*' || (Array.isArray(requested) && requested.includes('*'))) return true;
  return matches(templateStyle, requested as StyleId | readonly StyleId[]);
}

/** Match the primary relation. Secondary relations describe supporting visuals. */
export function filterTemplates(query: RouteQuery, registry = TEMPLATE_REGISTRY) {
  const requestedStyle = query.style ?? DEFAULT_STYLE_ID;
  return registry.filter(({ manifest: m }) =>
    matchesStyle(resolveTemplateStyle(m), requestedStyle) &&
    matches(m.carrier, query.carrier) &&
    matches(m.relation, query.relation) &&
    (!query.availableData || m.requires.every((data) => query.availableData!.includes(data))) &&
    (query.arity === undefined || (Number.isInteger(query.arity) && query.arity >= m.arity.min && query.arity <= m.arity.max)) &&
    (query.tempo === undefined || m.tempo === query.tempo) &&
    (!query.requireAlpha || m.layer.alpha)
  );
}

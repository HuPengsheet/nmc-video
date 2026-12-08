import type { ComponentType } from 'react';
import type { z } from 'zod';
import { DEFAULT_STYLE_ID, type StyleId } from '../styles/types';

export type RelationId =
  | 'R0_device' | 'R2_define' | 'R3_parallel' | 'R4_sequence' | 'R5_compare'
  | 'R6_cause' | 'R7_part_whole' | 'R8_hierarchy' | 'R9_loop' | 'R10_concurrent'
  | 'R11_state' | 'R12_trend' | 'R13_spatial' | 'R14_mapping' | 'R15_filter' | 'R16_metaphor';
export type CarrierId = 'C1_fullscreen' | 'C2_overlay' | 'C3_pip' | 'C4_footage' | 'C5_device';
export type DataRequirement = 'text' | 'numbers' | 'pairs' | 'image' | 'video_clip';
export type TempoKind = 'beat' | 'segment' | 'beat_synced';
export type SafeZone = 'full' | 'left_rail' | 'right_rail' | 'top_corner' | 'lower_third';

export interface TemplateManifest {
  id: string;
  zhName: string;
  desc: string;
  /** 模板所属视觉风格；缺省时归属 DEFAULT_STYLE_ID（tactile-canvas），'*' 表示风格无关通用模板 */
  style?: StyleId | '*';
  relation: RelationId;
  secondaryRelations?: RelationId[];
  carrier: CarrierId;
  requires: DataRequirement[];
  tempo: TempoKind;
  arity: { min: number; max: number };
  layer: { alpha: boolean; safeZones: SafeZone[] };
  seam: { supportsZeroHold: boolean };
  legacyFolder: '01-概念与强调' | '02-信息关系' | '03-过程与变化' | '04-数据与展示' | '05-叠加与装置';
}

export const resolveTemplateStyle = (manifest: Pick<TemplateManifest, 'style'>): StyleId | '*' =>
  manifest.style ?? DEFAULT_STYLE_ID;

export interface RegistryEntry<P extends Record<string, unknown>> {
  manifest: TemplateManifest;
  component: ComponentType<P>;
  schema: z.ZodObject & z.ZodType<P>;
  defaultProps: P;
  durationInFrames: (props: P) => number;
}

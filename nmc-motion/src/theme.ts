/**
 * 默认风格兼容门面（re-export layer）。
 *
 * - 跨风格通用工具请直接从 `src/lib/color.ts`（`alpha`）与 `src/lib/video.ts`（`VIDEO`）导入。
 * - 新风格的私有模板请直接从 `src/styles/<style-id>/theme.ts` 导入，不要依赖本门面的静态默认色值。
 * - 本文件不定义任何硬编码色值，仅保留以兼容既有 `tactile-canvas` 模板。
 */
export { alpha } from './lib/color';
export { VIDEO } from './lib/video';
export {
  /** @deprecated 仅限 tactile-canvas 兼容；新代码请从 `src/styles/<style-id>/theme.ts` 或 `useStyle()` 读取。 */
  COLORS,
  /** @deprecated 仅限 tactile-canvas 兼容；新代码请从 `src/styles/<style-id>/theme.ts` 或 `useStyle()` 读取。 */
  FONT_STACK,
  MONO_FONT_STACK,
  SHADOWS,
  SPRINGS,
  tactileCanvasStyle,
} from './styles/tactile-canvas/theme';
export { DEFAULT_STYLE, DEFAULT_STYLE_ID, STYLE_LIST, STYLES, getStyle } from './styles';
export type { StyleId, StylePack, StylePalette } from './styles/types';

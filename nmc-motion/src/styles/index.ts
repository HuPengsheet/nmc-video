import { tactileCanvasStyle } from './tactile-canvas/theme';
import { DEFAULT_STYLE_ID, type BuiltinStyleId, type StyleId, type StylePack } from './types';

export {
  DEFAULT_STYLE_ID,
  type BuiltinStyleId,
  type SpringPreset,
  type StyleId,
  type StylePack,
  type StylePalette,
  type StyleRadii,
  type StyleShadows,
  type StyleSurface,
} from './types';
export { tactileCanvasStyle } from './tactile-canvas/theme';

export const STYLES: Readonly<Record<BuiltinStyleId, StylePack>> = {
  'tactile-canvas': tactileCanvasStyle,
};

export const STYLE_LIST: readonly StylePack[] = Object.values(STYLES);

export const DEFAULT_STYLE: StylePack = STYLES[DEFAULT_STYLE_ID];

const hasOwnStyle = (id: string): id is BuiltinStyleId =>
  Object.prototype.hasOwnProperty.call(STYLES, id);

export function getStyle(id?: StyleId): StylePack {
  if (id === undefined) return DEFAULT_STYLE;
  if (!hasOwnStyle(id)) {
    throw new Error(
      `[nmc-motion] Unknown style pack "${id}". Registered styles: ${Object.keys(STYLES).join(', ')}`,
    );
  }
  return STYLES[id];
}

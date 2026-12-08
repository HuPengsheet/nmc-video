import { createContext, useContext, type ReactNode } from 'react';
import { DEFAULT_STYLE, getStyle, type StyleId, type StylePack } from './index';

const StyleContext = createContext<StylePack>(DEFAULT_STYLE);

export interface StyleProviderProps {
  /** 传入已注册风格 ID（严格校验，未知 ID 立即抛错）或显式 StylePack 对象 */
  style: StyleId | StylePack;
  children: ReactNode;
}

export const StyleProvider = ({ style, children }: StyleProviderProps) => {
  const resolved = typeof style === 'string' ? getStyle(style) : style;
  return <StyleContext.Provider value={resolved}>{children}</StyleContext.Provider>;
};

export const useStyle = (): StylePack => useContext(StyleContext);

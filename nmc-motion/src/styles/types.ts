export type BuiltinStyleId = 'tactile-canvas';
export type StyleId = BuiltinStyleId | (string & {});

/** 默认内置风格 ID；定义在纯类型/常量层，避免 manifest 反向依赖具体风格实现。 */
export const DEFAULT_STYLE_ID: BuiltinStyleId = 'tactile-canvas';

export interface StylePalette {
  /** 主画布 / 舞台背景色 */
  readonly background: string;
  /** 主前景 / 结构 / 正文色 */
  readonly foreground: string;
  /** 焦点强调 / 关键数值 / 高亮色 */
  readonly accent: string;
  /** 卡片 / 面板表面色（或深底反白色） */
  readonly surface: string;
  /** 风格私有扩展色（如次强调、边框、警示、辅助灰等） */
  readonly extra?: Readonly<Record<string, string>>;
}

export interface SpringPreset {
  readonly damping: number;
  readonly stiffness: number;
  readonly mass: number;
}

export interface StyleShadows {
  /** 低 / 中 / 高三档海拔阴影（单色或扁平风格可传 'none'） */
  readonly elevation1: string;
  readonly elevation2: string;
  readonly elevation3: string;
  readonly extra?: Readonly<Record<string, string>>;
}

export interface StyleRadii {
  readonly card: number;
  readonly extra?: Readonly<Record<string, number>>;
}

export interface StyleSurface {
  readonly dotPattern?: boolean;
  readonly gridSize?: number;
  readonly gridAlpha?: number;
}

export interface StylePack {
  readonly id: StyleId;
  readonly name: string;
  readonly zhName: string;
  readonly description: string;
  /** 相对仓库根目录的私有风格规范文档路径 */
  readonly specPath: string;
  readonly palette: StylePalette;
  readonly fontStack: string;
  readonly monoFontStack: string;
  /** 按风格命名的弹簧预设（如 tactile-canvas 约定 pop / snap / gentle） */
  readonly springs: Readonly<Record<string, SpringPreset>>;
  readonly shadows: StyleShadows;
  readonly radii: StyleRadii;
  readonly surface?: StyleSurface;
}

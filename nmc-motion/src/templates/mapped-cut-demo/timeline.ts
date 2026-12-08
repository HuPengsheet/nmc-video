import type {MappedCutDemoProps} from './schema';

export const beats = {
  scan: 78,
  scanEnd: 110,
  cut: 114,
  compact: 144,
  select: 178,
  hold: 200,
} as const;
export const totalFrames = ({
  holdFrames,
}: Pick<MappedCutDemoProps, 'holdFrames'>) => beats.hold + holdFrames;

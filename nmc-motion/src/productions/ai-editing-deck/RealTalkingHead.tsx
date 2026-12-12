import { OffthreadVideo, staticFile } from 'remotion';

export const RECORDING = staticFile('ai-editing-deck/recorded-aroll-1080p.mp4');

export function RealTalkingHead({ startFrame }: { startFrame: number }) {
  return <OffthreadVideo src={RECORDING} muted startFrom={startFrame}
    style={{ width: '100%', height: '100%', objectFit: 'cover' }} />;
}

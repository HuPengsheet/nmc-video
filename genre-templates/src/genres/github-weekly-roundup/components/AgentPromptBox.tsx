import { useCurrentFrame } from 'remotion';
import { alpha } from '../engine/color';
import { BrandLogo, CopyIcon, CheckIcon, TerminalIcon } from '../styles/tactile-canvas/icons';
import { CheckPill, Panel } from '../styles/tactile-canvas/primitives';
import { COLORS, MONO_FONT_STACK } from '../styles/tactile-canvas/tokens';
import { WindowBar, ramp, row } from '../scenes/SceneKit';

export const AgentPromptBox = ({ text, start, finish, confirm, terminal = false, width = 1230, response, responseIcon = 'chip' }: {
  text: string; start: number; finish: number; confirm: number;
  terminal?: boolean; width?: number; response?: string; responseIcon?: string;
}) => {
  const frame = useCurrentFrame();
  const letters = [...text];
  const typed = letters.slice(0, Math.floor(ramp(frame, start, finish - start) * letters.length)).join('');
  const copied = frame >= confirm;
  const ink = terminal ? COLORS.paper : COLORS.ink;
  return (
    <Panel variant={terminal ? 'ink' : 'paper'} style={{width, maxWidth: '100%', overflow: 'hidden'}}>
      <WindowBar onInk={terminal} label={terminal ? '终端' : '编程助手'} right={
        terminal ? <TerminalIcon size={24} /> : <BrandLogo name="Cursor" size={26} />
      } />
      <div style={{...row, gap: 20, justifyContent: 'space-between', minHeight: 108, padding: '12px 24px'}}>
        <div style={{
          fontFamily: terminal ? MONO_FONT_STACK : 'inherit', fontSize: terminal ? 27 : 28,
          fontWeight: 680, color: ink, overflowWrap: 'anywhere', minWidth: 0, lineHeight: 1.35,
        }}>
          {terminal && <span style={{color: COLORS.accent, marginRight: 14}}>$</span>}
          {typed}{!copied && <span style={{color: COLORS.accent, opacity: frame % 16 < 10 ? 1 : 0.45}}>▎</span>}
        </div>
        <div style={{
          ...row, gap: 8, padding: '9px 13px', borderRadius: 12, flexShrink: 0,
          background: alpha(ink, 0.1), fontSize: 19, fontWeight: 740,
          color: copied ? COLORS.accent : ink,
        }}>
          {copied ? <CheckIcon size={20} /> : <CopyIcon size={20} />}{copied ? '已复制' : '复制'}
        </div>
      </div>
      {copied && (
        <div style={{padding: '0 24px 21px'}}>
          <CheckPill dark={terminal}>{terminal ? '命令已就绪' : '安装提示已发送'}</CheckPill>
        </div>
      )}
      {response && (
        <div style={{
          ...row, minHeight: 71, padding: '0 24px', borderTop: '1px solid ' + alpha(ink, 0.12),
          background: alpha(ink, 0.035), opacity: ramp(frame, confirm + 10, 14),
          fontSize: 23, fontWeight: 780,
        }}>
          <BrandLogo name={responseIcon} size={27} />
          {response}
          <CheckIcon size={24} />
        </div>
      )}
    </Panel>
  );
};

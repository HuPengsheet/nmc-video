import { W, ink, sans } from '../styles/technical-diagrams';
export function Caption({
  text,
  dark,
  opacity = 1,
  minimal,
}: {
  text: string;
  dark: boolean;
  opacity?: number;
  minimal?: boolean;
}) {
  return (
    <div
      style={{
        position: 'absolute',
        left: 22,
        right: 22,
        bottom: minimal ? 91 : 82,
        lineHeight: '70px',
        fontFamily: sans,
        fontWeight: 570,
        textAlign: 'center',
        fontSize: minimal ? Math.min(49, 960 / text.length) : 44,
        color: dark ? W : ink,
        opacity,
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
}

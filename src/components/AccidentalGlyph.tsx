import type { Accidental } from '../theory/types';

const INK = '#1c1915';

interface AccidentalGlyphProps {
  accidental: Accidental;
  x: number;
  y: number;
}

export function AccidentalGlyph({ accidental, x, y }: AccidentalGlyphProps) {
  return (
    <g
      data-kind="accidental"
      data-accidental={accidental === '#' ? 'sharp' : accidental === 'b' ? 'flat' : 'natural'}
      transform={`translate(${x} ${y})`}
      fill="none"
      stroke={INK}
      strokeLinecap="square"
    >
      {accidental === '#' && <Sharp />}
      {accidental === 'b' && <Flat />}
      {accidental === 'natural' && <Natural />}
    </g>
  );
}

function Sharp() {
  return (
    <>
      <line x1={-3.4} y1={-13} x2={-3.4} y2={12} strokeWidth={1.35} />
      <line x1={3.4} y1={-12} x2={3.4} y2={13} strokeWidth={1.35} />
      <line x1={-8} y1={2.2} x2={8} y2={-1.6} strokeWidth={3.3} />
      <line x1={-8} y1={-4.4} x2={8} y2={-8.2} strokeWidth={3.3} />
    </>
  );
}

function Flat() {
  return (
    <>
      <line x1={-4} y1={-16} x2={-4} y2={8.5} strokeWidth={1.7} strokeLinecap="round" />
      <path
        d="M -4 -1.5 C 7 -2.5 8.5 8  -4 8.2 Z"
        fill={INK}
        stroke="none"
      />
    </>
  );
}

function Natural() {
  return (
    <>
      <line x1={-3.2} y1={-13} x2={-3.2} y2={7} strokeWidth={1.45} />
      <line x1={3.2} y1={-7} x2={3.2} y2={13} strokeWidth={1.45} />
      <line x1={-3.2} y1={-1.2} x2={3.2} y2={-5.4} strokeWidth={3.1} />
      <line x1={-3.2} y1={5.2} x2={3.2} y2={1} strokeWidth={3.1} />
    </>
  );
}

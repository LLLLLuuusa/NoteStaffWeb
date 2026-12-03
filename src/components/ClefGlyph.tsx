import { BASS_CLEF, TREBLE_CLEF } from '../notation/glyphs';
import type { Clef } from '../theory/types';

const INK = '#1c1915';

interface ClefGlyphProps {
  clef: Clef;
  x: number;
  y: number;
}

export function ClefGlyph({ clef, x, y }: ClefGlyphProps) {
  const glyph = clef === 'treble' ? TREBLE_CLEF : BASS_CLEF;
  return (
    <g data-kind="clef" data-clef={clef} transform={`translate(${x} ${y}) ${glyph.transform}`}>
      <path d={glyph.path} fill={INK} />
    </g>
  );
}

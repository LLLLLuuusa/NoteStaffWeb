import type { GlyphBounds } from './glyph-types';

export type { GlyphBounds };

/**
 * Filled clef outlines in a y-up drawing space. They are scaled onto the
 * staff so the treble spiral sits on G4 and the bass dots straddle F3.
 * One staff space is 16 units for the treble outline and 6 units for the bass outline.
 */
const TREBLE_POINTS: ReadonlyArray<readonly [number, number]> = [
  [-6, 16], [-8, 13], [-14, 19], [-10, 35], [2, 35], [8, 37],
  [21, 30], [21, 17], [21, 5], [10, -1], [0, -1], [-12, -1],
  [-23, 5], [-23, 22], [-23, 29], [-22, 37], [-7, 49], [10, 61],
  [10, 68], [10, 73], [10, 78], [9, 82], [7, 82], [2, 78],
  [-2, 68], [-2, 62], [-2, 25], [10, 18], [11, -8], [11, -18],
  [5, -23], [-4, -23], [-10, -23], [-15, -18], [-15, -13],
  [-15, -8], [-12, -4], [-7, -4], [3, -4], [3, -20], [-6, -17],
  [-5, -23], [9, -20], [9, -9], [7, 24], [-5, 30], [-5, 67],
  [-5, 78], [-2, 87], [7, 91], [13, 87], [18, 80], [17, 73],
  [17, 62], [10, 54], [1, 45], [-5, 38], [-15, 33], [-15, 19],
  [-15, 7], [-8, 1], [0, 1], [8, 1], [15, 6], [15, 14], [15, 23],
  [7, 26], [2, 26], [-5, 26], [-9, 21], [-6, 16],
];

const BASS_POINTS: ReadonlyArray<readonly [number, number]> = [
  [-2.3, 3],
  [6, 7], [10.5, 12], [10.5, 16],
  [10.5, 20.5], [8.5, 23.5], [6.2, 23.3],
  [5.2, 23.5], [2, 23.5], [0.5, 19.5],
  [2, 20], [4, 19.5], [4, 18],
  [4, 17], [3.5, 16], [2, 16],
  [1, 16], [0, 16.9], [0, 18.5],
  [0, 21], [2.1, 24], [6, 24],
  [10, 24], [13.5, 21.5], [13.5, 16.5],
  [13.5, 11], [7, 5.5], [-2, 2.8],
  [14.9, 21],
  [14.9, 22.5], [16.9, 22.5], [16.9, 21],
  [16.9, 19.5], [14.9, 19.5], [14.9, 21],
  [14.9, 15],
  [14.9, 16.5], [16.9, 16.5], [16.9, 15],
  [16.9, 13.5], [14.9, 13.5], [14.9, 15],
];

function point(pair: readonly [number, number]): string {
  return `${pair[0]} ${pair[1]}`;
}

function treblePath(): string {
  let path = `M ${point(TREBLE_POINTS[0])} L ${point(TREBLE_POINTS[1])}`;
  for (let index = 2; index + 2 < TREBLE_POINTS.length; index += 3) {
    path += ` C ${point(TREBLE_POINTS[index])} ${point(TREBLE_POINTS[index + 1])} ${point(TREBLE_POINTS[index + 2])}`;
  }
  return `${path} Z`;
}

function bassSection(start: number, end: number): string {
  let path = `M ${point(BASS_POINTS[start])}`;
  for (let index = start + 1; index + 2 < end; index += 3) {
    path += ` C ${point(BASS_POINTS[index])} ${point(BASS_POINTS[index + 1])} ${point(BASS_POINTS[index + 2])}`;
  }
  return `${path} Z`;
}

export const TREBLE_CLEF = {
  path: treblePath(),
  transform: 'scale(0.75 -0.75) translate(0 -20)',
  bounds: { minX: -19, maxX: 18, minY: -56, maxY: 36 } satisfies GlyphBounds,
};

export const BASS_CLEF = {
  path: `${bassSection(0, 28)} ${bassSection(28, 35)} ${bassSection(35, BASS_POINTS.length)}`,
  transform: 'scale(2 -2) translate(0 -18)',
  bounds: { minX: -8, maxX: 38, minY: -16, maxY: 34 } satisfies GlyphBounds,
};

export const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;

export type Letter = (typeof LETTERS)[number];

export type Accidental = '#' | 'b' | 'natural';

export type Clef = 'treble' | 'bass';

export type Duration = 'whole' | 'half' | 'quarter';

export interface Note {
  pitch: string;
  accidental?: Accidental;
  duration?: Duration;
  letter: Letter;
  octave: number;
}

export interface StemGeometry {
  direction: 'up' | 'down';
  x: number;
  y1: number;
  y2: number;
}

export interface PlacedNote {
  note: Note;
  step: number;
  x: number;
  y: number;
  ledgerSteps: number[];
  ledgerYs: number[];
  positionLabel: string;
  stem: StemGeometry;
  accidentalX: number;
}

export interface StaffLayout {
  clef: Clef;
  width: number;
  height: number;
  bottomLineY: number;
  staffLineYs: number[];
  staffX1: number;
  staffX2: number;
  clefX: number;
  clefY: number;
  clefAnchorStep: number;
  notes: PlacedNote[];
  labelY: number;
}

import type { Accidental, Letter, Note } from './types';
import { LETTERS } from './types';

const LETTER_SET = new Set<string>(LETTERS);

const ACCIDENTAL_MAP: Record<string, Accidental> = {
  '#': '#',
  '♯': '#',
  b: 'b',
  '♭': 'b',
  n: 'natural',
  '♮': 'natural',
};

function toHalfWidth(value: string): string {
  return value.replace(/[！-～]/g, (char) =>
    String.fromCharCode(char.charCodeAt(0) - 0xfee0),
  );
}

export function letterIndex(letter: Letter): number {
  return LETTERS.indexOf(letter);
}

/** Octave × 7 + letter index. C = 0 … B = 6. Accidentals are ignored. */
export function diatonicIndex(letter: Letter, octave: number): number {
  return octave * 7 + letterIndex(letter);
}

export function formatPitch(note: Note): string {
  const mark =
    note.accidental === 'natural' ? '♮' : (note.accidental ?? '');
  return `${note.letter}${mark}${note.octave}`;
}

export function parseNoteToken(token: string): Note | null {
  const normalized = toHalfWidth(token).trim();
  const match = normalized.match(/^([A-Ga-g])([#b♯♭n♮])?(\d+)$/);
  if (!match) return null;

  const letter = match[1].toUpperCase();
  if (!LETTER_SET.has(letter)) return null;

  const octave = Number(match[3]);
  if (!Number.isInteger(octave) || octave < 0 || octave > 8) return null;

  const accidental = match[2] ? ACCIDENTAL_MAP[match[2]] : undefined;

  return {
    pitch: `${letter}${octave}`,
    accidental,
    duration: 'quarter',
    letter: letter as Letter,
    octave,
  };
}

const CLEF_WORD = /^(高音谱号|低音谱号|高音|低音|treble|bass)$/i;

export function parseNoteInput(raw: string): { notes: Note[]; errors: string[] } {
  const tokens = toHalfWidth(raw)
    .trim()
    .split(/[\s,，、;；|/]+/)
    .map((token) => token.trim())
    .filter((token) => token.length > 0 && !CLEF_WORD.test(token));

  const notes: Note[] = [];
  const errors: string[] = [];

  for (const token of tokens) {
    const note = parseNoteToken(token);
    if (note) notes.push(note);
    else errors.push(token);
  }

  return { notes, errors };
}

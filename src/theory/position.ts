import { diatonicIndex, parseNoteToken } from './pitch';
import type { Clef, Note } from './types';

export const STAFF_CONFIG = {
  lineCount: 5,
  lineSpacing: 12,
  noteStep: 6,
  ledgerLineExtension: 10,
  noteHeadWidth: 12,
  noteHeadHeight: 8,
} as const;

export const clefConfig = {
  treble: { bottomLine: 'E4' },
  bass: { bottomLine: 'G2' },
} as const;

export const STAFF_BOTTOM_STEP = 0;
export const STAFF_TOP_STEP = (STAFF_CONFIG.lineCount - 1) * 2;
export const MIDDLE_LINE_STEP = STAFF_TOP_STEP / 2;
export const STEM_STEPS = 7;

const CLEF_ANCHOR_PITCH: Record<Clef, string> = {
  treble: 'G4',
  bass: 'F3',
};

function requireNote(pitch: string): Note {
  const note = parseNoteToken(pitch);
  if (!note) throw new Error(`无法解析基准音 ${pitch}`);
  return note;
}

const BOTTOM_NOTES: Record<Clef, Note> = {
  treble: requireNote(clefConfig.treble.bottomLine),
  bass: requireNote(clefConfig.bass.bottomLine),
};

export function staffStep(note: Pick<Note, 'letter' | 'octave'>, clef: Clef): number {
  const bottom = BOTTOM_NOTES[clef];
  return (
    diatonicIndex(note.letter, note.octave) -
    diatonicIndex(bottom.letter, bottom.octave)
  );
}

export function clefAnchorStep(clef: Clef): number {
  return staffStep(requireNote(CLEF_ANCHOR_PITCH[clef]), clef);
}

/**
 * Ledger lines are every even step strictly outside the five-line staff,
 * from the nearest outer line through the note. A note sitting in a space
 * still collects every line it has passed.
 */
export function ledgerSteps(step: number): number[] {
  const lines: number[] = [];

  if (step > STAFF_TOP_STEP) {
    const furthest = Math.floor(step / 2) * 2;
    for (let cursor = STAFF_TOP_STEP + 2; cursor <= furthest; cursor += 2) {
      lines.push(cursor);
    }
    return lines;
  }

  if (step < STAFF_BOTTOM_STEP) {
    const furthest = Math.ceil(step / 2) * 2;
    for (let cursor = STAFF_BOTTOM_STEP - 2; cursor >= furthest; cursor -= 2) {
      lines.push(cursor);
    }
  }

  return lines;
}

export function stepToY(step: number, bottomLineY: number): number {
  return bottomLineY - step * STAFF_CONFIG.noteStep;
}

const DIGITS = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

export function chineseNumber(value: number): string {
  if (value < 10) return DIGITS[value] ?? String(value);
  if (value === 10) return '十';
  if (value < 20) return `十${DIGITS[value - 10]}`;
  const tens = Math.floor(value / 10);
  const ones = value % 10;
  return `${DIGITS[tens]}十${ones === 0 ? '' : DIGITS[ones]}`;
}

export function describePosition(step: number): string {
  if (step >= STAFF_BOTTOM_STEP && step <= STAFF_TOP_STEP) {
    if (step % 2 === 0) return `第${chineseNumber(step / 2 + 1)}线`;
    return `第${chineseNumber((step + 1) / 2)}间`;
  }

  if (step > STAFF_TOP_STEP) {
    if (step % 2 === 0) {
      return `上加${chineseNumber((step - STAFF_TOP_STEP) / 2)}线`;
    }
    if (step === STAFF_TOP_STEP + 1) return '第五线上方的间';
    return `上加${chineseNumber((step - STAFF_TOP_STEP - 1) / 2)}线之上的间`;
  }

  if (step % 2 === 0) return `下加${chineseNumber(-step / 2)}线`;
  if (step === -1) return '第一线下方的间';
  return `下加${chineseNumber((-step - 1) / 2)}线下方的间`;
}

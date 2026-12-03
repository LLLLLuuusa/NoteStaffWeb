import { BASS_CLEF, TREBLE_CLEF } from '../notation/glyphs';
import {
  MIDDLE_LINE_STEP,
  STAFF_BOTTOM_STEP,
  STAFF_CONFIG,
  STAFF_TOP_STEP,
  STEM_STEPS,
  clefAnchorStep,
  describePosition,
  ledgerSteps,
  staffStep,
  stepToY,
} from './position';
import type { Clef, Note, StaffLayout } from './types';

const MARGIN_LEFT = 16;
const MARGIN_RIGHT = 28;
const PAD_TOP = 22;
const LABEL_SPACE = 36;
const HEAD_OVERFLOW = STAFF_CONFIG.noteHeadHeight / 2 + 4;
const CLEF_X = 46;
const NOTE_X0 = 112;
const NOTE_GAP = 64;
const MIN_WIDTH = 520;

function clefStepBounds(clef: Clef): { min: number; max: number } {
  const glyph = clef === 'treble' ? TREBLE_CLEF : BASS_CLEF;
  const anchor = clefAnchorStep(clef);
  return {
    max: anchor - glyph.bounds.minY / STAFF_CONFIG.noteStep,
    min: anchor - glyph.bounds.maxY / STAFF_CONFIG.noteStep,
  };
}

export function layoutStaff(clef: Clef, notes: Note[]): StaffLayout {
  const clefBounds = clefStepBounds(clef);
  let maxStep = Math.max(STAFF_TOP_STEP, clefBounds.max);
  let minStep = Math.min(STAFF_BOTTOM_STEP, clefBounds.min);

  const steps = notes.map((note) => staffStep(note, clef));
  for (const step of steps) {
    const stemEnd =
      step < MIDDLE_LINE_STEP ? step + STEM_STEPS : step - STEM_STEPS;
    maxStep = Math.max(maxStep, step, stemEnd);
    minStep = Math.min(minStep, step, stemEnd);
  }

  const bottomLineY = PAD_TOP + HEAD_OVERFLOW + maxStep * STAFF_CONFIG.noteStep;
  const notationBottom =
    bottomLineY - minStep * STAFF_CONFIG.noteStep + HEAD_OVERFLOW;
  const height = notationBottom + LABEL_SPACE;
  const lastNoteX =
    notes.length > 0 ? NOTE_X0 + (notes.length - 1) * NOTE_GAP : NOTE_X0;
  const width = Math.max(MIN_WIDTH, lastNoteX + MARGIN_RIGHT + 8);
  const staffX1 = MARGIN_LEFT;
  const staffX2 = width - MARGIN_LEFT;

  const staffLineYs = Array.from({ length: STAFF_CONFIG.lineCount }, (_, index) =>
    stepToY(index * 2, bottomLineY),
  );

  const placed = notes.map((note, index) => {
    const step = steps[index];
    const x = NOTE_X0 + index * NOTE_GAP;
    const y = stepToY(step, bottomLineY);
    const noteLedgerSteps = ledgerSteps(step);
    const direction = step < MIDDLE_LINE_STEP ? 'up' : 'down';
    const stemX = direction === 'up' ? x + 5.5 : x - 5.5;
    const stemY1 = direction === 'up' ? y - 1.2 : y + 1.2;
    const stemY2 = direction === 'up' ? y - STEM_STEPS * STAFF_CONFIG.noteStep : y + STEM_STEPS * STAFF_CONFIG.noteStep;

    return {
      note,
      step,
      x,
      y,
      ledgerSteps: noteLedgerSteps,
      ledgerYs: noteLedgerSteps.map((ledgerStep) => stepToY(ledgerStep, bottomLineY)),
      positionLabel: describePosition(step),
      stem: {
        direction: direction as 'up' | 'down',
        x: stemX,
        y1: stemY1,
        y2: stemY2,
      },
      accidentalX: x - 22,
    };
  });

  return {
    clef,
    width,
    height,
    bottomLineY,
    staffLineYs,
    staffX1,
    staffX2,
    clefX: CLEF_X,
    clefY: stepToY(clefAnchorStep(clef), bottomLineY),
    clefAnchorStep: clefAnchorStep(clef),
    notes: placed,
    labelY: height - 16,
  };
}

export const LEDGER_LENGTH =
  STAFF_CONFIG.noteHeadWidth + STAFF_CONFIG.ledgerLineExtension * 2;

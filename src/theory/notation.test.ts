import { describe, expect, it } from 'vitest';
import { layoutStaff } from './layout';
import { parseNoteInput, parseNoteToken } from './pitch';
import {
  MIDDLE_LINE_STEP,
  STAFF_CONFIG,
  clefAnchorStep,
  describePosition,
  ledgerSteps,
  staffStep,
  stepToY,
} from './position';
import { LETTERS } from './types';

function note(pitch: string) {
  const parsed = parseNoteToken(pitch);
  if (!parsed) throw new Error(`测试音高无法解析：${pitch}`);
  return parsed;
}

describe('音高解析', () => {
  it('解析音名、升降号和八度，升降号单独存放', () => {
    expect(parseNoteToken('C#4')).toMatchObject({ pitch: 'C4', accidental: '#', octave: 4, letter: 'C' });
    expect(parseNoteToken('Bb3')).toMatchObject({ pitch: 'B3', accidental: 'b', octave: 3 });
    expect(parseNoteToken('Cn5')).toMatchObject({ pitch: 'C5', accidental: 'natural' });
    expect(parseNoteToken('eb4')?.letter).toBe('E');
  });

  it('接受全角字符、谱号前缀和多种分隔符', () => {
    const parsed = parseNoteInput('高音 Ｃ４，Ｂ♭３\nA5; D6');
    expect(parsed.errors).toEqual([]);
    expect(parsed.notes.map((item) => `${item.letter}${item.accidental ?? ''}${item.octave}`)).toEqual([
      'C4',
      'Bb3',
      'A5',
      'D6',
    ]);
  });

  it('拒绝谱表外的音名', () => {
    expect(parseNoteInput('H4 C##4').errors).toEqual(['H4', 'C##4']);
    expect(parseNoteInput('H4 C##4').notes).toEqual([]);
  });
});

describe('自然音阶位置', () => {
  it('高音谱号以 E4 为第一线，向上逐级进入线与间', () => {
    const expected: Record<string, number> = {
      E4: 0,
      F4: 1,
      G4: 2,
      A4: 3,
      B4: 4,
      C5: 5,
      D5: 6,
      E5: 7,
      F5: 8,
    };
    for (const [pitch, step] of Object.entries(expected)) {
      expect(staffStep(note(pitch), 'treble')).toBe(step);
      expect(describePosition(step)).toBe(pitch === 'E4' || pitch === 'G4' || pitch === 'B4' || pitch === 'D5' || pitch === 'F5'
        ? `第${['一', '二', '三', '四', '五'][step / 2]}线`
        : `第${['一', '二', '三', '四'][(step - 1) / 2]}间`);
    }
  });

  it('低音谱号以 G2 为第一线', () => {
    const expected = ['G2', 'A2', 'B2', 'C3', 'D3', 'E3', 'F3', 'G3', 'A3'];
    expected.forEach((pitch, step) => {
      expect(staffStep(note(pitch), 'bass')).toBe(step);
    });
    expect(describePosition(0)).toBe('第一线');
    expect(describePosition(4)).toBe('第三线');
    expect(describePosition(8)).toBe('第五线');
  });

  it('升降号不改变音阶步，八度相差 7 步', () => {
    expect(staffStep(note('C#4'), 'treble')).toBe(staffStep(note('C4'), 'treble'));
    expect(staffStep(note('Cb4'), 'treble')).toBe(staffStep(note('C4'), 'treble'));
    expect(staffStep(note('Bb3'), 'bass')).toBe(staffStep(note('B3'), 'bass'));
    expect(staffStep(note('C5'), 'treble') - staffStep(note('C4'), 'treble')).toBe(7);
    expect(staffStep(note('D6'), 'bass') - staffStep(note('D5'), 'bass')).toBe(7);
  });

  it('谱号基准音来自音名，而不是写死的坐标', () => {
    expect(clefAnchorStep('treble')).toBe(staffStep(note('G4'), 'treble'));
    expect(clefAnchorStep('bass')).toBe(staffStep(note('F3'), 'bass'));
    expect(clefAnchorStep('treble')).toBe(2);
    expect(clefAnchorStep('bass')).toBe(6);
  });
});

describe('加线', () => {
  const trebleCases = [
    ['C4', -2, [-2], '下加一线'],
    ['B3', -3, [-2], '下加一线下方的间'],
    ['A5', 10, [10], '上加一线'],
    ['C6', 12, [10, 12], '上加二线'],
    ['D6', 13, [10, 12], '上加二线之上的间'],
    ['E6', 14, [10, 12, 14], '上加三线'],
    ['F6', 15, [10, 12, 14], '上加三线之上的间'],
    ['G6', 16, [10, 12, 14, 16], '上加四线'],
  ] as const;

  it.each(trebleCases)('高音 %s → 步数 %i，加线 %j', (pitch, step, lines, label) => {
    expect(staffStep(note(pitch), 'treble')).toBe(step);
    expect(ledgerSteps(step)).toEqual([...lines]);
    expect(describePosition(step)).toBe(label);
  });

  const bassCases = [
    ['G2', 0, [], '第一线'],
    ['F2', -1, [], '第一线下方的间'],
    ['E2', -2, [-2], '下加一线'],
    ['C2', -4, [-2, -4], '下加二线'],
    ['B1', -5, [-2, -4], '下加二线下方的间'],
    ['A1', -6, [-2, -4, -6], '下加三线'],
    ['C4', 10, [10], '上加一线'],
    ['E4', 12, [10, 12], '上加二线'],
    ['D6', 25, [10, 12, 14, 16, 18, 20, 22, 24], '上加八线之上的间'],
  ] as const;

  it.each(bassCases)('低音 %s → 步数 %i，加线 %j', (pitch, step, lines, label) => {
    expect(staffStep(note(pitch), 'bass')).toBe(step);
    expect(ledgerSteps(step)).toEqual([...lines]);
    expect(describePosition(step)).toBe(label);
  });

  it('任意音高都按线位遍历，不依赖具体音名', () => {
    for (const octave of [0, 1, 2, 3, 4, 5, 6, 7, 8]) {
      for (const letter of LETTERS) {
        for (const clef of ['treble', 'bass'] as const) {
          const step = staffStep(note(`${letter}${octave}`), clef);
          const expected: number[] = [];
          if (step > 8) {
            for (let cursor = 10; cursor <= step; cursor += 2) expected.push(cursor);
          } else if (step < 0) {
            for (let cursor = -2; cursor >= step; cursor -= 2) expected.push(cursor);
          }
          expect(ledgerSteps(step)).toEqual(expected);
        }
      }
    }
  });

  it('谱表外紧邻的间不画加线', () => {
    expect(ledgerSteps(9)).toEqual([]);
    expect(ledgerSteps(-1)).toEqual([]);
    expect(ledgerSteps(0)).toEqual([]);
    expect(ledgerSteps(8)).toEqual([]);
  });
});

describe('坐标与画布', () => {
  it('线上音符对齐 12 的倍数，间上音符对齐 6 的奇数倍', () => {
    const bottomLineY = 180;
    for (const step of [-5, -2, 0, 1, 4, 8, 13, 16]) {
      const delta = bottomLineY - stepToY(step, bottomLineY);
      expect(delta).toBe(step * STAFF_CONFIG.noteStep);
      expect(Math.abs(delta % 12)).toBe(step % 2 === 0 ? 0 : 6);
    }
  });

  it('五条谱线等距，线上的符头与谱线重合', () => {
    const layout = layoutStaff('treble', parseNoteInput('E4 G4 B4 D5 F5').notes);
    expect(layout.staffLineYs).toHaveLength(5);
    for (let index = 0; index < 4; index += 1) {
      expect(layout.staffLineYs[index] - layout.staffLineYs[index + 1]).toBe(STAFF_CONFIG.lineSpacing);
    }
    layout.notes.forEach((item, index) => {
      expect(item.y).toBe(layout.staffLineYs[index]);
      expect(item.ledgerSteps).toEqual([]);
    });
  });

  it('下加一线与符头中心重合，间上音符留在加线之间', () => {
    const below = layoutStaff('treble', parseNoteInput('C4 B3').notes);
    expect(below.notes[0].y).toBe(below.notes[0].ledgerYs[0]);
    expect(below.notes[0].y - below.staffLineYs[0]).toBe(STAFF_CONFIG.lineSpacing);
    expect(below.notes[1].y).toBe(below.notes[1].ledgerYs[0] + STAFF_CONFIG.noteStep);

    const above = layoutStaff('treble', parseNoteInput('A5 D6').notes);
    expect(above.notes[0].y).toBe(above.notes[0].ledgerYs[0]);
    expect(above.staffLineYs[4] - above.notes[0].y).toBe(STAFF_CONFIG.lineSpacing);
    expect(above.notes[1].ledgerSteps).toEqual([10, 12]);
    expect(above.notes[1].y).toBe(above.notes[1].ledgerYs[1] - STAFF_CONFIG.noteStep);
    expect(above.notes[1].ledgerYs).not.toContain(above.notes[1].y);
  });

  it('换谱号后重新计算，画布随音域升高或降低', () => {
    const pitches = parseNoteInput('C4').notes;
    const treble = layoutStaff('treble', pitches);
    const bass = layoutStaff('bass', pitches);
    expect(treble.notes[0].step).toBe(-2);
    expect(bass.notes[0].step).toBe(10);
    expect(treble.notes[0].y).not.toBe(bass.notes[0].y);

    const low = layoutStaff('treble', parseNoteInput('C4').notes);
    const high = layoutStaff('treble', parseNoteInput('C8').notes);
    expect(high.height).toBeGreaterThan(low.height);

    const bassLow = layoutStaff('bass', parseNoteInput('G2').notes);
    const bassHigh = layoutStaff('bass', parseNoteInput('D6').notes);
    expect(bassHigh.height).toBeGreaterThan(bassLow.height);
    expect(bassHigh.notes[0].ledgerSteps).toHaveLength(8);
  });

  it('符干以中线为界，音符、符干和加线都留在画布内', () => {
    const layout = layoutStaff('treble', parseNoteInput('A4 B4 C0 C8').notes);
    expect(layout.notes[0].step).toBeLessThan(MIDDLE_LINE_STEP);
    expect(layout.notes[0].stem.direction).toBe('up');
    expect(layout.notes[1].stem.direction).toBe('down');

    for (const item of layout.notes) {
      expect(item.y).toBeGreaterThan(4);
      expect(item.y).toBeLessThan(layout.height - 4);
      expect(item.stem.y1).toBeGreaterThan(0);
      expect(item.stem.y2).toBeGreaterThan(0);
      expect(item.stem.y1).toBeLessThan(layout.height);
      expect(item.stem.y2).toBeLessThan(layout.height);
      for (const y of item.ledgerYs) {
        expect(y).toBeGreaterThan(4);
        expect(y).toBeLessThan(layout.height - 4);
      }
    }
  });

  it('同一音高的升号与还原号共用纵坐标', () => {
    const layout = layoutStaff('treble', parseNoteInput('C4 C#4 Cb4').notes);
    expect(layout.notes[0].y).toBe(layout.notes[1].y);
    expect(layout.notes[0].y).toBe(layout.notes[2].y);
    expect(new Set(layout.notes.map((item) => item.x)).size).toBe(3);
  });
});

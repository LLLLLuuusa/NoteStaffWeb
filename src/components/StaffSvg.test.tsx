import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LEDGER_LENGTH } from '../theory/layout';
import { parseNoteInput } from '../theory/pitch';
import { STAFF_CONFIG } from '../theory/position';
import type { Clef } from '../theory/types';
import { StaffSvg } from './StaffSvg';

function renderStaff(clef: Clef, input: string) {
  const parsed = parseNoteInput(input);
  expect(parsed.errors).toEqual([]);
  return render(<StaffSvg clef={clef} notes={parsed.notes} />);
}

describe('五线谱 SVG', () => {
  it('按层绘制，符头用椭圆，加线用线段，不使用图片', () => {
    const { container } = renderStaff('treble', 'C#4');
    expect(
      [...container.querySelectorAll('svg > g')].map((node) => node.getAttribute('data-layer')),
    ).toEqual(['background', 'staff', 'ledger', 'clef', 'accidental', 'note-head', 'stem', 'label']);
    expect(container.querySelectorAll('image')).toHaveLength(0);
    expect(container.querySelectorAll('canvas')).toHaveLength(0);
    expect(container.querySelectorAll('ellipse[data-kind="note-head"]')).toHaveLength(1);
    expect(container.querySelector('[data-kind="accidental"][data-accidental="sharp"]')).not.toBeNull();
    expect(container.querySelector('[data-kind="clef"][data-clef="treble"]')).not.toBeNull();
    expect(container.querySelectorAll('[data-kind="staff"]')).toHaveLength(5);
  });

  it('高音谱号验收音符的加线数量与位置', () => {
    const cases = [
      ['C4', '-2', '下加一线', 1],
      ['B3', '-3', '下加一线下方的间', 1],
      ['A5', '10', '上加一线', 1],
      ['C6', '12', '上加二线', 2],
      ['D6', '13', '上加二线之上的间', 2],
      ['E6', '14', '上加三线', 3],
      ['G6', '16', '上加四线', 4],
    ] as const;
    const { container } = renderStaff('treble', cases.map(([pitch]) => pitch).join(' '));

    cases.forEach(([pitch, step, position, count], index) => {
      const head = container.querySelector(`ellipse[data-index="${index}"]`);
      expect(head?.getAttribute('data-pitch')).toBe(pitch);
      expect(head?.getAttribute('data-step')).toBe(step);
      expect(head?.getAttribute('data-position')).toBe(position);
      const ledgers = [...container.querySelectorAll(`line[data-kind="ledger"][data-index="${index}"]`)];
      expect(ledgers).toHaveLength(count);
      const lengths = ledgers.map(
        (line) => Number(line.getAttribute('x2')) - Number(line.getAttribute('x1')),
      );
      expect(new Set(lengths)).toEqual(new Set([LEDGER_LENGTH]));
      for (const line of ledgers) {
        expect(line.getAttribute('y1')).toBe(line.getAttribute('y2'));
      }
    });

    const d6Lines = [...container.querySelectorAll('line[data-kind="ledger"][data-pitch="D6"]')].map(
      (line) => line.getAttribute('data-step'),
    );
    expect(d6Lines).toEqual(['10', '12']);
  });

  it('低音谱号验收音符的加线数量', () => {
    const cases = [
      ['G2', 0],
      ['E2', 1],
      ['C2', 2],
      ['B1', 2],
      ['C4', 1],
      ['E4', 2],
      ['D6', 8],
    ] as const;
    const { container } = renderStaff('bass', cases.map(([pitch]) => pitch).join(' '));
    expect(container.querySelector('[data-clef="bass"]')).not.toBeNull();

    cases.forEach(([, count], index) => {
      expect(container.querySelectorAll(`line[data-kind="ledger"][data-index="${index}"]`)).toHaveLength(count);
    });
  });

  it('加线横穿对应音符中心，并完整落在画布内', () => {
    const { container } = renderStaff('treble', 'C0 B3 C4 D6 C8');
    const svg = container.querySelector('svg');
    const height = Number(svg?.getAttribute('height'));
    const width = Number(svg?.getAttribute('width'));

    for (const line of container.querySelectorAll('line')) {
      for (const attr of ['y1', 'y2'] as const) {
        const y = Number(line.getAttribute(attr));
        expect(y).toBeGreaterThan(0);
        expect(y).toBeLessThan(height);
      }
      expect(Number(line.getAttribute('x1'))).toBeGreaterThanOrEqual(0);
      expect(Number(line.getAttribute('x2'))).toBeLessThanOrEqual(width);
    }

    for (const head of container.querySelectorAll('ellipse[data-kind="note-head"]')) {
      const index = head.getAttribute('data-index');
      const cy = Number(head.getAttribute('cy'));
      const ledgers = [...container.querySelectorAll(`line[data-kind="ledger"][data-index="${index}"]`)];
      for (const line of ledgers) {
        const y = Number(line.getAttribute('y1'));
        const x1 = Number(line.getAttribute('x1'));
        const x2 = Number(line.getAttribute('x2'));
        expect(x1).toBeLessThan(Number(head.getAttribute('cx')));
        expect(x2).toBeGreaterThan(Number(head.getAttribute('cx')));
        expect(Math.abs(y - cy) % STAFF_CONFIG.noteStep).toBe(0);
      }
    }
  });
});

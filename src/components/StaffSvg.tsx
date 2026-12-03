import { formatPitch } from '../theory/pitch';
import { LEDGER_LENGTH, layoutStaff } from '../theory/layout';
import { STAFF_CONFIG } from '../theory/position';
import type { Clef, Note } from '../theory/types';
import { AccidentalGlyph } from './AccidentalGlyph';
import { ClefGlyph } from './ClefGlyph';

const INK = '#1c1915';
const PAPER = '#fbf6ee';
const LABEL = '#675f55';

interface StaffSvgProps {
  clef: Clef;
  notes: Note[];
}

export function StaffSvg({ clef, notes }: StaffSvgProps) {
  const layout = layoutStaff(clef, notes);
  const clefName = clef === 'treble' ? '高音谱号' : '低音谱号';
  const pitchList = layout.notes.map((item) => formatPitch(item.note)).join('、');
  const label =
    layout.notes.length > 0
      ? `${clefName}，${pitchList}`
      : `${clefName}，空谱表`;

  const halfLedger = LEDGER_LENGTH / 2;
  const noteRx = STAFF_CONFIG.noteHeadWidth / 2;
  const noteRy = STAFF_CONFIG.noteHeadHeight / 2;

  return (
    <svg
      className="staff-svg"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={label}
      width={layout.width}
      height={layout.height}
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      style={layout.width > 680 ? { width: layout.width } : { width: '100%' }}
    >
      <g data-layer="background">
        <rect width={layout.width} height={layout.height} fill={PAPER} />
      </g>

      <g data-layer="staff" fill="none" stroke={INK} strokeWidth={1.15}>
        {layout.staffLineYs.map((y) => (
          <line
            key={y}
            data-kind="staff"
            x1={layout.staffX1}
            y1={y}
            x2={layout.staffX2}
            y2={y}
          />
        ))}
      </g>

      <g data-layer="ledger" fill="none" stroke={INK} strokeWidth={1.25} strokeLinecap="butt">
        {layout.notes.flatMap((item, noteIndex) =>
          item.ledgerYs.map((y, ledgerIndex) => (
            <line
              key={`${noteIndex}-${item.ledgerSteps[ledgerIndex]}`}
              data-kind="ledger"
              data-index={noteIndex}
              data-pitch={formatPitch(item.note)}
              data-step={item.ledgerSteps[ledgerIndex]}
              x1={item.x - halfLedger}
              y1={y}
              x2={item.x + halfLedger}
              y2={y}
            />
          )),
        )}
      </g>

      <g data-layer="clef">
        <ClefGlyph clef={layout.clef} x={layout.clefX} y={layout.clefY} />
      </g>

      <g data-layer="accidental">
        {layout.notes.map((item, index) =>
          item.note.accidental ? (
            <AccidentalGlyph
              key={`${item.note.pitch}-${index}`}
              accidental={item.note.accidental}
              x={item.accidentalX}
              y={item.y}
            />
          ) : null,
        )}
      </g>

      <g data-layer="note-head" fill={INK}>
        {layout.notes.map((item, index) => (
          <ellipse
            key={`${item.note.pitch}-${index}`}
            data-kind="note-head"
            data-index={index}
            data-pitch={formatPitch(item.note)}
            data-step={item.step}
            data-position={item.positionLabel}
            cx={item.x}
            cy={item.y}
            rx={noteRx}
            ry={noteRy}
            transform={`rotate(-20 ${item.x} ${item.y})`}
          >
            <title>{`${formatPitch(item.note)} · ${item.positionLabel} · 加线 ${item.ledgerSteps.length}`}</title>
          </ellipse>
        ))}
      </g>

      <g data-layer="stem" fill="none" stroke={INK} strokeWidth={1.45} strokeLinecap="round">
        {layout.notes.map((item, index) => (
          <line
            key={`${item.note.pitch}-${index}`}
            data-kind="stem"
            data-index={index}
            data-direction={item.stem.direction}
            x1={item.stem.x}
            y1={item.stem.y1}
            x2={item.stem.x}
            y2={item.stem.y2}
          />
        ))}
      </g>

      <g data-layer="label" fill={LABEL} fontSize={13} fontFamily="Segoe UI, PingFang SC, Microsoft YaHei, sans-serif">
        {layout.notes.map((item, index) => (
          <text
            key={`${item.note.pitch}-${index}`}
            data-kind="label"
            x={item.x}
            y={layout.labelY}
            textAnchor="middle"
          >
            {formatPitch(item.note)}
          </text>
        ))}
      </g>
    </svg>
  );
}

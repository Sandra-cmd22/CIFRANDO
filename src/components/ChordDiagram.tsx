import { findGuitarChord, findPianoNotes } from '../lib/guitarChords'

export type Instrument = 'guitar' | 'piano'

export function ChordDiagram({
  name,
  instrument = 'guitar',
  large = false,
}: {
  name: string
  instrument?: Instrument
  large?: boolean
}) {
  const className = large ? 'diagram diagram--large' : 'diagram'
  if (instrument === 'piano') return <PianoDiagram name={name} className={className} />
  return <GuitarDiagram name={name} className={className} />
}

function GuitarDiagram({ name, className = 'diagram' }: { name: string; className?: string }) {
  const shape = findGuitarChord(name)
  if (!shape) {
    return (
      <div className={className}>
        <strong>{name}</strong>
        <span className="diagram__empty">—</span>
      </div>
    )
  }

  const frets = shape.frets
  const played = frets.filter((f) => f > 0)
  const start = played.length && Math.max(...played) > 4 ? Math.min(...played) : 1
  const width = 148
  const height = 188
  const left = 22
  const top = 28
  const stringGap = 18
  const fretGap = 28
  const barreFret = shape.barre ?? barreAt(frets)

  return (
    <div className={className}>
      <strong>{name}</strong>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Acorde ${name}`}>
        {start > 1 && (
          <text x="8" y={top + fretGap * 0.72} className="diagram__fretno">
            {start}
          </text>
        )}
        {Array.from({ length: 5 }, (_, i) => (
          <line
            key={`f${i}`}
            x1={left}
            x2={left + stringGap * 5}
            y1={top + i * fretGap}
            y2={top + i * fretGap}
            className={i === 0 && start === 1 ? 'diagram__nut' : 'diagram__fret'}
          />
        ))}
        {Array.from({ length: 6 }, (_, s) => (
          <line
            key={`s${s}`}
            x1={left + s * stringGap}
            x2={left + s * stringGap}
            y1={top}
            y2={top + fretGap * 4}
            className="diagram__string"
            strokeWidth={1.1 + (5 - s) * 0.22}
          />
        ))}
        {barreFret != null && barreFret >= start && barreFret - start < 4 && (
          <rect
            x={left - 5}
            y={top + (barreFret - start + 0.5) * fretGap - 6}
            width={stringGap * 5 + 10}
            height={12}
            rx={6}
            className="diagram__barre"
          />
        )}
        {frets.map((fret, stringIndex) => {
          const x = left + stringIndex * stringGap
          if (fret < 0) {
            return (
              <text key={stringIndex} x={x} y={top - 8} textAnchor="middle" className="diagram__mute">
                ×
              </text>
            )
          }
          if (fret === 0) {
            return (
              <circle
                key={stringIndex}
                cx={x}
                cy={top - 10}
                r="4.2"
                className="diagram__open"
              />
            )
          }
          if (fret === barreFret) return null
          const row = fret - start + 1
          if (row < 1 || row > 4) return null
          const y = top + (row - 0.5) * fretGap
          const finger = shape.fingers[stringIndex]
          return (
            <g key={stringIndex}>
              <circle cx={x} cy={y} r="7" className="diagram__dot" />
              {finger > 0 && (
                <text x={x} y={y + 3.2} textAnchor="middle" className="diagram__finger">
                  {finger}
                </text>
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

function barreAt(frets: number[]) {
  const fretted = frets.filter((f) => f > 0)
  if (fretted.length < 4) return null
  const lowest = Math.min(...fretted)
  const onBarre = frets.filter((f) => f === lowest).length
  return onBarre >= 4 ? lowest : null
}

const WHITES = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
const BLACKS: { note: string; index: number }[] = [
  { note: 'C#', index: 0 },
  { note: 'D#', index: 1 },
  { note: 'F#', index: 3 },
  { note: 'G#', index: 4 },
  { note: 'A#', index: 5 },
]

function pitchClass(note: string) {
  return note.replace('Db', 'C#').replace('Eb', 'D#').replace('Gb', 'F#').replace('Ab', 'G#').replace('Bb', 'A#')
}

function PianoDiagram({ name, className = 'diagram' }: { name: string; className?: string }) {
  const notes = findPianoNotes(name)
  const active = new Set((notes ?? []).map(pitchClass))
  const pianoClass = className.includes('diagram--piano') ? className : `${className} diagram--piano`

  if (!notes) {
    return (
      <div className={pianoClass}>
        <strong>{name}</strong>
        <span className="diagram__empty">—</span>
      </div>
    )
  }

  const keyW = 18
  const whiteH = 78
  const blackW = 11
  const blackH = 46

  return (
    <div className={pianoClass}>
      <strong>{name}</strong>
      <svg
        className="piano"
        viewBox={`0 0 ${WHITES.length * keyW} ${whiteH}`}
        role="img"
        aria-label={`Acorde ${name} no piano`}
      >
        {WHITES.map((note, index) => (
          <rect
            key={note}
            x={index * keyW}
            y={0}
            width={keyW - 1}
            height={whiteH}
            rx={2}
            className={active.has(note) ? 'piano__white piano__white--on' : 'piano__white'}
          />
        ))}
        {BLACKS.map(({ note, index }) => (
          <rect
            key={note}
            x={index * keyW + keyW - blackW / 2}
            y={0}
            width={blackW}
            height={blackH}
            rx={1.5}
            className={active.has(note) ? 'piano__black piano__black--on' : 'piano__black'}
          />
        ))}
      </svg>
    </div>
  )
}

const CHORD_IN_LINE =
  /(?<![A-Za-z])([A-G][#b]?(?:maj|min|m|M|dim|aug|sus\d*|add\d*|maj\d*|min\d*|M\d*|º|°|ø|\+)?(?:\/[A-G][#b]?)?\d*)/gi

export function uniqueChords(sections: { lines: { chords: string }[] }[]) {
  const seen = new Set<string>()
  const list: string[] = []
  for (const section of sections) {
    for (const line of section.lines) {
      if (!line.chords) continue
      for (const match of line.chords.matchAll(CHORD_IN_LINE)) {
        const name = match[1].replace(/[()]/g, '').trim()
        if (!name || /^n\.?c\.?$/i.test(name)) continue
        if (seen.has(name)) continue
        seen.add(name)
        list.push(name)
      }
    }
  }
  return list.slice(0, 10)
}

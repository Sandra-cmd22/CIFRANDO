const NOTES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'] as const

const NOTE_INDEX: Record<string, number> = {
  C: 0,
  'B#': 0,
  'C#': 1,
  Db: 1,
  D: 2,
  'D#': 3,
  Eb: 3,
  E: 4,
  Fb: 4,
  F: 5,
  'E#': 5,
  'F#': 6,
  Gb: 6,
  G: 7,
  'G#': 8,
  Ab: 8,
  A: 9,
  'A#': 10,
  Bb: 10,
  B: 11,
  Cb: 11,
}

function shiftNote(note: string, delta: number) {
  const index = NOTE_INDEX[note]
  if (index === undefined) return null
  return NOTES[(index + delta) % 12]
}

export function transposeChord(symbol: string, semitones: number) {
  const delta = ((semitones % 12) + 12) % 12
  if (delta === 0) return symbol

  const match = symbol.match(/^([A-G](?:#|b)?)([^/]*)(?:\/([A-G](?:#|b)?))?$/)
  if (!match) return symbol

  const root = shiftNote(match[1], delta)
  if (!root) return symbol

  const quality = match[2] ?? ''
  const bass = match[3] ? shiftNote(match[3], delta) : null
  if (match[3] && !bass) return symbol

  return bass ? `${root}${quality}/${bass}` : `${root}${quality}`
}

export function capoLabel(fret: number) {
  if (fret <= 0) return 'Sem capo'
  return `${fret}ª casa`
}

const CHORD_IN_LINE =
  /(?<![A-Za-z])([A-G][#b]?(?:maj|min|m|M|dim|aug|sus\d*|add\d*|maj\d*|min\d*|M\d*|º|°|ø|\+)?(?:\/[A-G][#b]?)?\d*)/g

export function transposeChordLine(line: string, semitones: number) {
  if (!semitones) return line
  return line.replace(CHORD_IN_LINE, (match) => transposeChord(match, semitones))
}

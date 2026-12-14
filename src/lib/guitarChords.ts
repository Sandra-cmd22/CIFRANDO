import guitar from '@tombatossals/chords-db/lib/guitar.json'
import piano from '../data/piano.json'

export interface GuitarPosition {
  frets: number[]
  fingers: number[]
  barre: number | null
}

interface RawPosition {
  frets: number[]
  fingers?: number[]
  barres?: number[]
  baseFret?: number
  capo?: boolean
}

interface RawChord {
  key: string
  suffix: string
  positions: RawPosition[]
}

const chords = guitar.chords as Record<string, RawChord[]>

const KEYS: Record<string, string> = {
  C: 'C',
  'C#': 'Csharp',
  Db: 'Csharp',
  D: 'D',
  'D#': 'Eb',
  Eb: 'Eb',
  E: 'E',
  F: 'F',
  'F#': 'Fsharp',
  Gb: 'Fsharp',
  G: 'G',
  'G#': 'Ab',
  Ab: 'Ab',
  A: 'A',
  'A#': 'Bb',
  Bb: 'Bb',
  B: 'B',
}

const SUFFIXES: Record<string, string> = {
  '': 'major',
  maj: 'major',
  M: 'major',
  m: 'minor',
  min: 'minor',
  '-': 'minor',
  dim: 'dim',
  '°': 'dim',
  dim7: 'dim7',
  '°7': 'dim7',
  sus2: 'sus2',
  sus4: 'sus4',
  sus: 'sus4',
  '7sus4': '7sus4',
  aug: 'aug',
  '+': 'aug',
  '6': '6',
  '69': '69',
  '7': '7',
  '7b5': '7b5',
  '9': '9',
  maj7: 'maj7',
  M7: 'maj7',
  ma7: 'maj7',
  m7: 'm7',
  min7: 'm7',
  '-7': 'm7',
  m7b5: 'm7b5',
  'ø': 'm7b5',
  'ø7': 'm7b5',
  add9: 'add9',
  madd9: 'madd9',
  m9: 'm9',
  maj9: 'maj9',
  m6: 'm6',
  '11': '11',
  '13': '13',
  mmaj7: 'mmaj7',
  mMaj7: 'mmaj7',
}

function parseSymbol(symbol: string) {
  const cleaned = symbol.replace(/\(.*?\)/g, '').replace(/\s/g, '').trim()
  const match = cleaned.match(/^([A-G])([#b]?)([^/]*)(?:\/([A-G][#b]?))?$/)
  if (!match) return null

  const key = KEYS[`${match[1]}${match[2]}`]
  if (!key) return null

  const rawSuffix = match[3]
  const bass = match[4]
  const suffix = SUFFIXES[rawSuffix] ?? rawSuffix
  const bassKey = bass ? (KEYS[bass] ?? bass) : null

  return { key, suffix, bass, bassKey }
}

function findEntry(list: RawChord[] | undefined, suffix: string) {
  return list?.find((chord) => chord.suffix === suffix)
}

export function findGuitarChord(symbol: string): GuitarPosition | null {
  const parsed = parseSymbol(symbol)
  if (!parsed) return null

  const { key, suffix, bass, bassKey } = parsed
  const list = chords[key]

  let entry = bass
    ? findEntry(list, suffix === 'major' ? `/${bass}` : suffix === 'minor' ? `m/${bass}` : suffix)
    : undefined
  if (!entry && bassKey && bassKey !== bass) {
    entry = findEntry(
      list,
      suffix === 'major' ? `/${bassKey}` : suffix === 'minor' ? `m/${bassKey}` : suffix,
    )
  }
  entry ??= findEntry(list, suffix) ?? findEntry(list, 'major')
  if (!entry?.positions?.length) return null

  const position =
    entry.positions.find((item) => (item.baseFret ?? 1) === 1 && !item.capo) ??
    entry.positions[0]
  const base = position.baseFret ?? 1
  const barreRel = position.barres?.[0]

  return {
    frets: position.frets.map((fret) => (fret <= 0 ? fret : base + fret - 1)),
    fingers: position.fingers ?? [],
    barre: barreRel != null ? base + barreRel - 1 : null,
  }
}

interface PianoChord {
  suffix: string
  positions: { frets: string[] }[]
}

const pianoChords = piano.chords as Record<string, PianoChord[]>

export function findPianoNotes(symbol: string): string[] | null {
  const parsed = parseSymbol(symbol)
  if (!parsed) return null

  const list = pianoChords[parsed.key]
  const entry =
    list?.find((chord) => chord.suffix === parsed.suffix) ??
    list?.find((chord) => chord.suffix === 'major')
  const notes = entry?.positions?.[0]?.frets
  return notes?.length ? notes : null
}

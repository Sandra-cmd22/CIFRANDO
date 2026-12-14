import { findGuitarChord } from './guitarChords'
import type { ChordSection } from '../types'

export function progressionNames(sections: ChordSection[]) {
  const names: string[] = []
  for (const section of sections) {
    for (const line of section.lines) {
      for (const raw of line.chords.split(/\s+/)) {
        const name = raw.replace(/[()]/g, '').trim()
        if (!name || /^n\.?c\.?$/i.test(name)) continue
        names.push(name)
      }
    }
  }
  return names.slice(0, 16)
}

function chordBeat(name: string) {
  const shape = findGuitarChord(name)
  if (!shape) return 'r.1'
  const notes: string[] = []
  shape.frets.forEach((fret, index) => {
    if (fret < 0) return
    const string = 6 - index
    notes.push(`${fret}.${string}`)
  })
  if (!notes.length) return 'r.1'
  return `(${notes.join(' ')}).1`
}

export function toAlphaTex(title: string, artist: string, sections: ChordSection[]) {
  const beats = progressionNames(sections).map(chordBeat)
  if (!beats.length) return ''
  const bars = beats.join(' | ')
  const safeTitle = title.replace(/"/g, "'")
  const safeArtist = artist.replace(/"/g, "'")
  return `\\title "${safeTitle}"\n\\artist "${safeArtist}"\n\\tempo 84\n.\n${bars}`
}

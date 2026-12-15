import type { ChordLine, ChordSection } from '../types'

const CHORD_TOKEN =
  /^[A-G][#b]?(?:maj|min|m|M|dim|aug|sus\d*|add\d*|maj\d*|min\d*|M\d*|º|°|ø|\+)?(?:\/[A-G][#b]?)?\d*$/i

function isChordToken(token: string) {
  return CHORD_TOKEN.test(token.trim())
}

function parseLine(line: string): ChordLine {
  const chords: string[] = []
  let lyrics = ''
  let cursor = 0
  const re = /\[([^\]]+)\]/g
  let match: RegExpExecArray | null

  while ((match = re.exec(line)) !== null) {
    const before = line.slice(cursor, match.index)
    const token = match[1].trim()

    if (isChordToken(token)) {
      chords.push(token)
      lyrics += before
    } else {
      lyrics += before + match[0]
    }
    cursor = match.index + match[0].length
  }

  lyrics += line.slice(cursor)

  return {
    chords: chords.join(' '),
    lyrics: lyrics.trim(),
    highlightChord: chords[0],
  }
}

function isSectionLabel(token: string) {
  const t = token.trim()
  if (!t || isChordToken(t)) return false
  return !/\d+\.\d+/.test(t)
}

export function parseChordPro(text: string): ChordSection[] {
  const sections: ChordSection[] = []
  let current: ChordSection | null = null

  for (const raw of text.replace(/\r/g, '').split('\n')) {
    const line = raw.trim()
    if (!line) continue

    const loneTag = line.match(/^\[([^\]]+)\]$/)
    if (loneTag && isSectionLabel(loneTag[1])) {
      current = { label: loneTag[1].trim(), lines: [] }
      sections.push(current)
      continue
    }

    if (!current) {
      current = { label: 'Verso 1', lines: [] }
      sections.push(current)
    }

    const parsed = parseLine(line)
    if (parsed.chords || parsed.lyrics) {
      current.lines.push(parsed)
    }
  }

  return sections.filter((section) => section.lines.length > 0)
}
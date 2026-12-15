import type { ChordLine, ChordSection } from '../types'
import { isChordToken } from './chordTokens'

const ZERO_WIDTH = /\u200b/g

function clean(input: string) {
  return input.replace(ZERO_WIDTH, '').replace(/\r/g, '')
}

function isTabLine(line: string) {
  const t = line.trim()
  if (!t) return false
  if (/^[EBADG][#b]?(?:\|｜)/i.test(t)) return true
  if (/^[ebadg][#b]?[\|｜]/.test(t)) return true
  if (/(?:^|\s)[EBADG]\|/i.test(t) && /[-─|｜]/.test(t)) return true
  if (/^G\|/.test(t) || /^D\|/.test(t)) return true
  if (/^\s*E\s*[-|]/.test(t) && /B\s*[-|]/.test(t)) return false
  if (/\d+x\s*$/.test(t) && /[\|｜]/.test(t)) return true
  return false
}

function isSectionHeader(line: string) {
  return /^\[[^\]]+\]/.test(line.trim())
}

function parseSectionLine(line: string): { label: string; chordTail: string } {
  const trimmed = line.trim()
  const match = trimmed.match(/^\[([^\]]+)\]\s*(.*)$/)
  if (!match) return { label: trimmed, chordTail: '' }
  return { label: match[1].trim(), chordTail: match[2].trim() }
}

function chordLyricPair(chords: string, lyric: string): ChordLine {
  const chordLine = chords.replace(/\s+$/, '')
  const lyricLine = lyric.replace(/\s+$/, '')
  return {
    kind: 'lyrics',
    chords: chordLine,
    lyrics: lyricLine,
    highlightChord: chordLine.trim().split(/\s+/)[0],
  }
}

function tabLine(text: string): ChordLine {
  return { kind: 'tab', chords: '', lyrics: text }
}

function pushLine(section: ChordSection, line: ChordLine) {
  if (line.kind === 'tab' && !line.lyrics.trim()) return
  if (line.kind === 'lyrics' && !line.chords && !line.lyrics) return
  section.lines.push(line)
}

export function parseCifraCompleta(text: string): ChordSection[] {
  const sections: ChordSection[] = []
  let current: ChordSection = { label: 'Cifra', lines: [] }
  let hasSection = false
  let pendingChords = ''

  function ensureSection(label: string) {
    const normalized = label || 'Cifra'
    if (!hasSection || current.label !== normalized) {
      current = { label: normalized, lines: [] }
      sections.push(current)
      hasSection = true
    }
    return current
  }

  for (const raw of clean(text).split('\n')) {
    const line = raw.replace(ZERO_WIDTH, '')
    const trimmed = line.trim()
    if (!trimmed) {
      pendingChords = ''
      continue
    }

    if (isSectionHeader(trimmed)) {
      const { label, chordTail } = parseSectionLine(trimmed)
      const sec = ensureSection(label)
      pendingChords = chordTail
      if (pendingChords && isChordToken(pendingChords.trim().split(/\s+/)[0])) {
        pushLine(sec, {
          kind: 'lyrics',
          chords: pendingChords,
          lyrics: '',
          highlightChord: pendingChords.trim().split(/\s+/)[0],
        })
        pendingChords = ''
      }
      continue
    }

    const lower = trimmed.toLowerCase()
    if (
      /^\[?tab\b/i.test(trimmed) ||
      /^\(piano\)/i.test(trimmed) ||
      lower.startsWith('tab -') ||
      /^riff\b/i.test(trimmed) ||
      /solo\b/i.test(lower) && /intro|tab|parte/i.test(lower)
    ) {
      ensureSection(trimmed.replace(/^\[/, '').replace(/\]$/, ''))
      pendingChords = ''
      continue
    }

    if (isTabLine(trimmed)) {
      pushLine(ensureSection(current.label || 'Tablatura'), tabLine(raw.replace(/\s+$/, '')))
      pendingChords = ''
      continue
    }

    const content = line.replace(ZERO_WIDTH, '').replace(/\s+$/, '')

    const tokens = trimmed.split(/\s+/).filter(Boolean)
    const allChords = tokens.length > 0 && tokens.every((t) => isChordToken(t))
    if (allChords) {
      pendingChords = content
      continue
    }

    if (pendingChords) {
      pushLine(
        ensureSection(hasSection ? current.label : 'Verso 1'),
        chordLyricPair(pendingChords, content),
      )
      pendingChords = ''
      continue
    }

    const inlineChord =
      tokens[0] && isChordToken(tokens[0]) && tokens.length > 1 ? tokens[0] : ''
    if (inlineChord) {
      const lyricStart = content.indexOf(inlineChord) + inlineChord.length
      const lyricsRest = content.slice(lyricStart)
      pushLine(
        ensureSection(hasSection ? current.label : 'Verso 1'),
        chordLyricPair(inlineChord, lyricsRest),
      )
      continue
    }

    pushLine(
      ensureSection(hasSection ? current.label : 'Verso 1'),
      chordLyricPair('', content),
    )
  }

  return mergeTabBlocks(sections.filter((s) => s.lines.length > 0))
}

/** Várias linhas E| B| viram um único bloco compacto (como no CifraClub). */
function mergeTabBlocks(sections: ChordSection[]): ChordSection[] {
  return sections.map((section) => {
    const merged: ChordLine[] = []
    let tabBuf: string[] = []

    function flushTab() {
      if (!tabBuf.length) return
      merged.push({ kind: 'tab', chords: '', lyrics: tabBuf.join('\n') })
      tabBuf = []
    }

    for (const line of section.lines) {
      if (line.kind === 'tab') {
        tabBuf.push(line.lyrics)
        continue
      }
      flushTab()
      merged.push(line)
    }
    flushTab()
    return { ...section, lines: merged }
  })
}
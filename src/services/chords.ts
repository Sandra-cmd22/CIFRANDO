import type { ChordChart, ChordSection, LyricsResult, SongRef } from '../types'

const GEMINI_KEY = import.meta.env.VITE_GEMINI_API_KEY as string | undefined
const CACHE_PREFIX = 'cifrando:chart:'

function cacheKey(song: SongRef) {
  return `${CACHE_PREFIX}${song.artist.toLowerCase()}::${song.title.toLowerCase()}`
}

function parseSections(raw: unknown): ChordSection[] {
  if (!Array.isArray(raw)) return []
  return raw
    .map((section) => {
      const s = section as { label?: string; lines?: unknown[] }
      const lines = Array.isArray(s.lines)
        ? s.lines
            .map((line) => {
              const l = line as {
                chords?: string
                lyrics?: string
                highlightChord?: string
              }
              return {
                chords: String(l.chords ?? '').trim(),
                lyrics: String(l.lyrics ?? '').trim(),
                highlightChord: l.highlightChord,
              }
            })
            .filter((l) => l.chords || l.lyrics)
        : []
      return {
        label: String(s.label ?? 'VERSE').toUpperCase(),
        lines,
      }
    })
    .filter((sec) => sec.lines.length > 0)
}

export function getCachedChart(song: SongRef): ChordChart | null {
  try {
    const raw = localStorage.getItem(cacheKey(song))
    if (!raw) return null
    return JSON.parse(raw) as ChordChart
  } catch {
    return null
  }
}

const SIMPLE_LOOP = ['C', 'G', 'Am', 'F']
const ORIGINAL_LOOP = ['G', 'D', 'Em', 'C']

function splitLyricBlocks(text: string): { label: string; lyrics: string[] }[] {
  const chunks = text
    .replace(/\r/g, '')
    .split(/\n{2,}/)
    .map((block) => block.split('\n').map((line) => line.trim()).filter(Boolean))
    .filter((lines) => lines.length > 0)

  const labels = ['Verso 1', 'Refrão', 'Verso 2', 'Refrão', 'Ponte', 'Refrão', 'Final']
  return (chunks.length ? chunks : [text.split('\n').map((l) => l.trim()).filter(Boolean)]).map(
    (lyrics, index) => ({
      label: labels[index] ?? `Verso ${index + 1}`,
      lyrics,
    }),
  )
}

function linesFromLyrics(lyrics: string[], loop: string[]): ChordSection['lines'] {
  return lyrics.map((line, index) => ({
    chords: loop[index % loop.length],
    lyrics: line,
    highlightChord: loop[index % loop.length],
  }))
}

function buildLocalChart(song: SongRef, lyrics: LyricsResult): ChordChart {
  const blocks = splitLyricBlocks(lyrics.text).slice(0, 10)
  const simple = blocks.map((block) => ({
    label: block.label,
    lines: linesFromLyrics(block.lyrics, SIMPLE_LOOP),
  }))
  const original = blocks.map((block) => ({
    label: block.label,
    lines: linesFromLyrics(block.lyrics, ORIGINAL_LOOP),
  }))

  return {
    artist: song.artist,
    title: song.title,
    key: 'C',
    capo: 0,
    lyricsSource: lyrics.source,
    vagalumeUrl: lyrics.vagalumeUrl,
    simple,
    original,
  }
}

function saveChart(chart: ChordChart, song: SongRef) {
  try {
    localStorage.setItem(cacheKey(song), JSON.stringify(chart))
  } catch {
    /* quota */
  }
}

export async function generateChordChart(
  song: SongRef,
  lyrics: LyricsResult,
): Promise<ChordChart> {
  const cached = getCachedChart(song)
  if (cached) return cached

  if (!GEMINI_KEY) {
    return buildLocalChart(song, lyrics)
  }

  const { GoogleGenerativeAI } = await import('@google/generative-ai')
  const genAI = new GoogleGenerativeAI(GEMINI_KEY)
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.0-flash',
    generationConfig: {
      temperature: 0.35,
      responseMimeType: 'application/json',
    },
  })

  const prompt = `Você é um músico especialista em cifras para violão/guitarra.
Com base na letra abaixo, gere cifras alinhadas acima de cada trecho de letra correspondente.

Artista: ${song.artist}
Música: ${song.title}

LETRA:
"""
${lyrics.text.slice(0, 12000)}
"""

Retorne APENAS JSON válido neste formato (sem markdown):
{
  "key": "tom principal ex: G",
  "capo": número ou 0,
  "simple": [ seções com acordes fáceis (C, G, Am, Em, F simplificado) ],
  "original": [ seções com acordes mais fiéis à gravação original ],
  "sections": cada item: { "label": "Introdução|Verso 1|Refrão|Ponte|Final", "lines": [ { "chords": "C G Am", "lyrics": "texto da linha", "highlightChord": "opcional um acorde para destaque" } ] }
}

Use rótulos de seção em português: Introdução, Verso 1, Refrão, Ponte, Final, Solo.
Mantenha a ordem da letra. chords pode ser string vazia em linhas só de letra.
simple e original devem ter a mesma estrutura de seções, mas acordes diferentes quando fizer sentido.`

  let parsed: {
    key?: string
    capo?: number
    simple?: unknown
    original?: unknown
  }

  try {
    const result = await model.generateContent(prompt)
    parsed = JSON.parse(result.response.text())
  } catch {
    return buildLocalChart(song, lyrics)
  }

  const simple = parseSections(parsed.simple)
  const original = parseSections(parsed.original)

  const chart: ChordChart = {
    artist: song.artist,
    title: song.title,
    key: parsed.key,
    capo: typeof parsed.capo === 'number' ? parsed.capo : 0,
    lyricsSource: lyrics.source,
    vagalumeUrl: lyrics.vagalumeUrl,
    simple: simple.length ? simple : original,
    original: original.length ? original : simple,
  }

  saveChart(chart, song)
  return chart
}
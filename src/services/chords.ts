import { chartFromBanco, findCifraBanco } from '../lib/cifraBanco'
import type { ChordChart, SongRef } from '../types'
import { chartFromSupabase, fetchSupabaseChart } from './supabaseCharts'

const CACHE_PREFIX = 'cifrando:chart:'

function cacheKey(song: SongRef) {
  return `${CACHE_PREFIX}${song.artist.toLowerCase()}::${song.title.toLowerCase()}`
}

export function getCachedChart(song: SongRef): ChordChart | null {
  try {
    const raw = localStorage.getItem(cacheKey(song))
    if (!raw) return null
    const chart = JSON.parse(raw) as ChordChart
    if (chart.lyricsSource !== 'banco') return null
    return chart
  } catch {
    return null
  }
}

function saveChart(chart: ChordChart, song: SongRef) {
  try {
    localStorage.setItem(cacheKey(song), JSON.stringify(chart))
  } catch {
    /* quota */
  }
}

const EMPTY_LYRICS = { text: '', source: 'banco' as const }

/** Somente cifras do banco (JSON / Supabase importado). */
export async function loadBancoChart(song: SongRef): Promise<ChordChart | null> {
  const cached = getCachedChart(song)
  if (cached) return cached

  const bancoItem = await findCifraBanco(song)
  if (bancoItem) {
    const fromBanco = chartFromBanco(bancoItem, song)
    if (fromBanco) {
      saveChart(fromBanco, song)
      return fromBanco
    }
  }

  try {
    const row = await fetchSupabaseChart(song)
    if (row) {
      const fromDb = chartFromSupabase(row, song, EMPTY_LYRICS)
      if (fromDb) {
        saveChart(fromDb, song)
        return fromDb
      }
    }
  } catch {
    /* offline */
  }

  return null
}

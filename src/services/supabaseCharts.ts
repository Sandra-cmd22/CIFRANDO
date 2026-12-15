import { parseCifraCompleta } from '../lib/cifraParser'
import { parseChordPro } from '../lib/chordpro'
import { supabase, supabaseConfigured, type CifraCacheRow } from '../lib/supabase'
import type { ChordChart, LyricsResult, SongRef } from '../types'

export async function fetchSupabaseChart(song: SongRef): Promise<CifraCacheRow | null> {
  if (!supabaseConfigured || !supabase) return null

  if (song.musId) {
    const byId = await supabase
      .from('cifras_cache')
      .select('*')
      .eq('musica_id', song.musId)
      .maybeSingle()
    if (byId.data) return byId.data as CifraCacheRow
  }

  const { data, error } = await supabase
    .from('cifras_cache')
    .select('*')
    .ilike('artista', song.artist.trim())
    .ilike('titulo', song.title.trim())
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error || !data) return null
  return data as CifraCacheRow
}

export function chartFromSupabase(
  row: CifraCacheRow,
  song: SongRef,
  lyrics: LyricsResult,
): ChordChart | null {
  const text = row.cifra_chordpro
  const sections =
    /\[[\w\s\-–—/]+\]/.test(text) || /[EBADG]\|/i.test(text)
      ? parseCifraCompleta(text)
      : parseChordPro(text)
  if (!sections.length) return null

  return {
    artist: row.artista || song.artist,
    title: row.titulo || song.title,
    key: row.tom ?? undefined,
    capo: 0,
    lyricsSource: 'banco',
    vagalumeUrl: lyrics.vagalumeUrl,
    simple: sections,
    original: sections,
  }
}
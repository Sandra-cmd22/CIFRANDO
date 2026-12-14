import type { LyricsResult, SongRef } from '../types'
import { fetchJson, vagalumeUrl } from './http'

const VAGALUME_KEY = import.meta.env.VITE_VAGALUME_API_KEY as string | undefined

function encodeParam(value: string) {
  return encodeURIComponent(value.trim())
}

export async function fetchLyricsFromVagalume(
  artist: string,
  title: string,
): Promise<LyricsResult | null> {
  const params = new URLSearchParams({
    art: artist,
    mus: title,
  })
  if (VAGALUME_KEY) params.set('apikey', VAGALUME_KEY)

  const data = await fetchJson<{
    mus?: Array<{ text?: string; url?: string; id?: string }>
  }>(`${vagalumeUrl('/search.php')}?${params}`)

  const first = data?.mus?.[0]
  if (!first?.text) return null

  return {
    text: first.text,
    source: 'vagalume',
    vagalumeUrl: first.url,
    musId: first.id,
  }
}

export async function fetchLyricsFromLyricsOvh(
  artist: string,
  title: string,
): Promise<LyricsResult | null> {
  const url = `https://api.lyrics.ovh/v1/${encodeParam(artist)}/${encodeParam(title)}`
  const data = await fetchJson<{ lyrics?: string }>(url)
  if (!data?.lyrics?.trim()) return null

  return {
    text: data.lyrics.trim(),
    source: 'lyrics.ovh',
  }
}

export async function fetchLyrics(song: SongRef): Promise<LyricsResult> {
  const vagalume = await fetchLyricsFromVagalume(song.artist, song.title)
  if (vagalume) return vagalume

  const ovh = await fetchLyricsFromLyricsOvh(song.artist, song.title)
  if (ovh) return ovh

  throw new Error(
    'Não encontramos a letra desta música. Tente outro título ou artista.',
  )
}
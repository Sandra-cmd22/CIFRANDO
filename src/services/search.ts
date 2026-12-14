import type { SearchHit } from '../types'
import { fetchJson, vagalumeUrl } from './http'

interface VagalumeArtMusDoc {
  id?: string
  band?: string
  title?: string
  url?: string
}

interface LyricsOvhSuggestItem {
  id: number
  title: string
  title_short?: string
  artist?: { name: string }
}

function hitKey(hit: SearchHit) {
  return `${hit.artist}|${hit.title}`.toLowerCase()
}

export function mergeSearchHits(lists: SearchHit[][]): SearchHit[] {
  const seen = new Set<string>()
  const merged: SearchHit[] = []
  for (const list of lists) {
    for (const hit of list) {
      const key = hitKey(hit)
      if (seen.has(key)) continue
      seen.add(key)
      merged.push(hit)
    }
  }
  return merged
}

export async function searchSongsVagalume(query: string): Promise<SearchHit[]> {
  const q = query.trim()
  if (q.length < 2) return []

  const params = new URLSearchParams({ q, limit: '10' })
  const data = await fetchJson<{
    response?: { docs?: VagalumeArtMusDoc[] }
  }>(`${vagalumeUrl('/search.artmus')}?${params}`)

  const docs = data?.response?.docs ?? []
  return docs
    .filter((d) => d.band && d.title)
    .map((d) => ({
      id: `vg-${d.id ?? `${d.band}-${d.title}`}`,
      artist: d.band!,
      title: d.title!,
      vagalumeUrl: d.url ? `https://www.vagalume.com.br${d.url}` : undefined,
      musId: d.id,
      source: 'vagalume' as const,
    }))
}

export async function searchByExcerptVagalume(query: string): Promise<SearchHit[]> {
  const q = query.trim()
  if (q.length < 3) return []

  const params = new URLSearchParams({ q, limit: '8' })
  const data = await fetchJson<{
    response?: { docs?: VagalumeArtMusDoc[] }
  }>(`${vagalumeUrl('/search.excerpt')}?${params}`)

  return (data?.response?.docs ?? [])
    .filter((d) => d.band && d.title)
    .map((d) => ({
      id: `vg-${d.id ?? `${d.band}-${d.title}`}`,
      artist: d.band!,
      title: d.title!,
      vagalumeUrl: d.url ? `https://www.vagalume.com.br${d.url}` : undefined,
      musId: d.id,
      source: 'vagalume' as const,
    }))
}

export async function searchLyricsOvh(query: string): Promise<SearchHit[]> {
  const q = query.trim()
  if (q.length < 2) return []

  const data = await fetchJson<{ data?: LyricsOvhSuggestItem[] }>(
    `https://api.lyrics.ovh/suggest/${encodeURIComponent(q)}`,
  )

  return (data?.data ?? [])
    .filter((item) => item.title && item.artist?.name)
    .map((item) => ({
      id: `ovh-${item.id}`,
      artist: item.artist!.name,
      title: item.title_short || item.title,
      source: 'lyrics.ovh' as const,
    }))
}

/** Busca unificada com fallback se o Vagalume estiver indisponível. */
export async function searchAll(query: string): Promise<SearchHit[]> {
  const trimmed = query.trim()
  if (trimmed.length < 2) return []

  const [vagalumeTitle, vagalumeExcerpt, ovh] = await Promise.all([
    searchSongsVagalume(trimmed),
    trimmed.length >= 4
      ? searchByExcerptVagalume(trimmed)
      : Promise.resolve([]),
    searchLyricsOvh(trimmed),
  ])

  let merged = mergeSearchHits([vagalumeTitle, vagalumeExcerpt, ovh])

  if (merged.length === 0) {
    const parts = trimmed.split(/\s+/)
    if (parts.length >= 2) {
      const artist = parts[0]
      const title = parts.slice(1).join(' ')
      merged = mergeSearchHits([
        await searchLyricsOvh(`${artist} ${title}`),
        await searchLyricsOvh(title),
      ])
    }
  }

  return merged
}

/** @deprecated use searchAll */
export const searchSongs = searchSongsVagalume
export const searchByExcerpt = searchByExcerptVagalume
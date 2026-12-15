import type { SongRef } from '../types'

const KEY = 'cifrando:access-stats'

type StatRow = SongRef & { count: number; lastAt: number }

function songKey(song: SongRef) {
  return `${song.artist.toLowerCase()}::${song.title.toLowerCase()}`
}

function load(): Record<string, StatRow> {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return {}
    return JSON.parse(raw) as Record<string, StatRow>
  } catch {
    return {}
  }
}

function save(map: Record<string, StatRow>) {
  try {
    localStorage.setItem(KEY, JSON.stringify(map))
  } catch {
    /* quota */
  }
}

export function recordAccess(song: SongRef) {
  const map = load()
  const k = songKey(song)
  const prev = map[k]
  map[k] = {
    artist: song.artist,
    title: song.title,
    count: (prev?.count ?? 0) + 1,
    lastAt: Date.now(),
  }
  save(map)
}

/** Mais acessadas: maior contagem primeiro; empate → aberta há mais tempo no topo, recém-aberta por último. */
export function getMostAccessed(limit = 10): SongRef[] {
  return Object.values(load())
    .sort((a, b) => b.count - a.count || a.lastAt - b.lastAt)
    .slice(0, limit)
    .map(({ artist, title }) => ({ artist, title }))
}
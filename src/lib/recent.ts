import type { SongRef } from '../types'

const KEY = 'cifrando:recent'
const MAX = 12

export function getRecent(): SongRef[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    return JSON.parse(raw) as SongRef[]
  } catch {
    return []
  }
}

export function pushRecent(song: SongRef) {
  const list = getRecent().filter(
    (s) =>
      !(
        s.artist.toLowerCase() === song.artist.toLowerCase() &&
        s.title.toLowerCase() === song.title.toLowerCase()
      ),
  )
  list.unshift(song)
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX)))
  } catch {
    /* modo privado / quota */
  }
}
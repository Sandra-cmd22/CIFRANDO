import type { SongRef } from '../types'

const KEY = 'cifrando:saved'

export function getSaved(): SongRef[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    return JSON.parse(raw) as SongRef[]
  } catch {
    return []
  }
}

export function isSaved(song: SongRef): boolean {
  const a = song.artist.toLowerCase()
  const t = song.title.toLowerCase()
  return getSaved().some((s) => s.artist.toLowerCase() === a && s.title.toLowerCase() === t)
}

export function toggleSaved(song: SongRef): boolean {
  const a = song.artist.toLowerCase()
  const t = song.title.toLowerCase()
  const list = getSaved()
  const index = list.findIndex(
    (s) => s.artist.toLowerCase() === a && s.title.toLowerCase() === t,
  )
  let nowSaved: boolean
  if (index >= 0) {
    list.splice(index, 1)
    nowSaved = false
  } else {
    list.unshift(song)
    nowSaved = true
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
    window.dispatchEvent(new Event('cifrando:saved'))
  } catch {
    /* quota / private */
  }
  return nowSaved
}
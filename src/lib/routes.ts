import type { SongRef } from '../types'

export function songPath(song: SongRef) {
  return `/cifra/${encodeURIComponent(song.artist)}/${encodeURIComponent(song.title)}`
}

export function artistPath(artist: string) {
  return `/artista/${encodeURIComponent(artist)}`
}

export function parseArtistParam(artist: string) {
  return decodeURIComponent(artist)
}

export function parseSongParams(artist: string, title: string): SongRef {
  return {
    artist: decodeURIComponent(artist),
    title: decodeURIComponent(title),
  }
}
import { useEffect, useState } from 'react'

const cache = new Map<string, string>()

export function useArtistCover(artist: string) {
  const [url, setUrl] = useState<string | null>(() => cache.get(artist) ?? null)

  useEffect(() => {
    const cached = cache.get(artist)
    if (cached) {
      setUrl(cached)
      return
    }

    const controller = new AbortController()
    const q = encodeURIComponent(artist)
    const pickArt = (art?: string) => {
      if (!art) return null
      return art.replace(/\d+x\d+bb/, '600x600bb')
    }

    const artistSearch = fetch(
      `https://itunes.apple.com/search?term=${q}&entity=musicArtist&limit=3`,
      { signal: controller.signal },
    ).then((res) => res.json()) as Promise<{
      results?: Array<{ artistName?: string; artworkUrl100?: string }>
    }>

    const songFallback = fetch(
      `https://itunes.apple.com/search?term=${q}&entity=song&limit=5`,
      { signal: controller.signal },
    ).then((res) => res.json()) as Promise<{
      results?: Array<{ artistName?: string; artworkUrl100?: string }>
    }>

    Promise.all([artistSearch, songFallback])
      .then(([artists, songs]) => {
        const normalized = artist.trim().toLowerCase()
        const matchArtist = artists.results?.find(
          (r) => r.artistName?.trim().toLowerCase() === normalized,
        )
        const fromArtist =
          pickArt(matchArtist?.artworkUrl100) ?? pickArt(artists.results?.[0]?.artworkUrl100)

        if (fromArtist) return fromArtist

        const matchSong = songs.results?.find(
          (r) => r.artistName?.trim().toLowerCase() === normalized,
        )
        return (
          pickArt(matchSong?.artworkUrl100) ?? pickArt(songs.results?.[0]?.artworkUrl100) ?? null
        )
      })
      .then((hi) => {
        if (!hi) return
        cache.set(artist, hi)
        setUrl(hi)
      })
      .catch(() => {})

    return () => controller.abort()
  }, [artist])

  return url
}
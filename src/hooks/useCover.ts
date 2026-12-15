import { useEffect, useState } from 'react'

const coverCache = new Map<string, string>()

export function useCover(artist: string, title: string) {
  const key = `${artist}::${title}`
  const [url, setUrl] = useState<string | null>(() => coverCache.get(key) ?? null)

  useEffect(() => {
    const cached = coverCache.get(key)
    if (cached) {
      setUrl(cached)
      return
    }

    const controller = new AbortController()
    const q = encodeURIComponent(`${artist} ${title}`)
    fetch(`https://itunes.apple.com/search?term=${q}&entity=song&limit=1`, {
      signal: controller.signal,
    })
      .then((res) => res.json())
      .then((data: { results?: Array<{ artworkUrl100?: string }> }) => {
        const art = data.results?.[0]?.artworkUrl100
        if (!art) return
        const hi = art.replace('100x100bb', '300x300bb')
        coverCache.set(key, hi)
        setUrl(hi)
      })
      .catch(() => {})

    return () => controller.abort()
  }, [artist, title, key])

  return url
}
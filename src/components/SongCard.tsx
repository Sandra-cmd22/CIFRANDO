import { useEffect, useState } from 'react'
import { Music } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { SongRef } from '../types'
import { songPath } from '../lib/routes'
import './SongCard.css'

const coverCache = new Map<string, string>()

function useCover(artist: string, title: string) {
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
        const hi = art.replace('100x100bb', '200x200bb')
        coverCache.set(key, hi)
        setUrl(hi)
      })
      .catch(() => {})

    return () => controller.abort()
  }, [artist, title, key])

  return url
}

const GRADIENTS = [
  'linear-gradient(145deg, #1f2937 0%, #111827 50%, #064e3b 100%)',
  'linear-gradient(145deg, #312e81 0%, #1e1b4b 50%, #14532d 100%)',
  'linear-gradient(145deg, #451a03 0%, #1c1917 50%, #166534 100%)',
  'linear-gradient(145deg, #500724 0%, #18181b 50%, #14532d 100%)',
]

function pickGradient(seed: string) {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h + seed.charCodeAt(i)) % GRADIENTS.length
  return GRADIENTS[h]
}

export function SongCard({
  song,
  compact = false,
  rank,
}: {
  song: SongRef
  compact?: boolean
  rank?: number
}) {
  const bg = pickGradient(song.artist + song.title)

  if (compact) {
    return <SongRow song={song} fallback={bg} rank={rank} />
  }

  return (
    <Link to={songPath(song)} className="song-card">
      <div className="song-card__art" style={{ background: bg }}>
        <Music size={22} strokeWidth={1.5} className="song-card__note" />
      </div>
      <p className="song-card__title">{song.title}</p>
      <p className="song-card__artist">{song.artist}</p>
    </Link>
  )
}

function SongRow({
  song,
  fallback,
  rank,
}: {
  song: SongRef
  fallback: string
  rank?: number
}) {
  const cover = useCover(song.artist, song.title)

  return (
    <Link to={songPath(song)} className="song-row">
      {rank != null && <span className="song-row__rank">{rank}</span>}
      <span className="song-row__thumb" style={cover ? undefined : { background: fallback }}>
        {cover ? (
          <img src={cover} alt="" />
        ) : (
          <Music size={14} strokeWidth={1.75} aria-hidden />
        )}
      </span>
      <span className="song-row__text">
        <span className="song-row__title">{song.title}</span>
        <span className="song-row__artist">{song.artist}</span>
      </span>
    </Link>
  )
}
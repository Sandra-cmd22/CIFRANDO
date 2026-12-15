import { Music } from 'lucide-react'
import { useCover } from '../hooks/useCover'
import { Link } from 'react-router-dom'
import type { SongRef } from '../types'
import { artistPath, songPath } from '../lib/routes'
import './SongCard.css'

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
    <div className="song-row">
      {rank != null && <span className="song-row__rank">{rank}</span>}
      <Link to={songPath(song)} className="song-row__thumb" style={cover ? undefined : { background: fallback }}>
        {cover ? (
          <img src={cover} alt="" />
        ) : (
          <Music size={14} strokeWidth={1.75} aria-hidden />
        )}
      </Link>
      <span className="song-row__text">
        <Link to={songPath(song)} className="song-row__title">
          {song.title}
        </Link>
        <Link to={artistPath(song.artist)} className="song-row__artist">
          {song.artist}
        </Link>
      </span>
    </div>
  )
}
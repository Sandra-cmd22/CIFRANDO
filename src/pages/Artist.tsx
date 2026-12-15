import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Music2 } from 'lucide-react'
import { useArtistCover } from '../hooks/useArtistCover'
import { useCover } from '../hooks/useCover'
import { listCifrasByArtist } from '../lib/cifraBanco'
import { parseArtistParam, songPath } from '../lib/routes'
import './Artist.css'

function thumbHue(seed: string) {
  let n = 0
  for (let i = 0; i < seed.length; i += 1) n = (n + seed.charCodeAt(i) * (i + 1)) % 360
  return n
}

function ArtistSongRow({
  artist,
  title,
  rank,
}: {
  artist: string
  title: string
  rank: number
}) {
  const cover = useCover(artist, title)
  const hue = thumbHue(artist)

  return (
    <li className="artist-track">
      <Link to={songPath({ artist, title })} className="artist-track__link">
        <span className="artist-track__rank">{String(rank).padStart(2, '0')}</span>
        <span className="artist-track__thumb" aria-hidden>
          {cover ? (
            <img src={cover} alt="" />
          ) : (
            <span
              className="artist-track__thumb-fallback"
              style={{
                background: `linear-gradient(145deg, hsl(${hue} 35% 28%), hsl(${hue} 40% 18%))`,
              }}
            >
              <Music2 size={16} strokeWidth={1.5} />
            </span>
          )}
        </span>
        <span className="artist-track__title">{title}</span>
      </Link>
    </li>
  )
}

export function Artist() {
  const { artist: artistParam = '' } = useParams()
  const artist = parseArtistParam(artistParam)
  const songs = useMemo(() => listCifrasByArtist(artist), [artist])
  const portrait = useArtistCover(artist)
  const hue = thumbHue(artist)
  const count = songs.length

  return (
    <div className="artist page">
      <div className="artist-hero">
        <div className="artist-hero__media" aria-hidden>
          {portrait ? (
            <img className="artist-hero__img" src={portrait} alt={artist} />
          ) : (
            <div
              className="artist-hero__img artist-hero__img--fallback"
              style={{
                background: `linear-gradient(145deg, hsl(${hue} 38% 32%), hsl(${hue} 42% 16%))`,
              }}
            >
              <Music2 size={40} strokeWidth={1.5} />
            </div>
          )}
        </div>
        <div className="artist-hero__text">
          <p className="artist-hero__eyebrow">Artista</p>
          <h1 className="artist-hero__name">{artist || 'Artista'}</h1>
          <p className="artist-hero__count">
            {count} {count === 1 ? 'cifra' : 'cifras'}
          </p>
        </div>
      </div>

      {count > 0 ? (
        <section className="artist-tracks" aria-labelledby="artist-tracks-heading">
          <h2 id="artist-tracks-heading" className="artist-tracks__title">
            Música
          </h2>
          <ol className="artist-tracks__list">
            {songs.map((song, index) => (
              <ArtistSongRow
                key={song.id}
                artist={song.artist}
                title={song.title}
                rank={index + 1}
              />
            ))}
          </ol>
        </section>
      ) : (
        <p className="artist__empty">
          Nenhuma cifra deste artista no banco.{' '}
          <Link to="/busca">Buscar outra música</Link>
        </p>
      )}
    </div>
  )
}
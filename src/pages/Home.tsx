import { Link } from 'react-router-dom'
import {
  AudioLines,
  Disc3,
  Drum,
  Flame,
  Globe,
  Guitar,
  Headphones,
  Mic2,
  Music2,
  Piano,
  Radio,
  Search,
  Sun,
  Zap,
} from 'lucide-react'
import { SongCard } from '../components/SongCard'
import { CATEGORIES, MOST_ACCESSED, RECENT_RELEASES } from '../lib/catalog'
import './Home.css'

const CATEGORY_ICONS = {
  rock: Guitar,
  mpb: Music2,
  pop: Disc3,
  sertanejo: Mic2,
  gospel: Radio,
  forro: Drum,
  pagode: Drum,
  samba: Drum,
  funk: Zap,
  axe: Flame,
  reggae: Sun,
  indie: Headphones,
  eletronica: AudioLines,
  jazz: Piano,
  country: Guitar,
  internacional: Globe,
} as const

export function Home() {
  return (
    <div className="home page">
      <header className="home__header home__header--mobile">
        <div>
          <p className="home__eyebrow">Cifrando</p>
          <h1 className="home__title">Cifras para tocar</h1>
        </div>
        <Link to="/busca" className="home__search-btn" aria-label="Buscar">
          <Search size={18} strokeWidth={1.75} />
        </Link>
      </header>

      <section className="home__intro home__intro--mobile" aria-label="Destaque">
        <img
          className="home__intro-img"
          src="https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&w=900&q=80"
          alt=""
          loading="lazy"
        />
        <div className="home__intro-fade" />
        <p className="home__intro-tagline">Tune in. Rock out.</p>
        <Link to="/busca" className="btn-primary home__cta">
          Buscar música
        </Link>
      </section>

      <p className="home__desktop-lead">Explore por categoria ou abra as mais buscadas.</p>

      <section className="home__categories" aria-labelledby="cat-heading">
        <div className="section-head">
          <h2 id="cat-heading">Categorias</h2>
        </div>
        <ul className="category-grid">
          {CATEGORIES.map((cat) => {
            const Icon =
              CATEGORY_ICONS[cat.id as keyof typeof CATEGORY_ICONS] ?? Music2
            return (
              <li key={cat.id}>
                <Link
                  to={`/busca?q=${encodeURIComponent(cat.query)}`}
                  className="category-card"
                >
                  <span className="category-card__icon" aria-hidden>
                    <Icon size={16} strokeWidth={1.75} color="#fff" />
                  </span>
                  <span className="category-card__label">{cat.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="home__top" aria-labelledby="top-heading">
        <div className="section-head">
          <h2 id="top-heading">Mais acessadas</h2>
          <Link to="/busca">Ver busca</Link>
        </div>
        <div className="song-grid song-grid--top">
          {MOST_ACCESSED.map((song, index) => (
            <SongCard
              key={`${song.artist}-${song.title}`}
              song={song}
              compact
              rank={index + 1}
            />
          ))}
        </div>
      </section>

      <section className="home__recent" aria-labelledby="recent-heading">
        <div className="section-head">
          <h2 id="recent-heading">Lançamentos recentes</h2>
        </div>
        <div className="song-grid song-grid--top">
          {RECENT_RELEASES.map((song) => (
            <SongCard key={`${song.artist}-${song.title}`} song={song} compact />
          ))}
        </div>
      </section>
    </div>
  )
}
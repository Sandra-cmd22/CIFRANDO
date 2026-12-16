import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Church,
  Disc3,
  Drum,
  Guitar,
  Headphones,
  Mic2,
  Music2,
  Piano,
  Search,
  Sparkles,
  Sun,
  TreePalm,
  Zap,
} from 'lucide-react'
import { SongCard } from '../components/SongCard'
import { getMostAccessed } from '../lib/accessStats'
import { categoriesWithCounts, type BancoCategoryId } from '../lib/cifraCategories'
import { DESTAQUES_BANCO } from '../lib/cifraBanco'
import { getRecent } from '../lib/recent'
import type { SongRef } from '../types'
import './Home.css'

const CATEGORY_ICONS: Record<BancoCategoryId, typeof Guitar> = {
  pop: Disc3,
  rock: Guitar,
  sertanejo: TreePalm,
  forro: Drum,
  pagode: Sparkles,
  samba: Sun,
  mpb: Mic2,
  axe: Music2,
  metal: Zap,
  alternativo: Headphones,
  gospel: Church,
  classicos: Piano,
}

function useHomeLists() {
  const read = () => ({
    most: getMostAccessed(10),
    recent: getRecent(),
  })
  const [lists, setLists] = useState(read)

  useEffect(() => {
    const refresh = () => setLists(read())
    refresh()
    window.addEventListener('cifrando:history', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      window.removeEventListener('cifrando:history', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [])

  return lists
}

export function Home() {
  const { most, recent } = useHomeLists()
  const mostDisplayed: SongRef[] = most.length > 0 ? most : DESTAQUES_BANCO
  const [categories, setCategories] = useState<
    Awaited<ReturnType<typeof categoriesWithCounts>>
  >([])

  useEffect(() => {
    categoriesWithCounts().then(setCategories)
  }, [])

  return (
    <div className="home page">
      <header className="home__header home__header--mobile">
        <div>
          <Link to="/" className="home__brand" aria-label="Cifrando — início">
            <img
              src="/logo.svg"
              alt=""
              className="home__logo"
              width={284}
              height={116}
            />
          </Link>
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

      <section className="home__categories" aria-labelledby="cat-heading">
        <div className="section-head">
          <h2 id="cat-heading">Categorias</h2>
        </div>
        <ul className="category-grid">
          {categories.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id] ?? Music2
            return (
              <li key={cat.id}>
                <Link to={`/busca?cat=${cat.id}`} className="category-card">
                  <span className="category-card__icon" aria-hidden>
                    <Icon size={16} strokeWidth={1.75} color="#fff" />
                  </span>
                  <span className="category-card__label">
                    {cat.label}
                    <span className="category-card__count">{cat.count}</span>
                  </span>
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
          {mostDisplayed.map((song, index) => (
            <SongCard
              key={`${song.artist}-${song.title}`}
              song={song}
              compact
              rank={index + 1}
            />
          ))}
        </div>
      </section>

      {recent.length > 0 && (
        <section className="home__recent" aria-labelledby="recent-heading">
          <div className="section-head">
            <h2 id="recent-heading">Abertas recentemente</h2>
          </div>
          <div className="song-grid song-grid--top">
            {recent.map((song) => (
              <SongCard key={`${song.artist}-${song.title}`} song={song} compact />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
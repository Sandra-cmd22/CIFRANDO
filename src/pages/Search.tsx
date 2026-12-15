import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Music2, Search as SearchIcon } from 'lucide-react'
import { useCover } from '../hooks/useCover'
import {
  getCategoryLabel,
  isBancoCategoryId,
  searchAll,
  searchByCategory,
} from '../services/search'
import { getRecent } from '../lib/recent'
import { getSaved } from '../lib/saved'
import { artistPath, songPath } from '../lib/routes'
import type { SearchHit } from '../types'
import './Search.css'

function thumbHue(seed: string) {
  let n = 0
  for (let i = 0; i < seed.length; i += 1) n = (n + seed.charCodeAt(i) * (i + 1)) % 360
  return n
}

function SearchRow({ hit }: { hit: SearchHit }) {
  const cover = useCover(hit.artist, hit.title)
  const hue = thumbHue(hit.artist)

  return (
    <li className="search__row">
      <div className="search__hit">
        <Link to={songPath(hit)} className="search__hit-song" aria-label={hit.title}>
          <span className="search__thumb" aria-hidden>
            {cover ? (
              <img src={cover} alt="" className="search__thumb-img" />
            ) : (
              <span
                className="search__thumb-fallback"
                style={{
                  background: `linear-gradient(145deg, hsl(${hue} 35% 28%), hsl(${hue} 40% 18%))`,
                }}
              >
                <Music2 size={22} strokeWidth={1.5} color="#e5e5e5" />
              </span>
            )}
          </span>
        </Link>
        <span className="search__hit-text">
          <Link to={songPath(hit)} className="search__hit-title">
            {hit.title}
          </Link>
          <Link to={artistPath(hit.artist)} className="search__hit-artist">
            {hit.artist}
          </Link>
        </span>
      </div>
    </li>
  )
}

function RecentRow({ song }: { song: { artist: string; title: string } }) {
  const cover = useCover(song.artist, song.title)
  const hue = thumbHue(song.artist)

  return (
    <li className="search__row">
      <div className="search__hit">
        <Link to={songPath(song)} className="search__hit-song" aria-label={song.title}>
          <span className="search__thumb" aria-hidden>
            {cover ? (
              <img src={cover} alt="" className="search__thumb-img" />
            ) : (
              <span
                className="search__thumb-fallback"
                style={{
                  background: `linear-gradient(145deg, hsl(${hue} 35% 28%), hsl(${hue} 40% 18%))`,
                }}
              >
                <Music2 size={22} strokeWidth={1.5} color="#e5e5e5" />
              </span>
            )}
          </span>
        </Link>
        <span className="search__hit-text">
          <Link to={songPath(song)} className="search__hit-title">
            {song.title}
          </Link>
          <Link to={artistPath(song.artist)} className="search__hit-artist">
            {song.artist}
          </Link>
        </span>
      </div>
    </li>
  )
}

export function Search() {
  const [params, setParams] = useSearchParams()
  const initialQ = params.get('q') ?? ''
  const initialCat = params.get('cat') ?? ''
  const [query, setQuery] = useState(initialQ)
  const [results, setResults] = useState<SearchHit[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showRecent, setShowRecent] = useState(params.get('recent') === '1')
  const [showSaved, setShowSaved] = useState(params.get('salvas') === '1')
  const [categoryTitle, setCategoryTitle] = useState<string | null>(() =>
    isBancoCategoryId(initialCat) ? getCategoryLabel(initialCat) ?? null : null,
  )
  const [recent, setRecent] = useState(getRecent)
  const [saved, setSaved] = useState(getSaved)

  useEffect(() => {
    const refresh = () => {
      setRecent(getRecent())
      setSaved(getSaved())
    }
    refresh()
    window.addEventListener('cifrando:history', refresh)
    window.addEventListener('cifrando:saved', refresh)
    return () => {
      window.removeEventListener('cifrando:history', refresh)
      window.removeEventListener('cifrando:saved', refresh)
    }
  }, [])

  const runSearch = useCallback(async (q: string) => {
    const trimmed = q.trim()
    if (trimmed.length < 2) {
      setResults([])
      setError(null)
      setCategoryTitle(null)
      return
    }
    setLoading(true)
    setError(null)
    setShowRecent(false)
    setShowSaved(false)
    setCategoryTitle(null)
    try {
      const merged = await searchAll(trimmed)
      setResults(merged)
      if (!merged.length) {
        setError('Nenhuma cifra no seu banco para essa busca.')
      }
    } catch {
      setError('Falha na busca. Verifique sua conexão.')
    } finally {
      setLoading(false)
    }
  }, [])

  const runCategory = useCallback(async (catId: string) => {
    if (!isBancoCategoryId(catId)) return
    setLoading(true)
    setError(null)
    setShowRecent(false)
    setShowSaved(false)
    setQuery('')
    setCategoryTitle(getCategoryLabel(catId) ?? null)
    try {
      const list = await searchByCategory(catId)
      setResults(list)
      if (!list.length) {
        setError('Nenhuma cifra nesta categoria.')
      }
    } catch {
      setError('Falha ao carregar a categoria.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (isBancoCategoryId(initialCat)) {
      runCategory(initialCat)
      return
    }
    if (initialQ) runSearch(initialQ)
  }, [initialQ, initialCat, runSearch, runCategory])

  useEffect(() => {
    const viewingRecent = params.get('recent') === '1'
    const viewingSaved = params.get('salvas') === '1'
    if (viewingRecent) {
      setShowRecent(true)
      setShowSaved(false)
      setLoading(false)
      setError(null)
      setResults([])
      setCategoryTitle(null)
      setQuery('')
    }
    if (viewingSaved) {
      setShowSaved(true)
      setShowRecent(false)
      setLoading(false)
      setError(null)
      setResults([])
      setCategoryTitle(null)
      setQuery('')
    }
  }, [params])

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setShowRecent(false)
    setShowSaved(false)
    setParams(query.trim() ? { q: query.trim() } : {})
    runSearch(query)
  }

  return (
    <div className="search page">
      <header className="search__header">
        <h1>
          {categoryTitle ? categoryTitle : showSaved ? 'Favoritos' : showRecent ? 'Recentes' : 'Buscar'}
        </h1>
        <p className="search__sub">
          {categoryTitle
            ? `${results.length} cifras no seu banco`
            : showSaved
              ? 'Músicas que você favoritou'
              : showRecent
                ? 'Últimas que você abriu'
                : 'Somente cifras do seu banco'}
        </p>
      </header>

      <form className="search__form" onSubmit={onSubmit}>
        <SearchIcon size={17} strokeWidth={1.75} />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="O que você quer tocar?"
          autoComplete="off"
          enterKeyHint="search"
        />
        <button type="submit" className="search__submit">
          Ir
        </button>
      </form>

      {showSaved && !categoryTitle && (
        <section className="search__block">
          {saved.length > 0 ? (
            <ul className="search__list">
              {saved.map((song) => (
                <RecentRow key={`${song.artist}-${song.title}`} song={song} />
              ))}
            </ul>
          ) : (
            <p className="search__empty">
              Nenhum favorito ainda. Toque no coração na música para favoritar.
            </p>
          )}
        </section>
      )}

      {showRecent && recent.length > 0 && !categoryTitle && !showSaved && (
        <section className="search__block">
          <h2 className="search__block-title">Recentes</h2>
          <ul className="search__list">
            {recent.map((song) => (
              <RecentRow key={`${song.artist}-${song.title}`} song={song} />
            ))}
          </ul>
        </section>
      )}

      {loading && <div className="loader search__loader" role="status" aria-label="Buscando" />}

      {error && !loading && <p className="error-banner">{error}</p>}

      {!loading && results.length > 0 && (
        <section className="search__block">
          <ul className="search__list">
            {results.map((hit) => (
              <SearchRow key={hit.id} hit={hit} />
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
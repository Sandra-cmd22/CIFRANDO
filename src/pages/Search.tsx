import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search as SearchIcon } from 'lucide-react'
import { searchAll } from '../services/search'
import { getRecent } from '../lib/recent'
import { songPath } from '../lib/routes'
import './Search.css'

export function Search() {
  const [params, setParams] = useSearchParams()
  const initialQ = params.get('q') ?? ''
  const [query, setQuery] = useState(initialQ)
  const [results, setResults] = useState<Awaited<ReturnType<typeof searchAll>>>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showRecent, setShowRecent] = useState(params.get('recent') === '1')
  const recent = getRecent()

  const runSearch = useCallback(async (q: string) => {
    const trimmed = q.trim()
    if (trimmed.length < 2) {
      setResults([])
      setError(null)
      return
    }
    setLoading(true)
    setError(null)
    setShowRecent(false)
    try {
      const merged = await searchAll(trimmed)
      setResults(merged)
      if (!merged.length) {
        setError(
          'Nenhum resultado. Tente "Artista Nome da música" ou um trecho da letra.',
        )
      }
    } catch {
      setError('Falha na busca. Verifique sua conexão.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (initialQ) runSearch(initialQ)
  }, [initialQ, runSearch])

  useEffect(() => {
    const handler = () => setShowRecent(true)
    window.addEventListener('cifrando:show-recent', handler)
    return () => window.removeEventListener('cifrando:show-recent', handler)
  }, [])

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setParams(query.trim() ? { q: query.trim() } : {})
    runSearch(query)
  }

  return (
    <div className="search page">
      <header className="search__header">
        <h1>Buscar</h1>
        <p className="search__sub">Artista, música ou trecho da letra</p>
      </header>

      <form className="search__form" onSubmit={onSubmit}>
        <SearchIcon size={17} strokeWidth={1.75} />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ex: Coldplay Viva La Vida"
          autoComplete="off"
          enterKeyHint="search"
        />
        <button type="submit" className="search__submit">
          Ir
        </button>
      </form>

      {showRecent && recent.length > 0 && (
        <section className="search__recent">
          <h2>Recentes</h2>
          <ul>
            {recent.map((song) => (
              <li key={`${song.artist}-${song.title}`}>
                <Link to={songPath(song)}>
                  <strong>{song.title}</strong>
                  <span>{song.artist}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {loading && <div className="loader" role="status" aria-label="Buscando" />}

      {error && !loading && <p className="error-banner">{error}</p>}

      {!loading && results.length > 0 && (
        <>
          <ul className="search__results">
            {results.map((hit) => (
              <li key={hit.id}>
                <Link to={songPath(hit)} className="search__hit">
                  <div className="search__hit-text">
                    <strong>{hit.title}</strong>
                    <span>{hit.artist}</span>
                  </div>
                  <span className="search__hit-arrow" aria-hidden>
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="search__credit">
            Resultados via{' '}
            <a href="https://www.vagalume.com.br" target="_blank" rel="noreferrer">
              Vagalume
            </a>{' '}
            e{' '}
            <a href="https://lyrics.ovh" target="_blank" rel="noreferrer">
              Lyrics.ovh
            </a>
          </p>
        </>
      )}
    </div>
  )
}
import { useEffect, useState, type FormEvent } from 'react'
import { Search } from 'lucide-react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import './SiteHeader.css'

export function SiteHeader() {
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const [params] = useSearchParams()
  const onSavedPage = pathname === '/busca' && new URLSearchParams(search).get('salvas') === '1'
  const q = params.get('q') ?? ''
  const [value, setValue] = useState(q)

  useEffect(() => {
    setValue(q)
  }, [q])

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmed = value.trim()
    navigate(trimmed ? `/busca?q=${encodeURIComponent(trimmed)}` : '/busca')
  }

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link to="/" className="site-header__logo" aria-label="Cifrando — início">
          <img src="/logo.svg" alt="" className="site-header__logo-img" width={284} height={116} />
        </Link>

        <form className="site-header__search" role="search" onSubmit={onSubmit}>
          <Search size={16} strokeWidth={1.75} aria-hidden />
          <input
            type="search"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Artista, música ou trecho da letra"
            aria-label="Buscar"
            enterKeyHint="search"
          />
        </form>

        <Link
          to="/busca?salvas=1"
          className="site-header__saved"
          aria-current={onSavedPage ? 'page' : undefined}
        >
          Favoritos
        </Link>
      </div>
    </header>
  )
}

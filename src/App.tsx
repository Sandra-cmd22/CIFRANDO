import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'

const Home = lazy(() => import('./pages/Home').then((m) => ({ default: m.Home })))
const Search = lazy(() =>
  import('./pages/Search').then((m) => ({ default: m.Search })),
)
const Chord = lazy(() =>
  import('./pages/Chord').then((m) => ({ default: m.Chord })),
)
const Artist = lazy(() =>
  import('./pages/Artist').then((m) => ({ default: m.Artist })),
)

function PageLoader() {
  return (
    <div className="page">
      <div className="loader" role="status" aria-label="Carregando" />
    </div>
  )
}

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="busca" element={<Search />} />
          <Route path="artista/:artist" element={<Artist />} />
          <Route path="cifra/:artist/:title" element={<Chord />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
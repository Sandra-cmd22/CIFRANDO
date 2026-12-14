import { useEffect, useRef, useState } from 'react'
import * as alphaTab from '@coderline/alphatab'
import './AlphaScore.css'

export function AlphaScore({ tex }: { tex: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const host = hostRef.current
    if (!host || !tex) return

    setFailed(false)
    const api = new alphaTab.AlphaTabApi(host, {
      core: {
        fontDirectory: `${import.meta.env.BASE_URL}font/`,
        useWorkers: true,
      },
      display: {
        layoutMode: alphaTab.LayoutMode.Page,
        staveProfile: alphaTab.StaveProfile.ScoreTab,
      },
      player: {
        enablePlayer: false,
      },
    })

    const onError = () => setFailed(true)
    api.error.on(onError)
    api.tex(tex)

    return () => {
      api.error.off(onError)
      api.destroy()
    }
  }, [tex])

  if (!tex) return null

  return (
    <section className="alpha-score" aria-label="Tablatura">
      <h2>Tablatura</h2>
      {failed && <p className="alpha-score__error">Não foi possível desenhar a tablatura.</p>}
      <div ref={hostRef} className="alpha-score__host" />
    </section>
  )
}

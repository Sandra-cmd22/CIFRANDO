import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ChevronDown, Heart, MoreHorizontal } from 'lucide-react'
import { parseSongParams } from '../lib/routes'
import { pushRecent } from '../lib/recent'
import { generateChordChart, getCachedChart } from '../services/chords'
import { fetchLyrics } from '../services/lyrics'
import { ChordDiagram, uniqueChords, type Instrument } from '../components/ChordDiagram'
import { ChordTools } from '../components/ChordTools'
import { capoLabel, transposeChord } from '../lib/transpose'
import type { ChordChart, ChordSection } from '../types'
import './Chord.css'

const FONT_STEPS = [
  { label: 'Pequena', size: '0.76rem' },
  { label: 'Média', size: '0.84rem' },
  { label: 'Grande', size: '0.98rem' },
  { label: 'Maior', size: '1.14rem' },
]

type Mode = 'simple' | 'original'

export function Chord() {
  const { artist = '', title = '' } = useParams()
  const song = parseSongParams(artist, title)
  const [chart, setChart] = useState<ChordChart | null>(() => getCachedChart(song))
  const [mode, setMode] = useState<Mode>('simple')
  const [instrument, setInstrument] = useState<Instrument>('guitar')
  const [semitones, setSemitones] = useState(0)
  const [capo, setCapo] = useState(0)
  const [fontStep, setFontStep] = useState(1)
  const [loading, setLoading] = useState(!chart)
  const [error, setError] = useState<string | null>(null)
  const [liked, setLiked] = useState(false)
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false
    const cached = getCachedChart(song)
    setChart(cached)
    setLoading(!cached)
    setError(null)
    setSemitones(0)
    setFontStep(1)
    setCapo(cached?.capo ?? 0)

    async function load() {
      if (cached) {
        pushRecent(song)
        return
      }
      setLoading(true)
      setError(null)
      try {
        const lyrics = await fetchLyrics(song)
        const generated = await generateChordChart(song, lyrics)
        if (!cancelled) {
          setChart(generated)
          setCapo(generated.capo ?? 0)
          pushRecent(song)
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Erro ao carregar cifra.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [song.artist, song.title])

  const sections: ChordSection[] =
    chart && mode === 'simple' ? chart.simple : chart?.original ?? []

  const writtenShift = semitones + (chart?.capo ?? 0) - capo
  const displaySections = transposeSections(sections, writtenShift)
  const chordsUsed = uniqueChords(displaySections)
  const keyName = chart?.key ? transposeChord(chart.key, writtenShift) : '—'
  const font = FONT_STEPS[fontStep]

  function scrollDown() {
    contentRef.current?.scrollBy({ top: window.innerHeight * 0.6, behavior: 'smooth' })
  }

  return (
    <div className="chord page chord--full">
      <header className="chord__toolbar">
        <div className="chord__toolbar-actions">
          <button
            type="button"
            className={`chord__icon-btn${liked ? ' chord__icon-btn--liked' : ''}`}
            onClick={() => setLiked((v) => !v)}
            aria-label="Favoritar"
          >
            <Heart
              size={17}
              strokeWidth={1.75}
              fill={liked ? 'currentColor' : 'none'}
            />
          </button>
          <button type="button" className="chord__icon-btn" aria-label="Mais opções">
            <MoreHorizontal size={18} strokeWidth={1.75} />
          </button>
        </div>
      </header>

      <div className="chord__main">
      <div className="chord__meta">
        <p className="chord__artist">{song.artist}</p>
        <h1>{song.title}</h1>
      </div>

      {chordsUsed.length > 0 && (
        <div className="chord__shapes" aria-label="Acordes">
          <div className="chord__shapes-row">
            {chordsUsed.map((name) => (
              <ChordDiagram key={name} name={name} instrument={instrument} />
            ))}
          </div>
        </div>
      )}

      <div className="chord__rest">
      {loading && (
        <div className="chord__loading">
          <div className="loader" />
          <p>Buscando letra e gerando cifras com Gemini Flash…</p>
        </div>
      )}

      {error && !loading && (
        <div className="chord__error-wrap">
          <p className="error-banner">{error}</p>
          <button type="button" className="btn-primary" onClick={() => window.location.reload()}>
            Tentar de novo
          </button>
        </div>
      )}

      {chart && !loading && (
        <div className="chord__stage">
          <div className="chord__body" ref={contentRef} style={{ fontSize: font.size }}>
            {displaySections.map((section) => (
              <section key={section.label} className="chord__section">
                <span className="chord__section-label">[{sectionTitle(section.label)}]</span>
                {section.lines.map((line, i) => (
                  <div key={`${section.label}-${i}`} className="chord__line">
                    {line.chords ? (
                      <p className="chord__chords">
                        {line.chords.split(/\s+/).map((ch, idx) => (
                          <span
                            key={idx}
                            className={
                              line.highlightChord && ch.includes(line.highlightChord)
                                ? 'highlight'
                                : undefined
                            }
                          >
                            {ch}{' '}
                          </span>
                        ))}
                      </p>
                    ) : null}
                    {line.lyrics && <p className="chord__lyrics">{line.lyrics}</p>}
                  </div>
                ))}
              </section>
            ))}

            <footer className="chord__footer">
              <p>
                Letra: {chart.lyricsSource === 'vagalume' ? 'Vagalume' : 'Lyrics.ovh'}
                {chart.vagalumeUrl && (
                  <>
                    {' · '}
                    <a href={chart.vagalumeUrl} target="_blank" rel="noreferrer">
                      Ver no Vagalume
                    </a>
                  </>
                )}
              </p>
              <p className="chord__footer-note">
                Cifras geradas por IA — confira o tom antes de tocar ao vivo.
              </p>
            </footer>
          </div>
        </div>
      )}

      {!loading && chart && (
        <button type="button" className="chord__fab" onClick={scrollDown} aria-label="Rolar para baixo">
          <ChevronDown size={18} strokeWidth={1.75} />
        </button>
      )}

      {error && (
        <p className="chord__back-link">
          <Link to="/busca">Voltar à busca</Link>
        </p>
      )}
      </div>
      </div>

      <aside className="chord__side" aria-label="Ajustes da cifra">
        <ChordTools
          instrument={instrument}
          onInstrument={setInstrument}
          mode={mode}
          onMode={setMode}
          fontLabel={font.label}
          canDecreaseFont={fontStep > 0}
          canIncreaseFont={fontStep < FONT_STEPS.length - 1}
          onFont={(direction) => setFontStep((step) => step + direction)}
          keyName={keyName}
          onKey={(direction) => setSemitones((value) => value + direction)}
          capoLabelText={capoLabel(capo)}
          canDecreaseCapo={capo > 0}
          canIncreaseCapo={capo < 12}
          onCapo={(direction) => setCapo((value) => value + direction)}
        />
      </aside>
    </div>
  )
}

const SECTION_NAMES: Record<string, string> = {
  INTRO: 'Introdução',
  VERSE: 'Verso',
  CHORUS: 'Refrão',
  'PRE-CHORUS': 'Pré-refrão',
  PRECHORUS: 'Pré-refrão',
  'PRE CHORUS': 'Pré-refrão',
  BRIDGE: 'Ponte',
  OUTRO: 'Final',
  SOLO: 'Solo',
  INTERLUDE: 'Interlúdio',
  INSTRUMENTAL: 'Instrumental',
  'FINAL CHORUS': 'Refrão final',
}

function sectionTitle(label: string) {
  const cleaned = label.replace(/[\[\]]/g, '').trim()
  const match = cleaned.match(/^(.*?)(?:\s+(\d+))$/)
  const key = (match ? match[1] : cleaned).trim().toUpperCase().replace(/\s+/g, ' ')
  const name = SECTION_NAMES[key]
  if (!name) return cleaned
  return match?.[2] ? `${name} ${match[2]}` : name
}

function transposeSections(sections: ChordSection[], shift: number) {
  if (!shift) return sections
  return sections.map((section) => ({
    ...section,
    lines: section.lines.map((line) => ({
      ...line,
      chords: line.chords
        .split(/(\s+)/)
        .map((part) => (!part || /^\s+$/.test(part) ? part : transposeChord(part, shift)))
        .join(''),
      highlightChord: line.highlightChord ? transposeChord(line.highlightChord, shift) : line.highlightChord,
    })),
  }))
}
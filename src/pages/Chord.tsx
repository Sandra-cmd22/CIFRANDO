import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ChevronUp, Heart } from 'lucide-react'
import { artistPath, parseSongParams } from '../lib/routes'
import { pushRecent } from '../lib/recent'
import { isSaved, toggleSaved } from '../lib/saved'
import { getCachedChart, loadBancoChart } from '../services/chords'
import { CifraLine } from '../components/CifraLine'
import { ChordDiagram, uniqueChords, type Instrument } from '../components/ChordDiagram'
import { ChordTools } from '../components/ChordTools'
import { capoLabel, transposeChord, transposeChordLine } from '../lib/transpose'
import type { ChordChart, ChordSection } from '../types'
import { useIsDesktop } from '../hooks/useMediaQuery'
import './Chord.css'

const FONT_STEPS_DESKTOP = [
  { label: 'Pequena', size: '0.76rem' },
  { label: 'Média', size: '0.84rem' },
  { label: 'Grande', size: '0.98rem' },
  { label: 'Maior', size: '1.14rem' },
] as const

const FONT_STEPS_MOBILE = [
  { label: 'Pequena', size: '0.94rem' },
  { label: 'Média', size: '1.08rem' },
  { label: 'Grande', size: '1.22rem' },
  { label: 'Maior', size: '1.38rem' },
] as const

function defaultFontStep(desktop: boolean) {
  return desktop ? 1 : 2
}

type Mode = 'simple' | 'original'

export function Chord() {
  const { artist = '', title = '' } = useParams()
  const song = parseSongParams(artist, title)
  const [chart, setChart] = useState<ChordChart | null>(() => getCachedChart(song))
  const [mode, setMode] = useState<Mode>('simple')
  const [instrument, setInstrument] = useState<Instrument>('guitar')
  const [semitones, setSemitones] = useState(0)
  const [capo, setCapo] = useState(0)
  const isDesktop = useIsDesktop()
  const [fontStep, setFontStep] = useState(() =>
    defaultFontStep(
      typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches,
    ),
  )
  const [loading, setLoading] = useState(!chart)
  const [error, setError] = useState<string | null>(null)
  const [liked, setLiked] = useState(() => isSaved(song))
  const [textColumns, setTextColumns] = useState<1 | 2>(1)
  const [mobileToolsOpen, setMobileToolsOpen] = useState(true)
  const [diagramModal, setDiagramModal] = useState<string | null>(null)

  useEffect(() => {
    const el = document.activeElement
    if (el instanceof HTMLElement) el.blur()
  }, [song.artist, song.title])

  useEffect(() => {
    setDiagramModal(null)
    setLiked(isSaved(song))
  }, [song.artist, song.title])

  useEffect(() => {
    if (!diagramModal) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDiagramModal(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [diagramModal])

  useEffect(() => {
    let cancelled = false
    const cached = getCachedChart(song)
    setChart(cached)
    setLoading(!cached)
    setError(null)
    setSemitones(0)
    setFontStep(defaultFontStep(isDesktop))
    setCapo(cached?.capo ?? 0)

    async function load() {
      if (cached) {
        pushRecent(song)
        return
      }
      setLoading(true)
      setError(null)
      try {
        const loaded = await loadBancoChart(song)
        if (!cancelled && loaded) {
          setChart(loaded)
          setCapo(loaded.capo ?? 0)
          pushRecent(song)
        } else if (!cancelled) {
          setError('Esta música não está no seu banco de cifras.')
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
  }, [song.artist, song.title, isDesktop])

  const sections: ChordSection[] =
    chart && mode === 'simple' ? chart.simple : chart?.original ?? []

  const writtenShift = semitones + (chart?.capo ?? 0) - capo
  const displaySections = transposeSections(sections, writtenShift)
  const chordsUsed = uniqueChords(displaySections)
  const keyName = chart?.key ? transposeChord(chart.key, writtenShift) : '—'
  const fontSteps = isDesktop ? FONT_STEPS_DESKTOP : FONT_STEPS_MOBILE
  const font = fontSteps[fontStep]

  return (
    <div className="chord page chord--full">
      <aside
        className={`chord__side${
          !isDesktop && !mobileToolsOpen ? ' chord__side--collapsed' : ''
        }`}
        aria-label="Ajustes da cifra"
      >
        <ChordTools
          onRequestHide={!isDesktop ? () => setMobileToolsOpen(false) : undefined}
          instrument={instrument}
          onInstrument={setInstrument}
          mode={mode}
          onMode={setMode}
          fontLabel={font.label}
          canDecreaseFont={fontStep > 0}
          canIncreaseFont={fontStep < fontSteps.length - 1}
          onFont={(direction) => setFontStep((step) => step + direction)}
          keyName={keyName}
          onKey={(direction) => setSemitones((value) => value + direction)}
          capoLabelText={capoLabel(capo)}
          canDecreaseCapo={capo > 0}
          canIncreaseCapo={capo < 12}
          onCapo={(direction) => setCapo((value) => value + direction)}
          showTextColumns={isDesktop}
          textColumns={textColumns}
          onTextColumns={setTextColumns}
        />
      </aside>

      <div className="chord__main">
      <header className="chord__toolbar">
        <div className="chord__toolbar-actions">
          <button
            type="button"
            className={`chord__icon-btn${liked ? ' chord__icon-btn--liked' : ''}`}
            onClick={() => setLiked(toggleSaved(song))}
            aria-label={liked ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
          >
            <Heart
              size={17}
              strokeWidth={1.75}
              fill={liked ? 'currentColor' : 'none'}
            />
          </button>
        </div>
      </header>
      <div className="chord__meta">
        <Link to={artistPath(song.artist)} className="chord__artist">
          {song.artist}
        </Link>
        <h1>{song.title}</h1>
      </div>

      {chordsUsed.length > 0 && (
        <div className="chord__shapes" aria-label="Acordes">
          <div className="chord__shapes-row">
            {chordsUsed.map((name) => (
              <button
                key={name}
                type="button"
                className="chord__shape-btn"
                aria-label={`Ampliar acorde ${name}`}
                onClick={() => setDiagramModal(name)}
              >
                <ChordDiagram name={name} instrument={instrument} />
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="chord__rest">
      {loading && (
        <div className="chord__loading">
          <div className="loader" />
          <p>Carregando cifra…</p>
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
          <div
            className={
              isDesktop && textColumns === 2
                ? 'chord__body chord__body--cols-2'
                : 'chord__body'
            }
            style={{ fontSize: font.size }}
          >
            {displaySections.map((section) => {
              const tabSection =
                section.lines.some((l) => l.kind === 'tab') ||
                /tab|solo|riff|dedilhado|piano/i.test(section.label)
              return (
              <section
                key={section.label}
                className={tabSection ? 'chord__section chord__section--tab' : 'chord__section'}
              >
                <span
                  className={
                    tabSection
                      ? 'chord__section-label chord__section-label--plain'
                      : 'chord__section-label'
                  }
                >
                  [{sectionTitle(section.label)}]
                </span>
                {section.lines.map((line, i) => {
                  const next = section.lines[i + 1]
                  const tabBeforeLyrics = line.kind === 'tab' && next?.kind !== 'tab'
                  const tabClass = tabBeforeLyrics
                    ? 'chord__line chord__line--tab chord__line--tab--inline'
                    : 'chord__line chord__line--tab'
                  return (
                  <div
                    key={`${section.label}-${i}`}
                    className={line.kind === 'tab' ? tabClass : 'chord__line'}
                  >
                    {line.kind === 'tab' ? (
                      <pre className="chord__tab">{line.lyrics}</pre>
                    ) : (
                      <div className="chord__aligned">
                        {line.chords ? (
                          <CifraLine
                            text={line.chords}
                            variant="chords"
                            onChordClick={setDiagramModal}
                          />
                        ) : null}
                        {line.lyrics ? (
                          <CifraLine
                            text={line.lyrics}
                            variant="lyrics"
                            onChordClick={setDiagramModal}
                          />
                        ) : null}
                      </div>
                    )}
                  </div>
                )})}
              </section>
            )})}

            <footer className="chord__footer">
              <p>
                {chart.lyricsSource === 'banco' ? (
                  <>
                    Banco Cifrando
                    {chart.vagalumeUrl && (
                      <>
                        {' · '}
                        <a href={chart.vagalumeUrl} target="_blank" rel="noreferrer">
                          Fonte original
                        </a>
                      </>
                    )}
                  </>
                ) : (
                  <>
                    Letra: {chart.lyricsSource === 'vagalume' ? 'Vagalume' : 'Lyrics.ovh'}
                    {chart.vagalumeUrl && (
                      <>
                        {' · '}
                        <a href={chart.vagalumeUrl} target="_blank" rel="noreferrer">
                          Ver no Vagalume
                        </a>
                      </>
                    )}
                  </>
                )}
              </p>
              {chart.lyricsSource !== 'banco' && (
                <p className="chord__footer-note">
                  Cifras geradas por IA — confira o tom antes de tocar ao vivo.
                </p>
              )}
            </footer>
          </div>
        </div>
      )}

      {error && (
        <p className="chord__back-link">
          <Link to="/busca">Voltar à busca</Link>
        </p>
      )}
      </div>
      </div>

      {!isDesktop && !mobileToolsOpen && (
        <button
          type="button"
          className="chord__tools-reveal"
          aria-label="Mostrar ajustes da cifra"
          onClick={() => setMobileToolsOpen(true)}
        >
          <ChevronUp size={18} strokeWidth={1.75} />
          <span>Ajustes</span>
        </button>
      )}
      {diagramModal && (
        <div
          className="chord-diagram-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="chord-diagram-modal-title"
          onClick={() => setDiagramModal(null)}
        >
          <div
            className="chord-diagram-modal__panel"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="chord-diagram-modal__close"
              aria-label="Fechar"
              onClick={() => setDiagramModal(null)}
            >
              ×
            </button>
            <p id="chord-diagram-modal-title" className="visually-hidden">
              Acorde {diagramModal}
            </p>
            <ChordDiagram name={diagramModal} instrument={instrument} large />
          </div>
        </div>
      )}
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
  RIFF: 'Riff',
  TAB: 'Tablatura',
  PIANO: 'Piano',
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
      chords: line.chords ? transposeChordLine(line.chords, shift) : line.chords,
      highlightChord: line.highlightChord ? transposeChord(line.highlightChord, shift) : line.highlightChord,
    })),
  }))
}
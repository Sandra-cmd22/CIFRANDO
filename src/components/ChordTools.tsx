import {
  ALargeSmall,
  AudioLines,
  ChevronDown,
  Columns2,
  Grip,
  Guitar,
  ListMusic,
  Piano,
  Square,
} from 'lucide-react'
import type { Instrument } from './ChordDiagram'
import './ChordTools.css'

type Mode = 'simple' | 'original'

export function ChordTools({
  instrument,
  onInstrument,
  mode,
  onMode,
  fontLabel,
  canDecreaseFont,
  canIncreaseFont,
  onFont,
  keyName,
  onKey,
  capoLabelText,
  canDecreaseCapo,
  canIncreaseCapo,
  onCapo,
  showTextColumns = true,
  textColumns,
  onTextColumns,
  onRequestHide,
}: {
  instrument: Instrument
  onInstrument: (instrument: Instrument) => void
  mode: Mode
  onMode: (mode: Mode) => void
  fontLabel: string
  canDecreaseFont: boolean
  canIncreaseFont: boolean
  onFont: (direction: -1 | 1) => void
  keyName: string
  onKey: (direction: -1 | 1) => void
  capoLabelText: string
  canDecreaseCapo: boolean
  canIncreaseCapo: boolean
  onCapo: (direction: -1 | 1) => void
  showTextColumns?: boolean
  textColumns: 1 | 2
  onTextColumns: (cols: 1 | 2) => void
  onRequestHide?: () => void
}) {
  return (
      <div className="tools">
        {onRequestHide && (
          <div className="tools__head">
            <span className="tools__head-title">Opções</span>
            <button
              type="button"
              className="tools__hide"
              aria-label="Esconder opções"
              onClick={onRequestHide}
            >
              <ChevronDown size={18} strokeWidth={1.75} />
            </button>
          </div>
        )}
        <div className="tools__row">
          <span className="tools__label">
            <ALargeSmall size={16} strokeWidth={1.75} />
            Letra
          </span>
          <span className="tools__stepper">
            <StepButton label="Diminuir a letra" disabled={!canDecreaseFont} onClick={() => onFont(-1)} kind="minus" />
            <span className="tools__value">{fontLabel}</span>
            <StepButton label="Aumentar a letra" disabled={!canIncreaseFont} onClick={() => onFont(1)} kind="plus" />
          </span>
        </div>

        <div className="tools__row">
          <span className="tools__label">
            <AudioLines size={16} strokeWidth={1.75} />
            Tom
          </span>
          <span className="tools__stepper">
            <StepButton label="Descer o tom" onClick={() => onKey(-1)} kind="minus" />
            <span className="tools__key">{keyName}</span>
            <StepButton label="Subir o tom" onClick={() => onKey(1)} kind="plus" />
          </span>
        </div>

        <div className="tools__row">
          <span className="tools__label">
            <Grip size={16} strokeWidth={1.75} />
            Capo
          </span>
          <span className="tools__stepper">
            <StepButton label="Diminuir capotraste" disabled={!canDecreaseCapo} onClick={() => onCapo(-1)} kind="minus" />
            <span className="tools__value">{capoLabelText}</span>
            <StepButton label="Aumentar capotraste" disabled={!canIncreaseCapo} onClick={() => onCapo(1)} kind="plus" />
          </span>
        </div>

        <div className="tools__block">
          <span className="tools__label">
            <Guitar size={16} strokeWidth={1.75} />
            Instrumento
          </span>
          <div className="tools__choices" role="tablist" aria-label="Instrumento">
            <button
              type="button"
              role="tab"
              aria-selected={instrument === 'guitar'}
              className={instrument === 'guitar' ? 'active' : ''}
              onClick={() => onInstrument('guitar')}
            >
              <Guitar size={15} strokeWidth={1.75} />
              Guitarra
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={instrument === 'piano'}
              className={instrument === 'piano' ? 'active' : ''}
              onClick={() => onInstrument('piano')}
            >
              <Piano size={15} strokeWidth={1.75} />
              Piano
            </button>
          </div>
        </div>

        {showTextColumns && (
          <div className="tools__block">
            <span className="tools__label">
              <Columns2 size={16} strokeWidth={1.75} />
              Colunas
            </span>
            <div className="tools__choices" role="tablist" aria-label="Colunas da cifra">
              <button
                type="button"
                role="tab"
                aria-selected={textColumns === 1}
                className={textColumns === 1 ? 'active' : ''}
                onClick={() => onTextColumns(1)}
              >
                <Square size={15} strokeWidth={1.75} />
                1 col.
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={textColumns === 2}
                className={textColumns === 2 ? 'active' : ''}
                onClick={() => onTextColumns(2)}
              >
                <Columns2 size={15} strokeWidth={1.75} />
                2 col.
              </button>
            </div>
          </div>
        )}

        <div className="tools__block">
          <span className="tools__label">
            <ListMusic size={16} strokeWidth={1.75} />
            Versão
          </span>
          <div className="tools__choices" role="tablist" aria-label="Versão da cifra">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'simple'}
              className={mode === 'simple' ? 'active' : ''}
              onClick={() => onMode('simple')}
            >
              Simples
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'original'}
              className={mode === 'original' ? 'active' : ''}
              onClick={() => onMode('original')}
            >
              Original
            </button>
          </div>
        </div>
      </div>
  )
}

function StepButton({
  label,
  disabled,
  onClick,
  kind,
}: {
  label: string
  disabled?: boolean
  onClick: () => void
  kind: 'minus' | 'plus'
}) {
  return (
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick}>
      <span className={`tools__glyph tools__glyph--${kind}`} />
    </button>
  )
}

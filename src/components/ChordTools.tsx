import { ALargeSmall, AudioLines, Grip, Guitar, ListMusic, Piano } from 'lucide-react'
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
}) {
  return (
      <div className="tools">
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
            Capotraste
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

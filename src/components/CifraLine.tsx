import { isChordToken, lineIsOnlyChords, segmentCifraLine } from '../lib/chordTokens'

type Props = {
  text: string
  variant: 'chords' | 'lyrics'
  onChordClick?: (chord: string) => void
}

function chordNameFromSegment(text: string) {
  const token = text.trim()
  if (!token) return null
  if (isChordToken(token) || isChordToken(token.replace(/[()]/g, ''))) return token
  return null
}

export function CifraLine({ text, variant, onChordClick }: Props) {
  if (!text) return null

  const onlyChords = variant === 'chords' || lineIsOnlyChords(text)
  const className =
    variant === 'chords' || onlyChords
      ? 'chord__chords chord__chords--aligned'
      : 'chord__lyrics chord__lyrics--aligned'

  const segments = segmentCifraLine(text)

  return (
    <p className={className} data-cifra-line={variant}>
      {segments.map((seg, i) => {
        const green = onlyChords || seg.chord
        const name = green && onChordClick ? chordNameFromSegment(seg.text) : null
        if (name) {
          return (
            <button
              key={i}
              type="button"
              className="chord__note chord__note-btn"
              onClick={() => onChordClick?.(name)}
              aria-label={`Ver acorde ${name}`}
            >
              {seg.text}
            </button>
          )
        }
        return green ? (
          <span key={i} className="chord__note">
            {seg.text}
          </span>
        ) : (
          <span key={i} className="chord__lyric-bit">
            {seg.text}
          </span>
        )
      })}
    </p>
  )
}
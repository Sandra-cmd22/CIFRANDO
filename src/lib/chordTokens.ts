/** Reconhece acordes comuns do CifraClub (violão/teclado). */
export function isChordToken(token: string) {
  const t = token.trim()
  if (!t || t.length > 20) return false
  if (/^\([^)]+\)$/.test(t) && !/[A-G]/i.test(t)) return false

  const patterns = [
    /^[A-G][#b]?(?:maj|min|dim|aug|sus|add|M|maj|min)\d*(?:\/[A-G][#b]?)?$/i,
    /^[A-G][#b]?m\d*(?:\/[A-G][#b]?)?$/i,
    /^[A-G][#b]?M\d*(?:\/[A-G][#b]?)?$/,
    /^[A-G][#b]?\d+(?:\/[A-G][#b]?)?$/,
    /^[A-G][#b]?(?:maj7|min7|sus2|sus4|add9|maj9|min9|7M|7\+|º|°|ø|\+|\d+)+(?:\([^)]+\))?(?:\/[A-G][#b]?)?$/i,
    /^[A-G][#b]?(?:\d+)?(?:\([^)]+\))?(?:\/[A-G][#b]?)?$/,
    /^[A-G][#b]?$/,
  ]

  return patterns.some((re) => re.test(t))
}

const EXTRACT =
  /(?<![A-Za-z])([A-G][#b]?(?:(?:maj|min|dim|aug|sus|add|M|maj|min)\d*|m\d*|M\d*|\d+|\([^)]+\))*(?:\/[A-G][#b]?)?)/gi

export function extractChordsFromText(text: string): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const match of text.matchAll(EXTRACT)) {
    const tok = match[1]
    if (!isChordToken(tok)) continue
    const key = tok.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    out.push(tok)
  }
  return out
}

/** Mantém espaços; marca tokens que são acorde. */
export function segmentCifraLine(text: string): { text: string; chord: boolean }[] {
  if (!text) return []
  const parts: { text: string; chord: boolean }[] = []
  const re = /(\s+|[^\s]+)/g
  let match: RegExpExecArray | null
  while ((match = re.exec(text)) !== null) {
    const piece = match[1]
    if (/^\s+$/.test(piece)) {
      parts.push({ text: piece, chord: false })
      continue
    }
    const chord = isChordToken(piece.replace(/[(),]/g, '')) || isChordToken(piece)
    parts.push({ text: piece, chord })
  }
  return parts
}

export function lineIsOnlyChords(text: string) {
  const tokens = text.trim().split(/\s+/).filter(Boolean)
  return tokens.length > 0 && tokens.every((t) => isChordToken(t.replace(/[()]/g, '')) || isChordToken(t))
}
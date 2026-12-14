export interface SongRef {
  artist: string
  title: string
  vagalumeUrl?: string
  musId?: string
}

export interface SearchHit extends SongRef {
  id: string
  source?: 'vagalume' | 'lyrics.ovh'
}

export interface ChordLine {
  chords: string
  lyrics: string
  highlightChord?: string
}

export interface ChordSection {
  label: string
  lines: ChordLine[]
}

export interface ChordChart {
  artist: string
  title: string
  key?: string
  capo?: number
  lyricsSource: 'vagalume' | 'lyrics.ovh'
  vagalumeUrl?: string
  simple: ChordSection[]
  original: ChordSection[]
}

export interface LyricsResult {
  text: string
  source: 'vagalume' | 'lyrics.ovh'
  vagalumeUrl?: string
  musId?: string
}
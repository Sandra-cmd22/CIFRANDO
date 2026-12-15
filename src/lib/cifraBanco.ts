import indexJson from '../data/cifras_index.json'
import type { ChordChart, SearchHit, SongRef } from '../types'
import { parseCifraCompleta } from './cifraParser'

export interface CifraBancoItem {
  titulo: string
  artista: string
  tom: string
  url_origem?: string
  cifra_completa: string
}

type CifraIndexItem = { titulo: string; artista: string; tom: string }

const CIFRA_INDEX = indexJson as CifraIndexItem[]

let bancoPromise: Promise<CifraBancoItem[]> | null = null

export async function loadCifraBanco(): Promise<CifraBancoItem[]> {
  if (!bancoPromise) {
    bancoPromise = fetch('/cifras_banco.json')
      .then((r) => {
        if (!r.ok) throw new Error('cifras_banco.json')
        return r.json() as Promise<CifraBancoItem[]>
      })
      .catch(() => [] as CifraBancoItem[])
  }
  return bancoPromise
}

function norm(s: string) {
  return s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()
}

export async function findCifraBanco(song: SongRef): Promise<CifraBancoItem | undefined> {
  const banco = await loadCifraBanco()
  const a = norm(song.artist)
  const t = norm(song.title)
  return banco.find((item) => norm(item.artista) === a && norm(item.titulo) === t)
}

export async function searchCifraBanco(query: string): Promise<SearchHit[]> {
  const q = norm(query)
  if (q.length < 2) return []

  const banco = await loadCifraBanco()
  return banco
    .filter((item) => norm(`${item.artista} ${item.titulo}`).includes(q))
    .slice(0, 24)
    .map((item) => ({
      id: `banco-${norm(item.artista)}-${norm(item.titulo)}`,
      artist: item.artista,
      title: item.titulo,
      source: 'banco' as const,
    }))
}

export function chartFromBanco(item: CifraBancoItem, song: SongRef): ChordChart | null {
  const sections = parseCifraCompleta(item.cifra_completa)
  if (!sections.length) return null
  return {
    artist: item.artista || song.artist,
    title: item.titulo || song.title,
    key: item.tom || undefined,
    capo: 0,
    lyricsSource: 'banco',
    vagalumeUrl: item.url_origem,
    simple: sections,
    original: sections,
  }
}

export const DESTAQUES_BANCO: SongRef[] = CIFRA_INDEX.slice(0, 10).map((item) => ({
  artist: item.artista,
  title: item.titulo,
}))

export const LANCAMENTOS_BANCO: SongRef[] = CIFRA_INDEX.slice(10, 20).map((item) => ({
  artist: item.artista,
  title: item.titulo,
}))

export function listCifrasByArtist(artist: string): SearchHit[] {
  const a = norm(artist)
  return CIFRA_INDEX.filter((item) => norm(item.artista) === a).map((item) => ({
    id: `banco-${norm(item.artista)}-${norm(item.titulo)}`,
    artist: item.artista,
    title: item.titulo,
    source: 'banco' as const,
  }))
}

export function countArtistsInBanco(): Map<string, number> {
  const counts = new Map<string, number>()
  for (const item of CIFRA_INDEX) {
    const key = item.artista
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return counts
}
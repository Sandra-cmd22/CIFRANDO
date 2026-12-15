import { loadCifraBanco, type CifraBancoItem } from './cifraBanco'
import type { SearchHit } from '../types'

export type BancoCategoryId = 'pop' | 'rock' | 'alternativo' | 'classicos'

export interface BancoCategory {
  id: BancoCategoryId
  label: string
}

/** Artistas do cifras_banco.json → categoria principal */
const ARTIST_TO_CATEGORY: Record<string, BancoCategoryId> = {
  '3 Doors Down': 'rock',
  Adele: 'pop',
  'Alanis Morissette': 'alternativo',
  'Avril Lavigne': 'pop',
  'Billie Eilish': 'pop',
  'Bon Jovi': 'rock',
  'Bruno Mars': 'pop',
  'Bryan Adams': 'rock',
  'Chappell Roan': 'pop',
  Coldplay: 'rock',
  Creed: 'rock',
  'Dua Lipa': 'pop',
  'Ed Sheeran': 'pop',
  'Elton John': 'classicos',
  Evanescence: 'rock',
  'Foo Fighters': 'rock',
  'Goo Goo Dolls': 'rock',
  'Harry Styles': 'pop',
  Hoobastank: 'rock',
  Incubus: 'rock',
  'Justin Bieber': 'pop',
  'Katy Perry': 'pop',
  Keane: 'rock',
  'Lana Del Rey': 'alternativo',
  Lifehouse: 'rock',
  'Linkin Park': 'rock',
  Lorde: 'alternativo',
  MILEY: 'pop',
  Nickelback: 'rock',
  Oasis: 'rock',
  'Olivia Rodrigo': 'pop',
  Paramore: 'rock',
  'Phil Collins': 'classicos',
  Queen: 'rock',
  'R.E.M.': 'alternativo',
  Radiohead: 'alternativo',
  'Red Hot Chili Peppers': 'rock',
  'Remi Wolf': 'pop',
  Roxette: 'pop',
  'Sabrina Carpenter': 'pop',
  'Shawn Mendes': 'pop',
  'Taylor Swift': 'pop',
  'Tears For Fears': 'alternativo',
  'The Calling': 'rock',
  'The Cranberries': 'alternativo',
  'The Fray': 'rock',
  'The Police': 'rock',
  U2: 'rock',
  'a-ha': 'classicos',
}

export const BANCO_CATEGORIES: BancoCategory[] = [
  { id: 'pop', label: 'Pop' },
  { id: 'rock', label: 'Rock' },
  { id: 'alternativo', label: 'Alternativo' },
  { id: 'classicos', label: 'Clássicos' },
]

export function categoryForItem(item: CifraBancoItem): BancoCategoryId {
  return ARTIST_TO_CATEGORY[item.artista] ?? 'rock'
}

function toHit(item: CifraBancoItem): SearchHit {
  return {
    id: `banco-${item.artista}-${item.titulo}`,
    artist: item.artista,
    title: item.titulo,
    source: 'banco',
  }
}

export async function listBancoByCategory(catId: BancoCategoryId): Promise<SearchHit[]> {
  const banco = await loadCifraBanco()
  return banco.filter((item) => categoryForItem(item) === catId).map(toHit)
}

export async function categoriesWithCounts(): Promise<(BancoCategory & { count: number })[]> {
  const banco = await loadCifraBanco()
  const counts: Record<BancoCategoryId, number> = {
    pop: 0,
    rock: 0,
    alternativo: 0,
    classicos: 0,
  }
  for (const item of banco) {
    counts[categoryForItem(item)] += 1
  }
  return BANCO_CATEGORIES.map((cat) => ({
    ...cat,
    count: counts[cat.id],
  })).filter((c) => c.count > 0)
}

export function getCategoryLabel(id: string): string | undefined {
  return BANCO_CATEGORIES.find((c) => c.id === id)?.label
}

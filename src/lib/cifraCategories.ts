import artistCategories from '../data/artist_categories.json'
import { loadCifraBanco, type CifraBancoItem } from './cifraBanco'
import type { SearchHit } from '../types'

export type BancoCategoryId =
  | 'pop'
  | 'rock'
  | 'alternativo'
  | 'classicos'
  | 'metal'
  | 'mpb'
  | 'samba'
  | 'pagode'
  | 'forro'
  | 'sertanejo'
  | 'axe'
  | 'gospel'

export interface BancoCategory {
  id: BancoCategoryId
  label: string
}

/** Overrides manuais (prioridade sobre artist_categories.json). */
const ARTIST_OVERRIDES: Partial<Record<string, BancoCategoryId>> = {
  'Linkin Park': 'metal',
  Beyoncé: 'pop',
  Anitta: 'pop',
}

const ARTIST_TO_CATEGORY = artistCategories as Record<string, BancoCategoryId>

export const BANCO_CATEGORIES: BancoCategory[] = [
  { id: 'pop', label: 'Pop' },
  { id: 'rock', label: 'Rock' },
  { id: 'sertanejo', label: 'Sertanejo' },
  { id: 'forro', label: 'Forró' },
  { id: 'pagode', label: 'Pagode' },
  { id: 'samba', label: 'Samba' },
  { id: 'mpb', label: 'MPB' },
  { id: 'axe', label: 'Axé' },
  { id: 'metal', label: 'Metal' },
  { id: 'alternativo', label: 'Alternativo' },
  { id: 'gospel', label: 'Gospel' },
  { id: 'classicos', label: 'Clássicos' },
]

const CATEGORY_ID_SET = new Set<string>(BANCO_CATEGORIES.map((c) => c.id))

export function isBancoCategoryId(id: string): id is BancoCategoryId {
  return CATEGORY_ID_SET.has(id)
}

export function categoryForItem(item: CifraBancoItem): BancoCategoryId {
  const mapped =
    ARTIST_OVERRIDES[item.artista] ?? ARTIST_TO_CATEGORY[item.artista] ?? ('rock' as const)
  if (CATEGORY_ID_SET.has(mapped)) return mapped as BancoCategoryId
  return 'rock'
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
  const counts = Object.fromEntries(
    BANCO_CATEGORIES.map((c) => [c.id, 0]),
  ) as Record<BancoCategoryId, number>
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
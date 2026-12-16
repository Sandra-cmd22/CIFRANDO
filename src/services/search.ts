import {
  getCategoryLabel,
  isBancoCategoryId,
  listBancoByCategory,
  type BancoCategoryId,
} from '../lib/cifraCategories'
import { searchCifraBanco } from '../lib/cifraBanco'
import type { SearchHit } from '../types'

export { isBancoCategoryId }

/** Busca apenas no banco local (cifras_banco.json). */
export async function searchAll(query: string): Promise<SearchHit[]> {
  const trimmed = query.trim()
  if (trimmed.length < 2) return []
  return searchCifraBanco(trimmed)
}

export async function searchByCategory(catId: BancoCategoryId): Promise<SearchHit[]> {
  return listBancoByCategory(catId)
}

export { getCategoryLabel }

export const searchSongs = searchAll
export const mergeSearchHits = (lists: SearchHit[][]) => lists.flat()
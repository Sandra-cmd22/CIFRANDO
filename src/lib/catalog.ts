import { BANCO_CATEGORIES, type BancoCategoryId } from './cifraCategories'

export interface Category {
  id: BancoCategoryId
  label: string
}

/** Categorias alinhadas ao banco local (cifras_banco.json). */
export const CATEGORIES: Category[] = BANCO_CATEGORIES.map((c) => ({
  id: c.id,
  label: c.label,
}))
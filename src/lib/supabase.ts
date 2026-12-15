import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const supabaseConfigured = Boolean(url && key)

export const supabase = supabaseConfigured
  ? createClient(url!, key!, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null

export interface CifraCacheRow {
  id: string
  musica_id: string | null
  titulo: string
  artista: string
  tom: string | null
  acordes_unicos: string[] | null
  cifra_chordpro: string
}
import type { SongRef } from '../types'

export interface Category {
  id: string
  label: string
  query: string
}

export const CATEGORIES: Category[] = [
  { id: 'rock', label: 'Rock', query: 'rock nacional' },
  { id: 'mpb', label: 'MPB', query: 'mpb' },
  { id: 'pop', label: 'Pop', query: 'pop' },
  { id: 'sertanejo', label: 'Sertanejo', query: 'sertanejo' },
  { id: 'gospel', label: 'Gospel', query: 'gospel' },
  { id: 'forro', label: 'Forró', query: 'forró' },
  { id: 'pagode', label: 'Pagode', query: 'pagode' },
  { id: 'samba', label: 'Samba', query: 'samba' },
  { id: 'funk', label: 'Funk', query: 'funk' },
  { id: 'axe', label: 'Axé', query: 'axé' },
  { id: 'reggae', label: 'Reggae', query: 'reggae' },
  { id: 'indie', label: 'Indie', query: 'indie' },
  { id: 'eletronica', label: 'Eletrônica', query: 'eletrônica' },
  { id: 'jazz', label: 'Jazz', query: 'jazz' },
  { id: 'country', label: 'Country', query: 'country' },
  { id: 'internacional', label: 'Internacional', query: 'internacional' },
]

/** Cifras mais procuradas — curadoria fixa na home */
export const MOST_ACCESSED: SongRef[] = [
  { artist: 'Chitãozinho & Xororó', title: 'Evidências' },
  { artist: 'Legião Urbana', title: 'Tempo Perdido' },
  { artist: 'Skank', title: 'Anna Júlia' },
  { artist: 'Charlie Brown Jr.', title: 'Só os Loucos Sabem' },
  { artist: 'Coldplay', title: 'Viva La Vida' },
  { artist: 'O Rappa', title: 'Pescador de Ilusões' },
  { artist: 'Oasis', title: 'Wonderwall' },
  { artist: 'Green Day', title: 'Boulevard of Broken Dreams' },
  { artist: 'Jorge & Mateus', title: 'Amo Noite e Dia' },
  { artist: 'Capital Inicial', title: 'Primeiro Erro' },
]

export const RECENT_RELEASES: SongRef[] = [
  { artist: 'Ana Castela', title: 'Boia' },
  { artist: 'Henrique e Juliano', title: 'Céu Particular' },
  { artist: 'Matuê', title: 'Conexões de Máfia' },
  { artist: 'Simone Mendes', title: 'Erro Gostoso' },
  { artist: 'Luan Santana', title: 'Meio Termo' },
  { artist: 'Anitta', title: 'Funk Rave' },
  { artist: 'Zé Neto e Cristiano', title: 'Oi, sumido' },
  { artist: 'Bruno Mars', title: 'Die With A Smile' },
  { artist: 'The Weeknd', title: 'Dancing In The Flames' },
]
create table chordonomicon_raw (
  id text primary key,
  artist text not null,
  title text not null,
  chords text not null
);

create table cifras_cache (
  id uuid default gen_random_uuid() primary key,
  musica_id text references chordonomicon_raw(id) unique,
  titulo text not null,
  artista text not null,
  tom text,
  acordes_unicos text[],
  cifra_chordpro text not null,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Leitura pública das cifras no app (chave publishable)
alter table cifras_cache enable row level security;

create policy "cifras_cache_leitura_publica"
  on cifras_cache
  for select
  to anon, authenticated
  using (true);

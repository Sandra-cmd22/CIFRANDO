"""
Limpa chordonomicon_raw + cifras_cache e importa src/data/cifras_banco.json.
"""

from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path

from dotenv import load_dotenv

from importar_chordonomicon import supabase

load_dotenv()

ARQUIVO = Path(__file__).resolve().parent / "src" / "data" / "cifras_banco.json"
TAMANHO_LOTE = 100

CHORD_RE = re.compile(
    r"(?<![A-Za-z])"
    r"[A-G][#b]?(?:"
    r"maj|min|m|M|dim|aug|sus\d*|add\d*|maj\d*|min\d*|M\d*|"
    r"º|°|ø|\+|5|7|9|11|13"
    r")?"
    r"(?:/[A-G][#b]?)?\d*",
    re.IGNORECASE,
)


def slug(text: str) -> str:
    norm = unicodedata.normalize("NFKD", text)
    ascii_only = norm.encode("ascii", "ignore").decode("ascii")
    s = re.sub(r"[^a-z0-9]+", "-", ascii_only.lower()).strip("-")
    return s[:72] or "musica"


def musica_id(artista: str, titulo: str) -> str:
    return f"{slug(artista)}--{slug(titulo)}"


def extrair_acordes(texto: str) -> list[str]:
    vistos: set[str] = set()
    unicos: list[str] = []
    for m in CHORD_RE.finditer(texto):
        tok = m.group(0)
        if len(tok) < 1:
            continue
        k = tok.upper()
        if k in vistos:
            continue
        vistos.add(k)
        unicos.append(tok)
    return unicos[:48]


def limpar_banco() -> None:
    print("Limpando cifras_cache…")
    while True:
        chunk = supabase.table("cifras_cache").select("id").limit(500).execute()
        if not chunk.data:
            break
        ids = [row["id"] for row in chunk.data]
        supabase.table("cifras_cache").delete().in_("id", ids).execute()
        print(f"  removidas {len(ids)} linhas de cifras_cache…")

    print("Limpando chordonomicon_raw…")
    while True:
        chunk = supabase.table("chordonomicon_raw").select("id").limit(500).execute()
        if not chunk.data:
            break
        ids = [row["id"] for row in chunk.data]
        supabase.table("chordonomicon_raw").delete().in_("id", ids).execute()
        print(f"  removidas {len(ids)} linhas de chordonomicon_raw…")


def importar() -> None:
    if not ARQUIVO.is_file():
        raise SystemExit(f"Arquivo não encontrado: {ARQUIVO}")

    with ARQUIVO.open(encoding="utf-8") as f:
        cifras = json.load(f)

    if not isinstance(cifras, list):
        raise SystemExit("JSON inválido: esperado array")

    print(f"Importando {len(cifras)} cifras…")
    limpar_banco()

    raw_lote: list[dict] = []
    cache_lote: list[dict] = []
    ids_usados: dict[str, int] = {}

    def unique_id(artista: str, titulo: str) -> str:
        base = musica_id(artista, titulo)
        if base not in ids_usados:
            ids_usados[base] = 1
            return base
        ids_usados[base] += 1
        return f"{base}-{ids_usados[base]}"

    for item in cifras:
        titulo = str(item.get("titulo", "")).strip()
        artista = str(item.get("artista", "")).strip()
        cifra = str(item.get("cifra_completa", "")).strip()
        tom = str(item.get("tom", "")).strip() or None
        if not titulo or not artista or not cifra:
            continue

        mid = unique_id(artista, titulo)
        acordes = extrair_acordes(cifra)
        progressao = " ".join(acordes) if acordes else titulo

        raw_lote.append(
            {
                "id": mid,
                "artist": artista,
                "title": titulo,
                "chords": progressao,
            }
        )
        cache_lote.append(
            {
                "musica_id": mid,
                "titulo": titulo,
                "artista": artista,
                "tom": tom,
                "acordes_unicos": acordes,
                "cifra_chordpro": cifra,
            }
        )

        if len(cache_lote) >= TAMANHO_LOTE:
            _enviar_lotes(raw_lote, cache_lote)
            raw_lote, cache_lote = [], []

    if cache_lote:
        _enviar_lotes(raw_lote, cache_lote)

    print(f"Concluído: {len(cifras)} cifras no Supabase.")


def _enviar_lotes(raw_lote: list[dict], cache_lote: list[dict]) -> None:
    raw_map = {row["id"]: row for row in raw_lote}
    cache_map = {row["musica_id"]: row for row in cache_lote}
    raw_dedup = list(raw_map.values())
    cache_dedup = list(cache_map.values())
    supabase.table("chordonomicon_raw").upsert(raw_dedup, on_conflict="id").execute()
    supabase.table("cifras_cache").upsert(cache_dedup, on_conflict="musica_id").execute()
    print(f"  salvas {len(cache_lote)}…")


if __name__ == "__main__":
    importar()
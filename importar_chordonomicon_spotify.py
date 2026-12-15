"""
Importa chordonomicon_v2.csv para Supabase com título e artista vindos do Spotify.

Usa a Web API (lotes de 50) quando a conta do app tem Spotify Premium.
Se a API retornar 403 (exige Premium), usa a página pública open.spotify.com/track.

(opcional: limpar dados antigos no Supabase SQL Editor:
  truncate table chordonomicon_raw cascade;)
"""

from __future__ import annotations

import html
import os
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

import pandas as pd
import requests
from dotenv import load_dotenv
from supabase import Client, create_client

load_dotenv()

ARQUIVO_CSV = "chordonomicon_v2.csv"
TAMANHO_LOTE_SPOTIFY = 50
TAMANHO_LOTE_SUPABASE = 500
WORKERS_OEMBED = 1
OEMBED_URL = "https://open.spotify.com/oembed"
OEMBED_INTERVALO_S = 1.1
SPOTIFY_TOKEN_URL = "https://accounts.spotify.com/api/token"
SPOTIFY_TRACKS_URL = "https://api.spotify.com/v1/tracks"
USER_AGENT = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
)
_oembed_ultima_chamada = 0.0
_oembed_lock = threading.Lock()


def _env(name: str) -> str:
    value = os.environ.get(name)
    if not value:
        raise RuntimeError(f"Defina {name} no arquivo .env")
    return value


def _supabase_key() -> str:
    key = os.environ.get("SUPABASE_SECRET_KEY") or os.environ.get("SUPABASE_KEY")
    if not key:
        raise RuntimeError("Defina SUPABASE_SECRET_KEY (ou SUPABASE_KEY) no arquivo .env")
    return key


supabase: Client = create_client(_env("SUPABASE_URL"), _supabase_key())


def _credenciais_spotify() -> tuple[str, str] | None:
    cid = os.environ.get("SPOTIFY_CLIENT_ID")
    sec = os.environ.get("SPOTIFY_CLIENT_SECRET")
    if cid and sec:
        return cid, sec
    return None


def obter_token_spotify() -> str:
    creds = _credenciais_spotify()
    if not creds:
        raise RuntimeError("Defina SPOTIFY_CLIENT_ID e SPOTIFY_CLIENT_SECRET no .env")
    cid, sec = creds
    resp = requests.post(
        SPOTIFY_TOKEN_URL,
        data={"grant_type": "client_credentials"},
        auth=(cid, sec),
        timeout=30,
    )
    resp.raise_for_status()
    return resp.json()["access_token"]


def web_api_permitida(token: str) -> bool:
    probe = requests.get(
        f"{SPOTIFY_TRACKS_URL}/2ffJZ2r8HxI5DHcmf3BO6c",
        headers={"Authorization": f"Bearer {token}"},
        timeout=30,
    )
    if probe.status_code == 200:
        return True
    if probe.status_code == 403 and "premium" in probe.text.lower():
        return False
    if probe.status_code == 403:
        print(f"Aviso: Web API recusada ({probe.text[:120]}) — usando páginas públicas.")
        return False
    probe.raise_for_status()
    return False


def buscar_tracks_api(ids: list[str], token: str) -> tuple[dict[str, dict], str]:
    """Consulta até 50 IDs; retorna mapa id -> track e token (renovado se 401)."""
    headers = {"Authorization": f"Bearer {token}"}
    params = {"ids": ",".join(ids)}
    for tentativa in range(5):
        r = requests.get(SPOTIFY_TRACKS_URL, headers=headers, params=params, timeout=30)
        if r.status_code == 401:
            token = obter_token_spotify()
            headers["Authorization"] = f"Bearer {token}"
            continue
        if r.status_code == 429:
            espera = int(r.headers.get("Retry-After", 5))
            time.sleep(espera)
            continue
        if r.status_code == 403:
            raise requests.HTTPError("Web API sem permissão (Premium?)", response=r)
        r.raise_for_status()
        tracks = r.json().get("tracks", [])
        mapa = {t["id"]: t for t in tracks if t}
        return mapa, token
    raise RuntimeError(f"Spotify: falha ao buscar tracks após várias tentativas (ids={ids[:3]}…)")


def _oembed_titulo(url_spotify: str) -> str | None:
    global _oembed_ultima_chamada
    for tentativa in range(8):
        with _oembed_lock:
            agora = time.monotonic()
            espera = OEMBED_INTERVALO_S - (agora - _oembed_ultima_chamada)
            if espera > 0:
                time.sleep(espera)
            _oembed_ultima_chamada = time.monotonic()
            r = requests.get(
                OEMBED_URL,
                params={"url": url_spotify},
                headers={"User-Agent": USER_AGENT},
                timeout=30,
            )
        if r.status_code == 429:
            time.sleep(min(120, int(r.headers.get("Retry-After", 10)) * (tentativa + 1)))
            continue
        if not r.ok:
            return None
        try:
            payload = r.json()
        except requests.JSONDecodeError:
            return None
        title = payload.get("title")
        if title:
            return html.unescape(str(title).strip())
        return None
    return None


def metadados_via_oembed(song_id: str, artist_id: str | None) -> tuple[str, str] | None:
    title = _oembed_titulo(f"https://open.spotify.com/track/{song_id}")
    if not title:
        return None
    if artist_id and _spotify_id_valido(artist_id):
        artist = _oembed_titulo(f"https://open.spotify.com/artist/{str(artist_id).strip()}")
        if artist:
            return title, artist
    return None


def _spotify_id_valido(val) -> bool:
    if val is None or (isinstance(val, float) and pd.isna(val)):
        return False
    s = str(val).strip()
    return len(s) > 0 and s.lower() != "nan"


def _carregar_linhas(csv_path: Path, limite: int) -> pd.DataFrame:
    """Lê só colunas necessárias em blocos (CSV ~250MB)."""
    usecols = ["id", "chords", "spotify_song_id", "spotify_artist_id"]
    partes: list[pd.DataFrame] = []
    total_validas = 0
    for chunk in pd.read_csv(
        csv_path,
        usecols=usecols,
        chunksize=8000,
        low_memory=False,
    ):
        chunk = chunk[chunk["chords"].notna()]
        chunk = chunk[chunk["spotify_song_id"].map(_spotify_id_valido)]
        if chunk.empty:
            continue
        partes.append(chunk)
        total_validas += len(chunk)
        if total_validas >= limite:
            break
    if not partes:
        return pd.DataFrame(columns=usecols)
    return pd.concat(partes, ignore_index=True).head(limite)


def importar_com_nomes(limite: int = 2000) -> None:
    csv_path = Path(ARQUIVO_CSV)
    if not csv_path.is_file():
        csv_path = Path(__file__).resolve().parent / ARQUIVO_CSV
    if not csv_path.is_file():
        print(f"Arquivo não encontrado: {ARQUIVO_CSV}")
        raise SystemExit(1)

    print(f"Lendo {csv_path.name} (streaming)…", flush=True)
    df = _carregar_linhas(csv_path, limite)

    if df.empty:
        print("Nenhuma linha com chords e spotify_song_id válidos.")
        raise SystemExit(1)

    linhas = df.to_dict("records")
    registros_prontos: list[dict[str, str]] = []

    usar_api = False
    token = ""
    creds = _credenciais_spotify()
    if creds:
        token = obter_token_spotify()
        usar_api = web_api_permitida(token)
        if usar_api:
            print(f"Web API do Spotify OK — resolvendo {len(linhas)} músicas em lotes…")
        else:
            print(
                "Web API bloqueada (Spotify exige Premium na conta dona do app). "
                f"Resolvendo {len(linhas)} músicas via oEmbed (sem Premium; ~2 req/música)…"
            )
    else:
        print(f"Sem credenciais Spotify — resolvendo {len(linhas)} músicas via oEmbed…")

    if usar_api:
        for i in range(0, len(linhas), TAMANHO_LOTE_SPOTIFY):
            bloco = linhas[i : i + TAMANHO_LOTE_SPOTIFY]
            ids_spotify = [str(item["spotify_song_id"]).strip() for item in bloco]
            try:
                mapa_tracks, token = buscar_tracks_api(ids_spotify, token)
            except requests.HTTPError:
                usar_api = False
                print("Web API falhou no meio do processo — alternando para páginas públicas…")
                break

            for item in bloco:
                sid = str(item["spotify_song_id"]).strip()
                track = mapa_tracks.get(sid)
                if not track or not track.get("artists"):
                    continue
                registros_prontos.append(
                    {
                        "id": str(item["id"]),
                        "artist": track["artists"][0]["name"],
                        "title": track["name"],
                        "chords": str(item["chords"]),
                    }
                )

            print(f"API: {min(i + TAMANHO_LOTE_SPOTIFY, len(linhas))} de {len(linhas)} linhas…")
            time.sleep(0.2)

    if not usar_api:
        ids_feitos = {r["id"] for r in registros_prontos}
        pendentes = [row for row in linhas if str(row["id"]) not in ids_feitos]

        def _registro_de_linha(item: dict) -> dict[str, str] | None:
            sid = str(item["spotify_song_id"]).strip()
            aid = item.get("spotify_artist_id")
            meta = metadados_via_oembed(sid, aid)
            if not meta:
                return None
            title, artist = meta
            return {
                "id": str(item["id"]),
                "artist": artist,
                "title": title,
                "chords": str(item["chords"]),
            }

        total_p = len(pendentes)
        with ThreadPoolExecutor(max_workers=WORKERS_OEMBED) as pool:
            futures = [pool.submit(_registro_de_linha, item) for item in pendentes]
            for n, fut in enumerate(as_completed(futures), start=1):
                rec = fut.result()
                if rec:
                    registros_prontos.append(rec)
                if n % 100 == 0 or n == total_p:
                    print(f"Páginas: {n} de {total_p} linhas…", flush=True)

    if not registros_prontos:
        print("Nenhum registro com metadados do Spotify; verifique os IDs no CSV.")
        raise SystemExit(1)

    print(f"Enviando {len(registros_prontos)} músicas ao Supabase...")
    for j in range(0, len(registros_prontos), TAMANHO_LOTE_SUPABASE):
        lote = registros_prontos[j : j + TAMANHO_LOTE_SUPABASE]
        supabase.table("chordonomicon_raw").upsert(lote, on_conflict="id").execute()
        print(
            f"Salvas {min(j + TAMANHO_LOTE_SUPABASE, len(registros_prontos))} de {len(registros_prontos)}…",
            flush=True,
        )

    print(f"Concluído! {len(registros_prontos)} músicas com nome e artista reais.", flush=True)


if __name__ == "__main__":
    try:
        limite = int(sys.argv[1]) if len(sys.argv) > 1 else 2000
        importar_com_nomes(limite=limite)
    except RuntimeError as err:
        print(f"Erro: {err}")
        raise SystemExit(1) from err
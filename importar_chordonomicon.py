import os
import sys
from pathlib import Path

import pandas as pd
from dotenv import load_dotenv
from supabase import Client, create_client

load_dotenv()

ARQUIVO_CSV = "chordonomicon_v2.csv"  # Nome exato do CSV baixado do GitHub
LIMITE_MUSICAS = 10_000
TAMANHO_LOTE = 500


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


def main() -> None:
    csv_path = Path(ARQUIVO_CSV)
    if not csv_path.is_file():
        csv_path = Path(__file__).resolve().parent / ARQUIVO_CSV
    if not csv_path.is_file():
        print(f"Arquivo não encontrado: {ARQUIVO_CSV}")
        print("Coloque o CSV na pasta Cifrando ou ajuste ARQUIVO_CSV no script.")
        raise SystemExit(1)

    print(f"Lendo arquivo do Chordonomicon ({csv_path.name})...")
    df = pd.read_csv(csv_path, nrows=LIMITE_MUSICAS)

    if "chords" not in df.columns:
        print(f"Coluna 'chords' não encontrada. Colunas disponíveis: {list(df.columns)}")
        raise SystemExit(1)

    df = df.dropna(subset=["chords"])
    registros = []

    for idx, row in df.iterrows():
        registros.append(
            {
                "id": str(row.get("id", idx)),
                "artist": str(row.get("artist_name", row.get("artist", "Desconhecido"))),
                "title": str(row.get("song_name", row.get("title", f"Música {idx}"))),
                "chords": str(row["chords"]),
            }
        )

    if not registros:
        print("Nenhum registro válido para importar.")
        raise SystemExit(1)

    print(f"Enviando {len(registros)} músicas para o Supabase em lotes...")
    for i in range(0, len(registros), TAMANHO_LOTE):
        lote = registros[i : i + TAMANHO_LOTE]
        supabase.table("chordonomicon_raw").upsert(lote, on_conflict="id").execute()
        print(f"Importadas {min(i + TAMANHO_LOTE, len(registros))} de {len(registros)}...")

    print("Importação concluída com sucesso!")


if __name__ == "__main__":
    try:
        main()
    except RuntimeError as err:
        print(f"Erro: {err}")
        raise SystemExit(1) from err
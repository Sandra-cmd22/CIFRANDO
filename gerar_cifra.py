import os
import json
from google import genai
from google.genai import types
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

def _env(name: str) -> str:
    value = os.environ.get(name)
    if not value:
        raise RuntimeError(f"Defina {name} no arquivo .env")
    return value


supabase: Client = create_client(_env("SUPABASE_URL"), _env("SUPABASE_KEY"))
ai_client = genai.Client(api_key=_env("GEMINI_API_KEY"))


def gerar_e_salvar_cifra(musica_id: str, titulo: str, artista: str, letra: str):
    cache = supabase.table("cifras_cache").select("*").eq("musica_id", musica_id).execute()
    if cache.data:
        print("Cifra encontrada no cache!")
        return cache.data[0]

    raw = supabase.table("chordonomicon_raw").select("chords").eq("id", musica_id).execute()
    if not raw.data:
        raise ValueError("Progressão não encontrada na tabela chordonomicon_raw.")

    progressao = raw.data[0]["chords"]

    prompt = f"""
    Você é um especialista em transcrição musical, harmonia e formatação de cifras no padrão ChordPro.
    Sua tarefa é cruzar a PROGRESSÃO DE ACORDES (Chordonomicon) com a LETRA DA MÚSICA abaixo, posicionando cada acorde entre colchetes imediatamente antes da sílaba onde ocorre a mudança harmônica.

    ### DADOS DE ENTRADA:
    - Música: {titulo}
    - Artista: {artista}
    - Progressão Harmônica: {progressao}
    - Letra da Música:
    {letra}

    ### REGRAS:
    1. Use o padrão ChordPro: `[C]Quando a noite ca[G]ir...`
    2. Respeite os acordes da progressão fornecida para cada seção.
    3. Use notação internacional padrão compatível com chords-db (ex: C#m, Bb, G7, Cmaj7).
    4. Retorne APENAS um JSON válido com esta estrutura exata:
    {{
      "titulo": "{titulo}",
      "artista": "{artista}",
      "tom": "Tom principal deduzido",
      "acordes_unicos": ["Lista", "de", "acordes", "unicos"],
      "cifra_chordpro": "Texto completo da cifra com \\n e tags [Intro], [Verso], [Refrão]"
    }}
    """

    response = ai_client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            temperature=0.2,
        ),
    )

    dados_cifra = json.loads(response.text)

    registro = {
        "musica_id": musica_id,
        "titulo": dados_cifra["titulo"],
        "artista": dados_cifra["artista"],
        "tom": dados_cifra["tom"],
        "acordes_unicos": dados_cifra["acordes_unicos"],
        "cifra_chordpro": dados_cifra["cifra_chordpro"],
    }

    resultado = supabase.table("cifras_cache").insert(registro).execute()
    print("Cifra gerada pela IA e salva no Supabase com sucesso!")
    return resultado.data[0]


if __name__ == "__main__":
    letra_exemplo = """Quando a noite cair
    E o som parar
    Eu vou lembrar de você"""

    cifra_pronta = gerar_e_salvar_cifra(
        musica_id="12345",
        titulo="Música Exemplo",
        artista="Banda Exemplo",
        letra=letra_exemplo,
    )
    print(cifra_pronta["cifra_chordpro"])

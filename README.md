# Cifrando

PWA responsivo de cifras com visual escuro e detalhes em verde, inspirado em apps de música modernos.

## Telas

- **Home** — destaque, filtros e grade de músicas
- **Busca** — Vagalume (artista/música e trecho de letra)
- **Cifra** — letra + cifras geradas pelo **Gemini Flash**

Sem login nem perfil.

## APIs

| Fonte | Uso |
|--------|-----|
| [Vagalume](https://api.vagalume.com.br/) | Busca e letras (recomendado: chave de API) |
| [Lyrics.ovh](https://lyrics.ovh/) | Fallback de letras |
| Google Gemini (`gemini-2.0-flash`) | Geração de cifras a partir da letra |

## Configuração

Crie um arquivo `.env` na raiz do projeto:

```env
VITE_VAGALUME_API_KEY=sua_chave_vagalume
VITE_GEMINI_API_KEY=sua_chave_gemini
```

- **Vagalume:** [credenciais da API](https://auth.vagalume.com.br/settings/api/)
- **Gemini:** [Google AI Studio](https://aistudio.google.com/apikey)

Sem a chave do Gemini, a tela de cifra não gera acordes. Sem a chave do Vagalume, ainda é possível buscar e usar Lyrics.ovh quando disponível.

## Desenvolvimento

```bash
npm install
npm run dev
```

## Build / PWA

```bash
npm run build
npm run preview
```

O `vite-plugin-pwa` registra service worker e manifest para instalação no celular.

## Créditos

Ao exibir letras do Vagalume, o app inclui link para a página oficial, conforme os termos da API.
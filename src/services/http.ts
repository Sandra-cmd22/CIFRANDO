export async function fetchJson<T>(url: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(url, init)
    if (!res.ok) return null
    const type = res.headers.get('content-type') ?? ''
    if (!type.includes('application/json') && !type.includes('text/json')) {
      return null
    }
    return (await res.json()) as T
  } catch {
    return null
  }
}

/** Base do Vagalume: proxy no dev evita CORS; em produção usa o host direto. */
export function vagalumeUrl(path: string) {
  const clean = path.startsWith('/') ? path : `/${path}`
  if (import.meta.env.DEV) {
    return `/api/vagalume${clean}`
  }
  return `https://api.vagalume.com.br${clean}`
}
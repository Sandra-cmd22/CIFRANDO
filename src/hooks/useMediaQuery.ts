import { useEffect, useState } from 'react'

/** Largura mínima tratada como layout web (header, sem navbar inferior). */
export const DESKTOP_BREAKPOINT = '(min-width: 768px)'

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia(query).matches
  })

  useEffect(() => {
    const mq = window.matchMedia(query)
    const onChange = () => setMatches(mq.matches)
    onChange()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [query])

  return matches
}

export function useIsDesktop() {
  return useMediaQuery(DESKTOP_BREAKPOINT)
}
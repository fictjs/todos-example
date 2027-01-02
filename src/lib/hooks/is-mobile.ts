const MOBILE_MEDIA_QUERY = '(max-width: 767px)'

export function isMobile(mediaQuery = MOBILE_MEDIA_QUERY): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }

  return window.matchMedia(mediaQuery).matches
}

export function subscribeIsMobile(
  callback: (matches: boolean) => void,
  mediaQuery = MOBILE_MEDIA_QUERY,
): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    callback(false)
    return () => {}
  }

  const mql = window.matchMedia(mediaQuery)
  const listener = (event: MediaQueryListEvent) => callback(event.matches)

  callback(mql.matches)
  mql.addEventListener('change', listener)

  return () => {
    mql.removeEventListener('change', listener)
  }
}

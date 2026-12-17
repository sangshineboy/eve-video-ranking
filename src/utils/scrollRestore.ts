import { useEffect, useLayoutEffect, useRef } from 'react'

const STORAGE_PREFIX = 'eve-scroll-pos:'

function currentKey() {
  return `${STORAGE_PREFIX}${window.location.pathname}${window.location.search}`
}

function getNavigationType(): string {
  try {
    const entry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    return entry?.type ?? 'navigate'
  } catch {
    return 'navigate'
  }
}

export function useScrollRestoration() {
  const navType = getNavigationType()
  const shouldRestore = navType === 'reload' || navType === 'back_forward'
  const restoredRef = useRef(!shouldRestore)

  useLayoutEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }

    const key = currentKey()
    if (!shouldRestore) {
      try {
        window.sessionStorage.removeItem(key)
      } catch {
        // Storage may be unavailable; keep default behavior.
      }
      restoredRef.current = true
      return
    }

    let saved = Number.NaN
    try {
      saved = Number(window.sessionStorage.getItem(key))
    } catch {
      // Storage may be unavailable; keep default behavior.
    }

    if (Number.isFinite(saved) && saved > 0) {
      const root = document.documentElement
      const previous = root.style.scrollBehavior
      root.style.scrollBehavior = 'auto'
      window.scrollTo(0, saved)
      root.style.scrollBehavior = previous
    }
    restoredRef.current = true
  }, [shouldRestore])

  useEffect(() => {
    const save = () => {
      if (!restoredRef.current) return
      try {
        window.sessionStorage.setItem(currentKey(), String(window.scrollY))
      } catch {
        // Ignore storage failures.
      }
    }

    window.addEventListener('scroll', save, { passive: true })
    window.addEventListener('pagehide', save)
    return () => {
      window.removeEventListener('scroll', save)
      window.removeEventListener('pagehide', save)
      save()
    }
  }, [])
}

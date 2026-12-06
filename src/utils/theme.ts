import type { ThemeMode } from '../types/ranking'

const COOKIE_NAME = 'eve_theme'
const LEGACY_STORAGE_KEY = 'eve-ranking-theme-v2'
const COOKIE_MAX_AGE = 31536000 // 1 year
const SHARED_DOMAIN_RE = /(^|\.)(xn--eve-0i3e503eduh\.top|eve梗指南\.top)$/i

function parseTheme(raw: string | null | undefined): ThemeMode | null {
  if (!raw) return null
  const normalized = raw.trim().replace(/^"+|"+$/g, '')
  if (normalized === 'dark' || normalized === 'light') return normalized
  return null
}

function readCookieTheme(): ThemeMode | null {
  try {
    const match = document.cookie.match(/(?:^|;\s*)eve_theme=(dark|light)(?:;|$)/)
    return parseTheme(match?.[1])
  } catch {
    return null
  }
}

export function readSyncedTheme(): ThemeMode {
  const fromCookie = readCookieTheme()
  if (fromCookie) return fromCookie
  try {
    const fromStorage = parseTheme(window.localStorage.getItem(LEGACY_STORAGE_KEY))
    if (fromStorage) return fromStorage
  } catch {
    // ignore storage errors
  }
  return 'light'
}

export function writeSyncedTheme(theme: ThemeMode): void {
  try {
    const host = window.location.hostname
    const domainPart = SHARED_DOMAIN_RE.test(host)
      ? '; domain=.xn--eve-0i3e503eduh.top'
      : ''
    document.cookie = `${COOKIE_NAME}=${theme}${domainPart}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax`
  } catch {
    // ignore cookie errors
  }
  try {
    window.localStorage.setItem(LEGACY_STORAGE_KEY, theme)
  } catch {
    // ignore storage errors
  }
}

export function applyThemeToDocument(theme: ThemeMode): void {
  document.documentElement.classList.toggle('dark', theme === 'dark')
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (meta) {
    meta.content = theme === 'dark' ? '#050912' : '#eef3f9'
  }
}

/** 监听 bfcache 恢复（pageshow）、标签页切回与跨标签 storage，实时对齐跨站主题 */
export function subscribeThemeSync(onTheme: (theme: ThemeMode) => void): () => void {
  const sync = () => {
    const next = readSyncedTheme()
    applyThemeToDocument(next)
    onTheme(next)
  }

  const onVisibility = () => {
    if (document.visibilityState === 'visible') sync()
  }

  window.addEventListener('pageshow', sync)
  window.addEventListener('storage', sync)
  document.addEventListener('visibilitychange', onVisibility)

  return () => {
    window.removeEventListener('pageshow', sync)
    window.removeEventListener('storage', sync)
    document.removeEventListener('visibilitychange', onVisibility)
  }
}

import type { MouseEvent } from 'react'

const WEB_FALLBACK_DELAY_MS = 2000
let cancelPendingFallback: (() => void) | undefined

export function openBilibiliVideo(event: MouseEvent<HTMLAnchorElement>, aid: number) {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return

  const { userAgent, maxTouchPoints } = navigator
  const android = /Android/i.test(userAgent)
  const ios = /iPhone|iPad|iPod/i.test(userAgent) || (/Macintosh/i.test(userAgent) && maxTouchPoints > 1)
  if (!android && !ios) return

  const link = event.currentTarget
  link.target = '_self'
  const webUrl = new URL(link.href)
  if (webUrl.origin !== 'https://www.bilibili.com' || !webUrl.pathname.startsWith('/video/') || !Number.isSafeInteger(aid) || aid <= 0) return

  event.preventDefault()
  cancelPendingFallback?.()

  if (android && /Chrome\//i.test(userAgent) && !/\bwv\b/i.test(userAgent)) {
    const fallback = encodeURIComponent(webUrl.href)
    window.location.assign(`intent://video/${aid}#Intent;scheme=bilibili;package=tv.danmaku.bili;S.browser_fallback_url=${fallback};end`)
    return
  }

  const cancel = () => {
    window.clearTimeout(timer)
    document.removeEventListener('visibilitychange', onVisibilityChange)
    window.removeEventListener('pagehide', cancel)
    cancelPendingFallback = undefined
  }
  const onVisibilityChange = () => {
    if (document.hidden) cancel()
  }
  const timer = window.setTimeout(() => {
    cancel()
    if (!document.hidden) window.location.assign(webUrl.href)
  }, WEB_FALLBACK_DELAY_MS)

  cancelPendingFallback = cancel
  document.addEventListener('visibilitychange', onVisibilityChange)
  window.addEventListener('pagehide', cancel)
  window.location.assign(`bilibili://video/${aid}`)
}

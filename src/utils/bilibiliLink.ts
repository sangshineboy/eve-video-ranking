import type { MouseEvent } from 'react'

const WEB_FALLBACK_DELAY_MS = 2000
let cancelPendingFallback: (() => void) | undefined

export function openBilibiliVideo(event: MouseEvent<HTMLAnchorElement>, aid: number) {
  const webUrl = new URL(event.currentTarget.href)
  if (webUrl.origin !== 'https://www.bilibili.com' || !webUrl.pathname.startsWith('/video/') || !Number.isSafeInteger(aid) || aid <= 0) return
  openBilibiliApp(event, `video/${aid}`, webUrl.href)
}

export function bilibiliSpaceUrl(mid: number) {
  return `https://space.bilibili.com/${mid}`
}

export function openBilibiliSpace(event: MouseEvent<Element>, mid: number) {
  openBilibiliApp(event, `space/${mid}`, bilibiliSpaceUrl(mid))
}

function openBilibiliApp(event: MouseEvent<Element>, appPath: string, webUrl: string) {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return

  const { userAgent, maxTouchPoints } = navigator
  const android = /Android/i.test(userAgent)
  const ios = /iPhone|iPad|iPod/i.test(userAgent) || (/Macintosh/i.test(userAgent) && maxTouchPoints > 1)
  if (!android && !ios) return

  event.preventDefault()
  cancelPendingFallback?.()

  if (android && /Chrome\//i.test(userAgent) && !/\bwv\b/i.test(userAgent)) {
    const fallback = encodeURIComponent(webUrl)
    window.location.assign(`intent://${appPath}#Intent;scheme=bilibili;package=tv.danmaku.bili;S.browser_fallback_url=${fallback};end`)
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
    if (!document.hidden) window.location.assign(webUrl)
  }, WEB_FALLBACK_DELAY_MS)

  cancelPendingFallback = cancel
  document.addEventListener('visibilitychange', onVisibilityChange)
  window.addEventListener('pagehide', cancel)
  window.location.assign(`bilibili://${appPath}`)
}

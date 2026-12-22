import type { MouseEvent } from 'react'

const WEB_FALLBACK_DELAY_MS = 2500
let cancelPendingFallback: (() => void) | undefined

export interface BilibiliFallbackPayload {
  url: string
}

type FallbackListener = (payload: BilibiliFallbackPayload) => void
let fallbackListener: FallbackListener | undefined

export function subscribeBilibiliFallback(listener: FallbackListener) {
  fallbackListener = listener
  return () => {
    if (fallbackListener === listener) fallbackListener = undefined
  }
}

export function cancelBilibiliFallback() {
  cancelPendingFallback?.()
}

export function openBilibiliVideo(event: MouseEvent<HTMLAnchorElement>, aid: number) {
  const webUrl = new URL(event.currentTarget.href)
  if (webUrl.origin !== 'https://www.bilibili.com' || !webUrl.pathname.startsWith('/video/') || !Number.isSafeInteger(aid) || aid <= 0) return
  const params = new URLSearchParams()
  const t = webUrl.searchParams.get('t')
  const sec = t ? Number(t) : NaN
  if (Number.isFinite(sec) && sec > 0) {
    params.set('start_progress', String(Math.floor(sec) * 1000))
    params.set('t', String(Math.floor(sec)))
  }
  const p = webUrl.searchParams.get('p')
  if (p && /^\d+$/.test(p) && Number(p) > 1) {
    params.set('p', p)
  }
  const query = params.toString()
  openBilibiliApp(event, query ? `video/${aid}?${query}` : `video/${aid}`, webUrl.href)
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

  const useAndroidIntent = android && /Chrome\//i.test(userAgent) && !/\bwv\b/i.test(userAgent)
  const fallback = encodeURIComponent(webUrl)
  const launchUrl = useAndroidIntent
    ? `intent://${appPath}#Intent;scheme=bilibili;package=tv.danmaku.bili;S.browser_fallback_url=${fallback};end`
    : `bilibili://${appPath}`

  const cancel = () => {
    window.clearTimeout(timer)
    document.removeEventListener('visibilitychange', onVisibilityChange)
    window.removeEventListener('pagehide', cancel)
    window.removeEventListener('focus', checkFallback)
    cancelPendingFallback = undefined
  }
  const onVisibilityChange = () => {
    if (document.hidden) cancel()
  }
  const checkFallback = () => {
    // 系统确认框可能只让页面失焦，等用户返回后再判断是否需要提示。
    if (!document.hidden && !document.hasFocus()) {
      window.addEventListener('focus', checkFallback)
      return
    }
    cancel()
    if (!document.hidden) {
      if (fallbackListener) {
        fallbackListener({ url: webUrl })
      } else {
        window.location.assign(webUrl)
      }
    }
  }
  const timer = window.setTimeout(checkFallback, WEB_FALLBACK_DELAY_MS)

  cancelPendingFallback = cancel
  document.addEventListener('visibilitychange', onVisibilityChange)
  window.addEventListener('pagehide', cancel)
  window.location.assign(launchUrl)
}

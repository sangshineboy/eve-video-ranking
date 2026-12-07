import { useEffect, useState } from 'react'
import { Eye } from 'lucide-react'

const VISIT_ENDPOINT = 'https://events.vercount.one/api/v2/log'
const VISITOR_COOKIE = 'eve_ranking_visitor'

interface VisitCounts {
  page_pv: number
  site_pv: number
  site_uv: number
}

let visitRequest: Promise<VisitCounts | null> | undefined

async function recordVisit(): Promise<VisitCounts | null> {
  try {
    const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' }).format(new Date())
    const cookie = `${VISITOR_COOKIE}=1`
    const isNewUv = navigator.cookieEnabled && !document.cookie.split(/;\s*/).includes(cookie)
    const response = await fetch(VISIT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: `${window.location.origin}/daily/${date}`, isNewUv }),
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(5000),
    })
    if (!response.ok) return null

    const result = (await response.json()) as { status?: string; data?: VisitCounts }
    if (result.status !== 'success' || !result.data) return null

    if (isNewUv) {
      const secure = window.location.protocol === 'https:' ? '; Secure' : ''
      document.cookie = `${cookie}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`
    }

    const { page_pv, site_pv, site_uv } = result.data
    return [page_pv, site_pv, site_uv].every((count) => Number.isSafeInteger(count) && count >= 0)
      ? { page_pv, site_pv, site_uv }
      : null
  } catch {
    return null
  }
}

export function VisitorStats() {
  const { protocol, hostname } = window.location
  const isLocal = import.meta.env.DEV || !/^https?:$/.test(protocol) ||
    ['localhost', '127.0.0.1', '[::1]'].includes(hostname)
  const [counts, setCounts] = useState<VisitCounts | null | undefined>(undefined)

  useEffect(() => {
    if (isLocal) return
    let active = true
    // Share one request across React StrictMode effect replays.
    visitRequest ??= recordVisit()
    void visitRequest.then((result) => {
      if (active) setCounts(result)
    })
    return () => {
      active = false
    }
  }, [isLocal])

  return (
    <div aria-label="站点访问统计" role="status" className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1 text-right text-[11px] text-slate-600 dark:text-slate-400">
      <Eye aria-hidden="true" className="size-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
      {isLocal ? (
        <span>本地预览 · 访问统计仅在线上启用</span>
      ) : counts ? (
        <>
          <span className="whitespace-nowrap">今日访问 <b className="font-mono-num">{counts.page_pv.toLocaleString('zh-CN')}</b> 次</span>
          <span className="whitespace-nowrap">总访问 <b className="font-mono-num">{counts.site_pv.toLocaleString('zh-CN')}</b> 次</span>
          <span className="whitespace-nowrap">估算访客 <b className="font-mono-num">{counts.site_uv.toLocaleString('zh-CN')}</b> 人</span>
        </>
      ) : (
        <span>{counts === null ? '访问统计暂不可用' : '正在加载访问统计…'}</span>
      )}
    </div>
  )
}

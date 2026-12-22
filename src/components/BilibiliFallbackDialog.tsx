import { useEffect, useRef, useState } from 'react'
import { Check, Copy, ExternalLink, Link2 } from 'lucide-react'
import { subscribeBilibiliFallback } from '../utils/bilibiliLink'
import { SiteDialog } from './SiteDialog'

async function copyText(text: string, container: HTMLElement | null): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Fall back to execCommand below
  }
  const host = container ?? document.body
  const input = document.createElement('textarea')
  input.value = text
  input.setAttribute('readonly', '')
  input.style.position = 'fixed'
  input.style.top = '0'
  input.style.left = '0'
  input.style.opacity = '0'
  try {
    host.appendChild(input)
    input.focus()
    input.select()
    input.setSelectionRange(0, text.length)
    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    input.remove()
  }
}

export function BilibiliFallbackDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [url, setUrl] = useState('')
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle')

  useEffect(() => {
    const unsubscribe = subscribeBilibiliFallback((payload) => {
      setUrl(payload.url)
      setCopyStatus('idle')
      const dialog = dialogRef.current
      if (dialog && !dialog.open) dialog.showModal()
    })
    const onVisibilityChange = () => {
      if (document.hidden && dialogRef.current?.open) {
        dialogRef.current.close()
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      unsubscribe()
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [])

  const handleCopy = async () => {
    if (!url) return
    const ok = await copyText(url, dialogRef.current)
    setCopyStatus(ok ? 'copied' : 'failed')
  }

  return (
    <SiteDialog
      ref={dialogRef}
      id="bilibili-fallback-dialog"
      title="未自动跳转到 B 站 App"
      icon={<Link2 aria-hidden="true" className="size-5 shrink-0 text-amber-500" />}
      maxWidthClass="max-w-sm"
    >
      <div className="space-y-3.5 p-4 sm:p-5 text-sm text-slate-700 dark:text-slate-300">
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          当前浏览器可能拦截了应用唤起，或尚未安装哔哩哔哩客户端。您可以复制链接去 B 站打开，或直接访问网页版：
        </p>
        <div className="border border-slate-200 bg-slate-50 px-3 py-2 font-mono-num text-xs break-all select-all text-slate-800 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-200">
          {url}
        </div>
        {copyStatus === 'failed' && (
          <p role="status" className="text-xs text-amber-700 dark:text-amber-300">
            自动复制失败，请长按上方链接手动复制。
          </p>
        )}
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 border border-sky-500/60 bg-sky-600 px-3 py-2 text-xs font-bold text-white hover:bg-sky-500 transition-colors"
          >
            {copyStatus === 'copied' ? (
              <>
                <Check className="size-3.5 shrink-0" />
                <span>已复制链接</span>
              </>
            ) : (
              <>
                <Copy className="size-3.5 shrink-0" />
                <span>复制链接</span>
              </>
            )}
          </button>
          <a
            href={url || 'https://www.bilibili.com/'}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => dialogRef.current?.close()}
            className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-sky-500 hover:text-sky-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:text-sky-300 transition-colors"
          >
            <span>网页版打开</span>
            <ExternalLink className="size-3.5 shrink-0" />
          </a>
        </div>
      </div>
    </SiteDialog>
  )
}

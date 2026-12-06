import { useEffect, useState } from 'react'
import { Check, Copy, Download, Loader2, QrCode, X } from 'lucide-react'
import type { RankedWork, RankingIssue, SiteConfig, ThemeMode } from '../types/ranking'
import {
  copyDataUrlToClipboard,
  renderIssueLongChart,
  renderWorkShareCard,
  triggerDownload,
} from '../utils/cardRenderer'

interface ShareModalProps {
  open: boolean
  mode: 'issue' | 'work'
  site: SiteConfig
  issue: RankingIssue
  work: RankedWork | null
  theme: ThemeMode
  hostImageSrc: string
  onClose: () => void
  onNotify: (msg: string) => void
}

export function ShareModal({
  open,
  mode,
  site,
  issue,
  work,
  theme,
  hostImageSrc,
  onClose,
  onNotify,
}: ShareModalProps) {
  const [cardTheme, setCardTheme] = useState<ThemeMode>(theme)
  const [topN, setTopN] = useState<10 | 15 | 25>(15)
  const [qrEnabled, setQrEnabled] = useState(false)
  const [qrUrl, setQrUrl] = useState('')
  const [previewUrl, setPreviewUrl] = useState('')
  const [rendering, setRendering] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setCardTheme(theme)
  }, [theme])

  useEffect(() => {
    if (!open) return
    if (mode === 'work' && work) {
      setQrUrl(work.source_url)
    } else {
      setQrUrl(site.site_url || site.main_url || '')
    }
  }, [open, mode, work, site.site_url, site.main_url])

  useEffect(() => {
    if (!open) return
    let cancelled = false
    setRendering(true)
    const task =
      mode === 'work' && work
        ? renderWorkShareCard({
            site,
            issue,
            theme: cardTheme,
            hostImageSrc,
            work,
            qrEnabled,
            qrUrl,
          })
        : renderIssueLongChart({
            site,
            issue,
            theme: cardTheme,
            hostImageSrc,
            works: issue.works.slice(0, topN),
            subtitleLabel: `${issue.label} · Top ${topN}`,
            qrEnabled,
            qrUrl,
          })

    task.then((url) => {
      if (!cancelled) {
        setPreviewUrl(url)
        setRendering(false)
      }
    })
    return () => {
      cancelled = true
    }
  }, [open, mode, site, issue, work, cardTheme, topN, hostImageSrc, qrEnabled, qrUrl])

  if (!open) return null

  const filename =
    mode === 'work' && work
      ? `新伊甸视频榜-${issue.id}-NO${String(work.rank).padStart(2, '0')}-${work.bvid}.png`
      : `新伊甸视频榜-${issue.id}-Top${topN}.png`

  const handleCopy = async () => {
    if (!previewUrl) return
    const ok = await copyDataUrlToClipboard(previewUrl)
    if (ok) {
      setCopied(true)
      onNotify('分享图已复制到剪贴板')
      window.setTimeout(() => setCopied(false), 1800)
    } else {
      onNotify('当前浏览器限制直接复制图片，请点击「保存 PNG」下载')
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="分享图导出预览"
      onClick={onClose}
    >
      <div
        className="hud-panel w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="shrink-0 px-4 py-3 border-b border-slate-200 dark:border-sky-400/25 bg-slate-100 dark:bg-sky-950/50 flex items-center justify-between gap-3">
          <strong className="text-sm font-bold text-slate-900 dark:text-white min-w-0 truncate">
            {mode === 'work' && work
              ? `单条作品分享卡 · NO.${String(work.rank).padStart(2, '0')} ${work.bvid}`
              : `整期榜单长图导出 · ISSUE #${issue.number}`}
          </strong>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭弹窗"
            className="shrink-0 p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Options Bar */}
        <div className="shrink-0 max-h-[30vh] overflow-y-auto px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/70 flex flex-wrap items-center gap-2.5 sm:gap-3 text-xs">
          <div className="flex items-center gap-1 border border-slate-300 dark:border-slate-700 p-0.5">
            {(['dark', 'light'] as ThemeMode[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setCardTheme(t)}
                className={`px-2.5 py-1 cursor-pointer ${
                  cardTheme === t
                    ? 'bg-sky-600 text-white font-semibold'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {t === 'dark' ? '深空暗色' : '晨曦浅色'}
              </button>
            ))}
          </div>

          {mode === 'issue' && (
            <div className="flex items-center gap-1 border border-slate-300 dark:border-slate-700 p-0.5">
              {([10, 15, 25] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setTopN(n)}
                  className={`px-2 py-1 font-mono-num cursor-pointer ${
                    topN === n
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Top {n}
                </button>
              ))}
            </div>
          )}

          <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={qrEnabled}
              onChange={(e) => setQrEnabled(e.target.checked)}
              className="accent-sky-500"
            />
            <QrCode className="w-3.5 h-3.5 text-sky-500" />
            <span>叠加二维码（默认关闭）</span>
          </label>

          {qrEnabled && (
            <input
              type="url"
              value={qrUrl}
              onChange={(e) => setQrUrl(e.target.value)}
              placeholder="输入扫码跳转网址 https://..."
              className="flex-1 min-w-[180px] px-2.5 py-1 font-mono-num text-xs bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-sky-500"
            />
          )}
        </div>

        {/* Preview Stage */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5 bg-slate-200/70 dark:bg-[#04070e] flex items-start justify-center min-h-[180px] sm:min-h-[340px]">
          {rendering ? (
            <div className="my-auto flex flex-col items-center gap-2 text-slate-500 dark:text-sky-300 text-xs">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span>正在高清渲染 Canvas 分享图…</span>
            </div>
          ) : (
            <img
              src={previewUrl}
              alt="分享图预览"
              className="max-w-full h-auto shadow-2xl border border-slate-300 dark:border-sky-500/30"
            />
          )}
        </div>

        {/* Action Footer */}
        <div className="shrink-0 px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 flex flex-wrap items-center justify-between gap-3">
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            保留名次、综合得分、作者与原作信息 · 纯前端高清导出，不上传任何数据
          </span>
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              disabled={!previewUrl || rendering}
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-sky-500 disabled:opacity-50 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? '已复制' : '复制图片'}</span>
            </button>
            <button
              type="button"
              disabled={!previewUrl || rendering}
              onClick={() => {
                triggerDownload(previewUrl, filename)
                onNotify(`已保存 ${filename}`)
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white disabled:opacity-50 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>保存 PNG</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

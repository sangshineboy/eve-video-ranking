import { useEffect, useState } from 'react'
import {
  Download,
  Eye,
  ImagePlus,
  LayoutGrid,
  Loader2,
  QrCode,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import type { RankingIssue, SiteConfig, ThemeMode } from '../types/ranking'
import {
  renderIssueLongChart,
  renderWeChatCovers,
  renderWorkShareCard,
  triggerDownload,
  type WeChatCoverBundle,
} from '../utils/cardRenderer'

interface StudioViewProps {
  site: SiteConfig
  issue: RankingIssue
  theme: ThemeMode
  hostImageSrc: string
  onHostImageChange: (src: string) => void
  onResetHostImage: () => void
  onNotify: (msg: string) => void
}

type StudioTab = 'wechat' | 'long' | 'work'

export function StudioView({
  site,
  issue,
  theme,
  hostImageSrc,
  onHostImageChange,
  onResetHostImage,
  onNotify,
}: StudioViewProps) {
  const [tab, setTab] = useState<StudioTab>('wechat')
  const [cardTheme, setCardTheme] = useState<ThemeMode>(theme)
  const [showGuides, setShowGuides] = useState(true)

  // WeChat cover state
  const [titleTop, setTitleTop] = useState('新伊甸')
  const [titleBottom, setTitleBottom] = useState('视频榜')
  const [tagline, setTagline] = useState('星海留影，\n传奇上榜。')
  const [wechatBundle, setWechatBundle] = useState<WeChatCoverBundle | null>(null)
  const [wechatBusy, setWechatBusy] = useState(false)

  // Long chart state
  const [longPlatform, setLongPlatform] = useState<'全部' | '端游' | '手游'>('全部')
  const [longLimit, setLongLimit] = useState<10 | 15 | 25>(15)
  const [longQrEnabled, setLongQrEnabled] = useState(false)
  const [longQrUrl, setLongQrUrl] = useState(site.site_url || site.main_url || '')
  const [longDataUrl, setLongDataUrl] = useState('')
  const [longBusy, setLongBusy] = useState(false)

  // Single work card state
  const [selectedBvid, setSelectedBvid] = useState(issue.works[0]?.bvid || '')
  const [workQrEnabled, setWorkQrEnabled] = useState(false)
  const [workDataUrl, setWorkDataUrl] = useState('')
  const [workBusy, setWorkBusy] = useState(false)

  useEffect(() => {
    setCardTheme(theme)
  }, [theme])

  useEffect(() => {
    if (!issue.works.some((w) => w.bvid === selectedBvid)) {
      setSelectedBvid(issue.works[0]?.bvid || '')
    }
  }, [issue, selectedBvid])

  // Render WeChat dual-crop cover
  useEffect(() => {
    if (tab !== 'wechat') return
    let cancelled = false
    setWechatBusy(true)
    renderWeChatCovers({
      site,
      issue,
      theme: cardTheme,
      hostImageSrc,
      customTitleTop: titleTop,
      customTitleBottom: titleBottom,
      customTagline: tagline,
    }).then((bundle) => {
      if (!cancelled) {
        setWechatBundle(bundle)
        setWechatBusy(false)
      }
    })
    return () => {
      cancelled = true
    }
  }, [tab, site, issue, cardTheme, hostImageSrc, titleTop, titleBottom, tagline])

  // Render Long Chart
  useEffect(() => {
    if (tab !== 'long') return
    let cancelled = false
    setLongBusy(true)
    const filtered =
      longPlatform === '全部' ? issue.works : issue.works.filter((w) => w.platform === longPlatform)
    const list = filtered.slice(0, longLimit)
    renderIssueLongChart({
      site,
      issue,
      theme: cardTheme,
      hostImageSrc,
      works: list,
      subtitleLabel: `${issue.label} · ${longPlatform === '全部' ? '总榜' : `${longPlatform}榜`} Top ${list.length}`,
      qrEnabled: longQrEnabled,
      qrUrl: longQrUrl,
    }).then((url) => {
      if (!cancelled) {
        setLongDataUrl(url)
        setLongBusy(false)
      }
    })
    return () => {
      cancelled = true
    }
  }, [tab, site, issue, cardTheme, hostImageSrc, longPlatform, longLimit, longQrEnabled, longQrUrl])

  // Render Work Share Card
  useEffect(() => {
    if (tab !== 'work') return
    const target = issue.works.find((w) => w.bvid === selectedBvid)
    if (!target) return
    let cancelled = false
    setWorkBusy(true)
    renderWorkShareCard({
      site,
      issue,
      theme: cardTheme,
      hostImageSrc,
      work: target,
      qrEnabled: workQrEnabled,
      qrUrl: target.source_url,
    }).then((url) => {
      if (!cancelled) {
        setWorkDataUrl(url)
        setWorkBusy(false)
      }
    })
    return () => {
      cancelled = true
    }
  }, [tab, site, issue, cardTheme, hostImageSrc, selectedBvid, workQrEnabled])

  const handleHostUpload = (file: File | undefined) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onHostImageChange(reader.result)
        onNotify(`已加载自定义主持立绘：${file.name}（实时应用于预览与导出）`)
      }
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="space-y-6">
      {/* Studio Heading */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="font-mono-num text-xs tracking-[0.22em] text-sky-600 dark:text-sky-400 uppercase">
            EXPORT STUDIO // WEEKLY-PRODUCTION COMPATIBLE
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
            封面与分享图工坊
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
            参考 <code className="font-mono-num">weekly-production v1.2.1</code> 规范：单张 2538×1080 公众号封面母版同时兼容 2.35:1 横版整图与 1:1 居中方图裁切；同步支持高清整期榜单长图与单条作品分享卡导出。
          </p>
        </div>

        {/* Host Portrait Uploader + Theme Switch */}
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300 hover:bg-sky-500/20 cursor-pointer">
            <ImagePlus className="w-4 h-4" />
            <span>临时换主持立绘 (PNG)</span>
            <input
              type="file"
              accept="image/png,image/webp,image/svg+xml"
              className="hidden"
              onChange={(e) => handleHostUpload(e.target.files?.[0])}
            />
          </label>
          {hostImageSrc !== site.host.image && (
            <button
              type="button"
              onClick={onResetHostImage}
              className="inline-flex items-center gap-1 px-2.5 py-2 text-xs border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-amber-500 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>恢复默认</span>
            </button>
          )}
          <div className="flex border border-slate-300 dark:border-slate-700 p-0.5 text-xs">
            {(['dark', 'light'] as ThemeMode[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setCardTheme(t)}
                className={`px-3 py-1.5 cursor-pointer ${
                  cardTheme === t
                    ? 'bg-sky-600 text-white font-semibold'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {t === 'dark' ? '深空暗色' : '晨曦浅色'}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Studio Sub-tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {[
          { id: 'wechat' as StudioTab, label: '公众号双裁切封面 (2538×1080)', icon: Sparkles },
          { id: 'long' as StudioTab, label: '整期榜单长图 (PNG)', icon: LayoutGrid },
          { id: 'work' as StudioTab, label: '单条作品分享卡 (PNG)', icon: Eye },
        ].map((item) => {
          const Icon = item.icon
          const active = tab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                active
                  ? 'border-sky-500 bg-sky-600 text-white'
                  : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-sky-500'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          )
        })}
      </div>

      {/* TAB 1: WeChat Dual-Crop Cover */}
      {tab === 'wechat' && (
        <div className="space-y-6">
          <div className="hud-panel p-4 sm:p-5 flex flex-wrap items-end gap-4">
            <label className="block flex-1 sm:flex-none min-w-[120px]">
              <span className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">刊名第一行</span>
              <input
                type="text"
                value={titleTop}
                onChange={(e) => setTitleTop(e.target.value)}
                className="w-full sm:w-36 px-2.5 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </label>
            <label className="block flex-1 sm:flex-none min-w-[120px]">
              <span className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">刊名第二行</span>
              <input
                type="text"
                value={titleBottom}
                onChange={(e) => setTitleBottom(e.target.value)}
                className="w-full sm:w-36 px-2.5 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </label>
            <label className="block flex-1 min-w-[200px]">
              <span className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">核心标语（支持换行）</span>
              <input
                type="text"
                value={tagline.replace('\n', ' / ')}
                onChange={(e) => setTagline(e.target.value.replace(' / ', '\n'))}
                className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </label>
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 pb-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={showGuides}
                onChange={(e) => setShowGuides(e.target.checked)}
                className="accent-amber-500"
              />
              <span>显示 1:1 居中安全区标尺 (x=729..1809)</span>
            </label>
          </div>

          {wechatBusy || !wechatBundle ? (
            <div className="hud-panel p-16 flex flex-col items-center justify-center gap-2 text-xs text-slate-500 dark:text-sky-300">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span>正在合成 2538×1080 母版及双裁切像素预览…</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* 2.35:1 Landscape Preview */}
              <div className="lg:col-span-8 hud-panel overflow-hidden">
                <div className="px-4 py-2.5 border-b border-slate-200 dark:border-sky-400/20 bg-slate-100 dark:bg-sky-950/40 flex flex-wrap items-center justify-between gap-2 text-xs font-mono-num">
                  <span className="font-semibold text-slate-800 dark:text-sky-300">
                    2.35:1 整图母版（2538 × 1080 JPEG · 唯一上传文件）
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      triggerDownload(wechatBundle.masterDataUrl, `cover-wechat-master-${issue.id}.jpg`)
                      onNotify('已下载公众号唯一上传母版 cover-wechat-master.jpg (2538×1080)')
                    }}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>下载母版 JPG</span>
                  </button>
                </div>
                <div className="p-4 bg-slate-950/90">
                  {showGuides && (
                    <div className="relative h-5 mb-1 select-none" aria-hidden="true">
                      <div
                        className="absolute inset-y-0 border-x border-t border-amber-400/80 bg-amber-400/15 flex items-center justify-center"
                        style={{ left: `${(729 / 2538) * 100}%`, width: `${(1080 / 2538) * 100}%` }}
                      >
                        <span className="font-mono-num text-[9px] sm:text-[10px] font-bold text-amber-300 whitespace-nowrap">
                          1:1 安全区<span className="hidden sm:inline"> (1080×1080)</span>
                        </span>
                      </div>
                    </div>
                  )}
                  <div className="relative overflow-hidden border border-sky-500/30">
                    <img src={wechatBundle.landscapeDataUrl} alt="2.35:1 公众号横版预览" className="w-full h-auto block" />
                    {showGuides && (
                      <div
                        className="absolute inset-y-0 border-x-2 border-dashed border-amber-400/90 pointer-events-none"
                        style={{ left: `${(729 / 2538) * 100}%`, width: `${(1080 / 2538) * 100}%` }}
                      />
                    )}
                  </div>
                  <p className="mt-2.5 text-[11px] text-slate-400">
                    上传说明：微信公众号后台只上传 <code className="text-sky-300">cover-wechat-master.jpg</code>，横版选整图、方形裁切框保持正中，刊名、期号与主持形象零裁损。
                  </p>
                </div>
              </div>

              {/* 1:1 Square Direct Crop Preview */}
              <div className="lg:col-span-4 hud-panel overflow-hidden">
                <div className="px-4 py-2.5 border-b border-slate-200 dark:border-sky-400/20 bg-slate-100 dark:bg-sky-950/40 flex flex-wrap items-center justify-between gap-2 text-xs font-mono-num">
                  <span className="font-semibold text-slate-800 dark:text-sky-300">1:1 居中像素裁切预览</span>
                  <button
                    type="button"
                    onClick={() => {
                      triggerDownload(wechatBundle.squareDataUrl, `cover-wechat-preview-1x1-${issue.id}.png`)
                      onNotify('已下载 1:1 裁切预览 PNG')
                    }}
                    className="shrink-0 inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>预览图</span>
                  </button>
                </div>
                <div className="p-4 bg-slate-950/90">
                  <img
                    src={wechatBundle.squareDataUrl}
                    alt="1:1 居中裁切预览"
                    className="w-full h-auto border border-amber-400/50"
                  />
                  <p className="mt-2.5 text-[11px] text-slate-400">
                    由上方同一张编码后的 JPEG 母版直接像素裁切（非重新排版），100% 还原后台次图展示效果。
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Issue Long Chart */}
      {tab === 'long' && (
        <div className="space-y-5">
          <div className="hud-panel p-4 flex flex-wrap items-center gap-3 text-xs">
            <div className="flex border border-slate-300 dark:border-slate-700 p-0.5">
              {(['全部', '端游', '手游'] as const).map((pl) => (
                <button
                  key={pl}
                  type="button"
                  onClick={() => setLongPlatform(pl)}
                  className={`px-3 py-1 cursor-pointer ${
                    longPlatform === pl ? 'bg-sky-600 text-white font-semibold' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {pl === '全部' ? '总榜' : `${pl}榜`}
                </button>
              ))}
            </div>
            <div className="flex border border-slate-300 dark:border-slate-700 p-0.5">
              {([10, 15, 25] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setLongLimit(n)}
                  className={`px-2.5 py-1 font-mono-num cursor-pointer ${
                    longLimit === n ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Top {n}
                </button>
              ))}
            </div>
            <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={longQrEnabled}
                onChange={(e) => setLongQrEnabled(e.target.checked)}
                className="accent-sky-500"
              />
              <QrCode className="w-3.5 h-3.5 text-sky-500" />
              <span>叠加二维码</span>
            </label>
            {longQrEnabled && (
              <input
                type="url"
                value={longQrUrl}
                onChange={(e) => setLongQrUrl(e.target.value)}
                placeholder="https://..."
                className="flex-1 min-w-[200px] px-2.5 py-1 font-mono-num bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            )}
            <button
              type="button"
              disabled={!longDataUrl || longBusy}
              onClick={() => {
                const name = `新伊甸视频榜-${issue.id}-${longPlatform}-Top${longLimit}.png`
                triggerDownload(longDataUrl, name)
                onNotify(`已保存长图 ${name}`)
              }}
              className="sm:ml-auto w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-semibold disabled:opacity-50 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>下载高清长图 PNG</span>
            </button>
          </div>

          <div className="hud-panel p-5 bg-slate-200/70 dark:bg-[#04070e] flex justify-center min-h-[420px]">
            {longBusy || !longDataUrl ? (
              <div className="my-auto flex items-center gap-2 text-xs text-sky-400">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>渲染榜单长图中…</span>
              </div>
            ) : (
              <img
                src={longDataUrl}
                alt="整期榜单长图预览"
                className="max-w-2xl w-full h-auto shadow-2xl border border-sky-500/30"
              />
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Single Work Card */}
      {tab === 'work' && (
        <div className="space-y-5">
          <div className="hud-panel p-4 flex flex-wrap items-center gap-3 text-xs">
            <label className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2 flex-1 min-w-0 w-full sm:min-w-[240px]">
              <span className="shrink-0 text-slate-500 dark:text-slate-400">选择作品：</span>
              <select
                value={selectedBvid}
                onChange={(e) => setSelectedBvid(e.target.value)}
                className="w-full min-w-0 flex-1 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-slate-900 dark:text-white"
              >
                {issue.works.map((w) => (
                  <option key={w.bvid} value={w.bvid}>
                    NO.{String(w.rank).padStart(2, '0')} [{w.platform}] {w.title} ({w.author})
                  </option>
                ))}
              </select>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={workQrEnabled}
                onChange={(e) => setWorkQrEnabled(e.target.checked)}
                className="accent-sky-500"
              />
              <QrCode className="w-3.5 h-3.5 text-sky-500" />
              <span>叠加原片二维码</span>
            </label>
            <button
              type="button"
              disabled={!workDataUrl || workBusy}
              onClick={() => {
                const name = `新伊甸作品卡-${issue.id}-${selectedBvid}.png`
                triggerDownload(workDataUrl, name)
                onNotify(`已保存作品卡 ${name}`)
              }}
              className="sm:ml-auto w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-semibold disabled:opacity-50 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>下载作品卡 PNG</span>
            </button>
          </div>

          <div className="hud-panel p-5 bg-slate-200/70 dark:bg-[#04070e] flex justify-center min-h-[420px]">
            {workBusy || !workDataUrl ? (
              <div className="my-auto flex items-center gap-2 text-xs text-sky-400">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>渲染作品分享卡中…</span>
              </div>
            ) : (
              <img
                src={workDataUrl}
                alt="单条作品分享卡预览"
                className="max-w-xl w-full h-auto shadow-2xl border border-sky-500/30"
              />
            )}
          </div>
        </div>
      )}
    </div>
  )
}

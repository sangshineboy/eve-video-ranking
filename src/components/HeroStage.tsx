import { ArrowDown, ImageDown, Radio, Sparkles } from 'lucide-react'
import type { RankingIssue, SiteConfig } from '../types/ranking'
import { formatCompact } from '../utils/format'

interface HeroStageProps {
  site: SiteConfig
  issue: RankingIssue
  hostImageSrc: string
  onOpenIssueShare: () => void
  onOpenStudio: () => void
}

export function HeroStage({
  site,
  issue,
  hostImageSrc,
  onOpenIssueShare,
  onOpenStudio,
}: HeroStageProps) {
  return (
    <section className="hud-panel overflow-hidden">
      {/* Window Title Bar (Homage to weekly-production + EVE Client Window) */}
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-slate-200 dark:border-sky-400/20 bg-slate-100/90 dark:bg-sky-950/40 font-mono-num text-xs">
        <div className="flex items-center gap-2 text-slate-700 dark:text-sky-300 truncate">
          <Radio className="w-3.5 h-3.5 text-amber-500 animate-pulse shrink-0" />
          <span className="truncate font-semibold">NEW EDEN BROADCAST // 新伊甸视频放映室</span>
        </div>
        <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 shrink-0">
          <span>ISSUE {issue.number}</span>
          <span className="hidden sm:inline text-sky-600 dark:text-sky-400">SCORE v1 · #852</span>
        </div>
      </div>

      {/* Main Hero Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 sm:p-8 lg:p-10 hud-scanlines relative">
        {/* Left Editorial Column */}
        <div className="lg:col-span-7 flex flex-col justify-center relative z-10">
          <div className="flex flex-wrap items-center gap-2.5 mb-5">
            <span className="px-2.5 py-1 text-xs font-bold tracking-wide bg-amber-500 text-slate-950">
              {issue.label}
            </span>
            <span className="font-mono-num text-xs px-2.5 py-1 border border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300">
              VOL.{issue.number} · {issue.date}
            </span>
            <span className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
              {issue.basis_label}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.15] text-slate-900 dark:text-white">
            星海留影，
            <span className="block sm:inline text-transparent bg-clip-text bg-gradient-to-r from-sky-500 via-cyan-400 to-amber-400">
              传奇上榜。
            </span>
          </h1>

          <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300 max-w-2xl">
            {issue.deck}
          </p>

          {/* Primary Actions */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#ranking-main"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-sky-600 hover:bg-sky-500 text-white shadow-lg shadow-sky-600/20 transition-colors"
            >
              <span>浏览本期主榜</span>
              <ArrowDown className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={onOpenIssueShare}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border border-slate-300 dark:border-sky-400/40 bg-white dark:bg-slate-900/80 text-slate-800 dark:text-sky-200 hover:border-sky-500 transition-colors cursor-pointer"
            >
              <ImageDown className="w-4 h-4 text-sky-500" />
              <span>导出榜单长图</span>
            </button>
            <button
              type="button"
              onClick={onOpenStudio}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300 hover:bg-amber-500/20 transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>公众号双裁切封面</span>
            </button>
          </div>

          {/* Key Telemetry Metrics */}
          <div className="mt-8 pt-6 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 uppercase tracking-wider">收录作品</p>
              <p className="font-mono-num text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
                {issue.stats.total_works}
                <span className="text-xs font-normal text-slate-500 ml-1">部</span>
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 uppercase tracking-wider">端游 / 手游</p>
              <p className="font-mono-num text-2xl font-bold text-sky-600 dark:text-sky-400 mt-0.5">
                {issue.stats.pc_works}
                <span className="text-slate-400 mx-1 text-base">/</span>
                <span className="text-amber-600 dark:text-amber-400">{issue.stats.mobile_works}</span>
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 uppercase tracking-wider">上榜创作者</p>
              <p className="font-mono-num text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
                {issue.stats.authors}
                <span className="text-xs font-normal text-slate-500 ml-1">位</span>
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 uppercase tracking-wider">累计总播放</p>
              <p className="font-mono-num text-2xl font-bold text-amber-600 dark:text-amber-400 mt-0.5">
                {formatCompact(issue.stats.total_views)}
              </p>
            </div>
          </div>
        </div>

        {/* Right Host Hologram Stage */}
        <div className="lg:col-span-5 relative flex items-center justify-center min-h-[290px] sm:min-h-[340px]">
          <div className="relative w-full max-w-[360px] aspect-[7/8] flex items-end justify-center border border-sky-500/25 bg-gradient-to-b from-slate-900/95 via-[#0a1428] to-slate-950 overflow-hidden p-3">
            {/* Subtle Radar Circle */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(56,189,248,0.22),transparent_62%)] pointer-events-none" />
            <img
              src={hostImageSrc}
              alt={site.host.name}
              className="relative z-10 max-h-full w-auto object-contain drop-shadow-[0_0_24px_rgba(56,189,248,0.28)]"
            />
            {/* Top-Right Tactical Sticker */}
            <div className="absolute top-3 right-3 z-20 px-2.5 py-1.5 bg-slate-950/90 border border-amber-400/60 text-right font-mono-num">
              <div className="text-[10px] text-amber-400 font-bold">ISSUE #{issue.number}</div>
              <div className="text-[10px] text-slate-300">每份星海创作都值得留档</div>
            </div>
            {/* Bottom-Left Host Badge */}
            <div className="absolute bottom-3 left-3 z-20 px-2.5 py-1 bg-slate-950/90 border border-sky-400/50 font-mono-num text-[10px] text-sky-300">
              {site.host.badge} · {site.producer}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Ticker Bar */}
      <div className="px-4 sm:px-6 py-2.5 border-t border-slate-200 dark:border-sky-400/20 bg-slate-50/90 dark:bg-slate-950/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
        <span className="min-w-0 max-w-full truncate font-medium text-slate-800 dark:text-slate-200">
          ▸ {issue.title}
        </span>
        <span className="font-mono-num flex items-center gap-2 shrink-0 max-w-full">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
          <span className="truncate">收录区间：{issue.period.label}</span>
        </span>
      </div>
    </section>
  )
}

import { ArrowDown, ImageDown, Radio } from 'lucide-react'
import type { RankingIssue } from '../types/ranking'
import { formatCompact } from '../utils/format'

interface HeroStageProps {
  issue: RankingIssue
  onOpenIssueShare: () => void
}

export function HeroStage({ issue, onOpenIssueShare }: HeroStageProps) {
  return (
    <section className="hud-panel overflow-hidden">
      {/* Window Title Bar */}
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-slate-200 dark:border-sky-400/20 bg-slate-100/90 dark:bg-sky-950/40 font-mono-num text-xs">
        <div className="flex items-center gap-2 text-slate-700 dark:text-sky-300 min-w-0">
          <Radio className="w-3.5 h-3.5 text-amber-500 animate-pulse shrink-0" />
          <span className="truncate font-semibold">NEW EDEN VIDEO ARCHIVE // 新伊甸历史视频榜</span>
        </div>
        <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 shrink-0">
          <span className="text-sky-600 dark:text-sky-400">SCORE v1 · #852</span>
        </div>
      </div>

      {/* Main Compact Hero Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-5 sm:p-8 hud-scanlines relative items-center">
        {/* Left Editorial Column */}
        <div className="lg:col-span-7 flex flex-col justify-center relative z-10 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="px-2.5 py-1 text-xs font-bold tracking-wide bg-amber-500 text-slate-950">
              {issue.label}
            </span>
            <span className="font-mono-num text-xs px-2.5 py-1 border border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300">
              {issue.period.label}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.15] text-slate-900 dark:text-white">
            星海留影，
            <span className="block sm:inline text-transparent bg-clip-text bg-gradient-to-r from-sky-500 via-cyan-400 to-amber-400">
              传奇上榜。
            </span>
          </h1>

          <p className="mt-3.5 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300 max-w-2xl">
            {issue.deck}
          </p>

          {/* Primary Actions */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="#ranking-main"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-sky-600 hover:bg-sky-500 text-white shadow-lg shadow-sky-600/20 transition-colors"
            >
              <span>浏览完整主榜</span>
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
          </div>
        </div>

        {/* Right Telemetry Overview Grid (Replaces Avatar) */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-3 relative z-10">
          <div className="p-4 border border-slate-200 dark:border-sky-400/25 bg-white/80 dark:bg-slate-950/75">
            <p className="text-[11px] text-slate-500 dark:text-slate-400 uppercase tracking-wider">收录作品</p>
            <p className="font-mono-num text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
              {issue.stats.total_works}
              <span className="text-xs font-normal text-slate-500 ml-1">部</span>
            </p>
          </div>
          <div className="p-4 border border-slate-200 dark:border-sky-400/25 bg-white/80 dark:bg-slate-950/75">
            <p className="text-[11px] text-slate-500 dark:text-slate-400 uppercase tracking-wider">端游 / 手游</p>
            <p className="font-mono-num text-2xl sm:text-3xl font-bold text-sky-600 dark:text-sky-400 mt-1">
              {issue.stats.pc_works}
              <span className="text-slate-400 mx-1 text-base">/</span>
              <span className="text-amber-600 dark:text-amber-400">{issue.stats.mobile_works}</span>
            </p>
          </div>
          <div className="p-4 border border-slate-200 dark:border-sky-400/25 bg-white/80 dark:bg-slate-950/75">
            <p className="text-[11px] text-slate-500 dark:text-slate-400 uppercase tracking-wider">上榜创作者</p>
            <p className="font-mono-num text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
              {issue.stats.authors}
              <span className="text-xs font-normal text-slate-500 ml-1">位</span>
            </p>
          </div>
          <div className="p-4 border border-slate-200 dark:border-sky-400/25 bg-white/80 dark:bg-slate-950/75">
            <p className="text-[11px] text-slate-500 dark:text-slate-400 uppercase tracking-wider">累计总播放</p>
            <p className="font-mono-num text-2xl sm:text-3xl font-bold text-amber-600 dark:text-amber-400 mt-1">
              {formatCompact(issue.stats.total_views)}
            </p>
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
          <span className="truncate">数据快照：{issue.date}</span>
        </span>
      </div>
    </section>
  )
}

import { useMemo } from 'react'
import { ExternalLink, PlayCircle, Radio } from 'lucide-react'
import type { RankingIssue } from '../types/ranking'
import { formatCompact } from '../utils/format'

interface HeroStageProps {
  issue: RankingIssue
  guideVideoUrl?: string
}

export function HeroStage({ issue, guideVideoUrl }: HeroStageProps) {
  const latest = Math.max(Date.parse(issue.observed_at), Date.parse(issue.picks_updated_at || issue.observed_at))
  const updatedDate = new Date(latest).toLocaleDateString('zh-CN', {
    timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit',
  }).replaceAll('/', '.')
  const siteStats = useMemo(() => {
    const seen = new Set<string>()
    const allWorks = [...issue.works, ...(issue.pick_extras || [])].filter((w) => {
      if (seen.has(w.bvid)) return false
      seen.add(w.bvid)
      return true
    })
    let pc = 0
    let mobile = 0
    let totalViews = 0
    const authors = new Set<string>()
    for (const w of allWorks) {
      if (w.platform === '手游') mobile++
      else pc++
      totalViews += w.metrics.view
      authors.add(w.author)
    }
    return {
      total_works: allWorks.length,
      pc_works: pc,
      mobile_works: mobile,
      authors: authors.size,
      total_views: totalViews,
    }
  }, [issue])

  return (
    <section className="hud-panel overflow-hidden">
      {/* Window Title Bar */}
      <div className="flex items-center justify-between gap-2 px-3.5 sm:px-4 py-1.5 border-b border-slate-200 dark:border-sky-400/20 bg-slate-100/90 dark:bg-sky-950/40 font-mono-num text-[11px]">
        <div className="flex items-center gap-1.5 text-slate-700 dark:text-sky-300 min-w-0">
          <Radio className="w-3 h-3 text-amber-500 animate-pulse shrink-0" />
          <span className="truncate font-semibold">
            <span className="hidden sm:inline">NEW EDEN VIDEO ARCHIVE // </span>
            新伊甸历史视频榜
          </span>
        </div>
        <div className="flex items-center gap-2.5 text-slate-500 dark:text-slate-400 shrink-0">
          <span className="hidden sm:inline text-sky-600 dark:text-sky-400">SCORE v1 · #852</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
            <span>最近更新 {updatedDate}</span>
          </span>
        </div>
      </div>

      {/* Main Compact Hero Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-5 px-3.5 py-3 sm:px-5 sm:py-4 hud-scanlines relative items-center">
        {/* Left Editorial Column */}
        <div className="md:col-span-7 flex flex-col justify-center relative z-10 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
            <span className="px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[11px] font-bold tracking-wide bg-amber-500 text-slate-950 whitespace-nowrap">
              编辑精选 · {issue.label}
            </span>
            <span className="font-mono-num text-[10px] sm:text-[11px] px-1.5 sm:px-2 py-0.5 border border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300 whitespace-nowrap">
              {issue.period.label}
            </span>
          </div>

          <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight leading-tight text-slate-900 dark:text-white">
            星海留影，
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-500 via-cyan-400 to-amber-400">
              传奇上榜。
            </span>
          </h1>

          <p className="mt-1 text-xs sm:text-[13px] leading-snug text-slate-600 dark:text-slate-300 max-w-2xl">
            {issue.deck}
          </p>

          {guideVideoUrl && (
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <a
                href={guideVideoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-sky-500/40 bg-sky-500/10 px-2.5 py-1 text-xs font-medium text-sky-700 transition-colors hover:border-sky-500 hover:bg-sky-500/15 dark:border-sky-400/35 dark:bg-sky-400/10 dark:text-sky-300 dark:hover:border-sky-400 dark:hover:bg-sky-400/20"
              >
                <PlayCircle aria-hidden="true" className="size-3.5 shrink-0" />
                <span>本站使用说明（B站视频）</span>
                <ExternalLink aria-hidden="true" className="size-3 shrink-0 opacity-70" />
              </a>
            </div>
          )}
        </div>

        {/* Right Telemetry Overview Grid */}
        <div className="md:col-span-5 grid grid-cols-2 gap-1.5 sm:gap-2 relative z-10">
          <div className="min-w-0 px-2.5 py-1.5 sm:px-3 sm:py-2 border border-slate-200 dark:border-sky-400/25 bg-white/80 dark:bg-slate-950/75 flex md:flex-col items-baseline md:items-start justify-between gap-1">
            <p className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">全站收录</p>
            <p className="font-mono-num text-sm sm:text-base md:text-xl font-bold text-slate-900 dark:text-white leading-tight whitespace-nowrap">
              {siteStats.total_works}
              <span className="text-[11px] font-normal text-slate-500 ml-0.5">部</span>
            </p>
          </div>
          <div className="min-w-0 px-2.5 py-1.5 sm:px-3 sm:py-2 border border-slate-200 dark:border-sky-400/25 bg-white/80 dark:bg-slate-950/75 flex md:flex-col items-baseline md:items-start justify-between gap-1">
            <p className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">端游/手游</p>
            <p className="font-mono-num text-sm sm:text-base md:text-xl font-bold text-sky-600 dark:text-sky-400 leading-tight whitespace-nowrap">
              {siteStats.pc_works}
              <span className="text-slate-400 mx-0.5 text-xs md:text-sm">/</span>
              <span className="text-amber-600 dark:text-amber-400">{siteStats.mobile_works}</span>
            </p>
          </div>
          <div className="min-w-0 px-2.5 py-1.5 sm:px-3 sm:py-2 border border-slate-200 dark:border-sky-400/25 bg-white/80 dark:bg-slate-950/75 flex md:flex-col items-baseline md:items-start justify-between gap-1">
            <p className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">创作者</p>
            <p className="font-mono-num text-sm sm:text-base md:text-xl font-bold text-slate-900 dark:text-white leading-tight whitespace-nowrap">
              {siteStats.authors}
              <span className="text-[11px] font-normal text-slate-500 ml-0.5">位</span>
            </p>
          </div>
          <div className="min-w-0 px-2.5 py-1.5 sm:px-3 sm:py-2 border border-slate-200 dark:border-sky-400/25 bg-white/80 dark:bg-slate-950/75 flex md:flex-col items-baseline md:items-start justify-between gap-1">
            <p className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">全站累计播放</p>
            <p className="font-mono-num text-sm sm:text-base md:text-xl font-bold text-amber-600 dark:text-amber-400 leading-tight whitespace-nowrap">
              {formatCompact(siteStats.total_views)}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

import type { RankingIssue } from '../types/ranking'
import { formatObservedTime } from '../utils/format'

interface RankingSidebarProps {
  issue: RankingIssue
}

export function RankingSidebar({ issue }: RankingSidebarProps) {
  return (
    <section aria-label="榜单说明与口径" className="hud-panel overflow-hidden flex flex-col">
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-sky-400/20 bg-slate-100/90 dark:bg-sky-950/35 font-mono-num text-xs font-semibold text-slate-700 dark:text-sky-300 flex items-center justify-between">
        <span>▧ 榜单说明 & 口径</span>
        <span>ALL-TIME</span>
      </div>
      <div className="p-4 sm:p-5 space-y-3.5 flex-1">
        <p className="text-xs sm:text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">{issue.intro}</p>
        <dl className="pt-3 border-t border-dashed border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-xs">
          <div>
            <dt className="text-slate-400 text-[11px]">收录时间区间</dt>
            <dd className="font-mono-num text-slate-800 dark:text-slate-200 mt-0.5">{issue.period.label}</dd>
          </div>
          <div>
            <dt className="text-slate-400 text-[11px]">计分口径</dt>
            <dd className="text-slate-800 dark:text-slate-200 mt-0.5">{issue.basis_label} · #852 综合公式</dd>
          </div>
          <div>
            <dt className="text-slate-400 text-[11px]">最近采集时间</dt>
            <dd className="font-mono-num text-slate-800 dark:text-slate-200 mt-0.5">
              {formatObservedTime(issue.observed_at)}
            </dd>
          </div>
          <div>
            <dt className="text-slate-400 text-[11px]">自动去噪</dt>
            <dd className="text-slate-800 dark:text-slate-200 mt-0.5">
              已剔除 {issue.stats.excluded_noise} 条非 EVE 同名噪音
            </dd>
          </div>
        </dl>
      </div>
    </section>
  )
}

import { Users } from 'lucide-react'
import type { RankingIssue } from '../types/ranking'
import { formatObservedTime } from '../utils/format'

interface RankingSidebarProps {
  issue: RankingIssue
  onSelectAuthor: (author: string) => void
}

export function RankingSidebar({
  issue,
  onSelectAuthor,
}: RankingSidebarProps) {
  const maxAuthorCount = issue.top_authors[0]?.count || 1

  return (
    <section
      aria-label="榜单说明与高产创作者"
      className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch"
    >
      {/* Ranking Overview & 口径 */}
      <div className="hud-panel overflow-hidden flex flex-col">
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
              <dt className="text-slate-400 text-[11px]">实测数据观测时间</dt>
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
      </div>

      {/* Top Creators Breakdown */}
      <div className="hud-panel overflow-hidden flex flex-col">
        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-sky-400/20 bg-slate-100/90 dark:bg-sky-950/35 font-mono-num text-xs font-semibold text-slate-700 dark:text-sky-300 flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5 text-amber-500" />
          <span>上榜作品最多 UP 主</span>
        </div>
        <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 content-start flex-1">
          {issue.top_authors.map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => onSelectAuthor(item.name)}
              className="w-full text-left group cursor-pointer"
              title={`筛选 ${item.name} 的全部上榜作品`}
            >
              <div className="flex items-center justify-between text-xs mb-1 gap-2">
                <span className="truncate font-medium text-slate-700 dark:text-slate-200 group-hover:text-sky-600 dark:group-hover:text-sky-400">
                  {item.name}
                </span>
                <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                  {item.count} 部
                </span>
              </div>
              <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-sky-500 to-amber-400 transition-all group-hover:brightness-110"
                  style={{ width: `${(item.count / maxAuthorCount) * 100}%` }}
                />
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

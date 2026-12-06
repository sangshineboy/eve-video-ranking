import { Download, FileSpreadsheet, ListOrdered, Sparkles, Users } from 'lucide-react'
import type { RankingIssue, SiteConfig } from '../types/ranking'
import { formatObservedTime } from '../utils/format'

interface RankingSidebarProps {
  site: SiteConfig
  issue: RankingIssue
  onOpenIssueShare: () => void
  onOpenStudio: () => void
  onSelectAuthor: (author: string) => void
}

export function RankingSidebar({
  site,
  issue,
  onOpenIssueShare,
  onOpenStudio,
  onSelectAuthor,
}: RankingSidebarProps) {
  const maxAuthorCount = issue.top_authors[0]?.count || 1

  return (
    <aside className="space-y-5 lg:sticky lg:top-24">
      {/* Issue Editorial Note */}
      <section className="hud-panel overflow-hidden">
        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-sky-400/20 bg-slate-100/90 dark:bg-sky-950/35 font-mono-num text-xs font-semibold text-slate-700 dark:text-sky-300 flex items-center justify-between">
          <span>▧ 本期手记 & 口径</span>
          <span>ISSUE {issue.number}</span>
        </div>
        <div className="p-4 space-y-3.5">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">{issue.label}</h3>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{issue.intro}</p>
          <dl className="pt-3 border-t border-dashed border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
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
              <dt className="text-slate-400 text-[11px]">自动去噪 / 出品</dt>
              <dd className="text-slate-800 dark:text-slate-200 mt-0.5">
                剔除 {issue.stats.excluded_noise} 条非 EVE 噪音 · {site.producer}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Quick Share Poster Box */}
      <section className="hud-panel overflow-hidden">
        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-sky-400/20 bg-slate-100/90 dark:bg-sky-950/35 font-mono-num text-xs font-semibold text-slate-700 dark:text-sky-300">
          ▧ 把本期榜单带走
        </div>
        <div className="p-4 text-center space-y-3">
          <div className="p-4 border border-sky-500/35 bg-gradient-to-br from-slate-900 via-[#0a162b] to-slate-950 text-white">
            <span className="font-mono-num text-[10px] tracking-[0.2em] text-sky-400 block">
              {site.site_name}
            </span>
            <strong className="font-mono-num text-4xl font-extrabold text-amber-400 block my-1">
              #{issue.number}
            </strong>
            <span className="font-mono-num text-[11px] text-slate-300">
              {issue.stats.total_works} 部作品 · {issue.date}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            一键生成高清榜单长图与公众号 2.35:1 / 1:1 双裁切母版封面。
          </p>
          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              onClick={onOpenIssueShare}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>导出本期榜单长图</span>
            </button>
            <button
              type="button"
              onClick={onOpenStudio}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300 hover:bg-amber-500/20 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>打开封面与长图工坊</span>
            </button>
          </div>
        </div>
      </section>

      {/* Top Creators Breakdown */}
      <section className="hud-panel overflow-hidden">
        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-sky-400/20 bg-slate-100/90 dark:bg-sky-950/35 font-mono-num text-xs font-semibold text-slate-700 dark:text-sky-300 flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5 text-amber-500" />
          <span>上榜作品最多 UP 主</span>
        </div>
        <div className="p-4 space-y-2.5">
          {issue.top_authors.map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => onSelectAuthor(item.name)}
              className="w-full text-left group cursor-pointer"
              title={`筛选 ${item.name} 的全部上榜作品`}
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="truncate font-medium text-slate-700 dark:text-slate-200 group-hover:text-sky-600 dark:group-hover:text-sky-400">
                  {item.name}
                </span>
                <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400">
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
      </section>

      {/* Quick TOC Directory */}
      <section className="hud-panel overflow-hidden hidden lg:block">
        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-sky-400/20 bg-slate-100/90 dark:bg-sky-950/35 font-mono-num text-xs font-semibold text-slate-700 dark:text-sky-300 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5">
            <ListOrdered className="w-3.5 h-3.5 text-sky-500" />
            <span>Top 25 快速目录</span>
          </span>
          <FileSpreadsheet className="w-3.5 h-3.5 opacity-60" />
        </div>
        <nav className="p-2.5 max-h-[380px] overflow-y-auto divide-y divide-dashed divide-slate-200 dark:divide-slate-800/80">
          {issue.works.slice(0, 25).map((w) => (
            <a
              key={w.bvid}
              href={`#work-${w.bvid}`}
              className="flex items-center gap-2 py-1.5 px-1.5 text-xs text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-300 hover:bg-slate-100/70 dark:hover:bg-slate-800/50 transition-colors"
            >
              <span className="font-mono-num text-[11px] w-6 shrink-0 font-bold text-sky-600 dark:text-sky-400">
                {String(w.rank).padStart(2, '0')}
              </span>
              <span className="truncate">{w.short_title}</span>
            </a>
          ))}
        </nav>
      </section>
    </aside>
  )
}

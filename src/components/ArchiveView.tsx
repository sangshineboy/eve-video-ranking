import { ArrowRight, Calendar, Layers, Terminal, Trophy } from 'lucide-react'
import type { RankingIssue } from '../types/ranking'
import { formatCompact } from '../utils/format'

interface ArchiveViewProps {
  issues: RankingIssue[]
  currentIssueId: string
  onSelectIssue: (issueId: string) => void
}

export function ArchiveView({ issues, currentIssueId, onSelectIssue }: ArchiveViewProps) {
  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="space-y-2">
        <p className="font-mono-num text-xs tracking-[0.22em] text-sky-600 dark:text-sky-400 uppercase">
          THE NEW EDEN ARCHIVE
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
          每一期快照，都是新伊甸的星海编年史。
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
          支持「全历史累计总榜」与「定期周榜 / 月榜（双快照净增量）」双模式永久归档。每一期保留独立的观测时间、综合得分与排序明细。
        </p>
      </section>

      {/* Issues Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {issues.map((issue) => {
          const isCurrent = issue.id === currentIssueId
          return (
            <article
              key={issue.id}
              className={`hud-panel hud-card-hover min-w-0 p-5 flex flex-col justify-between ${
                isCurrent ? 'border-sky-500 dark:border-sky-400' : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="font-mono-num text-xs px-2 py-0.5 bg-amber-400 text-slate-950 font-bold">
                    ISSUE #{issue.number}
                  </span>
                  <span
                    className={`text-[11px] px-2 py-0.5 border ${
                      issue.metric_basis === 'cumulative'
                        ? 'border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300'
                        : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    }`}
                  >
                    {issue.basis_label}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
                  {issue.title}
                </h2>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                  {issue.deck}
                </p>

                <div className="mt-4 pt-3 border-t border-dashed border-slate-200 dark:border-slate-800 space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-2 font-mono-num">
                    <Calendar className="w-3.5 h-3.5 text-sky-500" />
                    <span>{issue.period.label}</span>
                  </div>
                  <div className="flex items-center gap-2 font-mono-num">
                    <Layers className="w-3.5 h-3.5 text-amber-500" />
                    <span>
                      {issue.stats.total_works} 部作品（端游 {issue.stats.pc_works} / 手游 {issue.stats.mobile_works}）· 播放{' '}
                      {formatCompact(issue.stats.total_views)}
                    </span>
                  </div>
                  {issue.works[0] && (
                    <div className="flex items-center gap-2">
                      <Trophy className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span className="truncate">榜首：{issue.works[0].short_title}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span className="font-mono-num text-[11px] text-slate-400">{issue.date}</span>
                <button
                  type="button"
                  onClick={() => onSelectIssue(issue.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  <span>{isCurrent ? '正在浏览本期' : '切换到本期'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          )
        })}

        {/* Placeholder Card for Future Periodic Issue */}
        <article className="hud-panel min-w-0 p-5 border-dashed flex flex-col justify-between bg-slate-50/70 dark:bg-slate-900/40">
          <div>
            <span className="font-mono-num text-[11px] px-2 py-0.5 border border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400">
              NEXT SCHEDULED ISSUE
            </span>
            <h2 className="mt-3 text-lg font-bold text-slate-800 dark:text-slate-200">
              新建下一期周榜 / 月榜
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              当你采集了新的 B 站快照后，只需运行一条 CLI 命令即可自动按周期净增量（<code className="font-mono-num">weekly_delta</code>）或累计特辑（<code className="font-mono-num">cumulative</code>）归档新的一期，往期数据完整保留。
            </p>
          </div>
          <div className="mt-4 p-3 bg-slate-950 text-sky-300 font-mono-num text-[11px] leading-relaxed overflow-x-auto border border-sky-500/30">
            <div className="flex items-center gap-1.5 text-amber-400 mb-1">
              <Terminal className="w-3.5 h-3.5" />
              <span>新增常规周期榜命令</span>
            </div>
            <code>
              pnpm run data:fetch -- --output data/snapshots/2026-12-02.json
              <br />
              pnpm run issue:new -- --id eve-weekly-002 --number 002 --basis weekly_delta --prev
              data/snapshots/2026-11-25-alltime.json --curr data/snapshots/2026-12-02.json
              <br />
              pnpm run data:build
            </code>
          </div>
        </article>
      </section>
    </div>
  )
}

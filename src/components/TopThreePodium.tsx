import { ArrowDownRight, Eye, Flame, Trophy } from 'lucide-react'
import type { RankedWork } from '../types/ranking'
import { formatCompact, formatNumber } from '../utils/format'
import { VideoThumbnail } from './VideoThumbnail'

interface TopThreePodiumProps {
  works: RankedWork[]
}

const MEDAL_STYLES = [
  {
    badge: 'bg-amber-400 text-slate-950 border-amber-300',
    ring: 'border-amber-400/50 dark:border-amber-400/45',
    score: 'text-amber-600 dark:text-amber-400',
    tag: 'CHAMPION // 第 1 名',
  },
  {
    badge: 'bg-slate-200 text-slate-950 border-slate-300',
    ring: 'border-sky-400/40 dark:border-slate-300/35',
    score: 'text-sky-600 dark:text-sky-300',
    tag: 'RUNNER-UP // 第 2 名',
  },
  {
    badge: 'bg-orange-400 text-slate-950 border-orange-300',
    ring: 'border-orange-400/40 dark:border-orange-400/35',
    score: 'text-orange-600 dark:text-orange-400',
    tag: 'THIRD PLACE // 第 3 名',
  },
]

export function TopThreePodium({ works }: TopThreePodiumProps) {
  const top3 = works.slice(0, 3)
  if (top3.length === 0) return null

  return (
    <section className="mt-8">
      <div className="flex flex-wrap items-end justify-between gap-2 mb-4">
        <div>
          <p className="font-mono-num text-[11px] tracking-[0.2em] text-sky-600 dark:text-sky-400 uppercase">
            THIS ISSUE / TOP THREE PODIUM
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2 mt-0.5">
            <Trophy className="w-5 h-5 text-amber-500" />
            <span>本期前三名荣誉殿堂</span>
          </h2>
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          点击卡片定位至主榜完整数据与计分拆解 ↓
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {top3.map((work, idx) => {
          const style = MEDAL_STYLES[idx] || MEDAL_STYLES[2]
          return (
            <a
              key={work.bvid}
              href={`#work-${work.bvid}`}
              className={`hud-panel hud-card-hover block overflow-hidden border ${style.ring}`}
            >
              <div className="relative">
                <VideoThumbnail work={work} compact hideTopMeta />
                <div
                  className={`font-mono-num absolute top-2.5 left-2.5 z-20 px-2.5 py-1 text-xs font-extrabold border shadow ${style.badge}`}
                >
                  NO.{String(work.rank).padStart(2, '0')}
                </div>
                <div className="absolute top-2.5 right-2.5 z-20 px-2 py-0.5 text-[10px] font-semibold bg-slate-950/85 text-sky-300 border border-sky-400/40">
                  {work.platform}
                </div>
              </div>

              <div className="p-4">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
                  <span>{style.tag}</span>
                  <span>{work.category}</span>
                </div>

                <h3 className="mt-1.5 text-base font-bold text-slate-900 dark:text-slate-100 line-clamp-2 min-h-[2.75rem] leading-snug">
                  {work.title}
                </h3>

                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">
                  UP主 / {work.author} · {work.published_date}
                </p>

                <div className="mt-3 pt-3 border-t border-slate-200/80 dark:border-slate-800 flex items-end justify-between gap-2">
                  <div>
                    <span className="block text-[10px] text-slate-500 dark:text-slate-400">综合得分</span>
                    <span className={`font-mono-num text-2xl font-extrabold leading-none ${style.score}`}>
                      {formatNumber(work.score)}
                    </span>
                  </div>
                  <div className="text-right font-mono-num text-xs text-slate-500 dark:text-slate-400 space-y-0.5">
                    <div className="flex items-center justify-end gap-1">
                      <Eye className="w-3.5 h-3.5 text-sky-500" />
                      <span>{formatCompact(work.metrics.view)}</span>
                    </div>
                    <div className="flex items-center justify-end gap-1 text-[11px] text-sky-600 dark:text-sky-400">
                      <Flame className="w-3 h-3" />
                      <span>定位详情</span>
                      <ArrowDownRight className="w-3 h-3" />
                    </div>
                  </div>
                </div>
              </div>
            </a>
          )
        })}
      </div>
    </section>
  )
}

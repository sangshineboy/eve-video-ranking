import { useState } from 'react'
import {
  Bookmark,
  ChevronDown,
  ChevronUp,
  Coins,
  Copy,
  Eye,
  Heart,
  Link2,
  Share2,
  Tag,
} from 'lucide-react'
import type { RankedWork } from '../types/ranking'
import { formatCompact, formatDuration, formatNumber, formatObservedTime } from '../utils/format'
import { VideoThumbnail } from './VideoThumbnail'

interface WorkCardProps {
  work: RankedWork
  displayRank: number
  isFilteredRank: boolean
  onShareWork: (work: RankedWork) => void
  onCopyPermalink: (bvid: string) => void
  onSelectAuthor: (author: string) => void
}

export function WorkCard({
  work,
  displayRank,
  isFilteredRank,
  onShareWork,
  onCopyPermalink,
  onSelectAuthor,
}: WorkCardProps) {
  const [expanded, setExpanded] = useState(false)

  const rankColor =
    work.rank === 1
      ? 'text-amber-500 dark:text-amber-400'
      : work.rank === 2
        ? 'text-sky-600 dark:text-slate-200'
        : work.rank === 3
          ? 'text-orange-500 dark:text-orange-400'
          : 'text-sky-700 dark:text-sky-400'

  const baseSum =
    work.breakdown.viewTerm +
      work.breakdown.replyTerm +
      work.breakdown.coinTerm +
      work.breakdown.favoriteTerm || 1

  const terms = [
    { label: '播放贡献 (V·P·A)', value: work.breakdown.viewTerm, color: 'bg-sky-500' },
    { label: '评论贡献 (50·R·B)', value: work.breakdown.replyTerm, color: 'bg-amber-500' },
    { label: '投币贡献 (20·K·C)', value: work.breakdown.coinTerm, color: 'bg-emerald-500' },
    { label: '收藏贡献 (F·C)', value: work.breakdown.favoriteTerm, color: 'bg-violet-500' },
  ]

  return (
    <article
      id={`work-${work.bvid}`}
      className="hud-panel hud-card-hover p-4 sm:p-5 scroll-mt-24"
    >
      <div className="grid grid-cols-1 sm:grid-cols-[54px_204px_minmax(0,1fr)] gap-4">
        {/* Rank Column */}
        <div className="flex sm:flex-col items-baseline sm:items-center justify-between sm:justify-start gap-2 sm:pt-1 border-b sm:border-b-0 border-slate-200 dark:border-slate-800 pb-2 sm:pb-0">
          <div className="flex sm:flex-col items-baseline sm:items-center gap-1.5 sm:gap-0">
            <span className="font-mono-num text-[10px] tracking-widest text-slate-400">NO.</span>
            <span className={`font-mono-num text-3xl sm:text-4xl font-extrabold leading-none ${rankColor}`}>
              {String(work.rank).padStart(2, '0')}
            </span>
          </div>
          <div className="flex sm:flex-col items-center gap-1.5 sm:mt-1.5">
            {isFilteredRank && displayRank !== work.rank && (
              <span className="font-mono-num text-[10px] px-1.5 py-0.5 bg-sky-500/12 text-sky-600 dark:text-sky-300 border border-sky-500/30">
                筛#{displayRank}
              </span>
            )}
            <span className="font-mono-num text-[9px] tracking-wider text-slate-400 uppercase">
              {work.rank <= 3 ? 'TOP 3' : 'RANKED'}
            </span>
          </div>
        </div>

        {/* Left Column: Thumbnail + Score + Quick Actions */}
        <div className="flex flex-col justify-between gap-3">
          <a
            href={work.source_url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`前往 B 站观看：${work.title}`}
            className="block"
          >
            <VideoThumbnail work={work} />
          </a>

          <div className="flex sm:flex-col items-center sm:items-start justify-between gap-2 pt-1 border-t border-dashed border-slate-200 dark:border-slate-800">
            <div>
              <span className="block text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                综合得分
              </span>
              <strong className="font-mono-num text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {formatNumber(work.score)}
              </strong>
            </div>

            <div className="flex items-center gap-1.5 w-auto sm:w-full">
              <button
                type="button"
                onClick={() => onShareWork(work)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300 hover:bg-sky-500/20 transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>分享卡</span>
              </button>
              <button
                type="button"
                onClick={() => onCopyPermalink(work.bvid)}
                title="复制本站作品定位链接"
                className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-sky-500 hover:text-sky-600 dark:hover:text-sky-300 transition-colors cursor-pointer"
              >
                <Link2 className="w-3.5 h-3.5" />
                <span className="sr-only sm:not-sr-only">链接</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Body Column */}
        <div className="min-w-0 flex flex-col">
          {/* Top Badges Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`px-2 py-0.5 text-[11px] font-semibold border ${
                  work.platform === '手游'
                    ? 'border-amber-500/45 bg-amber-500/12 text-amber-700 dark:text-amber-300'
                    : 'border-sky-500/45 bg-sky-500/12 text-sky-700 dark:text-sky-300'
                }`}
              >
                {work.platform === '手游' ? '手游 · 无烬星河' : '端游 · EVE Online'}
              </span>
              <span className="px-2 py-0.5 text-[11px] border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300">
                {work.category}
              </span>
              {work.meme_ref && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] border border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                  <Tag className="w-3 h-3" />
                  <span>关联梗：{work.meme_ref}</span>
                </span>
              )}
            </div>
            <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400">
              投稿 {work.published_date} · {formatDuration(work.duration)}
            </span>
          </div>

          {/* Title */}
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 leading-snug break-words">
            <a
              href={work.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-sky-600 dark:hover:text-sky-400 hover:underline underline-offset-4 transition-colors"
            >
              {work.title}
            </a>
          </h3>

          {/* Author & BV */}
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <button
              type="button"
              onClick={() => onSelectAuthor(work.author)}
              className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer"
              title="按此 UP 主筛选"
            >
              UP主 / <span className="font-medium text-slate-700 dark:text-slate-200">{work.author}</span>
            </button>
            <span className="font-mono-num text-[11px] text-slate-400">{work.bvid}</span>
            {work.tags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {work.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[10px] px-1.5 py-0.2 bg-slate-100 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Public Summary */}
          <p className="mt-2.5 text-xs sm:text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
            {work.summary}
          </p>

          {/* 4 Key Metrics Grid */}
          <dl className="mt-3.5 pt-3 border-t border-dashed border-slate-200 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="bg-slate-50 dark:bg-slate-900/70 px-2.5 py-1.5 border border-slate-200/70 dark:border-slate-800">
              <dt className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                <Eye className="w-3 h-3 text-sky-500" />
                <span>播放</span>
              </dt>
              <dd
                className="font-mono-num text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5"
                title={formatNumber(work.metrics.view)}
              >
                {formatCompact(work.metrics.view)}
              </dd>
            </div>
            <div className="bg-slate-50 dark:bg-slate-900/70 px-2.5 py-1.5 border border-slate-200/70 dark:border-slate-800">
              <dt className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                <Coins className="w-3 h-3 text-amber-500" />
                <span>投币</span>
              </dt>
              <dd
                className="font-mono-num text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5"
                title={formatNumber(work.metrics.coin)}
              >
                {formatCompact(work.metrics.coin)}
              </dd>
            </div>
            <div className="bg-slate-50 dark:bg-slate-900/70 px-2.5 py-1.5 border border-slate-200/70 dark:border-slate-800">
              <dt className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                <Bookmark className="w-3 h-3 text-emerald-500" />
                <span>收藏</span>
              </dt>
              <dd
                className="font-mono-num text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5"
                title={formatNumber(work.metrics.favorite)}
              >
                {formatCompact(work.metrics.favorite)}
              </dd>
            </div>
            <div className="bg-slate-50 dark:bg-slate-900/70 px-2.5 py-1.5 border border-slate-200/70 dark:border-slate-800">
              <dt className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                <Heart className="w-3 h-3 text-rose-500" />
                <span>点赞</span>
              </dt>
              <dd
                className="font-mono-num text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5"
                title={formatNumber(work.metrics.like)}
              >
                {formatCompact(work.metrics.like)}
              </dd>
            </div>
          </dl>

          {/* Expandable Full Metrics & P/A/B/C/D Audit Panel */}
          <div className="mt-3">
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-300 transition-colors cursor-pointer"
            >
              {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              <span>{expanded ? '收起完整指标与 P/A/B/C/D 计分拆解' : '查看完整指标与 P/A/B/C/D 计分拆解'}</span>
            </button>

            {expanded && (
              <div className="mt-3 p-3.5 bg-slate-50 dark:bg-[#070d19] border border-slate-200 dark:border-sky-500/25 space-y-3 text-xs">
                {/* All 7 Metrics */}
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 font-mono-num text-slate-600 dark:text-slate-300">
                  <span>播放 V: <b className="text-slate-900 dark:text-white">{formatNumber(work.metrics.view)}</b></span>
                  <span>评论 R: <b className="text-slate-900 dark:text-white">{formatNumber(work.metrics.reply)}</b></span>
                  <span>弹幕 M: <b className="text-slate-900 dark:text-white">{formatNumber(work.metrics.danmaku)}</b></span>
                  <span>收藏 F: <b className="text-slate-900 dark:text-white">{formatNumber(work.metrics.favorite)}</b></span>
                  <span>投币 K: <b className="text-slate-900 dark:text-white">{formatNumber(work.metrics.coin)}</b></span>
                  <span>点赞: <b className="text-slate-900 dark:text-white">{formatNumber(work.metrics.like)}</b></span>
                  <span>分享: <b className="text-slate-900 dark:text-white">{formatNumber(work.metrics.share)}</b></span>
                  <span>分P N: <b className="text-slate-900 dark:text-white">{work.part_count}</b></span>
                </div>

                {/* Five Coefficients */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                  {[
                    ['P (分P)', work.breakdown.P.toFixed(3)],
                    ['A (播放)', work.breakdown.A.toFixed(4)],
                    ['B (评论)', work.breakdown.B.toFixed(2)],
                    ['C (币藏)', work.breakdown.C.toFixed(2)],
                    ['D (密度)', work.breakdown.D.toFixed(3)],
                  ].map(([label, val]) => (
                    <div
                      key={label}
                      className="px-2 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center"
                    >
                      <div className="text-[10px] text-slate-400">{label}</div>
                      <div className="font-mono-num font-bold text-sky-600 dark:text-sky-400 mt-0.5">{val}</div>
                    </div>
                  ))}
                </div>

                {/* Contribution Bar */}
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <span>乘以 D ({work.breakdown.D}) 前四项加权占比</span>
                    <span className="font-mono-num">
                      取整前：{work.breakdown.rawScore.toLocaleString('zh-CN')} → {formatNumber(work.score)}
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 overflow-hidden flex">
                    {terms.map((t) => {
                      const pct = Math.max(0, (t.value / baseSum) * 100)
                      return (
                        <div
                          key={t.label}
                          className={t.color}
                          style={{ width: `${pct}%` }}
                          title={`${t.label}: ${Math.round(t.value).toLocaleString('zh-CN')} (${pct.toFixed(1)}%)`}
                        />
                      )
                    })}
                  </div>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-slate-500 dark:text-slate-400">
                    {terms.map((t) => (
                      <span key={t.label} className="inline-flex items-center gap-1">
                        <span className={`w-2 h-2 inline-block ${t.color}`} />
                        <span>
                          {t.label.split(' ')[0]} {((t.value / baseSum) * 100).toFixed(1)}%
                        </span>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-400 font-mono-num">
                  <span>观测时间：{formatObservedTime(work.observed_at)}</span>
                  <button
                    type="button"
                    onClick={() => navigator.clipboard?.writeText(work.bvid)}
                    className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    <span>复制 {work.bvid}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}

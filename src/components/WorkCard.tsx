import { useEffect, useRef, useState } from 'react'
import {
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  Tag,
} from 'lucide-react'
import type { RankedWork } from '../types/ranking'
import { openBilibiliVideo } from '../utils/bilibiliLink'
import { formatCompact, formatDuration, formatNumber } from '../utils/format'
import { getVideoTypes } from '../utils/videoTypes'
import { VideoThumbnail } from './VideoThumbnail'

interface GridTitleProps {
  id: string
  title: string
  href: string
  aid: number
  isDenseGrid: boolean
}

function GridTitle({ id, title, href, aid, isDenseGrid }: GridTitleProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [expanded, setExpanded] = useState(false)
  const [overflowing, setOverflowing] = useState(false)

  useEffect(() => {
    const heading = headingRef.current
    if (!heading || expanded) return

    const measure = () => setOverflowing(heading.scrollHeight > heading.clientHeight + 1)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(heading)
    return () => observer.disconnect()
  }, [expanded, title])

  return (
    <div>
      <h3
        ref={headingRef}
        id={id}
        className={`font-bold text-slate-900 dark:text-slate-100 leading-snug break-words ${
          expanded ? '' : 'line-clamp-2'
        } ${
          isDenseGrid
            ? 'text-xs sm:text-sm min-h-[2.15rem] sm:min-h-[2.45rem]'
            : 'text-xs sm:text-[15px] min-h-[2.15rem] sm:min-h-[2.6rem]'
        }`}
      >
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(event) => openBilibiliVideo(event, aid)}
          className="hover:text-sky-600 dark:hover:text-sky-400 hover:underline underline-offset-4 transition-colors"
        >
          {title}
        </a>
      </h3>
      {(overflowing || expanded) && (
        <button
          type="button"
          aria-controls={id}
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
          className="mt-0.5 inline-flex min-h-6 cursor-pointer items-center gap-0.5 text-[11px] font-medium text-sky-700 hover:underline dark:text-sky-300"
        >
          {expanded ? '收起标题' : '展开标题'}
          {expanded ? <ChevronUp aria-hidden="true" className="size-3" /> : <ChevronDown aria-hidden="true" className="size-3" />}
        </button>
      )}
    </div>
  )
}

interface GridSummaryProps {
  id: string
  summary: string
  isDenseGrid: boolean
  expanded: boolean
  onToggle: () => void
}

function GridSummary({ id, summary, isDenseGrid, expanded, onToggle }: GridSummaryProps) {
  const paragraphRef = useRef<HTMLParagraphElement>(null)
  const [overflowing, setOverflowing] = useState(false)

  useEffect(() => {
    const paragraph = paragraphRef.current
    if (!paragraph || expanded) return

    const measure = () => setOverflowing(paragraph.scrollHeight > paragraph.clientHeight + 1)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(paragraph)
    return () => observer.disconnect()
  }, [expanded, summary])

  return (
    <div className={isDenseGrid ? 'hidden md:block' : 'hidden sm:block'}>
      <p
        ref={paragraphRef}
        id={id}
        className={`mt-1.5 min-h-[2.45rem] wrap-anywhere whitespace-pre-line text-xs leading-relaxed text-slate-600 dark:text-slate-300 ${expanded ? '' : 'line-clamp-2'}`}
      >
        {summary}
      </p>
      {(overflowing || expanded) && (
        <button
          type="button"
          aria-controls={id}
          aria-expanded={expanded}
          onClick={onToggle}
          className="ml-auto mt-0.5 flex min-h-7 cursor-pointer items-center gap-1 px-1 text-xs font-medium text-sky-700 hover:underline dark:text-sky-300"
        >
          {expanded ? '收起' : '展开'}
          {expanded ? <ChevronUp aria-hidden="true" className="size-3" /> : <ChevronDown aria-hidden="true" className="size-3" />}
        </button>
      )}
    </div>
  )
}

function BiliLikeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <rect x="2" y="10" width="3.8" height="10.5" rx="1.5" />
      <path d="M7.5 10.2c0-.5.2-1 .6-1.3l3.9-4.7c.6-.7 1.7-.7 2.2.1.4.6.4 1.3.2 2l-.9 2.7h5.3c1.6 0 2.8 1.5 2.4 3.1l-1.3 5.7c-.3 1.4-1.6 2.5-3.1 2.5H9.1c-.9 0-1.6-.7-1.6-1.6v-8.5Z" />
    </svg>
  )
}

function BiliCoinIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 1.5a10.5 10.5 0 1 0 0 21 10.5 10.5 0 0 0 0-21ZM8.6 6.6h6.8a.9.9 0 0 1 0 1.8H8.6a.9.9 0 0 1 0-1.8ZM6.8 15a5.2 5.2 0 0 1 10.4 0 .9.9 0 0 1-1.8 0 3.4 3.4 0 0 0-2.5-3.28v5.78a.9.9 0 0 1-1.8 0v-5.78A3.4 3.4 0 0 0 8.6 15a.9.9 0 0 1-1.8 0Z"
      />
    </svg>
  )
}

function BiliStarIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2.4c.5 0 1 .3 1.2.8l2.4 4.9 5.4.8c1.1.2 1.6 1.5.8 2.3l-3.9 3.8.9 5.4c.2 1.1-1 2-2 1.4L12 19.3l-4.8 2.5c-1 .5-2.2-.3-2-1.4l.9-5.4-3.9-3.8c-.8-.8-.3-2.1.8-2.3l5.4-.8 2.4-4.9c.2-.5.7-.8 1.2-.8Z" />
    </svg>
  )
}

interface WorkCardProps {
  work: RankedWork
  displayRank: number
  isFilteredRank: boolean
  layout?: 'list' | 'grid' | 'grid3'
  showScore: boolean
  onSelectAuthor: (author: string) => void
}

export function WorkCard({
  work,
  displayRank,
  isFilteredRank,
  layout = 'list',
  showScore,
  onSelectAuthor,
}: WorkCardProps) {
  const [openPanel, setOpenPanel] = useState<'score' | 'summary' | null>(null)
  const serverLabel = work.server && work.server !== '未标注' ? work.server : ''
  const videoTypes = getVideoTypes(work)
  const expanded = openPanel === 'score'
  const summaryExpanded = openPanel === 'summary'
  const togglePanel = (panel: 'score' | 'summary') => {
    setOpenPanel((current) => current === panel ? null : panel)
  }
  const summaryId = `work-summary-${work.bvid}`
  const hideSummaryAction = layout === 'grid3' ? 'md:hidden' : 'sm:hidden'
  const summaryButton = (
    <button
      type="button"
      aria-expanded={summaryExpanded}
      aria-controls={summaryId}
      onClick={() => togglePanel('summary')}
      className={`ml-auto inline-flex min-h-8 shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium text-sky-700 dark:text-sky-300 hover:text-sky-600 dark:hover:text-sky-200 cursor-pointer ${hideSummaryAction}`}
    >
      {summaryExpanded ? '收起简介' : '简介'}
      {summaryExpanded ? <ChevronUp aria-hidden="true" className="size-3" /> : <ChevronDown aria-hidden="true" className="size-3" />}
    </button>
  )
  const summaryPanel = (
    <div id={summaryId} hidden={!summaryExpanded} className={hideSummaryAction}>
      <p className="mt-2 border border-slate-200 bg-slate-50 p-2.5 text-xs leading-relaxed wrap-anywhere whitespace-pre-line text-slate-700 dark:border-slate-800 dark:bg-[#070d19] dark:text-slate-300">
        {work.summary}
      </p>
    </div>
  )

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

  const rankBadgeClass =
    work.rank === 1
      ? 'bg-amber-400 text-slate-950'
      : work.rank === 2
        ? 'bg-sky-400 text-slate-950'
        : work.rank === 3
          ? 'bg-orange-400 text-slate-950'
          : 'bg-slate-950/85 text-sky-300 border border-sky-400/40'

  if (layout === 'grid' || layout === 'grid3') {
    const isDenseGrid = layout === 'grid3'
    const publishedMonth = work.published_date.slice(0, 7)
    return (
      <article
        id={`work-${work.bvid}`}
        className="hud-panel hud-card-hover overflow-hidden flex flex-col min-w-0 scroll-mt-24"
      >
        {/* Top Thumbnail with Rank & Platform Overlays */}
        <div className="relative">
          <a
            href={work.source_url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`前往 B 站观看：${work.title}`}
            onClick={(event) => openBilibiliVideo(event, work.aid)}
            className="block"
          >
            <VideoThumbnail
              work={work}
              compact
              hideTopMeta
              sizes={isDenseGrid ? '(min-width: 768px) 33vw, 50vw' : '50vw'}
            />
          </a>

          <div className="pointer-events-none absolute top-1.5 left-1.5 z-30 flex flex-col items-start gap-1 sm:flex-row sm:items-center">
            <div className="flex items-center gap-1">
              <span
                className={`font-mono-num px-1.5 py-0.5 text-[11px] sm:text-xs font-extrabold leading-none shadow-sm ${rankBadgeClass}`}
              >
                {work.rank ? '#' + String(work.rank).padStart(2, '0') : '精选'}
              </span>
              {publishedMonth && (
                <time
                  dateTime={work.published_date}
                  className="font-mono-num border border-slate-700/80 bg-slate-950/85 px-1 py-0.5 text-[10px] leading-none whitespace-nowrap text-slate-100"
                >
                  {publishedMonth}
                </time>
              )}
            </div>
            {isFilteredRank && displayRank !== work.rank && (
              <span className="font-mono-num text-[10px] px-1 py-0.5 bg-slate-950/85 text-sky-300 border border-sky-400/40 leading-none">
                筛#{displayRank}
              </span>
            )}
          </div>

          <span
            className={`pointer-events-none absolute top-1.5 right-1.5 z-30 px-1.5 py-0.5 text-[10px] font-bold leading-none whitespace-nowrap shadow-sm ${
              work.platform === '手游'
                ? 'bg-amber-500/95 text-slate-950'
                : 'bg-sky-600/95 text-white'
            }`}
          >
            {work.platform}
            {serverLabel && <span className="hidden sm:inline">·{serverLabel}</span>}
          </span>
        </div>

        {/* Card Body */}
        <div className={isDenseGrid ? 'p-2.5 sm:p-3 flex-1 flex flex-col min-w-0' : 'p-2.5 sm:p-3.5 flex-1 flex flex-col min-w-0'}>
          {/* Title */}
          <GridTitle
            id={`work-title-${work.bvid}`}
            title={work.title}
            href={work.source_url}
            aid={work.aid}
            isDenseGrid={isDenseGrid}
          />

          {/* Author & Category */}
          <div className="mt-1.5 flex items-center justify-between gap-1.5 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 min-w-0">
            <button
              type="button"
              onClick={() => onSelectAuthor(work.author)}
              className="min-w-0 truncate text-left hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer"
              title={`按 UP 主筛选：${work.author}`}
            >
              <span className="font-medium text-slate-700 dark:text-slate-200">{work.author}</span>
            </button>
            <div
              className={`shrink-0 items-center gap-1 ${
                isDenseGrid ? 'hidden lg:inline-flex' : 'hidden sm:inline-flex'
              }`}
            >
              {videoTypes.slice(0, isDenseGrid ? 1 : 2).map((type) => (
                <span
                  key={type}
                  className="px-1.5 py-0.5 text-[10px] border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 whitespace-nowrap"
                >
                  {type}
                </span>
              ))}
              {isDenseGrid && videoTypes.length > 1 && (
                <span
                  title={videoTypes.join(' / ')}
                  className="px-1 py-0.5 text-[10px] font-mono-num border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400"
                >
                  +{videoTypes.length - 1}
                </span>
              )}
            </div>
            {!showScore && summaryButton}
          </div>
          {!showScore && summaryPanel}

          {/* Inline summary on wider screens */}
          <GridSummary
            id={`${summaryId}-inline`}
            summary={work.summary}
            isDenseGrid={isDenseGrid}
            expanded={summaryExpanded}
            onToggle={() => togglePanel('summary')}
          />

          {/* Score + Compact Metrics */}
          {showScore && (
            <div className="mt-2 pt-2 border-t border-dashed border-slate-200 dark:border-slate-800 space-y-1.5">
              <div className="flex items-baseline justify-between gap-1">
                <span className="text-[10px] text-slate-400 shrink-0">综合得分</span>
                <strong
                  className={`font-mono-num font-extrabold text-slate-900 dark:text-white tracking-tight truncate ${
                    isDenseGrid ? 'text-sm sm:text-base lg:text-lg' : 'text-sm sm:text-lg'
                  }`}
                >
                  {formatNumber(work.score)}
                </strong>
              </div>
              <dl
                className={`grid gap-x-2 gap-y-1 font-mono-num text-[10px] sm:text-[11px] text-slate-600 dark:text-slate-300 ${
                  isDenseGrid ? 'grid-cols-2 xl:grid-cols-4' : 'grid-cols-2 sm:grid-cols-4'
                }`}
              >
                <div className="flex items-center gap-1 min-w-0" title={`播放 ${formatNumber(work.metrics.view)}`}>
                  <Eye className="w-3 h-3 text-slate-400 shrink-0" />
                  <dd className="truncate font-semibold">{formatCompact(work.metrics.view)}</dd>
                </div>
                <div className="flex items-center gap-1 min-w-0" title={`点赞 ${formatNumber(work.metrics.like)}`}>
                  <BiliLikeIcon className="w-3 h-3 text-sky-500 shrink-0" />
                  <dd className="truncate font-semibold">{formatCompact(work.metrics.like)}</dd>
                </div>
                <div className="flex items-center gap-1 min-w-0" title={`投币 ${formatNumber(work.metrics.coin)}`}>
                  <BiliCoinIcon className="w-3 h-3 text-amber-500 shrink-0" />
                  <dd className="truncate font-semibold">{formatCompact(work.metrics.coin)}</dd>
                </div>
                <div className="flex items-center gap-1 min-w-0" title={`收藏 ${formatNumber(work.metrics.favorite)}`}>
                  <BiliStarIcon className="w-3 h-3 text-yellow-500 dark:text-yellow-400 shrink-0" />
                  <dd className="truncate font-semibold">{formatCompact(work.metrics.favorite)}</dd>
                </div>
              </dl>
            </div>
          )}

          {/* Bottom Actions */}
          {showScore && (
            <div className="mt-2 pt-2 border-t border-slate-200/70 dark:border-slate-800/80 flex items-center justify-between gap-1.5">
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => togglePanel('score')}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                {expanded ? <ChevronUp className="w-3 h-3 shrink-0" /> : <ChevronDown className="w-3 h-3 shrink-0" />}
                <span className="sm:hidden">{expanded ? '收起拆解' : '计分拆解'}</span>
                <span className="hidden sm:inline">{expanded ? '收起计分拆解' : '查看计分拆解'}</span>
              </button>
              {summaryButton}
            </div>
          )}
          {showScore && summaryPanel}

          {/* Expandable Audit Panel (Compact for Grid) */}
          {showScore && expanded && (
            <div className="mt-2.5 p-2.5 bg-slate-50 dark:bg-[#070d19] border border-slate-200 dark:border-sky-500/25 space-y-2 text-[11px]">
              <div className="flex flex-wrap gap-x-2.5 gap-y-1 font-mono-num text-[10px] text-slate-600 dark:text-slate-300">
                <span>播 <b className="text-slate-900 dark:text-white">{formatCompact(work.metrics.view)}</b></span>
                <span>评 <b className="text-slate-900 dark:text-white">{formatCompact(work.metrics.reply)}</b></span>
                <span>弹 <b className="text-slate-900 dark:text-white">{formatCompact(work.metrics.danmaku)}</b></span>
                <span>藏 <b className="text-slate-900 dark:text-white">{formatCompact(work.metrics.favorite)}</b></span>
                <span>币 <b className="text-slate-900 dark:text-white">{formatCompact(work.metrics.coin)}</b></span>
                <span>赞 <b className="text-slate-900 dark:text-white">{formatCompact(work.metrics.like)}</b></span>
              </div>

              <div
                className={`grid gap-1 pt-1.5 border-t border-slate-200 dark:border-slate-800 text-center ${
                  isDenseGrid ? 'grid-cols-2 lg:grid-cols-5' : 'grid-cols-2 sm:grid-cols-5'
                }`}
              >
                {[
                  ['P', '分P修正', work.breakdown.P.toFixed(3)],
                  ['A', '播放修正', work.breakdown.A.toFixed(3)],
                  ['B', '评论修正', work.breakdown.B.toFixed(2)],
                  ['C', '币藏修正', work.breakdown.C.toFixed(2)],
                  ['D', '互动密度', work.breakdown.D.toFixed(3)],
                ].map(([label, desc, val]) => (
                  <div
                    key={label}
                    title={`${label} (${desc})`}
                    className="px-1 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                  >
                    <div className="text-[9px] text-slate-400">{label}</div>
                    <div className="font-mono-num text-[10px] font-bold text-sky-600 dark:text-sky-400">{val}</div>
                  </div>
                ))}
              </div>

              <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 overflow-hidden flex">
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

              <div className="flex justify-end pt-1 border-t border-slate-200 dark:border-slate-800 text-[10px] font-mono-num">
                <button
                  type="button"
                  onClick={() => navigator.clipboard?.writeText(work.bvid)}
                  className="shrink-0 inline-flex items-center gap-0.5 text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  <Copy className="w-2.5 h-2.5" />
                  <span>{work.bvid}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </article>
    )
  }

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
              {work.rank ? String(work.rank).padStart(2, '0') : <span className="text-base">精选</span>}
            </span>
          </div>
          <div className="flex sm:flex-col items-center gap-1.5 sm:mt-1.5">
            {isFilteredRank && displayRank !== work.rank && (
              <span className="font-mono-num text-[10px] px-1.5 py-0.5 bg-sky-500/12 text-sky-600 dark:text-sky-300 border border-sky-500/30">
                筛#{displayRank}
              </span>
            )}
            <span className="font-mono-num text-[9px] tracking-wider text-slate-400 uppercase">
              {!work.rank ? 'PICK' : work.rank <= 3 ? 'TOP 3' : 'RANKED'}
            </span>
          </div>
        </div>

        {/* Left Column: Thumbnail + Score */}
        <div className="flex flex-col justify-between gap-3">
          <a
            href={work.source_url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`前往 B 站观看：${work.title}`}
            onClick={(event) => openBilibiliVideo(event, work.aid)}
            className="block"
          >
            <VideoThumbnail work={work} sizes="(min-width: 640px) 204px, 100vw" />
          </a>

          {showScore && (
            <div className="flex sm:flex-col items-baseline sm:items-start justify-between gap-2 pt-1 border-t border-dashed border-slate-200 dark:border-slate-800">
              <span className="block text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                综合得分
              </span>
              <strong className="font-mono-num text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {formatNumber(work.score)}
              </strong>
            </div>
          )}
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
                {serverLabel ? `${work.platform} · ${serverLabel}` : work.platform}
              </span>
              {videoTypes.map((type) => (
                <span
                  key={type}
                  className="px-2 py-0.5 text-[11px] border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300"
                >
                  {type}
                </span>
              ))}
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
              onClick={(event) => openBilibiliVideo(event, work.aid)}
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
            {work.tags.length > 0 ? (
              <div className={`flex min-w-0 items-center gap-2 ${showScore ? '' : 'basis-full sm:basis-auto'}`}>
                <div className="flex min-w-0 flex-wrap gap-1">
                  {work.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] px-1.5 py-0.2 wrap-anywhere bg-slate-100 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
                {!showScore && summaryButton}
              </div>
            ) : !showScore && summaryButton}
          </div>
          {!showScore && summaryPanel}

          {/* Public Summary */}
          <p className="mt-2.5 hidden wrap-anywhere whitespace-pre-line sm:block text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
            {work.summary}
          </p>

          {/* 4 Key Metrics Grid (播放 / 点赞 / 投币 / 收藏) */}
          {showScore && (
            <dl className="mt-3.5 pt-3 border-t border-dashed border-slate-200 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="bg-slate-50 dark:bg-slate-900/70 px-2.5 py-1.5 border border-slate-200/70 dark:border-slate-800">
                <dt className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                  <Eye className="w-3 h-3 text-slate-400" />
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
                  <BiliLikeIcon className="w-3 h-3 text-sky-500" />
                  <span>点赞</span>
                </dt>
                <dd
                  className="font-mono-num text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5"
                  title={formatNumber(work.metrics.like)}
                >
                  {formatCompact(work.metrics.like)}
                </dd>
              </div>
              <div className="bg-slate-50 dark:bg-slate-900/70 px-2.5 py-1.5 border border-slate-200/70 dark:border-slate-800">
                <dt className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                  <BiliCoinIcon className="w-3 h-3 text-amber-500" />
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
                  <BiliStarIcon className="w-3 h-3 text-yellow-500 dark:text-yellow-400" />
                  <span>收藏</span>
                </dt>
                <dd
                  className="font-mono-num text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5"
                  title={formatNumber(work.metrics.favorite)}
                >
                  {formatCompact(work.metrics.favorite)}
                </dd>
              </div>
            </dl>
          )}

          {/* Expandable Full Metrics & P/A/B/C/D Audit Panel */}
          <div className={showScore ? 'mt-3' : 'hidden'}>
            <div className="flex items-center justify-between gap-1.5 sm:block">
              {showScore && (
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => togglePanel('score')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-300 transition-colors cursor-pointer"
                >
                  {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  <span className="sm:hidden">{expanded ? '收起拆解' : '计分拆解'}</span>
                  <span className="hidden sm:inline">{expanded ? '收起完整指标与 P/A/B/C/D 计分拆解' : '查看完整指标与 P/A/B/C/D 计分拆解'}</span>
                </button>
              )}
              {showScore && summaryButton}
            </div>
            {showScore && summaryPanel}

            {showScore && expanded && (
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

                <div className="flex justify-end pt-2 border-t border-slate-200 dark:border-slate-800 text-[11px] font-mono-num">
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

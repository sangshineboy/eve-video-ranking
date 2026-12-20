import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, TouchEvent, WheelEvent } from 'react'
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  EyeOff,
  Play,
  Shuffle,
  X,
} from 'lucide-react'
import type { RankedWork, RankingIssue } from '../types/ranking'
import { cancelBilibiliFallback, openBilibiliVideo } from '../utils/bilibiliLink'
import { formatCompact, formatDuration } from '../utils/format'
import { getVideoTypes } from '../utils/videoTypes'
import { VideoThumbnail } from './VideoThumbnail'
import picks from '../../data/picks.json'

export type RankingScope = 'picks' | 'all'

const reviews = new Map(Object.entries(picks))
const HIDDEN_AUTHORS_KEY = 'eve-ranking-hidden-authors'
const DRAG_DEADZONE = 12
const SWIPE_THRESHOLD = 55
const WHEEL_COOLDOWN_MS = 320

function readHiddenAuthors(): string[] {
  try {
    const names = JSON.parse(window.localStorage.getItem(HIDDEN_AUTHORS_KEY) || '[]')
    if (Array.isArray(names)) return names.filter((n): n is string => typeof n === 'string')
  } catch {
    // Ignore storage errors
  }
  return []
}

function shuffleWorks(list: RankedWork[], avoidFirstBvid?: string): RankedWork[] {
  const arr = [...list]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  if (avoidFirstBvid && arr.length > 1 && arr[0].bvid === avoidFirstBvid) {
    const swapIdx = 1 + Math.floor(Math.random() * (arr.length - 1))
    ;[arr[0], arr[swapIdx]] = [arr[swapIdx], arr[0]]
  }
  return arr
}

function canScrollInDirection(el: HTMLElement | null, direction: 'up' | 'down'): boolean {
  if (!el || el.scrollHeight <= el.clientHeight + 2) return false
  if (direction === 'down') {
    return el.scrollTop + el.clientHeight < el.scrollHeight - 2
  }
  return el.scrollTop > 2
}

interface RandomVideoModalProps {
  open: boolean
  issue: RankingIssue
  scope: RankingScope
  onChangeScope: (next: RankingScope) => void
  onClose: () => void
}

export function RandomVideoModal({
  open,
  issue,
  scope,
  onChangeScope,
  onClose,
}: RandomVideoModalProps) {
  const pool = useMemo(() => {
    const hidden = open ? readHiddenAuthors() : []
    const base: RankedWork[] =
      scope === 'all'
        ? issue.works
        : [...issue.works, ...issue.pick_extras]
            .filter((w) => reviews.has(w.bvid))
            .map((w) => ({ ...w, summary: reviews.get(w.bvid)! }))
    return hidden.length > 0 ? base.filter((w) => !hidden.includes(w.author)) : base
  }, [issue, scope, open])

  const [deck, setDeck] = useState<RankedWork[]>([])
  const [index, setIndex] = useState(0)
  const [dragY, setDragY] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [transitionDir, setTransitionDir] = useState<'up' | 'down' | null>(null)
  const [edgeNotice, setEdgeNotice] = useState('')

  const dialogRef = useRef<HTMLDialogElement>(null)
  const infoScrollRef = useRef<HTMLDivElement>(null)
  const touchStartRef = useRef<{ x: number; y: number; inScrollableInfo: boolean; dragging: boolean } | null>(null)
  const dragYRef = useRef(0)
  const lastWheelAtRef = useRef(0)
  const edgeTimerRef = useRef<number | null>(null)

  // Sync native <dialog> modal state for focus trap & inert background
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open) {
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [open])

  // Rebuild shuffled deck whenever modal opens or scope changes
  useEffect(() => {
    if (!open) return
    setDeck(shuffleWorks(pool))
    setIndex(0)
    setDragY(0)
    setIsDragging(false)
    setTransitionDir(null)
    setEdgeNotice('')
  }, [open, pool])

  // Reset info scroll position and cancel any stale app-launch fallback when card/scope/open changes
  useEffect(() => {
    if (infoScrollRef.current) infoScrollRef.current.scrollTop = 0
    cancelBilibiliFallback()
    return () => cancelBilibiliFallback()
  }, [index, scope, open])

  // Lock background page scroll while modal is open
  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [open])

  useEffect(() => {
    return () => {
      if (edgeTimerRef.current) window.clearTimeout(edgeTimerRef.current)
    }
  }, [])

  const showEdgeHint = useCallback((msg: string) => {
    setEdgeNotice(msg)
    if (edgeTimerRef.current) window.clearTimeout(edgeTimerRef.current)
    edgeTimerRef.current = window.setTimeout(() => setEdgeNotice(''), 1400)
  }, [])

  const goNext = useCallback(() => {
    if (pool.length === 0) return
    cancelBilibiliFallback()
    setTransitionDir('up')
    setIndex((prev) => {
      const next = prev + 1
      if (next >= deck.length) {
        const lastBvid = deck[deck.length - 1]?.bvid
        setDeck((cur) => [...cur, ...shuffleWorks(pool, lastBvid)])
      }
      return next
    })
  }, [deck, pool])

  const goPrev = useCallback(() => {
    if (pool.length === 0) return
    cancelBilibiliFallback()
    setIndex((prev) => {
      if (prev <= 0) {
        showEdgeHint('已经是第一条了，上滑看下一条')
        return 0
      }
      setTransitionDir('down')
      return prev - 1
    })
  }, [pool.length, showEdgeHint])

  const handleReshuffle = useCallback(() => {
    if (pool.length === 0) return
    cancelBilibiliFallback()
    const currentBvid = deck[index]?.bvid
    setTransitionDir('up')
    setDeck(shuffleWorks(pool, currentBvid))
    setIndex(0)
    showEdgeHint('已重新随机洗牌')
  }, [deck, index, pool, showEdgeHint])

  // Scoped keyboard navigation on this <dialog> so top-layer dialogs (e.g. fallback modal) block background switches
  const handleKeyDown = (e: ReactKeyboardEvent<HTMLDialogElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'j') {
      e.preventDefault()
      goNext()
    } else if (e.key === 'ArrowUp' || e.key === 'k') {
      e.preventDefault()
      goPrev()
    }
  }

  const currentWork = deck[index]
  const videoTypes = currentWork ? getVideoTypes(currentWork) : []
  const serverLabel = currentWork?.server && currentWork.server !== '未标注' ? currentWork.server : ''

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1 || !currentWork) return
    const t = e.touches[0]
    const infoEl = infoScrollRef.current
    const inScrollableInfo = Boolean(
      infoEl &&
        e.target instanceof Node &&
        infoEl.contains(e.target) &&
        infoEl.scrollHeight > infoEl.clientHeight + 2,
    )
    touchStartRef.current = { x: t.clientX, y: t.clientY, inScrollableInfo, dragging: false }
    dragYRef.current = 0
  }

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current
    if (!start || e.touches.length !== 1) return
    const t = e.touches[0]
    const dx = t.clientX - start.x
    const dy = t.clientY - start.y

    if (!start.dragging) {
      if (Math.abs(dy) < DRAG_DEADZONE || Math.abs(dy) <= Math.abs(dx)) return
      if (start.inScrollableInfo) {
        const scrollDir = dy < 0 ? 'down' : 'up'
        if (canScrollInDirection(infoScrollRef.current, scrollDir)) return
      }
      start.dragging = true
      setIsDragging(true)
    }

    if (start.inScrollableInfo) {
      const scrollDir = dy < 0 ? 'down' : 'up'
      if (canScrollInDirection(infoScrollRef.current, scrollDir)) {
        dragYRef.current = 0
        setDragY(0)
        return
      }
    }

    const resisted = dy > 0 && index === 0 ? dy * 0.28 : dy
    const clamped = Math.max(-180, Math.min(180, resisted))
    dragYRef.current = clamped
    setDragY(clamped)
  }

  const handleTouchEnd = () => {
    const start = touchStartRef.current
    if (!start) return
    touchStartRef.current = null
    if (!start.dragging) return

    const finalDragY = dragYRef.current
    dragYRef.current = 0
    setIsDragging(false)
    setDragY(0)
    if (finalDragY <= -SWIPE_THRESHOLD) {
      goNext()
    } else if (finalDragY >= SWIPE_THRESHOLD) {
      goPrev()
    }
  }

  const handleTouchCancel = () => {
    touchStartRef.current = null
    dragYRef.current = 0
    setIsDragging(false)
    setDragY(0)
  }

  const handleWheel = (e: WheelEvent<HTMLDialogElement>) => {
    if (!currentWork) return
    const infoEl = infoScrollRef.current
    if (infoEl && e.target instanceof Node && infoEl.contains(e.target)) {
      const scrollDir = e.deltaY > 0 ? 'down' : 'up'
      if (canScrollInDirection(infoEl, scrollDir)) return
    }

    const now = Date.now()
    if (now - lastWheelAtRef.current < WHEEL_COOLDOWN_MS) return
    if (e.deltaY > 25) {
      lastWheelAtRef.current = now
      goNext()
    } else if (e.deltaY < -25) {
      lastWheelAtRef.current = now
      goPrev()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="随机视频浏览"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClose={() => {
        if (open) onClose()
      }}
      onKeyDown={handleKeyDown}
      onWheel={handleWheel}
      className="fixed inset-0 m-0 h-dvh w-screen max-h-none max-w-none border-0 bg-slate-950/95 p-0 text-slate-100 backdrop:bg-slate-950/80 backdrop:backdrop-blur-md open:flex open:flex-col select-none"
    >
      {/* Top Bar */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-sky-400/20 bg-[#050b16]/90 px-3 py-2.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-2">
          <div className="inline-flex border border-sky-500/40 bg-slate-900/90 text-xs">
            <button
              type="button"
              onClick={() => onChangeScope('picks')}
              className={`cursor-pointer px-2.5 py-1 font-semibold transition-colors whitespace-nowrap ${
                scope === 'picks'
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              编辑精选
            </button>
            <button
              type="button"
              onClick={() => onChangeScope('all')}
              className={`cursor-pointer px-2.5 py-1 font-semibold transition-colors whitespace-nowrap ${
                scope === 'all'
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              10万+热门榜
            </button>
          </div>
          <span className="hidden font-mono-num text-[11px] text-slate-400 sm:inline whitespace-nowrap">
            {pool.length > 0 ? `第 ${index + 1} 条 · 池内 ${pool.length} 部` : '当前池为空'}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {pool.length > 0 && (
            <button
              type="button"
              onClick={handleReshuffle}
              title="重新洗牌"
              className="inline-flex h-8 cursor-pointer items-center gap-1 border border-slate-700 bg-slate-900 px-2.5 text-xs font-medium text-slate-200 hover:border-sky-400 hover:text-sky-300 transition-colors"
            >
              <Shuffle className="size-3.5 shrink-0" />
              <span className="hidden sm:inline">重洗</span>
            </button>
          )}
          <button
            type="button"
            autoFocus
            onClick={onClose}
            aria-label="关闭随机视频"
            title="关闭 (Esc)"
            className="inline-flex size-8 cursor-pointer items-center justify-center border border-slate-700 bg-slate-900 text-slate-300 hover:border-amber-400 hover:text-amber-300 transition-colors"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>

      {/* Main Vertical Swipe Stage */}
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchCancel}
        style={{ touchAction: 'none' }}
        className="relative flex flex-1 items-center justify-center overflow-hidden px-3 py-3 sm:px-6 sm:py-5"
      >
        {/* Subtle Edge Toast */}
        {edgeNotice && (
          <div className="pointer-events-none absolute top-3 left-1/2 z-30 -translate-x-1/2 border border-amber-400/40 bg-slate-900/95 px-3 py-1 text-xs font-medium text-amber-300 shadow-lg">
            {edgeNotice}
          </div>
        )}

        {!currentWork ? (
          <div className="w-full max-w-md border border-sky-400/25 bg-[#0a1324] p-6 text-center space-y-4 shadow-2xl">
            <div className="mx-auto flex size-11 items-center justify-center border border-amber-400/40 bg-amber-500/10 text-amber-300">
              <EyeOff className="size-5" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-base font-bold text-white">当前榜单暂无可随机的视频</h2>
              <p className="text-xs leading-relaxed text-slate-300">
                「{scope === 'all' ? '10万+热门榜' : '编辑精选'}」中的 UP 主均已被您隐藏。您可以切换另一个榜单，或关闭弹窗在首页恢复部分作者。
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onChangeScope(scope === 'all' ? 'picks' : 'all')}
                className="cursor-pointer border border-sky-400/60 bg-sky-500/20 px-3.5 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-500/30 hover:text-white transition-colors"
              >
                切换到「{scope === 'all' ? '编辑精选' : '10万+热门榜'}」
              </button>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-slate-500 transition-colors"
              >
                关闭并返回恢复作者
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Active Video Card */}
            <article
              key={`${currentWork.bvid}-${index}`}
              style={{
                transform: `translateY(${dragY}px)`,
                transition: isDragging ? 'none' : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className={`w-full max-w-xl border border-sky-400/25 bg-[#0a1324] shadow-2xl overflow-hidden flex flex-col max-h-full ${
                transitionDir === 'up'
                  ? 'animate-[randomSlideUp_220ms_ease-out]'
                  : transitionDir === 'down'
                    ? 'animate-[randomSlideDown_220ms_ease-out]'
                    : ''
              }`}
            >
              {/* Cover */}
              <div className="relative shrink-0">
                <a
                  href={currentWork.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(event) => openBilibiliVideo(event, currentWork.aid)}
                  onDragStart={(event) => event.preventDefault()}
                  style={{ touchAction: 'manipulation' }}
                  aria-label={`前往 B 站观看：${currentWork.title}`}
                  className="block cursor-pointer"
                >
                  <VideoThumbnail work={currentWork} sizes="(min-width: 640px) 576px, 100vw" />
                </a>
                <div className="pointer-events-none absolute top-2 left-2 z-20 flex items-center gap-1.5">
                  <span className="font-mono-num bg-amber-400 px-2 py-0.5 text-xs font-extrabold text-slate-950 shadow">
                    {currentWork.rank ? `#${String(currentWork.rank).padStart(2, '0')}` : '精选'}
                  </span>
                  {currentWork.published_date && (
                    <span className="font-mono-num border border-slate-700/80 bg-slate-950/85 px-1.5 py-0.5 text-[11px] text-slate-200">
                      {currentWork.published_date}
                    </span>
                  )}
                </div>
                <span
                  className={`pointer-events-none absolute top-2 right-2 z-20 px-2 py-0.5 text-[11px] font-bold shadow ${
                    currentWork.platform === '手游'
                      ? 'bg-amber-500/95 text-slate-950'
                      : 'bg-sky-600/95 text-white'
                  }`}
                >
                  {serverLabel ? `${currentWork.platform} · ${serverLabel}` : currentWork.platform}
                </span>
              </div>

              {/* Info Body (scrolls natively when overflowing before triggering card switch) */}
              <div
                ref={infoScrollRef}
                style={{ touchAction: 'pan-y' }}
                className="flex flex-1 flex-col gap-2.5 overflow-y-auto overscroll-contain p-3.5 sm:p-5 select-text"
              >
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  {videoTypes.map((type) => (
                    <span
                      key={type}
                      className="border border-sky-400/35 bg-sky-500/15 px-2 py-0.5 font-medium text-sky-300"
                    >
                      {type}
                    </span>
                  ))}
                  <span className="text-slate-400">UP：{currentWork.author}</span>
                  {currentWork.duration > 0 && (
                    <span className="font-mono-num text-slate-400">
                      · {formatDuration(currentWork.duration)}
                    </span>
                  )}
                </div>

                <h2 className="text-base font-bold leading-snug text-white sm:text-lg">
                  {currentWork.title}
                </h2>

                <p className="text-xs leading-relaxed text-slate-300 sm:text-sm whitespace-pre-line">
                  {currentWork.summary}
                </p>

                {/* Metrics */}
                <div className="font-mono-num flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-800 pt-2.5 text-xs text-slate-400">
                  <span>播放 {formatCompact(currentWork.metrics.view)}</span>
                  <span>点赞 {formatCompact(currentWork.metrics.like)}</span>
                  <span>投币 {formatCompact(currentWork.metrics.coin)}</span>
                  <span>收藏 {formatCompact(currentWork.metrics.favorite)}</span>
                </div>

                {/* Watch CTA */}
                <a
                  href={currentWork.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(event) => openBilibiliVideo(event, currentWork.aid)}
                  style={{ touchAction: 'manipulation' }}
                  className="mt-1 inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 border border-sky-400/60 bg-sky-500/20 px-4 py-2 text-sm font-bold text-sky-200 hover:bg-sky-500/30 hover:text-white transition-colors"
                >
                  <Play className="size-4 fill-current shrink-0" />
                  <span>前往 B 站观看原片</span>
                  <ExternalLink className="size-3.5 shrink-0" />
                </a>
              </div>
            </article>

            {/* Desktop Side Prev / Next Controls */}
            <div className="hidden sm:flex flex-col gap-2.5 absolute right-5 top-1/2 -translate-y-1/2 z-20">
              <button
                type="button"
                onClick={goPrev}
                disabled={index === 0}
                aria-label="上一条视频"
                title="上一条 (↑ / 下滑)"
                className="inline-flex size-11 cursor-pointer items-center justify-center border border-slate-700 bg-slate-900/90 text-slate-200 hover:border-sky-400 hover:text-sky-300 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronUp className="size-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="下一条视频"
                title="下一条 (↓ / 上滑)"
                className="inline-flex size-11 cursor-pointer items-center justify-center border border-sky-500/50 bg-sky-500/15 text-sky-200 hover:bg-sky-500/30 hover:text-white transition-colors"
              >
                <ChevronDown className="size-5" />
              </button>
            </div>
          </>
        )}
      </div>

      {/* Bottom Gesture Hint & Mobile Prev / Next Bar */}
      {currentWork && (
        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-sky-400/15 bg-[#050b16]/90 px-3 py-2 text-xs text-slate-400 sm:justify-center sm:px-5">
          <button
            type="button"
            onClick={goPrev}
            disabled={index === 0}
            className="inline-flex sm:hidden h-8 cursor-pointer items-center gap-1 border border-slate-700 bg-slate-900 px-3 font-medium text-slate-200 disabled:opacity-35"
          >
            <ChevronUp className="size-3.5" />
            <span>上一条</span>
          </button>

          <span className="truncate text-[11px] sm:text-xs text-slate-400">
            <span className="sm:hidden">上滑下一条 · 下滑上一条</span>
            <span className="hidden sm:inline">滚轮 / ↑↓ 键 / 上下滑切换视频 · Esc 退出</span>
          </span>

          <button
            type="button"
            onClick={goNext}
            className="inline-flex sm:hidden h-8 cursor-pointer items-center gap-1 border border-sky-500/50 bg-sky-500/15 px-3 font-medium text-sky-200"
          >
            <span>下一条</span>
            <ChevronDown className="size-3.5" />
          </button>
        </div>
      )}
    </dialog>
  )
}

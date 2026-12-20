import { useState } from 'react'
import { ExternalLink, Play } from 'lucide-react'
import type { RankedWork } from '../types/ranking'
import { formatCompact, formatDuration, hashString, sectorCodeFromBvid } from '../utils/format'
import { bilibiliCoverSrcSet, resizeBilibiliCover } from '../utils/coverUrl'

interface VideoThumbnailProps {
  work: RankedWork
  compact?: boolean
  hideTopMeta?: boolean
  sizes?: string
}

const CATEGORY_ACCENT: Record<string, { primary: string; secondary: string; badge: string }> = {
  会战史话: { primary: '#38bdf8', secondary: '#f59e0b', badge: 'FLEET WAR' },
  整活名场面: { primary: '#f59e0b', secondary: '#fb7185', badge: 'MEME ARCHIVE' },
  高燃语音: { primary: '#fb7185', secondary: '#38bdf8', badge: 'COMMS LOG' },
  科普攻略: { primary: '#34d399', secondary: '#38bdf8', badge: 'INTEL BRIEF' },
  官方宣传: { primary: '#a78bfa', secondary: '#38bdf8', badge: 'CCP / OFFICIAL' },
  视觉摄影: { primary: '#22d3ee', secondary: '#fde047', badge: 'DEEP SPACE' },
}

const COVER_CROP_CLASS: Record<string, string> = {
  // 放大并顶对齐裁剪底部字幕区
  BV1S5411j7GK: 'origin-top scale-[1.35] group-hover:scale-[1.4]',
}

export function VideoThumbnail({ work, compact = false, hideTopMeta = false, sizes = '100vw' }: VideoThumbnailProps) {
  const [failedUrl, setFailedUrl] = useState<string>()
  const imageSrc = work.web_cover_url !== failedUrl ? work.web_cover_url : ''
  const coverSrc = imageSrc ? resizeBilibiliCover(imageSrc, 672, 378) : ''
  const coverSrcSet = imageSrc ? bilibiliCoverSrcSet(imageSrc, [240, 360, 480, 672, 960, 1280]) : undefined
  const cropClass = COVER_CROP_CLASS[work.bvid] || 'group-hover:scale-105'
  const palette = CATEGORY_ACCENT[work.category] || CATEGORY_ACCENT['科普攻略']
  const seed = hashString(work.bvid)
  const sector = sectorCodeFromBvid(work.bvid)
  const ringX = 72 + (seed % 16)
  const ringY = 38 + ((seed >>> 4) % 24)

  if (imageSrc) {
    return (
      <div className="relative aspect-video w-full overflow-hidden bg-slate-950 border border-slate-300/60 dark:border-sky-400/20 group">
        <img
          src={coverSrc}
          srcSet={coverSrcSet}
          sizes={sizes}
          alt={work.title}
          loading="lazy"
          decoding="async"
          draggable={false}
          referrerPolicy="no-referrer"
          onError={() => setFailedUrl(imageSrc)}
          className={`h-full w-full object-cover transition-transform duration-300 ${cropClass}`}
        />
        <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 text-xs font-medium text-sky-200">
          <Play className="w-4 h-4 fill-current" />
          <span>前往 B 站原作</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </div>
        <span className="font-mono-num absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-medium bg-slate-950/85 text-slate-100 border border-slate-700/80">
          <Play className="w-2.5 h-2.5 text-sky-400 fill-current shrink-0" />
          <span>{formatCompact(work.metrics.view)}</span>
        </span>
        {work.duration > 0 && (
          <span className="font-mono-num absolute bottom-1.5 right-1.5 px-1.5 py-0.5 text-[10px] font-medium bg-slate-950/85 text-slate-100 border border-slate-700/80">
            {formatDuration(work.duration)}
          </span>
        )}
      </div>
    )
  }

  return (
    <div className="relative aspect-video w-full overflow-hidden bg-[#070e1d] border border-slate-300/70 dark:border-sky-400/25 select-none group">
      {/* Deterministic EVE Tactical Radar SVG Backdrop */}
      <svg
        viewBox="0 0 320 180"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`g-${work.bvid}`} cx={`${ringX}%`} cy={`${ringY}%`} r="62%">
            <stop offset="0%" stopColor={palette.primary} stopOpacity="0.28" />
            <stop offset="60%" stopColor={palette.secondary} stopOpacity="0.06" />
            <stop offset="100%" stopColor="#050a14" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="320" height="180" fill="#070e1d" />
        <rect width="320" height="180" fill={`url(#g-${work.bvid})`} />
        {/* Tactical Grid */}
        <g stroke="#38bdf8" strokeOpacity="0.08" strokeWidth="0.7">
          <line x1="0" y1="45" x2="320" y2="45" />
          <line x1="0" y1="90" x2="320" y2="90" />
          <line x1="0" y1="135" x2="320" y2="135" />
          <line x1="80" y1="0" x2="80" y2="180" />
          <line x1="160" y1="0" x2="160" y2="180" />
          <line x1="240" y1="0" x2="240" y2="180" />
        </g>
        {/* Orbital Target Rings */}
        <circle
          cx={ringX * 3.2}
          cy={ringY * 1.8}
          r="54"
          fill="none"
          stroke={palette.primary}
          strokeOpacity="0.34"
          strokeWidth="1"
          strokeDasharray="6 4"
        />
        <circle
          cx={ringX * 3.2}
          cy={ringY * 1.8}
          r="28"
          fill="none"
          stroke={palette.secondary}
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        <line
          x1={ringX * 3.2 - 70}
          y1={ringY * 1.8}
          x2={ringX * 3.2 + 70}
          y2={ringY * 1.8}
          stroke={palette.primary}
          strokeOpacity="0.2"
          strokeWidth="0.8"
        />
        {/* Star Dots */}
        {Array.from({ length: 8 }).map((_, idx) => {
          const sx = ((seed + idx * 73) % 290) + 15
          const sy = ((seed >>> (idx % 8)) + idx * 41) % 155 + 12
          return (
            <circle
              key={idx}
              cx={sx}
              cy={sy}
              r={idx % 3 === 0 ? 1.5 : 1}
              fill={idx % 2 === 0 ? '#bae6fd' : '#fde68a'}
              fillOpacity="0.55"
            />
          )
        })}
      </svg>

      {/* Overlay Tactical Metadata */}
      <div className="relative z-10 h-full w-full p-2.5 flex flex-col justify-between">
        {hideTopMeta ? (
          <div className="h-5" aria-hidden="true" />
        ) : (
          <div className="flex items-center justify-between gap-1 text-[10px] font-mono-num">
            <span
              className="px-1.5 py-0.5 font-semibold tracking-wider border"
              style={{
                color: palette.primary,
                borderColor: `${palette.primary}55`,
                backgroundColor: 'rgba(7, 14, 29, 0.82)',
              }}
            >
              {palette.badge}
            </span>
            <span className="text-slate-400 tracking-wider">{sector}</span>
          </div>
        )}

        <div className="my-auto pr-4">
          <p
            className={`font-semibold text-slate-100 leading-snug line-clamp-2 drop-shadow ${
              compact ? 'text-[11px]' : 'text-xs'
            }`}
          >
            {work.short_title}
          </p>
        </div>

        <div className="flex items-center justify-between gap-1 text-[10px] font-mono-num text-slate-300/90">
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-slate-950/85 border border-slate-700/80 text-slate-100">
            <Play className="w-2.5 h-2.5 text-sky-400 fill-current shrink-0" />
            <span>{formatCompact(work.metrics.view)}</span>
          </span>
          {work.duration > 0 && (
            <span className="px-1.5 py-0.5 bg-slate-950/85 border border-slate-700/80 text-slate-100">
              {formatDuration(work.duration)}
            </span>
          )}
        </div>
      </div>

      {/* Hover CTA Overlay */}
      <div className="absolute inset-0 z-20 bg-slate-950/75 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 text-xs font-medium text-sky-300">
        <Play className="w-4 h-4 fill-current" />
        <span>前往 B 站原作</span>
        <ExternalLink className="w-3.5 h-3.5" />
      </div>
    </div>
  )
}

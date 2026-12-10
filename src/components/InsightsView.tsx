import { useState } from 'react'
import type { MouseEvent } from 'react'
import type { RankedWork, RankingIssue } from '../types/ranking'
import { formatCompact, formatObservedTime } from '../utils/format'
import { bilibiliSpaceUrl, openBilibiliSpace } from '../utils/bilibiliLink'

function CategoryChart({ counts, views }: { counts: Map<string, number>; views: Map<string, number> }) {
  const categories = [...counts].sort((a, b) => b[1] - a[1])
  const totalCount = [...counts.values()].reduce((sum, v) => sum + v, 0) || 1
  const totalViews = [...views.values()].reduce((sum, v) => sum + v, 0) || 1
  const maxCount = Math.max(1, ...counts.values())
  const maxViews = Math.max(1, ...views.values())
  return (
    <section className="hud-panel min-w-0 p-4 sm:p-5">
      <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <h2 className="text-lg font-semibold">各题材的上榜作品数与累计播放量</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">条形以各自最高值为满格，括号内为当前范围占比</p>
      </div>
      {categories.length === 0 ? <p className="text-sm">此范围暂无作品。</p> : (
        <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
          {/* Desktop Column Headers */}
          <div className="hidden pb-2 text-[11px] font-semibold tracking-wider text-slate-500 dark:text-slate-400 sm:grid sm:grid-cols-[120px_minmax(0,1fr)_minmax(0,1fr)] sm:gap-5">
            <span>题材</span>
            <span>上榜作品数</span>
            <span>累计播放量</span>
          </div>
          {categories.map(([category, count], idx) => {
            const total = views.get(category) ?? 0
            const countShare = (count / totalCount) * 100
            const viewShare = (total / totalViews) * 100
            return (
              <div
                key={category}
                className="grid grid-cols-1 gap-2 py-3 transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-900/40 sm:grid-cols-[120px_minmax(0,1fr)_minmax(0,1fr)] sm:items-center sm:gap-5"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 shrink-0 rounded-xs"
                    style={{ backgroundColor: sliceColors[idx % sliceColors.length] }}
                  />
                  <span className="truncate">{category}</span>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:contents">
                  <div className="min-w-0">
                    <div className="flex items-baseline justify-between gap-1 text-xs">
                      <span className="font-mono-num font-semibold text-slate-900 dark:text-white">{asWorks(count)}</span>
                      <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400">{countShare.toFixed(1)}%</span>
                    </div>
                    <div aria-hidden="true" className="mt-1.5 h-2 overflow-hidden bg-slate-200/80 dark:bg-slate-800">
                      <div
                        className="h-full bg-gradient-to-r from-sky-500 to-sky-600 dark:from-sky-400 dark:to-sky-500"
                        style={{ width: `${(count / maxCount) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-baseline justify-between gap-1 text-xs">
                      <span className="font-mono-num font-semibold text-slate-900 dark:text-white">{formatCompact(total)}</span>
                      <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400">{viewShare.toFixed(1)}%</span>
                    </div>
                    <div aria-hidden="true" className="mt-1.5 h-2 overflow-hidden bg-slate-200/80 dark:bg-slate-800">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 to-amber-600 dark:from-amber-400 dark:to-amber-500"
                        style={{ width: `${(total / maxViews) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

const platforms = ['全部', '端游', '手游'] as const
const asWorks = (value: number) => `${value} 部`

const creatorTypes: Record<string, string> = {
  会战史话: '战史与战报类',
  整活名场面: '整活与名场面类',
  科普攻略: '科普与攻略类',
  高燃语音: '舰队语音类',
  官方宣传: '宣传内容类',
  视觉摄影: '实机与影像类',
}

const sliceColors = ['#0369a1', '#b45309', '#7c3aed', '#047857', '#be185d', '#1d4ed8', '#9f1239', '#0f766e', '#a16207', '#475569', '#6d28d9', '#a21caf']
const creatorMids: Record<string, number | undefined> = {
  hitncl: 1736544,
  银色汤勺: 54969171,
  舰长白杉: 27285042,
  EVE无烬星河: 430385923,
  EVE星战前夜晨曦: 252343573,
  源计划喷: 353731697,
  '4399游戏盒': 251347544,
}
const pcHomepage = 'https://evepc.163.com/'
const mobileHomepage = 'https://evem.163.com/index.html'
const textLink = 'text-sky-700 underline underline-offset-4 dark:text-sky-300'

function OutboundLink({ href, children, onClick }: { href: string; children: string; onClick?: (event: MouseEvent<HTMLAnchorElement>) => void }) {
  return (
    <a className={textLink} href={href} target="_blank" rel="noopener noreferrer" onClick={onClick}>
      {children}<span aria-hidden="true" className="inline-block text-[0.85em] leading-none">{'\u00a0↗'}</span>
    </a>
  )
}

function CreatorLink({ mid, children }: { mid: number; children: string }) {
  return <OutboundLink href={bilibiliSpaceUrl(mid)} onClick={event => openBilibiliSpace(event, mid)}>{children}</OutboundLink>
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
}

function donutArcPath(cx: number, cy: number, outerR: number, innerR: number, startDeg: number, endDeg: number) {
  const sweep = endDeg - startDeg
  // Full circle fallback (single slice = 100%)
  if (sweep >= 359.99) {
    return [
      `M ${cx} ${cy - outerR}`,
      `A ${outerR} ${outerR} 0 1 1 ${cx} ${cy + outerR}`,
      `A ${outerR} ${outerR} 0 1 1 ${cx} ${cy - outerR}`,
      `M ${cx} ${cy - innerR}`,
      `A ${innerR} ${innerR} 0 1 0 ${cx} ${cy + innerR}`,
      `A ${innerR} ${innerR} 0 1 0 ${cx} ${cy - innerR}`,
      'Z',
    ].join(' ')
  }
  const largeArc = sweep > 180 ? 1 : 0
  const oStart = polarToCartesian(cx, cy, outerR, startDeg)
  const oEnd = polarToCartesian(cx, cy, outerR, endDeg)
  const iEnd = polarToCartesian(cx, cy, innerR, endDeg)
  const iStart = polarToCartesian(cx, cy, innerR, startDeg)
  return [
    `M ${oStart.x.toFixed(2)} ${oStart.y.toFixed(2)}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${oEnd.x.toFixed(2)} ${oEnd.y.toFixed(2)}`,
    `L ${iEnd.x.toFixed(2)} ${iEnd.y.toFixed(2)}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${iStart.x.toFixed(2)} ${iStart.y.toFixed(2)}`,
    'Z',
  ].join(' ')
}

function CreatorPie({ works }: { works: RankedWork[] }) {
  const [activeKey, setActiveKey] = useState<string | null>(null)
  const byAuthor = new Map<string, RankedWork[]>()
  for (const work of works) {
    const entries = byAuthor.get(work.author) ?? []
    entries.push(work)
    byAuthor.set(work.author, entries)
  }
  const authors = [...byAuthor].sort(([a, left], [b, right]) => right.length - left.length || a.localeCompare(b, 'zh-CN'))
  const featured = new Set(authors.slice(0, 3).map(([name]) => name))
  if (byAuthor.has('舰长白杉')) featured.add('舰长白杉')
  const groups = new Map<string, { label: string; count: number }>()
  for (const [name, entries] of authors) {
    if (featured.has(name)) continue
    const counts = new Map<string, number>()
    for (const work of entries) {
      const isDiscussion = work.category === '科普攻略' && /杂谈|奇谈|评测|反坑局/.test(work.title)
      const type = isDiscussion ? '杂谈与评测类' : creatorTypes[work.category] ?? '其他题材'
      counts.set(type, (counts.get(type) ?? 0) + 1)
    }
    const dominant = [...counts].find(([, count]) => count > entries.length / 2)
    const label = dominant?.[0] ?? '多题材类'
    const group = groups.get(label) ?? { label, count: 0 }
    group.count += entries.length
    groups.set(label, group)
  }
  const slices = [
    ...authors
      .filter(([name]) => featured.has(name))
      .map(([label, entries]) => ({ key: `up-${label}`, label, count: entries.length, isFeatured: true })),
    ...[...groups.values()]
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'zh-CN'))
      .map(group => ({ key: `cat-${group.label}`, label: group.label, count: group.count, isFeatured: false })),
  ]

  let cursorDeg = 0
  const segments = slices.map((slice, index) => {
    const share = works.length ? (slice.count / works.length) * 100 : 0
    const spanDeg = (share / 100) * 360
    const startDeg = cursorDeg
    const endDeg = cursorDeg + spanDeg
    cursorDeg = endDeg
    return {
      ...slice,
      share,
      color: sliceColors[index % sliceColors.length],
      mid: slice.isFeatured ? creatorMids[slice.label] : undefined,
      startDeg,
      endDeg,
    }
  })

  const activeSegment = segments.find(segment => segment.key === activeKey) ?? null
  const featuredSegments = segments.filter(segment => segment.isFeatured)
  const groupSegments = segments.filter(segment => !segment.isFeatured)

  const renderLegendRow = (segment: (typeof segments)[number]) => {
    const isActive = activeSegment?.key === segment.key
    const isDimmed = activeSegment !== null && !isActive
    return (
      <li
        key={segment.key}
        onMouseEnter={() => setActiveKey(segment.key)}
        onMouseLeave={() => setActiveKey(null)}
        onClick={() => setActiveKey(prev => (prev === segment.key ? null : segment.key))}
        className={`flex items-center justify-between gap-2 border px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${
          isActive
            ? 'border-sky-500/70 bg-sky-500/10 dark:border-sky-400/70 dark:bg-sky-500/15'
            : 'border-slate-200/80 bg-slate-50/70 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-slate-700'
        } ${isDimmed ? 'opacity-65' : 'opacity-100'}`}
      >
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 shrink-0 rounded-xs"
            style={{ backgroundColor: segment.color }}
          />
          <span className="truncate font-medium text-slate-800 dark:text-slate-100">
            {segment.mid ? (
              <span onClick={event => event.stopPropagation()}>
                <CreatorLink mid={segment.mid}>{segment.label}</CreatorLink>
              </span>
            ) : (
              segment.label
            )}
          </span>
        </div>
        <div className="font-mono-num shrink-0 text-right text-[11px] text-slate-600 dark:text-slate-300">
          <span className="font-semibold text-slate-900 dark:text-white">{asWorks(segment.count)}</span>
          <span className="ml-1.5 text-slate-500 dark:text-slate-400">{segment.share.toFixed(1)}%</span>
        </div>
      </li>
    )
  }

  return (
    <section className="hud-panel min-w-0 p-4 sm:p-5">
      <h2 className="mb-1.5 text-lg font-semibold">UP 主与内容类型的上榜作品占比</h2>
      <p className="text-sm text-slate-600 dark:text-slate-300">
        单列当前筛选范围内上榜作品最多的三位 UP 主{byAuthor.has('舰长白杉') && '及舰长白杉'}，其余按主要题材合并。
      </p>
      {slices.length === 0 ? <p className="mt-4 text-sm">此范围暂无作品。</p> : (
        <div className="mt-4 flex flex-col items-center gap-5 md:flex-row md:items-center md:gap-7">
          {/* Interactive SVG Donut Chart */}
          <div className="relative h-48 w-48 shrink-0 sm:h-56 sm:w-56">
            <svg
              viewBox="0 0 220 220"
              className="h-full w-full overflow-visible"
              role="img"
              aria-label={`UP 主与内容类型的上榜作品占比环形图，共 ${works.length} 部作品`}
            >
              {segments.map(segment => {
                const isActive = activeSegment?.key === segment.key
                const isDimmed = activeSegment !== null && !isActive
                const outerR = isActive ? 98 : 92
                const innerR = 58
                return (
                  <path
                    key={segment.key}
                    d={donutArcPath(110, 110, outerR, innerR, segment.startDeg, segment.endDeg)}
                    fill={segment.color}
                    stroke="currentColor"
                    strokeWidth={segments.length > 1 ? 1.5 : 0}
                    className={`cursor-pointer text-white transition-all duration-150 dark:text-slate-950 ${
                      isDimmed ? 'opacity-40' : 'opacity-100'
                    }`}
                    onMouseEnter={() => setActiveKey(segment.key)}
                    onMouseLeave={() => setActiveKey(null)}
                    onClick={() => setActiveKey(prev => (prev === segment.key ? null : segment.key))}
                  >
                    <title>{`${segment.label}：${asWorks(segment.count)}（${segment.share.toFixed(1)}%）`}</title>
                  </path>
                )
              })}
            </svg>
            {/* Center Readout */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
              {activeSegment ? (
                <>
                  <span className="max-w-[96px] truncate text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    {activeSegment.label}
                  </span>
                  <strong className="font-mono-num mt-0.5 text-lg font-extrabold text-slate-900 dark:text-white">
                    {activeSegment.share.toFixed(1)}%
                  </strong>
                  <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400">
                    {asWorks(activeSegment.count)}
                  </span>
                </>
              ) : (
                <>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">样本总数</span>
                  <strong className="font-mono-num mt-0.5 text-xl font-extrabold text-slate-900 dark:text-white">
                    {works.length}
                    <span className="ml-0.5 text-xs font-normal text-slate-500">部</span>
                  </strong>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500">悬停/点击查看</span>
                </>
              )}
            </div>
          </div>

          {/* Structured Legend */}
          <div className="w-full min-w-0 flex-1 space-y-3">
            {featuredSegments.length > 0 && (
              <div>
                <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-slate-500 dark:text-slate-400">
                  头部上榜 UP 主
                </p>
                <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {featuredSegments.map(renderLegendRow)}
                </ul>
              </div>
            )}
            {groupSegments.length > 0 && (
              <div>
                <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-slate-500 dark:text-slate-400">
                  其余创作者（按主要题材合并）
                </p>
                <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {groupSegments.map(renderLegendRow)}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
      <p className="mt-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
        分类只看本榜作品。某题材超过该 UP 主上榜作品的一半时归入该类，其余归为多题材。科普攻略中标题含杂谈、奇谈、评测或反坑局的作品归为杂谈与评测。
      </p>
    </section>
  )
}

type YearNote = {
  year: number
  title: string
  detail: string
  authorKey?: string
  authorDisplay?: string
  mid?: number
  href?: string
  linkMobileTitle?: boolean
}

const yearNotes: YearNote[] = [
  {
    year: 2017,
    title: 'H 叔记录欧服华人会战',
    authorKey: 'hitncl',
    authorDisplay: 'H 叔（hitncl）',
    mid: creatorMids.hitncl,
    detail: '他用游戏实录和舰队原声记录了欧服华人玩家的南方战争、反围剿和千人会战。',
  },
  {
    year: 2021,
    title: '网易代理国服后的内容热度',
    href: pcHomepage,
    linkMobileTitle: true,
    detail: '端游国服于 2020 年公测，手游',
  },
  {
    year: 2024,
    title: '银色汤勺讲述 EVE 的战场与玩家社会',
    authorKey: '银色汤勺',
    authorDisplay: '银色汤勺',
    mid: creatorMids.银色汤勺,
    detail: '他记录了欧服会战、旗舰驰援和双语舰队指挥，也用联盟会议录音、泰坦制造和战损估值，解释玩家怎样组织舰队、筹备资源和维系联盟。',
  },
]

const platformYearNotes: Record<(typeof platforms)[number], YearNote[]> = {
  全部: yearNotes,
  端游: [
    yearNotes[0],
    { year: 2022, title: '国服会战与玩家名场面', detail: '这一年有星城攻防、舰队语音和「遥修老李」等玩家故事上榜。' },
    yearNotes[2],
  ],
  手游: [
    { year: 2021, title: '《无烬星河》国服公测', href: mobileHomepage, detail: '手游榜的投稿峰值，公测预告、新手指南和玩家二创集中上榜。' },
  ],
}

/** Fritsch-Carlson 单调三次样条路径，平滑且永不越界下穿 X 轴 */
function monotoneCurvePath(pts: Array<{ x: number; y: number }>): string {
  if (pts.length === 0) return ''
  if (pts.length === 1) return `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`
  if (pts.length === 2) {
    return `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)} L ${pts[1].x.toFixed(2)} ${pts[1].y.toFixed(2)}`
  }
  const n = pts.length
  const d: number[] = []
  const m: number[] = new Array(n).fill(0)
  for (let i = 0; i < n - 1; i++) {
    const dx = pts[i + 1].x - pts[i].x
    d.push(dx === 0 ? 0 : (pts[i + 1].y - pts[i].y) / dx)
  }
  m[0] = d[0]
  m[n - 1] = d[n - 2]
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) {
      m[i] = 0
    } else {
      m[i] = (d[i - 1] + d[i]) / 2
    }
  }
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = 0
      m[i + 1] = 0
    } else {
      const a = m[i] / d[i]
      const b = m[i + 1] / d[i]
      const h = Math.hypot(a, b)
      if (h > 3) {
        const s = 3 / h
        m[i] = s * a * d[i]
        m[i + 1] = s * b * d[i]
      }
    }
  }
  const cmds = [`M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`]
  for (let i = 0; i < n - 1; i++) {
    const dx = (pts[i + 1].x - pts[i].x) / 3
    const cp1x = pts[i].x + dx
    const cp1y = pts[i].y + m[i] * dx
    const cp2x = pts[i + 1].x - dx
    const cp2y = pts[i + 1].y - m[i + 1] * dx
    cmds.push(
      `C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${pts[i + 1].x.toFixed(2)} ${pts[i + 1].y.toFixed(2)}`,
    )
  }
  return cmds.join(' ')
}

function YearTrend({
  works,
  years,
  yearViews,
  platform,
}: {
  works: RankedWork[]
  years: Map<string, number>
  yearViews: Map<string, number>
  platform: keyof typeof platformYearNotes
}) {
  const [activeYear, setActiveYear] = useState<number | null>(null)
  const sorted = [...years.keys()].filter(year => /^\d{4}$/.test(year)).sort()
  const first = Number(sorted[0])
  const last = Number(sorted.at(-1))
  const points = sorted.length
    ? Array.from({ length: last - first + 1 }, (_, i) => ({
      year: first + i,
      count: years.get(String(first + i)) ?? 0,
      views: yearViews.get(String(first + i)) ?? 0,
    }))
    : []

  const peakCount = Math.max(1, ...points.map(point => point.count))
  const peakViews = Math.max(1, ...points.map(point => point.views))
  const countStep = [1, 2, 5, 10, 15, 20].find(step => step * 4 >= peakCount) ?? Math.ceil(peakCount / 40) * 10
  const viewsStep = [100_000, 250_000, 500_000, 1_000_000, 2_000_000, 3_000_000, 5_000_000].find(step => step * 4 >= peakViews)
    ?? Math.ceil(peakViews / 4_000_000) * 1_000_000
  const ticks = Array.from({ length: 5 }, (_, index) => ({ count: index * countStep, views: index * viewsStep }))

  const plotLeft = 42
  const plotRight = 656
  const plotTop = 34
  const plotBottom = 234
  const plotW = plotRight - plotLeft
  const plotH = plotBottom - plotTop

  const slotW = points.length > 0 ? plotW / points.length : plotW
  const barW = Math.max(10, Math.min(28, slotW * 0.52))
  const x = (index: number) => plotLeft + slotW * (index + 0.5)
  const countY = (count: number) => plotBottom - (plotH * count) / (countStep * 4)
  const viewsY = (views: number) => plotBottom - (plotH * views) / (viewsStep * 4)

  const curvePts = points.map((point, i) => ({ x: x(i), y: viewsY(point.views) }))
  const curvePath = monotoneCurvePath(curvePts)
  const areaPath =
    curvePts.length > 1
      ? `${curvePath} L ${curvePts[curvePts.length - 1].x.toFixed(2)} ${plotBottom} L ${curvePts[0].x.toFixed(2)} ${plotBottom} Z`
      : ''

  const labelStep = points.length <= 12 ? 1 : Math.max(1, Math.ceil((points.length - 1) / 8))
  const notes = platformYearNotes[platform].filter(note => years.has(String(note.year)))
  const noteByYear = new Map(notes.map((note, idx) => [note.year, idx + 1]))
  const activePoint = points.find(point => point.year === activeYear) ?? null
  const gradPrefix = `yt-${platform}`

  return (
    <section className="hud-panel min-w-0 p-4 sm:p-5">
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-semibold">按投稿年份统计的作品数与累计播放量</h2>
        {points.length > 0 && (
          <div className="font-mono-num inline-flex items-center gap-2.5 self-start border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs dark:border-slate-700/80 dark:bg-slate-900/70 sm:self-auto">
            {activePoint ? (
              <>
                <span className="font-bold text-slate-900 dark:text-white">{activePoint.year} 年</span>
                <span className="text-sky-700 dark:text-sky-400">{asWorks(activePoint.count)}</span>
                <span className="text-slate-300 dark:text-slate-600">|</span>
                <span className="text-amber-700 dark:text-amber-400">{formatCompact(activePoint.views)} 播放</span>
              </>
            ) : (
              <span className="text-slate-500 dark:text-slate-400">悬停或点击年份查看明细</span>
            )}
          </div>
        )}
      </div>

      {points.length === 0 ? <p className="text-sm">此范围暂无有投稿年份的作品。</p> : (
        <>
          <ul className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-600 dark:text-slate-300">
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="inline-block h-2.5 w-3.5 rounded-xs bg-sky-500/85 dark:bg-sky-400/85" />
              <span>上榜作品数（左轴 · 柱状）</span>
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="inline-flex items-center">
                <span className="h-0.5 w-4 bg-amber-600 dark:bg-amber-400" />
                <span className="-ml-2.5 h-2 w-2 rounded-full border border-white bg-amber-600 dark:border-slate-950 dark:bg-amber-400" />
              </span>
              <span>累计播放量（右轴 · 曲线）</span>
            </li>
          </ul>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox="0 0 720 270"
              className="mx-auto block w-full min-w-[320px]"
              role="img"
              aria-label="各投稿年份的上榜作品数柱状图和累计播放量折线组合图"
              onMouseLeave={() => setActiveYear(null)}
            >
              <defs>
                <linearGradient id={`${gradPrefix}-bar`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.88" />
                  <stop offset="100%" stopColor="#0284c7" stopOpacity="0.48" />
                </linearGradient>
                <linearGradient id={`${gradPrefix}-bar-active`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" stopOpacity="1" />
                  <stop offset="100%" stopColor="#0284c7" stopOpacity="0.85" />
                </linearGradient>
                <linearGradient id={`${gradPrefix}-area`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Horizontal Gridlines & Dual Axis Ticks */}
              {ticks.map((tick, idx) => {
                const ty = countY(tick.count)
                return (
                  <g key={tick.count}>
                    <line
                      x1={plotLeft}
                      x2={plotRight}
                      y1={ty}
                      y2={ty}
                      stroke="currentColor"
                      strokeDasharray={idx === 0 ? undefined : '3 4'}
                      className={idx === 0 ? 'text-slate-300 dark:text-slate-700' : 'text-slate-200 dark:text-slate-800'}
                    />
                    <text
                      x={plotLeft - 8}
                      y={ty + 3.5}
                      textAnchor="end"
                      fontSize="11"
                      className="font-mono-num fill-sky-700/90 dark:fill-sky-400/90"
                    >
                      {tick.count}
                    </text>
                    <text
                      x={plotRight + 8}
                      y={ty + 3.5}
                      textAnchor="start"
                      fontSize="11"
                      className="font-mono-num fill-amber-700/90 dark:fill-amber-400/90"
                    >
                      {tick.views === 0 ? '0' : formatCompact(tick.views)}
                    </text>
                  </g>
                )
              })}

              {/* Hover Column Backdrop */}
              {points.map((point, i) => {
                if (activePoint?.year !== point.year) return null
                return (
                  <rect
                    key={`hl-${point.year}`}
                    x={plotLeft + slotW * i}
                    y={plotTop}
                    width={slotW}
                    height={plotH}
                    className="fill-sky-500/8 dark:fill-sky-400/10"
                  />
                )
              })}

              {/* Soft Amber Area Under Views Curve */}
              {areaPath && (
                <path d={areaPath} fill={`url(#${gradPrefix}-area)`} pointerEvents="none" />
              )}

              {/* Sky Blue Bars for Works Count */}
              {points.map((point, i) => {
                const isActive = activePoint?.year === point.year
                const barTop = countY(point.count)
                const barHeight = Math.max(0, plotBottom - barTop)
                return (
                  <rect
                    key={`bar-${point.year}`}
                    x={x(i) - barW / 2}
                    y={barTop}
                    width={barW}
                    height={barHeight}
                    rx={barHeight > 3 ? 2 : 0}
                    fill={isActive ? `url(#${gradPrefix}-bar-active)` : `url(#${gradPrefix}-bar)`}
                    className="transition-opacity duration-150"
                    opacity={activePoint && !isActive ? 0.55 : 1}
                  />
                )
              })}

              {/* Smooth Amber Curve for Cumulative Views */}
              {curvePath && (
                <path
                  d={curvePath}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-amber-600 dark:text-amber-400"
                  pointerEvents="none"
                />
              )}

              {/* Data Nodes & Milestone Badges */}
              {points.map((point, i) => {
                const cx = x(i)
                const vy = viewsY(point.views)
                const isActive = activePoint?.year === point.year
                const noteIndex = noteByYear.get(point.year)
                const topDataY = Math.min(countY(point.count), vy)
                const showYearLabel =
                  isActive ||
                  i === points.length - 1 ||
                  (i % labelStep === 0 && i <= points.length - 1 - Math.floor(labelStep / 2))

                return (
                  <g key={`pt-${point.year}`}>
                    {noteIndex !== undefined && (
                      <g aria-hidden="true">
                        <line
                          x1={cx}
                          x2={cx}
                          y1={24}
                          y2={Math.max(26, topDataY - 6)}
                          stroke="currentColor"
                          strokeDasharray="2 2"
                          strokeWidth="1"
                          className={isActive ? 'text-amber-600 dark:text-amber-300' : 'text-amber-500/55 dark:text-amber-400/50'}
                        />
                        <circle
                          cx={cx}
                          cy={15}
                          r={isActive ? 10 : 8.5}
                          className={isActive ? 'fill-amber-600 dark:fill-amber-400' : 'fill-amber-500 dark:fill-amber-400/90'}
                        />
                        <text
                          x={cx}
                          y={18.5}
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight="700"
                          className="font-mono-num fill-white dark:fill-slate-950"
                        >
                          {noteIndex}
                        </text>
                      </g>
                    )}

                    <circle
                      cx={cx}
                      cy={vy}
                      r={isActive ? 5.2 : 3.4}
                      className="fill-amber-600 stroke-white transition-all duration-150 dark:fill-amber-400 dark:stroke-slate-950"
                      strokeWidth={isActive ? 2 : 1.5}
                      pointerEvents="none"
                    />

                    {showYearLabel && (
                      <text
                        x={cx}
                        y={254}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight={isActive ? '700' : '400'}
                        className={`font-mono-num ${
                          isActive
                            ? 'fill-slate-900 dark:fill-white'
                            : 'fill-slate-500 dark:fill-slate-400'
                        }`}
                      >
                        {point.year}
                      </text>
                    )}

                    {/* Full-column interactive hit target */}
                    <rect
                      x={plotLeft + slotW * i}
                      y={0}
                      width={slotW}
                      height={plotBottom + 24}
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setActiveYear(point.year)}
                      onClick={() => setActiveYear(prev => (prev === point.year ? null : point.year))}
                    >
                      <title>{point.year} 年 · {asWorks(point.count)} · {point.views.toLocaleString('zh-CN')} 次播放</title>
                    </rect>
                  </g>
                )
              })}
            </svg>
          </div>

          {notes.length > 0 && (
            <div className="mt-4">
              <ol className={notes.length > 1 ? 'grid gap-2.5 sm:grid-cols-3' : 'grid gap-2.5'}>
                {notes.map((note, i) => {
                  const isActive = activePoint?.year === note.year
                  return (
                    <li
                      key={note.year}
                      onMouseEnter={() => setActiveYear(note.year)}
                      onMouseLeave={() => setActiveYear(null)}
                      className={`border p-3 text-sm transition-colors ${
                        isActive
                          ? 'border-amber-500/80 bg-amber-500/8 dark:border-amber-400/70 dark:bg-amber-400/10'
                          : 'border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-900/40'
                      }`}
                    >
                      <p className="mb-1 flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-300">
                        <span className="font-mono-num inline-flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-white dark:bg-amber-400 dark:text-slate-950">
                          {i + 1}
                        </span>
                        <span className="font-mono-num font-semibold">{note.year} 年</span>
                        <span className="text-slate-400">·</span>
                        <span className="font-mono-num">{years.get(String(note.year))} 部</span>
                      </p>
                      <p className="font-semibold">
                        {note.mid ? <CreatorLink mid={note.mid}>{note.title}</CreatorLink> : note.href
                          ? <OutboundLink href={note.href}>{note.title}</OutboundLink>
                          : note.title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {note.authorKey && (() => {
                          const totalInYear = years.get(String(note.year)) ?? 0
                          const authorInYear = works.filter(
                            w => w.published_date.startsWith(String(note.year)) && w.author === note.authorKey,
                          ).length
                          return authorInYear > 0
                            ? `当年 ${totalInYear} 部上榜作品中，${authorInYear} 部来自${note.authorDisplay ?? note.authorKey}。`
                            : null
                        })()}
                        {note.detail}
                        {note.linkMobileTitle && <><OutboundLink href={mobileHomepage}>《无烬星河》</OutboundLink>随后于 2021 年上线。</>}
                      </p>
                    </li>
                  )
                })}
              </ol>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">标注提供当年背景，峰值按视频投稿年份统计。</p>
            </div>
          )}

          <details className="mt-3 text-sm">
            <summary className="cursor-pointer text-xs font-medium text-sky-700 hover:underline dark:text-sky-400">
              查看逐年作品数与播放量明细
            </summary>
            <dl className="mt-2 grid grid-cols-2 gap-x-4 sm:grid-cols-4">
              {points.map(point => (
                <div key={point.year} className="min-w-0 border-t border-slate-200 py-2 dark:border-slate-800">
                  <dt className="font-mono-num text-xs font-semibold text-slate-800 dark:text-slate-200">{point.year} 年</dt>
                  <dd className="font-mono-num text-xs text-slate-600 dark:text-slate-400">
                    {asWorks(point.count)} · {formatCompact(point.views)}
                  </dd>
                </div>
              ))}
            </dl>
          </details>
        </>
      )}
      {!!years.get('未知') && <p className="mt-2 text-sm">投稿年份未知：{asWorks(years.get('未知')!)} · {(yearViews.get('未知') ?? 0).toLocaleString('zh-CN')} 次播放</p>}
      <p className="mt-3 text-xs text-slate-600 dark:text-slate-300">播放量按视频投稿年份归组，使用榜单快照中的累计播放量。</p>
    </section>
  )
}

export function InsightsView({ issue }: { issue: RankingIssue }) {
  const [platform, setPlatform] = useState<(typeof platforms)[number]>('全部')
  const works = issue.works.filter(work => platform === '全部' || work.platform === platform)
  const categoryViews = new Map<string, number>()
  const categoryCounts = new Map<string, number>()
  const years = new Map<string, number>()
  const yearViews = new Map<string, number>()
  let views = 0
  for (const work of works) {
    categoryViews.set(work.category, (categoryViews.get(work.category) ?? 0) + work.metrics.view)
    categoryCounts.set(work.category, (categoryCounts.get(work.category) ?? 0) + 1)
    const year = work.published_date.slice(0, 4) || '未知'
    years.set(year, (years.get(year) ?? 0) + 1)
    yearViews.set(year, (yearViews.get(year) ?? 0) + work.metrics.view)
    views += work.metrics.view
  }
  const platformCounts: Record<(typeof platforms)[number], number> = {
    全部: issue.works.length,
    端游: issue.works.filter(w => w.platform === '端游').length,
    手游: issue.works.filter(w => w.platform === '手游').length,
  }
  const topViews = works.map(work => work.metrics.view).sort((a, b) => b - a).slice(0, 10).reduce((sum, value) => sum + value, 0)
  const share = views ? topViews / views * 100 : 0
  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="font-mono-num text-[11px] tracking-[0.22em] text-sky-600 uppercase dark:text-sky-400">
            RANKING TELEMETRY // DATA INSIGHTS
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">榜单观察</h1>
          <p className="text-xs text-slate-600 dark:text-slate-300 sm:text-sm">B 站 EVE 热门视频的题材、创作者与年份分布</p>
        </div>

        <div
          role="group"
          aria-label="视频平台"
          className="flex w-full items-center gap-1 border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900 sm:w-auto"
        >
          {platforms.map(item => (
            <button
              key={item}
              aria-pressed={platform === item}
              onClick={() => setPlatform(item)}
              type="button"
              className={`flex-1 cursor-pointer whitespace-nowrap px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 sm:flex-none ${
                platform === item
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              {item} ({platformCounts[item]})
            </button>
          ))}
        </div>
      </header>

      <dl aria-live="polite" className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="hud-panel px-3 py-2.5 sm:px-4 sm:py-3">
          <dt className="text-[11px] text-slate-500 dark:text-slate-400 sm:text-xs">上榜作品</dt>
          <dd className="font-mono-num mt-0.5 text-lg font-extrabold text-sky-700 dark:text-sky-400 sm:text-2xl">
            {works.length}
            <span className="ml-0.5 text-xs font-normal text-slate-500">部</span>
          </dd>
        </div>
        <div className="hud-panel px-3 py-2.5 sm:px-4 sm:py-3">
          <dt className="text-[11px] text-slate-500 dark:text-slate-400 sm:text-xs">累计播放</dt>
          <dd className="font-mono-num mt-0.5 truncate text-lg font-extrabold text-amber-600 dark:text-amber-400 sm:text-2xl">
            {formatCompact(views)}
          </dd>
        </div>
        <div className="hud-panel px-3 py-2.5 sm:px-4 sm:py-3">
          <dt className="truncate text-[11px] text-slate-500 dark:text-slate-400 sm:text-xs">
            <span className="sm:hidden">Top10 占比</span>
            <span className="hidden sm:inline">播放量前十占比</span>
          </dt>
          <dd className="font-mono-num mt-0.5 text-lg font-extrabold text-slate-900 dark:text-white sm:text-2xl">
            {views ? `${share.toFixed(1)}%` : '—'}
          </dd>
        </div>
      </dl>

      <CategoryChart counts={categoryCounts} views={categoryViews} />
      <CreatorPie works={works} />
      <YearTrend works={works} years={years} yearViews={yearViews} platform={platform} />

      <p className="border border-slate-200/80 bg-slate-50/70 px-4 py-3 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
        样本为本期榜单收录作品{issue.minimum_views ? `，累计播放量门槛为 ${formatCompact(issue.minimum_views)}` : ''}。最近快照于 {formatObservedTime(issue.observed_at)}。
        各作品的数据快照时间可能不同，早期投稿通常有更长时间累积播放。图表统计的是上榜视频，无法据此判断游戏活跃度或官方运营计划。
      </p>
    </div>
  )
}

import { useState } from 'react'
import type { RankedWork, RankingIssue } from '../types/ranking'
import { formatCompact, formatObservedTime } from '../utils/format'

function CategoryChart({ counts, views }: { counts: Map<string, number>; views: Map<string, number> }) {
  const categories = [...counts].sort((a, b) => b[1] - a[1])
  const maxCount = Math.max(1, ...counts.values())
  const maxViews = Math.max(1, ...views.values())
  return (
    <section className="hud-panel min-w-0 p-4 sm:p-5">
      <h2 className="mb-1 text-lg font-semibold">各题材的上榜作品数与累计播放量</h2>
      <p className="mb-4 text-xs text-slate-600 dark:text-slate-300">两列各自以该指标的最高值为满格。</p>
      {categories.length === 0 ? <p className="text-sm">此范围暂无作品。</p> : (
        <table className="w-full table-fixed text-sm">
          <thead className="text-left text-xs">
            <tr>
              <th scope="col" className="w-1/4 pb-2">题材</th>
              <th scope="col" className="px-2 pb-2">上榜作品数</th>
              <th scope="col" className="px-2 pb-2">累计播放量</th>
            </tr>
          </thead>
          <tbody>
            {categories.map(([category, count]) => {
              const total = views.get(category) ?? 0
              return (
                <tr key={category} className="border-t border-slate-200 dark:border-slate-800">
                  <th scope="row" className="py-3 pr-1 text-left font-medium">{category}</th>
                  <td className="px-2 py-3">
                    <span className="font-mono-num">{asWorks(count)}</span>
                    <div aria-hidden="true" className="mt-1 h-2 bg-slate-200 dark:bg-slate-800">
                      <div className="h-full bg-sky-600 dark:bg-sky-400" style={{ width: (count / maxCount * 100) + '%' }} />
                    </div>
                  </td>
                  <td className="px-2 py-3">
                    <span className="font-mono-num">{formatCompact(total)}</span>
                    <div aria-hidden="true" className="mt-1 h-2 bg-slate-200 dark:bg-slate-800">
                      <div className="h-full bg-amber-600 dark:bg-amber-400" style={{ width: (total / maxViews * 100) + '%' }} />
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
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

const sliceColors = ['#0369a1', '#b45309', '#7c3aed', '#047857', '#be185d', '#1d4ed8', '#9f1239', '#0f766e', '#a16207', '#475569', '#6d28d9']

function CreatorPie({ works }: { works: RankedWork[] }) {
  const byAuthor = new Map<string, RankedWork[]>()
  for (const work of works) {
    const entries = byAuthor.get(work.author) ?? []
    entries.push(work)
    byAuthor.set(work.author, entries)
  }
  const authors = [...byAuthor].sort(([a, left], [b, right]) => right.length - left.length || a.localeCompare(b, 'zh-CN'))
  const groups = new Map<string, { label: string; count: number; authors: number }>()
  for (const [, entries] of authors.slice(3)) {
    const counts = new Map<string, number>()
    for (const work of entries) {
      const isDiscussion = work.category === '科普攻略' && /杂谈|奇谈|评测|反坑局/.test(work.title)
      const type = isDiscussion ? '杂谈与评测类' : creatorTypes[work.category] ?? '其他题材'
      counts.set(type, (counts.get(type) ?? 0) + 1)
    }
    const dominant = [...counts].find(([, count]) => count > entries.length / 2)
    const label = dominant?.[0] ?? '多题材类'
    const group = groups.get(label) ?? { label, count: 0, authors: 0 }
    group.count += entries.length
    group.authors++
    groups.set(label, group)
  }
  const slices = [
    ...authors.slice(0, 3).map(([label, entries]) => ({ label, count: entries.length, authors: 1 })),
    ...[...groups.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'zh-CN')),
  ]
  let start = 0
  const segments = slices.map(({ label, count }, index) => {
    const end = start + count / works.length * 100
    const angle = (start + end) * Math.PI / 100
    const direction = Math.sin(angle) < 0 ? -1 : 1
    const stop = `${sliceColors[index]} ${start}% ${Math.min(100, end)}%`
    start = end
    return { label, stop, direction, x: 220 + 77 * Math.sin(angle), y: 116 - 77 * Math.cos(angle) }
  })
  const labels = [-1, 1].flatMap(direction => {
    const side = segments.filter(segment => segment.direction === direction).sort((a, b) => a.y - b.y)
    return side.map((segment, index) => ({
      ...segment,
      labelY: side.length === 1 ? segment.y : 23 + index * 186 / (side.length - 1),
    }))
  })
  return (
    <section className="hud-panel min-w-0 p-4 sm:p-5">
      <h2 className="mb-2 text-lg font-semibold">UP 主与内容类型的上榜作品占比</h2>
      <p className="text-sm text-slate-600 dark:text-slate-300">当前筛选范围内，单列上榜作品最多的三位 UP 主，其余按主要题材合并。</p>
      {slices.length === 0 ? <p className="mt-4 text-sm">此范围暂无作品。</p> : (
        <div className="mt-4 grid items-center gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <div aria-hidden="true" className="relative mx-auto aspect-[440/232] w-full max-w-xl">
            <div className="absolute left-1/2 top-1/2 aspect-square w-[35%] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: `conic-gradient(${segments.map(segment => segment.stop).join(', ')})` }} />
            <svg viewBox="0 0 440 232" className="absolute inset-0 h-full w-full">
              {labels.map(({ label, direction, x, y, labelY }) => {
                const turn = 220 + direction * 91
                const end = 220 + direction * 108
                return (
                  <g key={`${direction}-${label}`}>
                    <polyline points={`${x},${y} ${turn},${labelY} ${end},${labelY}`} fill="none" stroke="currentColor" strokeWidth="1.35" className="text-slate-500 dark:text-slate-400" />
                    <circle cx={x} cy={y} r="2.4" fill="currentColor" />
                    <text x={end + direction * 5} y={labelY} dominantBaseline="middle" textAnchor={direction === 1 ? 'start' : 'end'} fontSize="13" fill="currentColor">{label.length > 10 ? `${label.slice(0, 9)}…` : label}</text>
                  </g>
                )
              })}
            </svg>
          </div>
          <ul className="grid min-w-0 gap-x-6 gap-y-2 text-sm lg:grid-cols-2">
            {slices.map((slice, index) => (
              <li key={index} className="flex min-w-0 items-start gap-2 border-b border-slate-200 py-1 dark:border-slate-800">
                <span aria-hidden="true" className="mt-1 size-3 shrink-0" style={{ backgroundColor: sliceColors[index] }} />
                <div className="min-w-0 break-words">
                  <span className="font-medium">{slice.label}</span>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {asWorks(slice.count)} · {(slice.count / works.length * 100).toFixed(1)}%
                    {index >= 3 && ` · ${slice.authors} 位 UP 主`}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="mt-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
        分类只看本榜作品。某题材超过该 UP 主上榜作品的一半时归入该类，其余归为多题材。科普攻略中标题含杂谈、奇谈、评测或反坑局的作品归为杂谈与评测。
      </p>
    </section>
  )
}

const yearNotes = [
  { year: 2017, title: 'H 叔记录欧服华人会战', detail: '当年 15 部上榜作品中，11 部来自 H 叔（hitncl）。他用游戏实录和舰队原声记录了欧服华人玩家的南方战争、反围剿和千人会战。' },
  { year: 2021, title: '网易代理国服后的内容热度', detail: '端游国服于 2020 年公测，手游《无烬星河》随后于 2021 年上线。' },
  { year: 2024, title: '银色汤勺讲述 EVE 的战场与玩家社会', detail: '当年 33 部上榜作品中，29 部来自银色汤勺。他记录了欧服会战、旗舰驰援和双语舰队指挥，也用联盟会议录音、泰坦制造和战损估值，解释玩家怎样组织舰队、筹备资源和维系联盟。' },
]

const platformYearNotes = {
  全部: yearNotes,
  端游: [
    yearNotes[0],
    { year: 2022, title: '国服会战与玩家名场面', detail: '这一年有星城攻防、舰队语音和「遥修老李」等玩家故事上榜。' },
    yearNotes[2],
  ],
  手游: [
    { year: 2021, title: '《无烬星河》国服公测', detail: '手游榜的投稿峰值，公测预告、新手指南和玩家二创集中上榜。' },
  ],
}

function YearTrend({ years, yearViews, platform }: { years: Map<string, number>; yearViews: Map<string, number>; platform: keyof typeof platformYearNotes }) {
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
  const countStep = [1, 2, 5, 10].find(step => step * 4 >= peakCount) ?? Math.ceil(peakCount / 40) * 10
  const viewsStep = [100_000, 250_000, 500_000, 1_000_000, 3_000_000].find(step => step * 4 >= peakViews)
    ?? Math.ceil(peakViews / 4_000_000) * 1_000_000
  const ticks = Array.from({ length: 5 }, (_, index) => ({ count: index * countStep, views: index * viewsStep }))
  const x = (index: number) => points.length === 1 ? 180 : 28 + index * 300 / (points.length - 1)
  const y = (count: number) => 130 - 108 * count / (countStep * 4)
  const viewsY = (views: number) => 130 - 108 * views / (viewsStep * 4)
  const labelStep = Math.max(1, Math.ceil((points.length - 1) / 6))
  const notes = platformYearNotes[platform].filter(note => years.has(String(note.year)))
  return (
    <section className="hud-panel min-w-0 p-4 sm:p-5">
      <h2 className="mb-3 text-lg font-semibold">按投稿年份统计的作品数与累计播放量</h2>
      {points.length === 0 ? <p className="text-sm">此范围暂无有投稿年份的作品。</p> : (
        <>
          <ul className="mb-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
            <li className="flex items-center gap-2"><span aria-hidden="true" className="w-6 border-t-2 border-sky-600 dark:border-sky-400" />作品数（左轴）</li>
            <li className="flex items-center gap-2"><span aria-hidden="true" className="w-6 border-t-2 border-dashed border-amber-700 dark:border-amber-400" />累计播放量（右轴）</li>
          </ul>
          <svg viewBox="0 0 380 154" className="mx-auto block w-full max-w-3xl" role="img" aria-label="各投稿年份的上榜作品数和累计播放量双轴折线图">
            {ticks.map(tick => (
              <g key={tick.count} className="text-slate-500 dark:text-slate-400">
                <line x1="28" x2="328" y1={y(tick.count)} y2={y(tick.count)} stroke="currentColor" opacity=".35" />
                <text x="23" y={y(tick.count) + 3} textAnchor="end" fill="currentColor" fontSize="9">{tick.count}</text>
                <text x="333" y={y(tick.count) + 3} fill="currentColor" fontSize="9">{formatCompact(tick.views)}</text>
              </g>
            ))}
            <polyline points={points.map((point, i) => `${x(i)},${y(point.count)}`).join(' ')} fill="none" stroke="currentColor" strokeWidth="2" className="text-sky-600 dark:text-sky-400" />
            <polyline points={points.map((point, i) => `${x(i)},${viewsY(point.views)}`).join(' ')} fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="5 4" className="text-amber-700 dark:text-amber-400" />
            {points.map((point, i) => (
              <g key={point.year}>
                <circle cx={x(i)} cy={y(point.count)} r="3" fill="currentColor" className="text-sky-600 dark:text-sky-400">
                  <title>{point.year} 年 · {asWorks(point.count)} · {point.views.toLocaleString('zh-CN')} 次播放</title>
                </circle>
                <rect x={x(i) - 2} y={viewsY(point.views) - 2} width="4" height="4" fill="currentColor" className="text-amber-700 dark:text-amber-400">
                  <title>{point.year} 年 · {point.views.toLocaleString('zh-CN')} 次播放</title>
                </rect>
                {(i === points.length - 1 || (i % labelStep === 0 && i <= points.length - 1 - labelStep)) && (
                  <text x={x(i)} y="147" textAnchor="middle" fill="currentColor" fontSize="9">{point.year}</text>
                )}
              </g>
            ))}
            {notes.map((note, i) => {
              const index = note.year - first
              const pointY = y(points[index].count)
              return (
                <g key={note.year} aria-hidden="true" className="text-amber-700 dark:text-amber-300">
                  <line x1={x(index)} x2={x(index)} y1={pointY - 5} y2={pointY - 13} stroke="currentColor" />
                  <text x={x(index)} y={pointY - 15} textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">{i + 1}</text>
                </g>
              )
            })}
          </svg>
          {notes.length > 0 && (
            <div className="mt-3">
              <ol className={notes.length > 1 ? 'grid gap-2 sm:grid-cols-3' : 'grid gap-2'}>
                {notes.map((note, i) => (
                  <li key={note.year} className="border border-slate-200 p-3 text-sm dark:border-slate-700">
                    <p className="mb-1 text-xs text-amber-700 dark:text-amber-300">{i + 1} · {note.year} 年 · {years.get(String(note.year))} 部</p>
                    <p className="font-semibold">{note.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{note.detail}</p>
                  </li>
                ))}
              </ol>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">标注提供当年背景，峰值按视频投稿年份统计。</p>
            </div>
          )}
          <details className="mt-3 text-sm">
            <summary className="cursor-pointer">查看逐年作品数与播放量</summary>
            <dl className="mt-2 grid grid-cols-2 gap-x-4 sm:grid-cols-4">
              {points.map(point => (
                <div key={point.year} className="min-w-0 border-t border-slate-200 py-2 dark:border-slate-700">
                  <dt>{point.year} 年</dt>
                  <dd>{asWorks(point.count)} · {point.views.toLocaleString('zh-CN')} 次播放</dd>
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
  const topViews = works.map(work => work.metrics.view).sort((a, b) => b - a).slice(0, 10).reduce((sum, value) => sum + value, 0)
  const share = views ? topViews / views * 100 : 0
  return (
    <div className="space-y-5">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold sm:text-3xl">榜单观察</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">B 站 EVE 热门视频的数据可视化</p>
      </header>
      <div role="group" aria-label="视频平台" className="flex flex-wrap gap-2">
        {platforms.map(item => (
          <button
            key={item}
            aria-pressed={platform === item}
            onClick={() => setPlatform(item)}
            type="button"
            className={`min-h-11 cursor-pointer border px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${
              platform === item
                ? 'border-sky-700 bg-sky-700 text-white'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            {item}
          </button>
        ))}
      </div>
      <dl aria-live="polite" className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {[
          ['上榜作品', asWorks(works.length)],
          ['样本累计播放', formatCompact(views)],
          ['播放量前十作品占比', views ? `${share.toFixed(1)}%` : '—'],
        ].map(([label, value]) => (
          <div key={label} className="hud-panel px-4 py-3">
            <dt className="text-sm text-slate-600 dark:text-slate-300">{label}</dt>
            <dd className="font-mono-num text-xl font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <CategoryChart counts={categoryCounts} views={categoryViews} />
      <CreatorPie works={works} />
      <YearTrend years={years} yearViews={yearViews} platform={platform} />
      <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        样本为本期榜单收录作品{issue.minimum_views ? `，累计播放量门槛为 ${formatCompact(issue.minimum_views)}` : ''}。最近快照于 {formatObservedTime(issue.observed_at)}。
        各作品的数据快照时间可能不同，早期投稿通常有更长时间累积播放。图表统计的是上榜视频，无法据此判断游戏活跃度或官方运营计划。
      </p>
    </div>
  )
}

import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, Columns4, Filter, Grid3x3, LayoutGrid, Link2, List, PenLine, Search, X } from 'lucide-react'
import type { RankingIssue } from '../types/ranking'
import { HeroStage } from './HeroStage'
import { WorkCard } from './WorkCard'
import { RankingSidebar } from './RankingSidebar'
import type { RankingScope } from './RandomVideoModal'
import { getVideoTypes, VIDEO_TYPE_OPTIONS } from '../utils/videoTypes'

import picks from '../../data/picks.json'

const reviews = new Map(Object.entries(picks))
const hiddenKey = 'eve-ranking-hidden-authors'
function readHidden(): string[] {
  try {
    const names = JSON.parse(localStorage.getItem(hiddenKey) || '[]')
    if (Array.isArray(names)) return names.filter(name => typeof name === 'string')
  } catch { /* Storage may be disabled. */ }
  return []
}

type PlatformFilter = '全部' | '端游' | '手游'
type SortKey = 'score' | 'view' | 'coin' | 'favorite' | 'like' | 'published_date' | 'published_oldest'
type ViewMode = 'list' | 'grid' | 'grid3' | 'grid4'

const VIEW_MODE_STORAGE_KEY = 'eve-ranking-view-mode-v1'
const SHOW_SCORE_STORAGE_KEY = 'eve-ranking-show-score-v1'
const DOCKED_CONTROLS_GAP = 7
const snapshotDateFormat = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai',
  dateStyle: 'medium',
  timeStyle: 'short',
})

function getInitialViewMode(): ViewMode {
  try {
    const saved = window.localStorage.getItem(VIEW_MODE_STORAGE_KEY)
    if (saved === 'list' || saved === 'grid' || saved === 'grid3' || saved === 'grid4') return saved
  } catch {
    // ignore storage errors
  }
  return 'list'
}

function getGridLimit() {
  if (window.matchMedia('(min-width: 80rem)').matches) return 4
  if (window.matchMedia('(min-width: 48rem)').matches) return 3
  return 2
}

function getInitialShowScore(): boolean {
  try {
    return window.localStorage.getItem(SHOW_SCORE_STORAGE_KEY) !== 'false'
  } catch {
    return true
  }
}

const SERVERS = ['国服', '欧服', '跨服', '国际服', '通用']
const VALID_PLATFORMS = new Set<PlatformFilter>(['全部', '端游', '手游'])
const VALID_SORTS = new Set<SortKey>(['score', 'view', 'coin', 'favorite', 'like', 'published_date', 'published_oldest'])
const SEARCH_ALIAS_GROUPS: ReadonlyArray<readonly string[]> = [
  ['玻色', 'boson'],
  ['fax', '后勤旗舰', '后勤航母'],
  ['fc', '指挥', '指挥官', '舰队指挥'],
  ['泰坦', 'tt', 'titan'],
  ['超旗', '超级旗舰', '大航', '母舰'],
  ['无畏', '无畏舰', 'dread'],
  ['长枪', '枪无畏', 'lance'],
  ['伊什塔', 'yst'],
  ['h叔', 'hitncl'],
  ['n老板', 'noraus'],
]

function normalizeSearchText(text: string): string {
  return text
    .toLowerCase()
    .replaceAll('波色', '玻色')
    .replaceAll('三太', '三钛')
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function matchesTerm(haystack: string, term: string): boolean {
  if (/^[a-z]+$/.test(term)) {
    return new RegExp(`(?<![a-z])${escapeRegExp(term)}(?![a-z])`).test(haystack)
  }
  return haystack.includes(term)
}

function matchesSearchQuery(contentHay: string, bvidLower: string, rawQuery: string): boolean {
  const tokens = normalizeSearchText(rawQuery).trim().split(/\s+/).filter(Boolean)
  return tokens.every((token) => {
    if (bvidLower.includes(token)) return true
    if (matchesTerm(contentHay, token)) return true
    const matchedGroups = SEARCH_ALIAS_GROUPS.filter((group) => group.includes(token))
    if (matchedGroups.length === 0) return false
    return matchedGroups.some((group) => group.some((alias) => matchesTerm(contentHay, alias)))
  })
}
const VIEW_RANGES = [
  { value: 'all', label: '全部播放量', min: 0, max: Infinity },
  { value: '1m-up', label: '100万+', min: 1_000_000, max: Infinity },
  { value: '500k-1m', label: '50万~100万', min: 500_000, max: 1_000_000 },
  { value: '100k-500k', label: '10万~50万', min: 100_000, max: 500_000 },
  { value: '20k-100k', label: '超过2万且不足10万', min: 20_001, max: 100_000 },
  { value: 'up-to-20k', label: '2万及以下', min: 0, max: 20_001 },
] as const

function readViewRange(value: string | null) {
  return VIEW_RANGES.find((range) => range.value === value) ?? VIEW_RANGES[0]
}

function readInitialFilters(validCategories: Set<string>) {
  try {
    const sp = new URLSearchParams(window.location.search)
    const p = sp.get('platform') as PlatformFilter | null
    const server = sp.get('server') || ''
    const c = sp.get('cat')
    const s = sp.get('sort') as SortKey | null
    const q = sp.get('q') || ''
    return {
      platform: p && VALID_PLATFORMS.has(p) ? p : ('全部' as PlatformFilter),
      server: SERVERS.includes(server) ? server : '',
      category: c && validCategories.has(c) ? c : '全部',
      sortBy: s && VALID_SORTS.has(s) ? s : null,
      viewRange: readViewRange(sp.get('views')),
      query: q,
    }
  } catch {
    return {
      platform: '全部' as PlatformFilter,
      server: '',
      category: '全部',
      sortBy: null,
      viewRange: VIEW_RANGES[0],
      query: '',
    }
  }
}

interface RankingViewProps {
  issue: RankingIssue
  scope: RankingScope
  onScopeChange: (next: RankingScope) => void
  onOpenRules: () => void
  onOpenFriendLinks: () => void
}

export function RankingView({
  issue,
  scope,
  onScopeChange,
  onOpenRules,
  onOpenFriendLinks,
}: RankingViewProps) {
  const all = scope === 'all'
  const setAll = (nextAll: boolean) => onScopeChange(nextAll ? 'all' : 'picks')
  const [hidden, setHidden] = useState(readHidden)
  const [saved, setSaved] = useState(true)
  function updateHidden(names: string[]) {
    setHidden(names)
    try {
      localStorage.setItem(hiddenKey, JSON.stringify(names))
      setSaved(true)
    } catch {
      setSaved(false)
    }
  }
  const pickScoped = useMemo(() =>
    [...issue.works, ...issue.pick_extras].filter(w => reviews.has(w.bvid))
      .map(w => ({ ...w, summary: reviews.get(w.bvid)! }))
      .sort((a, b) => b.score - a.score || a.bvid.localeCompare(b.bvid)), [issue])
  const scoped = all ? issue.works : pickScoped
  const authors = useMemo(() => [...new Set(scoped.map(w => w.author))]
    .sort((a, b) => a.localeCompare(b, 'zh-CN')), [scoped])
  const visible = useMemo(() => scoped.filter(w => !hidden.includes(w.author)), [scoped, hidden])
  const pc = visible.filter(w => w.platform === '端游').length
  const initialFilters = useMemo(
    () => readInitialFilters(new Set<string>(['全部', ...VIDEO_TYPE_OPTIONS])),
    [],
  )

  const [platform, setPlatform] = useState<PlatformFilter>(initialFilters.platform)
  const [server, setServer] = useState(() => {
    if (!initialFilters.server) return ''
    const hasMatch = visible.some(
      (w) => (initialFilters.platform === '全部' || w.platform === initialFilters.platform) && w.server === initialFilters.server,
    )
    return hasMatch ? initialFilters.server : ''
  })
  const categories = useMemo(() => {
    const present = new Set<string>()
    for (const w of visible) {
      if (platform !== '全部' && w.platform !== platform) continue
      if (server && w.server !== server) continue
      for (const type of getVideoTypes(w)) present.add(type)
    }
    return ['全部', ...VIDEO_TYPE_OPTIONS.filter((type) => present.has(type))]
  }, [visible, platform, server])
  const [category, setCategory] = useState<string>(initialFilters.category)
  const defaultSort = all ? 'score' : 'published_oldest'
  const [sortOverride, setSortBy] = useState<SortKey | null>(initialFilters.sortBy)
  const sortBy = sortOverride ?? defaultSort
  const [viewRange, setViewRange] = useState(all && initialFilters.viewRange.max <= 100_000 ? VIEW_RANGES[0] : initialFilters.viewRange)
  const [preferredView, setPreferredView] = useState<ViewMode>(getInitialViewMode)
  const [gridLimit, setGridLimit] = useState(getGridLimit)
  const viewMode = preferredView === 'grid4' && gridLimit < 4
    ? (gridLimit === 3 ? 'grid3' : 'grid')
    : preferredView === 'grid3' && gridLimit < 3 ? 'grid' : preferredView
  const [showScore, setShowScore] = useState(getInitialShowScore)
  const [dockedControlsTop, setDockedControlsTop] = useState<number | null>(null)
  const [query, setQuery] = useState(initialFilters.query)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const layoutControlsRef = useRef<HTMLDivElement>(null)
  const prevAllRef = useRef(all)

  // 当可用分类随榜单或隐藏作者变化时，自动清除失效的分类条件
  useEffect(() => {
    if (category !== '全部' && !categories.includes(category)) {
      setCategory('全部')
    }
  }, [categories, category])

  // 统一处理榜单切换（含随机视频弹窗内切换）后的筛选条件兼容
  useEffect(() => {
    if (prevAllRef.current === all) return
    prevAllRef.current = all
    setSortBy(null)
    if (all && viewRange.max <= 100_000) {
      setViewRange(VIEW_RANGES[0])
    }
    if (server) {
      const nextScope = all ? issue.works : pickScoped
      const hasMatch = nextScope.some(
        (w) => !hidden.includes(w.author) && (platform === '全部' || w.platform === platform) && w.server === server,
      )
      if (!hasMatch) setServer('')
    }
  }, [all, hidden, issue.works, pickScoped, platform, server, viewRange.max])

  useEffect(() => {
    const updateGridLimit = () => setGridLimit(getGridLimit())
    window.addEventListener('resize', updateGridLimit)
    return () => window.removeEventListener('resize', updateGridLimit)
  }, [])

  useEffect(() => {
    const controls = layoutControlsRef.current
    const header = document.getElementById('site-header')
    if (!controls || !header) return

    let currentTop: number | null = null
    const updateDock = () => {
      const top = header.offsetHeight + DOCKED_CONTROLS_GAP
      const nextTop = controls.getBoundingClientRect().bottom <= top ? top : null
      if (nextTop === currentTop) return
      currentTop = nextTop
      setDockedControlsTop(nextTop)
    }

    updateDock()
    window.addEventListener('scroll', updateDock, { passive: true })
    window.addEventListener('resize', updateDock)
    return () => {
      window.removeEventListener('scroll', updateDock)
      window.removeEventListener('resize', updateDock)
    }
  }, [])

  // 用 replaceState 同步筛选条件到地址栏，不额外压入历史栈（不干扰浏览器返回），同时支持刷新与分享
  useEffect(() => {
    try {
      const sp = new URLSearchParams()
      if (all) sp.set('scope', 'all')
      if (platform !== '全部') sp.set('platform', platform)
      if (server) sp.set('server', server)
      if (category !== '全部') sp.set('cat', category)
      if (sortBy !== defaultSort) sp.set('sort', sortBy)
      if (viewRange.value !== 'all') sp.set('views', viewRange.value)
      if (query.trim()) sp.set('q', query.trim())
      const qs = sp.toString()
      const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`
      const curUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`
      if (nextUrl !== curUrl) {
        window.history.replaceState(null, '', nextUrl)
      }
    } catch {
      // ignore history errors
    }
  }, [all, platform, server, category, sortBy, defaultSort, viewRange, query])

  const handleChangeViewMode = (mode: ViewMode) => {
    setPreferredView(mode)
    try {
      window.localStorage.setItem(VIEW_MODE_STORAGE_KEY, mode)
    } catch {
      // ignore storage errors
    }
  }

  const handleChangeShowScore = (checked: boolean) => {
    setShowScore(checked)
    try {
      window.localStorage.setItem(SHOW_SCORE_STORAGE_KEY, String(checked))
    } catch {
      // ignore storage errors
    }
  }

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault()
        searchInputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const serverOptions = useMemo(() => {
    const counts = new Map<string, number>()
    for (const w of visible) {
      if (platform !== '全部' && w.platform !== platform) continue
      if (w.server) counts.set(w.server, (counts.get(w.server) ?? 0) + 1)
    }
    return SERVERS
      .map((name) => ({ name, count: counts.get(name) ?? 0 }))
      .filter(({ name, count }) => count > 0 || name === server)
  }, [visible, platform, server])

  const handleSelectPlatform = (nextPlatform: PlatformFilter) => {
    setPlatform(nextPlatform)
    if (
      server &&
      !visible.some((w) => (nextPlatform === '全部' || w.platform === nextPlatform) && w.server === server)
    ) {
      setServer('')
    }
  }

  const filteredWorks = useMemo(() => {
    const q = query.trim().toLowerCase()
    let list = visible.filter((w) => {
      if (platform !== '全部' && w.platform !== platform) return false
      if (server && w.server !== server) return false
      if (category !== '全部' && !getVideoTypes(w).includes(category)) return false
      if (w.metrics.view < viewRange.min || w.metrics.view >= viewRange.max) return false
      if (q) {
        const serverText = w.server && w.server !== '未标注' ? w.server : ''
        const contentHay = normalizeSearchText(
          `${w.title} ${w.author} ${serverText} ${w.category} ${getVideoTypes(w).join(' ')} ${w.summary} ${w.tags.join(' ')} ${w.meme_ref || ''}`,
        )
        if (!matchesSearchQuery(contentHay, w.bvid.toLowerCase(), q)) return false
      }
      return true
    })

    if (sortBy !== 'score') {
      list = [...list].sort((a, b) => {
        if (sortBy === 'published_date') {
          return b.published_date.localeCompare(a.published_date) || b.score - a.score
        }
        if (sortBy === 'published_oldest') {
          return Number(!a.published_date) - Number(!b.published_date)
            || a.published_date.localeCompare(b.published_date)
            || Date.parse(a.published_at) - Date.parse(b.published_at)
            || b.score - a.score
        }
        return b.metrics[sortBy] - a.metrics[sortBy] || b.score - a.score
      })
    }

    return list
  }, [visible, platform, server, category, sortBy, viewRange, query])

  const isFiltered = server !== '' || platform !== '全部' || category !== '全部' || viewRange.value !== 'all' || sortBy !== defaultSort || query.trim() !== ''

  const handleSelectAuthor = (author: string) => {
    setQuery(author)
    document.getElementById('ranking-main')?.scrollIntoView({ behavior: 'smooth' })
  }

  const renderLayoutControls = (docked: boolean) => (
    <>
      <select
        aria-label="排序方式"
        value={sortBy}
        onChange={(e) => setSortBy(e.target.value as SortKey)}
        className={`${docked ? 'h-8 sm:h-9 min-w-0 max-w-[84px] sm:max-w-none px-1 sm:px-2 text-[11px] sm:text-xs' : 'py-[5px] px-1.5 sm:px-2 text-xs'} shrink-0 border border-slate-300 bg-white leading-4 text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 focus:outline-none focus:border-sky-500`}
      >
        <option value="score">综合得分</option>
        <option value="view">按播放量</option>
        <option value="like">按点赞数</option>
        <option value="coin">按投币数</option>
        <option value="favorite">按收藏数</option>
        <option value="published_date">按最新发布</option>
        <option value="published_oldest">按最早投稿</option>
      </select>
      <div
        className={`inline-flex ${docked ? 'h-8 sm:h-9' : 'h-7'} items-stretch bg-slate-100 dark:bg-slate-900 p-0.5 border border-slate-200 dark:border-slate-800 shrink-0`}
        role="group"
        aria-label="排布模式"
      >
        <button
          type="button"
          onClick={() => handleChangeViewMode('list')}
          aria-pressed={viewMode === 'list'}
          aria-label="单排列表视图"
          title="单排列表视图"
          className={`inline-flex items-center gap-1 ${docked ? 'px-1.5 sm:px-2' : 'px-1.5 sm:px-2'} text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
            viewMode === 'list'
              ? 'bg-sky-600 text-white'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <List className="w-3.5 h-3.5 shrink-0" />
          <span className={docked ? 'hidden sm:inline' : ''}>单排</span>
        </button>
        <button
          type="button"
          onClick={() => handleChangeViewMode('grid')}
          aria-pressed={viewMode === 'grid'}
          aria-label="双排卡片视图"
          title="双排卡片视图"
          className={`inline-flex items-center gap-1 ${docked ? 'px-1.5 sm:px-2' : 'px-1.5 sm:px-2'} text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
            viewMode === 'grid'
              ? 'bg-sky-600 text-white'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
          <span className={docked ? 'hidden sm:inline' : ''}>双排</span>
        </button>
        <button
          type="button"
          onClick={() => handleChangeViewMode('grid3')}
          aria-pressed={viewMode === 'grid3'}
          title="三排卡片视图（电脑端）"
          className={`hidden md:inline-flex items-center gap-1 px-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
            viewMode === 'grid3'
              ? 'bg-sky-600 text-white'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Grid3x3 className="w-3.5 h-3.5 shrink-0" />
          <span>三排</span>
        </button>
        <button
          type="button"
          onClick={() => handleChangeViewMode('grid4')}
          aria-pressed={viewMode === 'grid4'}
          title="四排卡片视图（宽屏）"
          className={`hidden xl:inline-flex items-center gap-1 px-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
            viewMode === 'grid4'
              ? 'bg-sky-600 text-white'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Columns4 className="w-3.5 h-3.5 shrink-0" />
          <span>四排</span>
        </button>
      </div>
      <label className={`inline-flex ${docked ? 'h-8 sm:h-9 px-1.5 sm:px-2 text-[11px] sm:text-xs' : 'h-7 px-2 text-xs'} shrink-0 items-center gap-1 sm:gap-1.5 border border-slate-300 bg-white font-medium text-slate-700 whitespace-nowrap cursor-pointer dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200`}>
        <input
          type="checkbox"
          checked={showScore}
          onChange={(event) => handleChangeShowScore(event.target.checked)}
          className="size-3.5 shrink-0 accent-sky-600 cursor-pointer"
        />
        <span>{docked ? <><span className="hidden sm:inline">显示</span>得分</> : '显示得分'}</span>
      </label>
    </>
  )

  return (
    <div className="space-y-5 sm:space-y-6">
      <HeroStage issue={issue} />

      {/* Main Ranking + Sidebar */}
      <section id="ranking-main" className="scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-2.5 mb-3">
          <div>
            <p className="font-mono-num text-[11px] tracking-[0.2em] text-sky-600 dark:text-sky-400 uppercase">
              THE NEW EDEN LINEUP
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5 mt-0.5">
              <span>{all ? 'EVE 历史热门视频榜' : 'EVE 玩家精选'}</span>
              <span className="font-mono-num text-sm px-2 py-0.5 bg-amber-400 text-slate-950 font-bold">
                <span className="sr-only">当前范围作品数 </span>
                {visible.length}
              </span>
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              {all
                ? `热门榜快照 ${snapshotDateFormat.format(new Date(issue.observed_at))}（北京时间）`
                : `精选更新 ${snapshotDateFormat.format(new Date(issue.picks_updated_at || issue.observed_at))}（北京时间）`}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenRules}
            aria-haspopup="dialog"
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline"
          >
            <span>综合得分怎么算？查看公式与试算器</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-4">
            <div className="hud-panel p-3.5 sm:p-4 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex border border-sky-500/50">
                  {[false, true].map(mode => (
                    <button key={String(mode)} type="button" aria-pressed={all === mode}
                      onClick={() => setAll(mode)}
                      className={`cursor-pointer px-4 py-2 text-sm font-bold ${all === mode ? 'bg-sky-700 text-white dark:bg-sky-400 dark:text-slate-950' : 'hover:bg-sky-500/10'}`}>
                      {mode ? '10万+热门榜' : '编辑精选'}
                    </button>
                  ))}
                </div>
                <label className="flex items-center gap-2 text-xs">
                  隐藏 UP 主
                  <select className="w-40 border border-slate-300 bg-white p-1.5 dark:bg-slate-950 dark:border-slate-700"
                    value="" onChange={e => updateHidden([...hidden, e.target.value])}>
                    <option disabled value="">选择作者</option>
                    {authors.filter(a => !hidden.includes(a)).map(a => <option key={a}>{a}</option>)}
                  </select>
                </label>
              </div>
              {hidden.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span>两个榜单均已隐藏，点击恢复</span>
                  {hidden.map(a => <button key={a} type="button" aria-label={'恢复 ' + a}
                    className="cursor-pointer break-all bg-sky-500/10 px-2 py-1 text-sky-700 dark:text-sky-300"
                    onClick={() => updateHidden(hidden.filter(name => name !== a))}>{a} ×</button>)}
                  <button className="cursor-pointer underline" onClick={() => updateHidden([])}>全部恢复</button>
                </div>
              )}
              {!saved && <p role="alert">浏览器无法保存隐藏设置，本次修改仅在当前页面生效。</p>}
              {!all && (
                <p className="text-sm leading-6 text-slate-700 dark:text-slate-300">
                  <span className="mr-2 inline-flex items-center gap-1 whitespace-nowrap bg-amber-400/15 px-2 align-middle text-xs font-bold leading-6 text-amber-900 dark:text-amber-300">
                    <PenLine aria-hidden="true" className="size-3.5" />
                    站长手选
                  </span>
                  这里的简介都是站长自己写的。想知道啥叫一股 AI 味儿？去隔壁「10万+热门榜」瞅瞅。
                </p>
              )}
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {all ? '热门榜收录 B 站累计播放 10 万以上的 EVE 端游与手游视频，按 #852 综合公式透明计分排序。' : '按时间线回看新伊甸会战精选、语音精选、名曲与玩家整活；入榜作品保留热门榜名次，其余标为「精选」。'}
              </p>
            </div>
            {/* Tactical Filter Toolbar */}
            <div className="hud-panel p-3.5 sm:p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Platform Filter */}
                <div className="flex flex-wrap items-center gap-1 w-full sm:w-auto bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-800">
                  {(['全部', '端游', '手游'] as PlatformFilter[]).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => handleSelectPlatform(p)}
                        className={`flex-1 sm:flex-none whitespace-nowrap px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                          platform === p
                            ? 'bg-sky-600 text-white'
                            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {p === '全部'
                          ? `全部 (${visible.length})`
                          : p === '端游'
                            ? `端游 (${pc})`
                            : `手游 (${visible.length - pc})`}
                      </button>
                    ))}
                  </div>

                  <select
                    aria-label="服区筛选"
                    className="shrink-0 border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 focus:outline-none focus:border-sky-500"
                    value={server}
                    onChange={e => setServer(e.target.value)}
                  >
                    <option value="">全部服区</option>
                    {serverOptions.map(({ name, count }) => (
                      <option key={name} value={name}>
                        {name === '国际服' ? '手游国际服' : name} ({count})
                      </option>
                    ))}
                  </select>

                  {/* Search Input */}
                  <div className="relative flex-1 min-w-[160px] w-full sm:min-w-[200px] sm:max-w-sm">
                    <Search aria-hidden="true" className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      ref={searchInputRef}
                      type="search"
                      aria-label="搜索视频"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="搜标题、UP主、BV号、热梗… (按 / 聚焦)"
                      className="w-full pl-9 pr-8 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 [&::-webkit-search-cancel-button]:hidden"
                    />
                    {query && (
                      <button
                        type="button"
                        onClick={() => {
                          setQuery('')
                          searchInputRef.current?.focus()
                        }}
                        aria-label="清空搜索"
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                      >
                        <X aria-hidden="true" className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Category, Views & Layout Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/80 dark:border-slate-800/80">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 mr-1">
                      <Filter className="w-3 h-3" />
                      <span>类型</span>
                    </span>
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        className={`px-2.5 py-1 text-xs border transition-colors cursor-pointer ${
                          category === cat
                            ? 'border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-300 font-semibold'
                            : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-400 dark:hover:border-slate-600'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto sm:ml-auto">
                    <select
                      value={viewRange.value}
                      onChange={(event) => setViewRange(readViewRange(event.target.value))}
                      aria-label="播放量筛选"
                      className="bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 px-2 py-[5px] text-xs leading-4 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-sky-500"
                    >
                      {VIEW_RANGES.filter(r => !all || r.max > 100_000).map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                    </select>

                    <div ref={layoutControlsRef} className={`flex flex-wrap items-center gap-1.5 sm:gap-2 max-w-full ${dockedControlsTop !== null ? 'invisible' : ''}`}>
                      {renderLayoutControls(false)}
                    </div>
                  </div>
                </div>
              </div>

            {dockedControlsTop !== null && (
              <div
                role="group"
                aria-label="悬浮榜单显示选项"
                style={{ top: dockedControlsTop }}
                className="fixed left-2 right-2 sm:left-auto sm:right-3 z-35 flex flex-nowrap items-center justify-between sm:justify-start gap-1 sm:gap-1.5 overflow-x-auto border border-slate-300 bg-white/95 backdrop-blur-sm p-1 sm:p-1.5 shadow-lg dark:border-slate-700 dark:bg-slate-950/95"
              >
                <select
                  aria-label="视频类型筛选"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="h-8 sm:h-9 min-w-0 flex-1 sm:flex-none sm:max-w-[160px] border border-slate-300 bg-white px-1 sm:px-2 text-[11px] sm:text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 focus:outline-none focus:border-sky-500"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat === '全部' ? '全部类型' : cat}</option>
                  ))}
                </select>
                {renderLayoutControls(true)}
              </div>
            )}

            {/* Caption Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 px-1">
              <span>
                当前展示 <b className="font-mono-num text-slate-800 dark:text-slate-200">{filteredWorks.length}</b> 部作品
                {isFiltered && (
                  <button
                    type="button"
                    onClick={() => {
                      setPlatform('全部')
                      setServer('')
                      setCategory('全部')
                      setSortBy(null)
                      setViewRange(VIEW_RANGES[0])
                      setQuery('')
                    }}
                    className="ml-2 text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                  >
                    重置全部筛选
                  </button>
                )}
              </span>
              <span>点击作品标题或封面直达 B 站原片支持 UP 主 ↗</span>
            </div>

            {/* Works List */}
            {filteredWorks.length > 0 ? (
              <div
                className={
                  viewMode === 'grid4'
                    ? 'grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4 items-start'
                    : viewMode === 'grid3'
                    ? 'grid grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-4 items-start'
                    : viewMode === 'grid'
                      ? 'grid grid-cols-2 gap-2.5 sm:gap-4 items-start'
                      : 'space-y-4'
                }
              >
                {filteredWorks.map((work, index) => (
                  <WorkCard
                    key={work.bvid}
                    work={work}
                    displayRank={index + 1}
                    isFilteredRank={isFiltered || !all || hidden.length > 0}
                    layout={viewMode === 'grid4' ? 'grid3' : viewMode}
                    showScore={showScore}
                    onSelectAuthor={handleSelectAuthor}
                  />
                ))}
              </div>
            ) : (
              <div className="hud-panel p-12 text-center space-y-2">
                <p className="text-base font-semibold text-slate-700 dark:text-slate-200">
                  没有找到符合当前筛选条件的星海视频
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  试试切换平台/内容分类，或清空关键词重新检索。
                </p>
              </div>
            )}
        </div>
      </section>

      <RankingSidebar issue={issue} />

      {/* Closing Banner */}
      <section className="hud-panel p-6 sm:p-8 text-center bg-gradient-to-r from-sky-500/8 via-transparent to-amber-500/8">
        <p className="font-mono-num text-[11px] tracking-[0.25em] text-sky-600 dark:text-sky-400 uppercase">
          FLY SAFE O7 · SUPPORT CREATORS
        </p>
        <h2 className="mt-2 text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
          喜欢哪段新伊甸传奇，就去 B 站原片点个三连。
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
          在榜单里发现作品，点封面或标题即可前往 B 站原片。
        </p>
        <div className="mt-5">
          <button
            type="button"
            onClick={onOpenFriendLinks}
            aria-haspopup="dialog"
            className="inline-flex cursor-pointer items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold border border-sky-500/50 bg-sky-500/10 text-sky-700 dark:text-sky-300 hover:bg-sky-500/20 transition-colors"
          >
            <Link2 className="w-4 h-4" />
            <span>浏览友情链接</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  )
}

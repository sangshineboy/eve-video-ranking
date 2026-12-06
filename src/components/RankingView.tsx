import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, ArrowUpDown, BookOpen, Filter, Search, X } from 'lucide-react'
import type { RankedWork, RankingIssue, SiteConfig } from '../types/ranking'
import { HeroStage } from './HeroStage'
import { TopThreePodium } from './TopThreePodium'
import { WorkCard } from './WorkCard'
import { RankingSidebar } from './RankingSidebar'

type PlatformFilter = '全部' | '端游' | '手游'
type SortKey = 'score' | 'view' | 'coin' | 'favorite' | 'like' | 'published_date'
type LimitKey = 'all' | '25' | '10'

interface RankingViewProps {
  site: SiteConfig
  issue: RankingIssue
  hostImageSrc: string
  onOpenIssueShare: () => void
  onOpenStudio: () => void
  onOpenRules: () => void
  onShareWork: (work: RankedWork) => void
  onCopyPermalink: (bvid: string) => void
}

export function RankingView({
  site,
  issue,
  hostImageSrc,
  onOpenIssueShare,
  onOpenStudio,
  onOpenRules,
  onShareWork,
  onCopyPermalink,
}: RankingViewProps) {
  const [platform, setPlatform] = useState<PlatformFilter>('全部')
  const [category, setCategory] = useState<string>('全部')
  const [sortBy, setSortBy] = useState<SortKey>('score')
  const [limit, setLimit] = useState<LimitKey>('all')
  const [query, setQuery] = useState('')
  const searchInputRef = useRef<HTMLInputElement>(null)

  const categories = useMemo(
    () => ['全部', ...Array.from(new Set(issue.works.map((w) => w.category)))],
    [issue.works],
  )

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

  const filteredWorks = useMemo(() => {
    const q = query.trim().toLowerCase()
    let list = issue.works.filter((w) => {
      if (platform !== '全部' && w.platform !== platform) return false
      if (category !== '全部' && w.category !== category) return false
      if (q) {
        const hay = `${w.title} ${w.author} ${w.bvid} ${w.category} ${w.summary} ${w.tags.join(' ')} ${w.meme_ref || ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    if (sortBy !== 'score') {
      list = [...list].sort((a, b) => {
        if (sortBy === 'published_date') {
          return b.published_date.localeCompare(a.published_date) || b.score - a.score
        }
        return b.metrics[sortBy] - a.metrics[sortBy] || b.score - a.score
      })
    }

    if (limit === '25') list = list.slice(0, 25)
    if (limit === '10') list = list.slice(0, 10)
    return list
  }, [issue.works, platform, category, sortBy, limit, query])

  const isFiltered = platform !== '全部' || category !== '全部' || sortBy !== 'score' || query.trim() !== ''

  const handleSelectAuthor = (author: string) => {
    setQuery(author)
    document.getElementById('ranking-main')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="space-y-8">
      <HeroStage
        site={site}
        issue={issue}
        hostImageSrc={hostImageSrc}
        onOpenIssueShare={onOpenIssueShare}
        onOpenStudio={onOpenStudio}
      />

      <TopThreePodium works={issue.works} />

      {/* Main Ranking + Sidebar */}
      <section id="ranking-main" className="scroll-mt-24 pt-2">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
          <div>
            <p className="font-mono-num text-[11px] tracking-[0.2em] text-sky-600 dark:text-sky-400 uppercase">
              THE NEW EDEN LINEUP
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5 mt-0.5">
              <span>本期完整主榜</span>
              <span className="font-mono-num text-sm px-2 py-0.5 bg-amber-400 text-slate-950 font-bold">
                {String(filteredWorks.length).padStart(2, '0')}
              </span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onOpenRules}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
          >
            <span>综合得分怎么算？查看公式与试算器</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_292px] gap-6 items-start">
          {/* Left Ranking List */}
          <div className="min-w-0 space-y-4">
            {/* Tactical Filter Toolbar */}
            <div className="hud-panel p-3.5 sm:p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Platform Filter */}
                <div className="flex flex-wrap items-center gap-1 w-full sm:w-auto bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-800">
                  {(['全部', '端游', '手游'] as PlatformFilter[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPlatform(p)}
                      className={`flex-1 sm:flex-none whitespace-nowrap px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                        platform === p
                          ? 'bg-sky-600 text-white'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {p === '全部'
                        ? `全部 (${issue.stats.total_works})`
                        : p === '端游'
                          ? `端游 (${issue.stats.pc_works})`
                          : `手游 (${issue.stats.mobile_works})`}
                    </button>
                  ))}
                </div>

                {/* Search Input */}
                <label className="relative flex-1 min-w-0 w-full sm:min-w-[200px] sm:max-w-sm">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="搜标题、UP主、BV号、热梗… (按 / 聚焦)"
                    className="w-full pl-9 pr-8 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="清空搜索"
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </label>
              </div>

              {/* Category + Sort + Limit Row */}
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
                  <label className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <ArrowUpDown className="w-3.5 h-3.5 text-sky-500" />
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortKey)}
                      className="bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 px-2 py-1 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-sky-500"
                    >
                      <option value="score">综合得分（默认）</option>
                      <option value="view">按播放量</option>
                      <option value="coin">按投币数</option>
                      <option value="favorite">按收藏数</option>
                      <option value="like">按点赞数</option>
                      <option value="published_date">按最新发布</option>
                    </select>
                  </label>

                  <select
                    value={limit}
                    onChange={(e) => setLimit(e.target.value as LimitKey)}
                    aria-label="显示数量"
                    className="bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 px-2 py-1 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-sky-500"
                  >
                    <option value="all">显示全部</option>
                    <option value="25">仅看 Top 25</option>
                    <option value="10">仅看 Top 10</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Caption Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 px-1">
              <span>
                当前展示 <b className="font-mono-num text-slate-800 dark:text-slate-200">{filteredWorks.length}</b> 部作品
                {isFiltered && (
                  <button
                    type="button"
                    onClick={() => {
                      setPlatform('全部')
                      setCategory('全部')
                      setSortBy('score')
                      setLimit('all')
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
              <div className="space-y-4">
                {filteredWorks.map((work, index) => (
                  <WorkCard
                    key={work.bvid}
                    work={work}
                    displayRank={index + 1}
                    isFilteredRank={isFiltered}
                    onShareWork={onShareWork}
                    onCopyPermalink={onCopyPermalink}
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

          {/* Right Sidebar */}
          <RankingSidebar
            site={site}
            issue={issue}
            onOpenIssueShare={onOpenIssueShare}
            onOpenStudio={onOpenStudio}
            onSelectAuthor={handleSelectAuthor}
          />
        </div>
      </section>

      {/* Closing Banner */}
      <section className="hud-panel p-8 text-center bg-gradient-to-r from-sky-500/8 via-transparent to-amber-500/8">
        <p className="font-mono-num text-[11px] tracking-[0.25em] text-sky-600 dark:text-sky-400 uppercase">
          FLY SAFE O7 · SUPPORT CREATORS
        </p>
        <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
          喜欢哪段新伊甸传奇，就去 B 站原片点个三连。
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
          榜单仅作为聚合发现与历史存档入口，所有作品版权与荣耀归属每一位记录新伊甸的创作者。
        </p>
        {site.main_url && (
          <div className="mt-5">
            <a
              href={site.main_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border border-sky-500/50 bg-sky-500/12 text-sky-700 dark:text-sky-300 hover:bg-sky-500/20 transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              <span>联动阅读：{site.main_name}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        )}
      </section>
    </div>
  )
}

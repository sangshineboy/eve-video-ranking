import type { MouseEvent } from 'react'
import {
  Home,
  Link2,
  Moon,
  PlayCircle,
  Scale,
  Shuffle,
  Sun,
} from 'lucide-react'
import type { NavTab, SiteConfig, ThemeMode } from '../types/ranking'
import { BRAND_NAME, SITE_NAME } from '../config/siteCompliance'

interface HeaderProps {
  site: SiteConfig
  activeTab: NavTab
  pageHrefs: Record<NavTab, string>
  theme: ThemeMode
  onToggleTheme: () => void
  onOpenRules: () => void
  onOpenRandomVideo: () => void
  onOpenFriendLinks: () => void
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: typeof Home }> = [
  { id: 'ranking', label: '首页', icon: Home },
]

export function Header({
  site,
  activeTab,
  pageHrefs,
  theme,
  onToggleTheme,
  onOpenRules,
  onOpenRandomVideo,
  onOpenFriendLinks,
}: HeaderProps) {
  const handleSamePageClick = (isActive: boolean) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (!isActive) return
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const themeToggleLabel = theme === 'dark' ? '切换到晨曦浅色模式' : '切换到深空暗色模式'

  return (
    <header id="site-header" className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-sky-400/20 bg-white/88 dark:bg-[#060b16]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-12 md:h-14 flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand Logo */}
          <a
            href={pageHrefs.ranking}
            onClick={handleSamePageClick(activeTab === 'ranking')}
            className="min-w-0 flex items-center gap-2 sm:gap-2.5 text-left group focus:outline-none"
          >
            <div className="shrink-0 relative w-8 h-8 md:w-9 md:h-9 flex items-center justify-center bg-slate-900 dark:bg-sky-950/80 border border-sky-500/60 text-sky-400 shadow-sm group-hover:border-amber-400 transition-colors">
              <PlayCircle aria-hidden="true" className="size-5 md:size-6" />
              <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-amber-400" />
            </div>
            <div className="min-w-0">
              <span className="block text-sm sm:text-base font-bold tracking-tight leading-tight text-slate-900 dark:text-slate-100 truncate">
                <span>{BRAND_NAME}</span>
                <span className="ml-1 text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400">
                  {SITE_NAME.slice(BRAND_NAME.length)}
                </span>
              </span>
              <p className="font-mono-num text-[9px] sm:text-[10px] tracking-[0.12em] sm:tracking-[0.18em] text-slate-500 dark:text-slate-400 uppercase truncate">
                {site.site_en}
              </p>
            </div>
          </a>

          {/* Right Navigation & Utilities */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            <nav className="flex items-center gap-1" aria-label="主导航">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon
                const active = activeTab === item.id
                return (
                  <a
                    key={item.id}
                    href={pageHrefs[item.id]}
                    aria-current={active ? 'page' : undefined}
                    aria-label={item.label}
                    title={item.label}
                    onClick={handleSamePageClick(active)}
                    className={`relative grid size-8 place-items-center transition-colors sm:flex sm:h-auto sm:w-auto sm:gap-1.5 sm:px-3.5 sm:py-2 sm:text-sm sm:font-medium ${
                      active
                        ? 'text-sky-700 dark:text-sky-300 bg-sky-500/10'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <Icon aria-hidden="true" className="size-4 shrink-0" />
                    <span className="hidden sm:inline">{item.label}</span>
                    {active && (
                      <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-sky-500 dark:bg-sky-400" />
                    )}
                  </a>
                )
              })}
              <button
                type="button"
                onClick={onOpenRules}
                aria-haspopup="dialog"
                aria-label="计分规则"
                title="计分规则"
                className="grid size-8 cursor-pointer place-items-center text-slate-600 transition-colors hover:bg-slate-100/80 hover:text-slate-900 sm:flex sm:h-auto sm:w-auto sm:gap-1.5 sm:px-3.5 sm:py-2 sm:text-sm sm:font-medium dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white"
              >
                <Scale aria-hidden="true" className="size-4 shrink-0" />
                <span className="hidden sm:inline">计分规则</span>
              </button>
              <button
                type="button"
                onClick={onOpenRandomVideo}
                aria-haspopup="dialog"
                aria-label="随机视频"
                title="随机视频"
                className="grid size-8 cursor-pointer place-items-center text-slate-600 transition-colors hover:bg-slate-100/80 hover:text-slate-900 sm:flex sm:h-auto sm:w-auto sm:gap-1.5 sm:px-3.5 sm:py-2 sm:text-sm sm:font-medium dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white"
              >
                <Shuffle aria-hidden="true" className="size-4 shrink-0" />
                <span className="hidden sm:inline">随机视频</span>
              </button>
              <button
                type="button"
                onClick={onOpenFriendLinks}
                aria-haspopup="dialog"
                aria-label="友情链接"
                title="友情链接"
                className="grid size-8 cursor-pointer place-items-center text-slate-600 transition-colors hover:bg-slate-100/80 hover:text-slate-900 sm:flex sm:h-auto sm:w-auto sm:gap-1.5 sm:px-3.5 sm:py-2 sm:text-sm sm:font-medium dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white"
              >
                <Link2 aria-hidden="true" className="size-4 shrink-0" />
                <span className="hidden sm:inline">友情链接</span>
              </button>
            </nav>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={themeToggleLabel}
              title={themeToggleLabel}
              className="h-8 w-8 md:h-9 md:w-9 inline-flex shrink-0 items-center justify-center border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-amber-300 hover:border-sky-500 transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun aria-hidden="true" className="size-4" /> : <Moon aria-hidden="true" className="size-4" />}
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

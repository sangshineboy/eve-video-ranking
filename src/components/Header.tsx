import type { MouseEvent } from 'react'
import {
  Home,
  Link2,
  Moon,
  Scale,
  Sun,
} from 'lucide-react'
import type { NavTab, SiteConfig, ThemeMode } from '../types/ranking'

interface HeaderProps {
  site: SiteConfig
  activeTab: NavTab
  pageHrefs: Record<NavTab, string>
  theme: ThemeMode
  onToggleTheme: () => void
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; mobileLabel: string; icon: typeof Home }> = [
  { id: 'ranking', label: '首页', mobileLabel: '首页', icon: Home },
  { id: 'rules', label: '计分规则', mobileLabel: '计分规则', icon: Scale },
  { id: 'links', label: '友情链接', mobileLabel: '友情链接', icon: Link2 },
]

export function Header({
  site,
  activeTab,
  pageHrefs,
  theme,
  onToggleTheme,
}: HeaderProps) {
  const handleSamePageClick = (isActive: boolean) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (!isActive) return
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-sky-400/20 bg-white/88 dark:bg-[#060b16]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-12 md:h-14 flex items-center justify-between gap-3">
          {/* Brand Logo */}
          <a
            href={pageHrefs.ranking}
            onClick={handleSamePageClick(activeTab === 'ranking')}
            className="min-w-0 flex items-center gap-2 sm:gap-2.5 text-left group focus:outline-none"
          >
            <div className="shrink-0 relative w-8 h-8 md:w-9 md:h-9 flex items-center justify-center bg-slate-900 dark:bg-sky-950/80 border border-sky-500/60 text-sky-400 shadow-sm group-hover:border-amber-400 transition-colors">
              <span className="font-mono-num text-[11px] font-extrabold tracking-tighter">EVE</span>
              <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-amber-400" />
            </div>
            <div className="min-w-0">
              <span className="block text-sm sm:text-base font-bold tracking-tight leading-tight text-slate-900 dark:text-slate-100 truncate">
                {site.site_name}
              </span>
              <p className="font-mono-num text-[9px] sm:text-[10px] tracking-[0.12em] sm:tracking-[0.18em] text-slate-500 dark:text-slate-400 uppercase truncate">
                {site.site_en}
              </p>
            </div>
          </a>

          {/* Right Navigation & Utilities */}
          <div className="shrink-0 flex items-center gap-2 md:gap-3">
            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1" aria-label="主导航">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon
                const active = activeTab === item.id
                return (
                  <a
                    key={item.id}
                    href={pageHrefs[item.id]}
                    aria-current={active ? 'page' : undefined}
                    onClick={handleSamePageClick(active)}
                    className={`relative px-3.5 py-2 text-sm font-medium flex items-center gap-1.5 transition-colors ${
                      active
                        ? 'text-sky-700 dark:text-sky-300 bg-sky-500/10'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                    {active && (
                      <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-sky-500 dark:bg-sky-400" />
                    )}
                  </a>
                )
              })}
            </nav>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? '切换到晨曦浅色模式' : '切换到深空暗色模式'}
              title={theme === 'dark' ? '切换到晨曦浅色模式' : '切换到深空暗色模式'}
              className="h-8 w-8 md:h-9 md:w-9 inline-flex items-center justify-center border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-amber-300 hover:border-sky-500 transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Bar */}
        <nav
          className="grid grid-cols-3 md:hidden gap-1.5 pb-2"
          aria-label="移动端导航"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = activeTab === item.id
            return (
              <a
                key={item.id}
                href={pageHrefs[item.id]}
                aria-current={active ? 'page' : undefined}
                onClick={handleSamePageClick(active)}
                className={`min-w-0 px-2 py-1 text-[11px] font-medium flex items-center justify-center gap-1 border transition-colors whitespace-nowrap ${
                  active
                    ? 'border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-300'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{item.mobileLabel}</span>
              </a>
            )
          })}
        </nav>
      </div>
    </header>
  )
}

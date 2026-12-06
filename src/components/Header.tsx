import { useEffect, useState } from 'react'
import {
  Archive,
  BookOpen,
  Clock,
  ExternalLink,
  ImageDown,
  Moon,
  Scale,
  Sun,
  Trophy,
} from 'lucide-react'
import type { NavTab, SiteConfig, ThemeMode } from '../types/ranking'
import { formatUtcClock } from '../utils/format'

interface HeaderProps {
  site: SiteConfig
  activeTab: NavTab
  onTabChange: (tab: NavTab) => void
  theme: ThemeMode
  onToggleTheme: () => void
  issueCount: number
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: typeof Trophy }> = [
  { id: 'ranking', label: '本期榜单', icon: Trophy },
  { id: 'archive', label: '往期档案', icon: Archive },
  { id: 'rules', label: '计分与规则', icon: Scale },
  { id: 'studio', label: '封面工坊', icon: ImageDown },
]

export function Header({
  site,
  activeTab,
  onTabChange,
  theme,
  onToggleTheme,
  issueCount,
}: HeaderProps) {
  const [utcTime, setUtcTime] = useState(() => formatUtcClock(new Date()))

  useEffect(() => {
    const timer = window.setInterval(() => setUtcTime(formatUtcClock(new Date())), 1000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-sky-400/20 bg-white/88 dark:bg-[#060b16]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => onTabChange('ranking')}
            className="min-w-0 flex items-center gap-2.5 sm:gap-3 text-left group cursor-pointer focus:outline-none"
          >
            <div className="shrink-0 relative w-10 h-10 flex items-center justify-center bg-slate-900 dark:bg-sky-950/80 border border-sky-500/60 text-sky-400 shadow-sm group-hover:border-amber-400 transition-colors">
              <span className="font-mono-num text-xs font-extrabold tracking-tighter">EVE</span>
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-amber-400" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 truncate">
                  {site.site_name}
                </span>
                <span className="hidden md:inline-block shrink-0 px-1.5 py-0.5 text-[10px] font-mono-num font-semibold bg-sky-500/12 text-sky-700 dark:text-sky-300 border border-sky-500/30">
                  {site.producer}
                </span>
              </div>
              <p className="font-mono-num text-[10px] tracking-[0.12em] sm:tracking-[0.2em] text-slate-500 dark:text-slate-400 uppercase truncate">
                {site.site_en}
              </p>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1" aria-label="主导航">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const active = activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`relative px-3.5 py-2 text-sm font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                    active
                      ? 'text-sky-700 dark:text-sky-300 bg-sky-500/10'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                  {item.id === 'archive' && (
                    <span className="font-mono-num text-[10px] px-1.5 py-0.2 bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {issueCount}
                    </span>
                  )}
                  {active && (
                    <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-sky-500 dark:bg-sky-400" />
                  )}
                </button>
              )
            })}
          </nav>

          {/* Right Utilities */}
          <div className="shrink-0 flex items-center gap-2">
            {/* EVE UTC Clock */}
            <div
              className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-mono-num bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700/70 text-slate-600 dark:text-sky-300/90"
              title="新伊甸标准时间 (EVE Time / UTC)"
            >
              <Clock className="w-3.5 h-3.5 text-amber-500" />
              <span className="text-[10px] text-slate-400">EVE</span>
              <span>{utcTime}</span>
            </div>

            {/* EVE Meme Guide Link */}
            {site.main_url && (
              <a
                href={site.main_url}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-300 dark:border-sky-400/30 bg-white dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 hover:border-sky-500 hover:text-sky-600 dark:hover:text-sky-300 transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5 text-amber-500" />
                <span>{site.main_name}</span>
                <ExternalLink className="w-3 h-3 opacity-60" />
              </a>
            )}

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? '切换到晨曦浅色模式' : '切换到深空暗色模式'}
              title={theme === 'dark' ? '切换到晨曦浅色模式' : '切换到深空暗色模式'}
              className="p-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-amber-300 hover:border-sky-500 transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Bar */}
        <nav
          className="grid grid-cols-4 md:hidden gap-1 pb-2.5"
          aria-label="移动端导航"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`min-w-0 px-1 py-1.5 text-[11px] font-medium flex items-center justify-center gap-1 border transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-300'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                <Icon className="w-3 h-3 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            )
          })}
        </nav>
      </div>
    </header>
  )
}

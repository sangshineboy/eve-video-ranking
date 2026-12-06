import { useEffect, useState } from 'react'
import rawDataset from './data/generated/ranking-data.json'
import type { NavTab, RankedWork, RankingDataset, ThemeMode } from './types/ranking'
import { Header } from './components/Header'
import { RankingView } from './components/RankingView'
import { RulesView } from './components/RulesView'
import { FriendLinksView } from './components/FriendLinksView'
import { ShareModal } from './components/ShareModal'

const dataset = rawDataset as RankingDataset

const THEME_STORAGE_KEY = 'eve-ranking-theme-v2'

function getInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // ignore storage errors
  }
  return 'light'
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme)
  const [activeTab, setActiveTab] = useState<NavTab>('ranking')
  const [notice, setNotice] = useState<string>('')

  // Share modal state
  const [shareOpen, setShareOpen] = useState(false)
  const [shareMode, setShareMode] = useState<'issue' | 'work'>('issue')
  const [shareWork, setShareWork] = useState<RankedWork | null>(null)

  const currentIssue = dataset.issues[0]
  const friendLinks = dataset.site.friend_links || []

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
  }, [theme])

  const handleToggleTheme = () => {
    setTheme((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark'
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next)
      } catch {
        // ignore
      }
      return next
    })
  }

  const notify = (msg: string) => {
    setNotice(msg)
  }

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 2600)
    return () => window.clearTimeout(timer)
  }, [notice])

  const handleOpenIssueShare = () => {
    setShareMode('issue')
    setShareWork(null)
    setShareOpen(true)
  }

  const handleShareWork = (work: RankedWork) => {
    setShareMode('work')
    setShareWork(work)
    setShareOpen(true)
  }

  const handleCopyPermalink = (bvid: string) => {
    const base = window.location.href.split('#')[0]
    const link = `${base}#work-${bvid}`
    navigator.clipboard?.writeText(link)
    notify(`已复制作品定位链接：#work-${bvid}`)
  }

  const handleTabChange = (tab: NavTab) => {
    setActiveTab(tab)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        site={dataset.site}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'ranking' && currentIssue && (
          <RankingView
            issue={currentIssue}
            onOpenIssueShare={handleOpenIssueShare}
            onOpenRules={() => handleTabChange('rules')}
            onOpenLinks={() => handleTabChange('links')}
            onShareWork={handleShareWork}
            onCopyPermalink={handleCopyPermalink}
          />
        )}

        {activeTab === 'rules' && (
          <RulesView
            rule={dataset.rule}
            onBackToRanking={() => handleTabChange('ranking')}
          />
        )}

        {activeTab === 'links' && (
          <FriendLinksView
            links={friendLinks}
            onBackToRanking={() => handleTabChange('ranking')}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-sky-400/20 bg-white/75 dark:bg-[#050a14]/90 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 text-xs text-slate-500 dark:text-slate-400">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100 font-bold text-sm">
              <span>{dataset.site.site_name}</span>
              <span className="font-mono-num text-[11px] font-normal text-sky-600 dark:text-sky-400">
                // {dataset.site.site_en}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              作品版权归原作者所有，点击标题前往 B 站支持创作者。
            </p>
          </div>

          <div className="flex flex-wrap md:justify-end items-center gap-x-5 gap-y-1.5 font-medium text-slate-700 dark:text-slate-300">
            <button
              type="button"
              onClick={() => handleTabChange('ranking')}
              className="hover:text-sky-500 cursor-pointer"
            >
              视频排行榜
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('rules')}
              className="hover:text-sky-500 cursor-pointer"
            >
              计分与规则
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('links')}
              className="hover:text-sky-500 cursor-pointer"
            >
              友情链接
            </button>
            <a
              href="https://github.com/lmy414/weekly-production"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-sky-500 font-normal text-slate-500 dark:text-slate-400"
            >
              参考：weekly-production
            </a>
          </div>
        </div>
      </footer>

      {/* Quick Share Modal */}
      {currentIssue && (
        <ShareModal
          open={shareOpen}
          mode={shareMode}
          site={dataset.site}
          issue={currentIssue}
          work={shareWork}
          theme={theme}
          onClose={() => setShareOpen(false)}
          onNotify={notify}
        />
      )}

      {/* Floating Toast Notification */}
      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-2rem)] text-center px-4 py-2.5 text-xs font-semibold bg-slate-900 dark:bg-sky-950 text-white border border-sky-400/60 shadow-xl"
        >
          {notice}
        </div>
      )}
    </div>
  )
}

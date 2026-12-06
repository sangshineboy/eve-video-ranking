import { useEffect, useState } from 'react'
import rawDataset from './data/generated/ranking-data.json'
import type { NavTab, RankedWork, RankingDataset, ThemeMode } from './types/ranking'
import { Header } from './components/Header'
import { RankingView } from './components/RankingView'
import { ArchiveView } from './components/ArchiveView'
import { RulesView } from './components/RulesView'
import { StudioView } from './components/StudioView'
import { ShareModal } from './components/ShareModal'

const dataset = rawDataset as RankingDataset

function getInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem('eve-ranking-theme')
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // ignore storage errors
  }
  return 'dark'
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme)
  const [activeTab, setActiveTab] = useState<NavTab>('ranking')
  const [currentIssueId, setCurrentIssueId] = useState<string>(dataset.issues[0]?.id || '')
  const [hostImageSrc, setHostImageSrc] = useState<string>(dataset.site.host.image)
  const [notice, setNotice] = useState<string>('')

  // Share modal state
  const [shareOpen, setShareOpen] = useState(false)
  const [shareMode, setShareMode] = useState<'issue' | 'work'>('issue')
  const [shareWork, setShareWork] = useState<RankedWork | null>(null)

  const currentIssue =
    dataset.issues.find((i) => i.id === currentIssueId) || dataset.issues[0]

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    try {
      window.localStorage.setItem('eve-ranking-theme', theme)
    } catch {
      // ignore
    }
  }, [theme])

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

  const handleSelectIssue = (issueId: string) => {
    setCurrentIssueId(issueId)
    setActiveTab('ranking')
    window.scrollTo({ top: 0, behavior: 'smooth' })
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
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        issueCount={dataset.issues.length}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9">
        {activeTab === 'ranking' && currentIssue && (
          <RankingView
            site={dataset.site}
            issue={currentIssue}
            hostImageSrc={hostImageSrc}
            onOpenIssueShare={handleOpenIssueShare}
            onOpenStudio={() => handleTabChange('studio')}
            onOpenRules={() => handleTabChange('rules')}
            onShareWork={handleShareWork}
            onCopyPermalink={handleCopyPermalink}
          />
        )}

        {activeTab === 'archive' && (
          <ArchiveView
            issues={dataset.issues}
            currentIssueId={currentIssueId}
            onSelectIssue={handleSelectIssue}
          />
        )}

        {activeTab === 'rules' && (
          <RulesView
            rule={dataset.rule}
            onBackToRanking={() => handleTabChange('ranking')}
          />
        )}

        {activeTab === 'studio' && currentIssue && (
          <StudioView
            site={dataset.site}
            issue={currentIssue}
            theme={theme}
            hostImageSrc={hostImageSrc}
            onHostImageChange={setHostImageSrc}
            onResetHostImage={() => {
              setHostImageSrc(dataset.site.host.image)
              notify('已恢复默认 EVE 全息舰长占位形象')
            }}
            onNotify={notify}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-sky-400/20 bg-white/75 dark:bg-[#050a14]/90 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-xs text-slate-500 dark:text-slate-400">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100 font-bold text-sm">
              <span>{dataset.site.site_name}</span>
              <span className="font-mono-num text-[11px] font-normal text-sky-600 dark:text-sky-400">
                // {dataset.site.producer}
              </span>
            </div>
            <p className="max-w-md leading-relaxed">{dataset.site.producer_bio}</p>
            {dataset.site.qq_group && (
              <p className="font-mono-num text-[11px] text-slate-400">
                交流 / 军团招新 QQ 群：{dataset.site.qq_group} · Fly Safe o7
              </p>
            )}
          </div>

          <div className="space-y-1.5 md:text-right">
            <div className="flex flex-wrap md:justify-end gap-4 font-medium text-slate-700 dark:text-slate-300">
              <button type="button" onClick={() => handleTabChange('archive')} className="hover:text-sky-500 cursor-pointer">
                往期档案
              </button>
              <button type="button" onClick={() => handleTabChange('rules')} className="hover:text-sky-500 cursor-pointer">
                计分与规则
              </button>
              <button type="button" onClick={() => handleTabChange('studio')} className="hover:text-sky-500 cursor-pointer">
                封面工坊
              </button>
              {dataset.site.main_url && (
                <a
                  href={dataset.site.main_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-sky-500"
                >
                  {dataset.site.main_name}
                </a>
              )}
              <a
                href="https://github.com/lmy414/weekly-production"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-sky-500"
              >
                参考：weekly-production
              </a>
            </div>
            <p className="text-[11px] text-slate-400">
              {dataset.site.schedule} · 作品版权归原作者所有，点击标题前往 B 站支持创作者。
            </p>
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
          hostImageSrc={hostImageSrc}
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

import { useEffect, useRef, useState } from 'react'
import { CircleHelp, Github, Info, PlayCircle } from 'lucide-react'
import rawDataset from './data/generated/ranking-data.json'
import type { NavTab, RankingDataset, ThemeMode } from './types/ranking'
import { BackToRanking } from './components/BackToRanking'
import { Header } from './components/Header'
import { RankingView } from './components/RankingView'
import { RulesView } from './components/RulesView'
import { InsightsView } from './components/InsightsView'
import { FriendLinksView } from './components/FriendLinksView'
import { FriendLinksDialog } from './components/FriendLinksDialog'
import { SiteNotices } from './components/SiteNotices'
import { SiteDialog } from './components/SiteDialog'
import { WelcomeNoticeModal } from './components/WelcomeNoticeModal'
import { RandomVideoModal, type RankingScope } from './components/RandomVideoModal'
import { RulesDialog } from './components/RulesDialog'
import { BilibiliFallbackDialog } from './components/BilibiliFallbackDialog'
import {
  BRAND_NAME,
  ICP_NUMBER,
  ICP_URL,
  NOTICE_VERSION,
  PUBLIC_SECURITY_NUMBER,
  PUBLIC_SECURITY_URL,
  SITE_NAME,
  STORAGE_KEY,
} from './config/siteCompliance'
import {
  applyThemeToDocument,
  readSyncedTheme,
  subscribeThemeSync,
  writeSyncedTheme,
} from './utils/theme'
import { useScrollRestoration } from './utils/scrollRestore'

const dataset = rawDataset as RankingDataset
const RANKING_SCOPE_STORAGE_KEY = 'eve-ranking-scope-v1'

function readInitialScope(page: NavTab): RankingScope {
  if (page === 'ranking') {
    const sp = new URLSearchParams(window.location.search).get('scope')
    if (sp === 'all') return 'all'
    if (sp === 'picks') return 'picks'
    return 'picks'
  }
  try {
    return window.localStorage.getItem(RANKING_SCOPE_STORAGE_KEY) === 'all' ? 'all' : 'picks'
  } catch {
    return 'picks'
  }
}

interface AppProps {
  page?: NavTab
}

export default function App({ page = 'ranking' }: AppProps) {
  useScrollRestoration()
  const [theme, setTheme] = useState<ThemeMode>(readSyncedTheme)
  const [rankingScope, setRankingScope] = useState<RankingScope>(() => readInitialScope(page))
  const [randomOpen, setRandomOpen] = useState(false)
  const handleScopeChange = (next: RankingScope) => {
    setRankingScope(next)
    try {
      window.localStorage.setItem(RANKING_SCOPE_STORAGE_KEY, next)
    } catch {
      // Ignore storage errors
    }
  }
  const [showWelcomeNotice, setShowWelcomeNotice] = useState(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY) !== NOTICE_VERSION
    } catch {
      return true
    }
  })
  const friendLinksDialog = useRef<HTMLDialogElement>(null)
  const openFriendLinks = () => friendLinksDialog.current?.showModal()
  const rulesDialog = useRef<HTMLDialogElement>(null)
  const openRules = () => rulesDialog.current?.showModal()
  const statsDialog = useRef<HTMLDialogElement>(null)
  const openStats = () => statsDialog.current?.showModal()

  const acceptWelcomeNotice = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, NOTICE_VERSION)
    } catch {
      // The notice still closes for the current visit when storage is blocked.
    }
    setShowWelcomeNotice(false)
  }

  const currentIssue = dataset.issues[0]
  const friendLinks = dataset.site.friend_links || []

  const rootPrefix = page === 'ranking' ? './' : '../'
  const pageHrefs: Record<NavTab, string> = {
    ranking: rootPrefix,
    rules: `${rootPrefix}rules/`,
    links: `${rootPrefix}links/`,
    insights: `${rootPrefix}insights/`,
  }

  // 兼容旧版 Hash 书签（/#/rules、/#/links）无缝重定向到真实多页路径
  useEffect(() => {
    if (page !== 'ranking') return
    const normalized = window.location.hash.replace(/^#\/?/, '').toLowerCase()
    if (normalized === 'rules') {
      window.location.replace('./rules/')
    } else if (normalized === 'links') {
      window.location.replace('./links/')
    }
  }, [page])

  useEffect(() => {
    applyThemeToDocument(theme)
  }, [theme])

  useEffect(() => {
    return subscribeThemeSync(setTheme)
  }, [])

  useEffect(() => {
    if (page === 'rules') {
      document.title = `计分规则 · ${SITE_NAME}`
    } else if (page === 'insights') {
      document.title = `榜单观察 · ${SITE_NAME}`
    } else if (page === 'links') {
      document.title = `友情链接 · ${SITE_NAME}`
    } else {
      document.title = SITE_NAME
    }
  }, [page])

  const handleToggleTheme = () => {
    setTheme((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark'
      writeSyncedTheme(next)
      applyThemeToDocument(next)
      return next
    })
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        site={dataset.site}
        activeTab={page}
        pageHrefs={pageHrefs}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenRules={openRules}
        onOpenRandomVideo={() => setRandomOpen(true)}
        onOpenFriendLinks={openFriendLinks}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-5">
        {page === 'ranking' && currentIssue && (
          <RankingView
            issue={currentIssue}
            scope={rankingScope}
            onScopeChange={handleScopeChange}
            onOpenRules={openRules}
            onOpenFriendLinks={openFriendLinks}
            guideVideoUrl={dataset.site.feedback?.video_url?.trim() || undefined}
          />
        )}

        {page === 'insights' && currentIssue && <InsightsView issue={currentIssue} />}

        {page === 'rules' && (
          <RulesView
            rule={dataset.rule}
            minimumViews={currentIssue?.minimum_views}
            rankingHref={pageHrefs.ranking}
          />
        )}

        {page === 'links' && (
          <FriendLinksView
            links={friendLinks}
            rankingHref={pageHrefs.ranking}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-sky-400/20 bg-white/75 dark:bg-[#050a14]/90 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col items-center gap-2.5 text-center text-xs">
          <nav
            aria-label="站点信息与声明"
            className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 font-medium text-slate-700 dark:text-slate-300"
          >
            <SiteNotices githubUrl={dataset.site.github_url} />
            {dataset.site.github_url && (
              <>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                <a
                  href={dataset.site.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-sky-500"
                >
                  <Github aria-hidden="true" className="size-3.5 shrink-0" />
                  <span>GitHub 开源仓库</span>
                </a>
              </>
            )}
            {dataset.site.feedback?.video_url?.trim() && (
              <>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                <a
                  href={dataset.site.feedback.video_url.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-sky-500"
                >
                  <PlayCircle aria-hidden="true" className="size-3.5 shrink-0" />
                  <span>使用说明</span>
                </a>
              </>
            )}
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
            <span data-eve-visitor-counts role="status" className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-normal text-slate-500 dark:text-slate-400 tabular-nums" />
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={openStats}
              className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full border border-slate-300/90 bg-white/80 px-2 py-0.5 text-[11px] font-medium text-slate-600 transition-colors hover:border-sky-500/70 hover:text-sky-600 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:border-sky-400/70 dark:hover:text-sky-300"
            >
              <CircleHelp aria-hidden="true" className="size-3 shrink-0" />
              <span>统计说明</span>
            </button>
          </nav>
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-slate-500 dark:text-slate-400">
            <span className="whitespace-nowrap">© 2026 {BRAND_NAME}</span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
            <a
              href={ICP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="break-words transition-colors hover:text-sky-500"
            >
              {ICP_NUMBER}
            </a>
            {PUBLIC_SECURITY_NUMBER && (
              <>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                <a
                  href={PUBLIC_SECURITY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="break-words transition-colors hover:text-sky-500"
                >
                  {PUBLIC_SECURITY_NUMBER}
                </a>
              </>
            )}
          </div>
        </div>
      </footer>
      {page === 'ranking' && currentIssue && <BackToRanking />}
      {currentIssue && (
        <RandomVideoModal
          open={randomOpen}
          issue={currentIssue}
          scope={rankingScope}
          onChangeScope={handleScopeChange}
          onClose={() => setRandomOpen(false)}
        />
      )}
      <RulesDialog
        ref={rulesDialog}
        rule={dataset.rule}
        minimumViews={currentIssue?.minimum_views}
        rankingHref={pageHrefs.ranking}
      />
      <FriendLinksDialog ref={friendLinksDialog} links={friendLinks} />
      <BilibiliFallbackDialog />
      <SiteDialog
        ref={statsDialog}
        id="visitor-stats-dialog"
        title="访问统计说明"
        icon={<Info aria-hidden="true" className="size-5 shrink-0 text-sky-600 dark:text-sky-400" />}
      >
        <div className="space-y-3.5 px-4 py-5 text-sm leading-relaxed text-slate-700 sm:px-5 dark:text-slate-300">
          <p>页脚展示今日访问量、总访问量和总访问人数，今日数据按北京时间（UTC+8）划分。</p>
          <p>本站使用第三方统计服务展示访问数据，浏览器本地存储用于访问去重。仅在正式站点前台可见，且满足首次访问、跨北京时间零点或距上次成功上报满 30 分钟冷却期时，随页面打开或切回前台触发一次计数上报（持续停留不会定时自动上报），冷却期内仅做只读查询。</p>
          <p>统计请求不携带 Cookie 或 Referer，本站不会主动提交用户账号、姓名等身份信息。</p>
          <form method="dialog" className="flex justify-end pt-1">
            <button
              type="submit"
              className="min-h-10 cursor-pointer border border-sky-500/50 bg-sky-500/10 px-4 text-xs font-semibold text-sky-700 hover:bg-sky-500/20 sm:text-sm dark:text-sky-300"
            >
              知道了
            </button>
          </form>
        </div>
      </SiteDialog>
      <WelcomeNoticeModal open={showWelcomeNotice} onAccept={acceptWelcomeNotice} />
    </div>
  )
}

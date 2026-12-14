import { useEffect, useRef, useState } from 'react'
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
import {
  applyThemeToDocument,
  readSyncedTheme,
  subscribeThemeSync,
  writeSyncedTheme,
} from './utils/theme'

declare const __RELEASE__: { version: string, build: number }

function SiteVersion({ root }: { root: string }) {
  const { version, build } = __RELEASE__
  const [status, setStatus] = useState('检查中')
  useEffect(() => {
    if (import.meta.env.DEV) return
    async function check() {
      try {
        const response = await fetch(root + 'version.json', { cache: 'no-store', signal: AbortSignal.timeout(8000) })
        if (!response.ok) throw new Error()
        const remote = await response.json()
        if (!Number.isFinite(remote.build) || typeof remote.version !== 'string') throw new Error()
        setStatus(remote.build === build && remote.version === version ? '已是最新版' : '部署已变更，刷新页面')
      } catch {
        setStatus('无法检查更新')
      }
    }
    void check()
    window.addEventListener('focus', check)
    return () => window.removeEventListener('focus', check)
  }, [root, build, version])
  return (
    <div className="mt-2 text-right text-xs text-slate-500 dark:text-slate-400" title={new Date(build).toLocaleString('zh-CN')}>
      网站 v{version} · {import.meta.env.DEV ? '开发预览' : status.startsWith('部署')
        ? <button className="cursor-pointer text-sky-500 underline" onClick={() => location.reload()}>{status}</button>
        : status}
    </div>
  )
}

const dataset = rawDataset as RankingDataset

interface AppProps {
  page?: NavTab
}

export default function App({ page = 'ranking' }: AppProps) {
  const [theme, setTheme] = useState<ThemeMode>(readSyncedTheme)
  const friendLinksDialog = useRef<HTMLDialogElement>(null)
  const openFriendLinks = () => friendLinksDialog.current?.showModal()

  const currentIssue = dataset.issues[0]
  const friendLinks = dataset.site.friend_links || []
  const repositoryUrl = dataset.site.github_url?.replace(/\/$/, '')
  const feedbackHref = repositoryUrl && `${repositoryUrl}/issues/new`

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
      document.title = `计分规则 · ${dataset.site.site_name}`
    } else if (page === 'insights') {
      document.title = `榜单观察 · ${dataset.site.site_name}`
    } else if (page === 'links') {
      document.title = `友情链接 · ${dataset.site.site_name}`
    } else {
      document.title = `${dataset.site.site_name} · EVE Online B站历史热门视频榜`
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
      {/* 临时备案维护公告横幅：备案通过恢复上线后删除本段 */}
      <div
        role="status"
        className="border-b border-amber-300/80 bg-amber-50 text-amber-950 dark:border-amber-400/25 dark:bg-amber-500/12 dark:text-amber-100"
      >
        <div className="mx-auto flex max-w-7xl items-start justify-start gap-2 px-4 py-2 text-xs leading-relaxed sm:items-center sm:justify-center sm:gap-2.5 sm:px-6 sm:text-[13px] lg:px-8">
          <span className="mt-0.5 shrink-0 rounded-full border border-amber-700/25 bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-900 sm:mt-0 dark:border-amber-300/35 dark:bg-amber-400/20 dark:text-amber-200">
            备案公告
          </span>
          <p className="min-w-0">
            本站正在申请 ICP 备案，将于
            <strong className="font-bold text-amber-950 dark:text-white">
              今晚 24:00
            </strong>
            起暂停访问配合审核，取得备案号后立即恢复上线，感谢理解与等待。
          </p>
        </div>
      </div>

      <Header
        site={dataset.site}
        activeTab={page}
        pageHrefs={pageHrefs}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenFriendLinks={openFriendLinks}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-5">
        {page === 'ranking' && currentIssue && (
          <RankingView
            issue={currentIssue}
            rulesHref={pageHrefs.rules}
            onOpenFriendLinks={openFriendLinks}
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 text-xs text-slate-500 dark:text-slate-400">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100 font-bold text-sm">
              <span>{dataset.site.site_name}</span>
              <span className="font-mono-num text-[11px] font-normal text-sky-600 dark:text-sky-400">
                // {dataset.site.site_en}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              玩家独立维护的非官方站点。榜单依据已收录视频的公开数据快照计算，简介由站方整理。视频、封面等素材的权利归各自权利人，点击封面或标题可访问 B 站原片。
            </p>
          </div>

          <div className="flex flex-wrap md:justify-end items-center gap-x-5 gap-y-1.5 font-medium text-slate-700 dark:text-slate-300">
            <a href={pageHrefs.rules} className="hover:text-sky-500">
              收录与计分
            </a>
            <SiteNotices feedback={dataset.site.feedback} githubFeedbackHref={feedbackHref} />
            <button type="button" onClick={openFriendLinks} aria-haspopup="dialog" className="cursor-pointer hover:text-sky-500">
              友情链接
            </button>
            {dataset.site.github_url && (
              <a
                href={dataset.site.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-sky-500"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-3.5 h-3.5 shrink-0"
                  aria-hidden="true"
                >
                  <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.75 2.69 1.25 3.34.95.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11.02 11.02 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.13 0 1.54-.01 2.78-.01 3.16 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
                </svg>
                <span>GitHub 开源仓库</span>
              </a>
            )}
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
        <div className={`max-w-7xl mx-auto pl-4 sm:pl-6 lg:pl-8 pb-4 ${page === 'ranking' ? 'pr-[4.5rem] 2xl:pr-8' : 'pr-4 sm:pr-6 lg:pr-8'}`}>
          <span data-eve-visitor-counts role="status" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tabular-nums" />
          <SiteVersion root={rootPrefix} />
        </div>
      </footer>
      {page === 'ranking' && currentIssue && <BackToRanking />}
      <FriendLinksDialog ref={friendLinksDialog} links={friendLinks} />
    </div>
  )
}

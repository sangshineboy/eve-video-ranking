import { useEffect, useRef } from 'react'
import { CirclePlay, Info, Users } from 'lucide-react'
import type { SiteConfig } from '../types/ranking'
import { SiteDialog } from './SiteDialog'

const ABOUT_SEEN_KEY = 'eve-ranking-about-seen-v1'

interface SiteNoticesProps {
  feedback?: SiteConfig['feedback']
  githubFeedbackHref?: string
}

export function SiteNotices({ feedback, githubFeedbackHref }: SiteNoticesProps) {
  const aboutDialog = useRef<HTMLDialogElement>(null)
  const feedbackDialog = useRef<HTMLDialogElement>(null)
  const statsDialog = useRef<HTMLDialogElement>(null)
  const hasFeedback = Boolean(feedback || githubFeedbackHref)

  useEffect(() => {
    const dialog = aboutDialog.current
    if (!dialog || dialog.open) return
    try {
      if (window.localStorage.getItem(ABOUT_SEEN_KEY) === '1') return
    } catch {
      // Browsing is still available when storage is blocked.
    }
    dialog.showModal()
  }, [])

  const rememberAbout = () => {
    try {
      window.localStorage.setItem(ABOUT_SEEN_KEY, '1')
    } catch {
      // Browsing is still available when storage is blocked.
    }
  }

  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => aboutDialog.current?.showModal()} className="cursor-pointer hover:text-sky-500">
        关于这个网站
      </button>
      {hasFeedback && (
        <button type="button" aria-haspopup="dialog" onClick={() => feedbackDialog.current?.showModal()} className="cursor-pointer hover:text-sky-500">
          纠错与展示反馈
        </button>
      )}
      <button type="button" aria-haspopup="dialog" onClick={() => statsDialog.current?.showModal()} className="cursor-pointer hover:text-sky-500">
        访问统计说明
      </button>

      <SiteDialog
        ref={aboutDialog}
        title="关于这个网站"
        icon={<Info aria-hidden="true" className="size-5 shrink-0 text-sky-600 dark:text-sky-400" />}
        onClose={rememberAbout}
      >
        <div className="space-y-4 px-4 py-5 text-sm leading-relaxed text-slate-700 sm:px-5 dark:text-slate-300">
          <section className="space-y-1">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100">建站初衷</h3>
            <p>新伊甸视频榜是玩家独立维护的非官方、非营利项目。我们想让更多人找到值得一看的 EVE 视频，让观看和支持回到原作者。</p>
          </section>
          <section className="space-y-1">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100">站点做什么</h3>
            <p>本站提供公开数据快照、热度榜单和 50–150 字的观前导览。播放、互动和支持创作者请前往 B 站原片，相关素材权利归各自权利人。</p>
          </section>
          <section className="space-y-1">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100">版权与适当引用</h3>
            <p>《中华人民共和国著作权法》第二十四条规定，为介绍、评论作品或说明问题，可以在符合法定条件时适当引用已发表作品。引用应标明作者与作品名，避免妨碍原作的正常使用或不合理地损害权利人的合法权益。</p>
            <a href="https://www.ncac.gov.cn/xxfb/flfg/flfg_532/202103/t20210309_50530.html" target="_blank" rel="noopener noreferrer" className="inline-block text-xs text-sky-700 underline underline-offset-4 dark:text-sky-300">查阅著作权法原文</a>
          </section>
          <form method="dialog" className="flex justify-end">
            <button type="submit" className="min-h-11 cursor-pointer border border-sky-500/50 bg-sky-500/10 px-4 font-semibold text-sky-700 hover:bg-sky-500/20 dark:text-sky-300">了解了</button>
          </form>
        </div>
      </SiteDialog>

      {hasFeedback && (
        <SiteDialog ref={feedbackDialog} title="纠错与展示反馈">
          <div className="space-y-4 px-4 py-5 text-sm leading-relaxed text-slate-700 sm:px-5 dark:text-slate-300">
            <p>纠错或申请隐藏封面、作品时，请附上 BV 号或原片链接，并说明希望如何处理。若图片仍可通过直链或仓库访问，请一并提供对应链接。</p>

            <section className="space-y-2 border border-pink-500/30 bg-pink-500/5 p-3 dark:border-pink-400/25 dark:bg-pink-500/10">
              <h3 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
                <CirclePlay aria-hidden="true" className="size-4 shrink-0 text-pink-600 dark:text-pink-400" />
                B 站视频评论区
              </h3>
              {feedback?.video_url ? (
                <a href={feedback.video_url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center border border-pink-500/40 px-3 font-semibold text-pink-700 hover:bg-pink-500/10 dark:text-pink-300">
                  前往视频评论区留言
                </a>
              ) : (
                <p className="text-xs text-slate-600 dark:text-slate-300">反馈视频筹备中，发布后可在视频下方留言。</p>
              )}
            </section>

            {feedback?.qq_group && (
              <section className="space-y-2 border border-sky-500/30 bg-sky-500/5 p-3 dark:border-sky-400/25 dark:bg-sky-500/10">
                <h3 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
                  <Users aria-hidden="true" className="size-4 shrink-0 text-sky-600 dark:text-sky-400" />
                  QQ 群反馈
                </h3>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="whitespace-nowrap">群号 <span className="font-mono-num font-semibold select-all">{feedback.qq_group.number}</span></p>
                  <a href={feedback.qq_group.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 shrink-0 items-center border border-sky-500/50 bg-sky-500/10 px-3 text-xs font-semibold text-sky-700 hover:bg-sky-500/20 dark:text-sky-300">
                    加入 QQ 群
                  </a>
                </div>
              </section>
            )}

            {githubFeedbackHref && (
              <p className="text-xs text-slate-600 dark:text-slate-400">
                也可在 <a href={githubFeedbackHref} target="_blank" rel="noopener noreferrer" className="text-sky-700 underline underline-offset-4 dark:text-sky-300">GitHub Issues 留言</a>。反馈会公开，请隐去私人信息。
              </p>
            )}
          </div>
        </SiteDialog>
      )}

      <SiteDialog ref={statsDialog} title="访问统计说明">
        <div className="space-y-4 px-4 py-5 text-sm leading-relaxed text-slate-700 sm:px-5 dark:text-slate-300">
          <p>线上页面使用第三方服务 Vercount 统计访问次数。统计请求包含本站来源、北京时间的日期和首次访问标记，并会建立与 Vercount 的网络连接。本地预览跳过访问统计。</p>
          <p>本站的访客标记 Cookie 最长保存一年，用于按浏览器估算访客数。清理 Cookie 或换用浏览器后，可能再次计为新访客。</p>
          <a href="https://www.vercount.one/" target="_blank" rel="noopener noreferrer" className="inline-block font-semibold text-sky-700 underline underline-offset-4 dark:text-sky-300">
            了解 Vercount
          </a>
        </div>
      </SiteDialog>
    </>
  )
}

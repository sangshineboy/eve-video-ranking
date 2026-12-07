import { useRef } from 'react'
import { SiteDialog } from './SiteDialog'

interface SiteNoticesProps {
  feedbackHref?: string
}

export function SiteNotices({ feedbackHref }: SiteNoticesProps) {
  const feedbackDialog = useRef<HTMLDialogElement>(null)
  const statsDialog = useRef<HTMLDialogElement>(null)

  return (
    <>
      {feedbackHref && (
        <button type="button" aria-haspopup="dialog" onClick={() => feedbackDialog.current?.showModal()} className="cursor-pointer hover:text-sky-500">
          纠错与展示反馈
        </button>
      )}
      <button type="button" aria-haspopup="dialog" onClick={() => statsDialog.current?.showModal()} className="cursor-pointer hover:text-sky-500">
        访问统计说明
      </button>

      {feedbackHref && (
        <SiteDialog ref={feedbackDialog} title="纠错与展示反馈">
          <div className="space-y-4 px-4 py-5 text-sm leading-relaxed text-slate-700 sm:px-5 dark:text-slate-300">
            <p>如发现标题、作者、分类、数据或简介有误，或希望网站更换封面、隐藏封面或作品条目，可通过项目的 GitHub Issues 联系维护者。</p>
            <p>申请的处理范围为本站页面的展示。开源仓库及其历史记录按原方式公开。</p>
            <p>请附上视频 BV 号或原片链接，说明涉及的内容和希望的处理方式。Issues 为公开页面，请隐去真实姓名、联系方式和其他不便公开的信息。</p>
            <a href={feedbackHref} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center border border-sky-500/50 bg-sky-500/10 px-3 font-semibold text-sky-700 hover:bg-sky-500/20 dark:text-sky-300">
              在 GitHub 提交反馈
            </a>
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

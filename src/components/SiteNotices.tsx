import { useCallback, useRef, useState } from 'react'
import { Check, Copy, Github, Info, Mail, ScrollText, Users } from 'lucide-react'
import {
  ABOUT_SITE_TEXT,
  CONTACT_EMAIL,
  NOTICE_TITLE,
  QQ_GROUP_JOIN_URL,
  QQ_GROUP_NUMBER,
} from '../config/siteCompliance'
import { SiteDialog } from './SiteDialog'
import { FullNoticeSections } from './WelcomeNoticeModal'

interface SiteNoticesProps {
  githubUrl?: string
}

type CopyTarget = 'email' | 'qq'

export function SiteNotices({ githubUrl }: SiteNoticesProps) {
  const aboutDialog = useRef<HTMLDialogElement>(null)
  const noticeDialog = useRef<HTMLDialogElement>(null)
  const contactDialog = useRef<HTMLDialogElement>(null)
  const [copied, setCopied] = useState<CopyTarget | null>(null)

  const publicGithubUrl = githubUrl && /^https:\/\/github\.com\//i.test(githubUrl)
    ? githubUrl.replace(/\/$/, '')
    : ''

  const copyText = useCallback(async (text: string, target: CopyTarget) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
      } else {
        const textarea = document.createElement('textarea')
        textarea.value = text
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand('copy')
        document.body.removeChild(textarea)
      }
      setCopied(target)
    } catch {
      setCopied(null)
    }
  }, [])

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => aboutDialog.current?.showModal()}
        className="cursor-pointer transition-colors hover:text-sky-500"
      >
        关于本站
      </button>
      <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => noticeDialog.current?.showModal()}
        className="cursor-pointer transition-colors hover:text-sky-500"
      >
        {NOTICE_TITLE}
      </button>
      <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setCopied(null)
          contactDialog.current?.showModal()
        }}
        className="cursor-pointer transition-colors hover:text-sky-500"
      >
        反馈与申诉
      </button>

      <SiteDialog
        ref={aboutDialog}
        title="关于本站"
        icon={<Info aria-hidden="true" className="size-5 shrink-0 text-sky-600 dark:text-sky-400" />}
      >
        <div className="space-y-4 px-4 py-5 text-sm leading-relaxed text-slate-700 sm:px-5 dark:text-slate-300">
          {ABOUT_SITE_TEXT.split('\n').map((paragraph) => (
            <p key={paragraph} className="break-words">
              {paragraph}
            </p>
          ))}
          <form method="dialog" className="flex justify-end">
            <button
              type="submit"
              className="min-h-10 cursor-pointer border border-sky-500/50 bg-sky-500/10 px-4 text-xs font-semibold text-sky-700 hover:bg-sky-500/20 sm:text-sm dark:text-sky-300"
            >
              了解了
            </button>
          </form>
        </div>
      </SiteDialog>

      <SiteDialog
        ref={noticeDialog}
        title={NOTICE_TITLE}
        maxWidthClass="max-w-lg lg:max-w-4xl"
        icon={<ScrollText aria-hidden="true" className="size-5 shrink-0 text-sky-600 dark:text-sky-400" />}
      >
        <div className="px-4 py-5 sm:px-5">
          <div className="max-h-[min(60dvh,32rem)] overflow-y-auto overscroll-contain pr-1">
            <FullNoticeSections />
          </div>
          <form method="dialog" className="mt-4 flex justify-end">
            <button
              type="submit"
              className="min-h-10 cursor-pointer border border-sky-500/50 bg-sky-500/10 px-4 text-xs font-semibold text-sky-700 hover:bg-sky-500/20 sm:text-sm dark:text-sky-300"
            >
              关闭
            </button>
          </form>
        </div>
      </SiteDialog>

      <SiteDialog
        ref={contactDialog}
        title="反馈与申诉"
        subtitle="内容勘误、失效反馈与版权申诉"
        icon={<Mail aria-hidden="true" className="size-5 shrink-0 text-sky-600 dark:text-sky-400" />}
        onClose={() => setCopied(null)}
      >
        <div className="space-y-3 px-4 py-5 text-sm leading-relaxed text-slate-700 sm:px-5 dark:text-slate-300">
          <p className="break-words">
            如发现内容有误、链接失效或涉及权利通知与版权申诉，请通过以下方式联系。
          </p>

          <section className="space-y-2.5 border border-sky-500/35 bg-sky-500/5 p-3.5 dark:border-sky-400/25 dark:bg-sky-500/10">
            <h3 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
              <Mail aria-hidden="true" className="size-4 shrink-0 text-sky-600 dark:text-sky-400" />
              电子邮箱（纠错与申诉首选）
            </h3>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="block break-all font-mono-num text-xs font-semibold text-slate-900 select-all sm:text-sm dark:text-slate-100"
            >
              {CONTACT_EMAIL}
            </a>
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <button
                type="button"
                onClick={() => void copyText(CONTACT_EMAIL, 'email')}
                className="inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-1.5 border border-sky-500/40 bg-sky-500/10 px-3 text-xs font-semibold text-sky-700 transition-colors hover:bg-sky-500/20 sm:w-auto dark:text-sky-300"
              >
                {copied === 'email' ? (
                  <Check aria-hidden="true" className="size-3.5 shrink-0" />
                ) : (
                  <Copy aria-hidden="true" className="size-3.5 shrink-0" />
                )}
                <span>{copied === 'email' ? '已复制' : '复制邮箱'}</span>
              </button>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="inline-flex min-h-10 w-full items-center justify-center border border-sky-600 bg-sky-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-sky-500 sm:w-auto dark:border-sky-500 dark:bg-sky-500 dark:text-slate-950"
              >
                发送邮件
              </a>
            </div>
            <p className="break-words text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
              涉及版权申诉或内容下架，请附权属证明与具体页面链接，核实后第一时间处理。
            </p>
          </section>

          <section className="space-y-2.5 border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
            <h3 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
              <Users aria-hidden="true" className="size-4 shrink-0 text-sky-600 dark:text-sky-400" />
              QQ 反馈群
            </h3>
            <p className="break-words text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              用于反馈页面异常、链接失效或内容勘误（仅作站点维护反馈，群内禁止广告与违规内容）。
            </p>
            <p className="whitespace-nowrap">
              群号 <span className="font-mono-num font-semibold select-all">{QQ_GROUP_NUMBER}</span>
            </p>
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <button
                type="button"
                onClick={() => void copyText(QQ_GROUP_NUMBER, 'qq')}
                className="inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-1.5 border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:border-sky-500 sm:w-auto dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {copied === 'qq' ? (
                  <Check aria-hidden="true" className="size-3.5 shrink-0" />
                ) : (
                  <Copy aria-hidden="true" className="size-3.5 shrink-0" />
                )}
                <span>{copied === 'qq' ? '已复制' : '复制群号'}</span>
              </button>
              {QQ_GROUP_JOIN_URL && (
                <a
                  href={QQ_GROUP_JOIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 w-full items-center justify-center border border-sky-500/50 bg-sky-500/10 px-3 text-xs font-semibold text-sky-700 transition-colors hover:bg-sky-500/20 sm:w-auto dark:text-sky-300"
                >
                  一键加群
                </a>
              )}
            </div>
          </section>

          {publicGithubUrl && (
            <section className="space-y-2.5 border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
              <h3 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
                <Github aria-hidden="true" className="size-4 shrink-0 text-slate-600 dark:text-slate-300" />
                GitHub Issue
              </h3>
              <p className="break-words text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                熟悉 GitHub 的访客可直接提交内容勘误、页面异常或改进建议。
              </p>
              <a
                href={`${publicGithubUrl}/issues/new`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 w-full items-center justify-center border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:border-sky-500 sm:w-auto dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                前往 GitHub 提交 Issue
              </a>
            </section>
          )}

          <form method="dialog" className="flex justify-end">
            <button
              type="submit"
              className="min-h-10 cursor-pointer border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:border-sky-500 sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              关闭
            </button>
          </form>
        </div>
      </SiteDialog>
    </>
  )
}

import { useEffect, useId, useRef, useState } from 'react'
import { ScrollText } from 'lucide-react'
import {
  FULL_NOTICE_SECTIONS,
  NOTICE_TITLE,
  SITE_NAME,
  WELCOME_NOTICE_POINTS,
} from '../config/siteCompliance'

export function FullNoticeSections() {
  const prefix = useId()
  const [active, setActive] = useState(0)
  const section = FULL_NOTICE_SECTIONS[active]

  return (
    <div className="space-y-2.5">
      <div role="tablist" aria-label="使用本站前必读声明分类" className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {FULL_NOTICE_SECTIONS.map((item, index) => {
          const selected = active === index
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`${prefix}-tab-${item.id}`}
              aria-selected={selected}
              aria-controls={`${prefix}-panel-${item.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(index)}
              className={`inline-flex min-h-8 cursor-pointer items-center justify-center border px-1.5 py-1 text-center text-xs leading-snug font-semibold transition-colors ${
                selected
                  ? 'border-sky-600 bg-sky-600 text-white dark:border-sky-500 dark:bg-sky-500 dark:text-slate-950'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-sky-400 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:border-sky-400/60 dark:hover:text-slate-100'
              }`}
            >
              {item.tab}
            </button>
          )
        })}
      </div>

      <div
        role="tabpanel"
        id={`${prefix}-panel-${section.id}`}
        aria-labelledby={`${prefix}-tab-${section.id}`}
        className="border border-slate-200 bg-white p-3.5 sm:p-4 dark:border-slate-800 dark:bg-[#090f1d]"
      >
        <h3 className="mb-2 text-sm font-bold text-slate-900 dark:text-slate-100">{section.title}</h3>
        <ol className="list-decimal space-y-2 pl-5 text-xs leading-relaxed text-slate-600 sm:text-[13px] dark:text-slate-300">
          {section.items.map((item, index) => (
            <li key={`${section.id}-${index}`} className="break-words">
              {item.heading && (
                <strong className="font-semibold text-slate-900 dark:text-slate-100">{item.heading}：</strong>
              )}
              {item.text}
              {item.termsUrl && (
                <>
                  <br /><span lang="en">{item.english}</span>
                  <br /><a className="underline" href={item.termsUrl} target="_blank" rel="noopener noreferrer">EVE Online 内容创作条款 ↗</a>
                </>
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

interface WelcomeNoticeModalProps {
  open: boolean
  onAccept: () => void
}

export function WelcomeNoticeModal({ open, onAccept }: WelcomeNoticeModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [checked, setChecked] = useState(false)
  const [showFull, setShowFull] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open) {
      setChecked(false)
      setShowFull(false)
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      data-site-dialog
      aria-labelledby={titleId}
      onCancel={(event) => event.preventDefault()}
      className="m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-2xl lg:max-w-4xl overflow-hidden border border-slate-300 bg-white p-0 text-left text-slate-900 shadow-2xl backdrop:bg-slate-950/70 backdrop:backdrop-blur-xs dark:border-sky-400/30 dark:bg-[#0d1526] dark:text-slate-100"
    >
      <div className="flex max-h-[calc(100dvh-1.5rem)] flex-col">
        <header className="flex shrink-0 items-center gap-2.5 border-b border-slate-200 px-4 py-3 sm:px-5 dark:border-slate-800">
          <ScrollText aria-hidden="true" className="size-5 shrink-0 text-sky-600 dark:text-sky-400" />
          <div className="min-w-0">
            <h2 id={titleId} className="truncate text-base font-bold">
              访客须知 · {NOTICE_TITLE}
            </h2>
            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">{SITE_NAME}</p>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            欢迎访问 {SITE_NAME}。进入前请先了解以下要点，并阅读完整版《{NOTICE_TITLE}》。
          </p>
          <ol className="mt-3 space-y-2.5">
            {WELCOME_NOTICE_POINTS.map((point) => (
              <li key={point.title} className="flex gap-2 text-xs leading-relaxed text-slate-600 sm:text-[13px] dark:text-slate-300">
                <span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 bg-sky-500" />
                <span className="break-words">
                  <strong className="text-slate-900 dark:text-slate-100">{point.title}：</strong>
                  {point.text}
                </span>
              </li>
            ))}
          </ol>

          <div className="mt-4 border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              aria-expanded={showFull}
              onClick={() => setShowFull((value) => !value)}
              className="flex w-full cursor-pointer items-center justify-between gap-2 bg-slate-50 px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:text-sky-600 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:text-sky-300"
            >
              <span>{showFull ? `收起完整版《${NOTICE_TITLE}》` : `展开完整版《${NOTICE_TITLE}》`}</span>
              <span aria-hidden="true" className="font-mono-num text-sm leading-none">{showFull ? '−' : '+'}</span>
            </button>
            {showFull && (
              <div className="max-h-80 overflow-y-auto overscroll-contain border-t border-slate-200 p-3 dark:border-slate-800">
                <FullNoticeSections />
              </div>
            )}
          </div>
        </div>

        <footer className="shrink-0 border-t border-slate-200 bg-slate-50 px-4 py-3 sm:px-5 dark:border-slate-800 dark:bg-[#0b1322]">
          <label className="flex cursor-pointer items-start gap-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={checked}
              onChange={(event) => setChecked(event.target.checked)}
              className="mt-0.5 size-4 shrink-0 accent-sky-600"
            />
            <span>我已阅读并同意《{NOTICE_TITLE}》</span>
          </label>
          <button
            type="button"
            disabled={!checked}
            onClick={onAccept}
            className="mt-3 min-h-10 w-full cursor-pointer bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-45"
          >
            确认并进入网站
          </button>
        </footer>
      </div>
    </dialog>
  )
}

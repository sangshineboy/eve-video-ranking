import { useId, type ReactNode, type Ref } from 'react'
import { X } from 'lucide-react'

interface SiteDialogProps {
  ref: Ref<HTMLDialogElement>
  id?: string
  title: string
  subtitle?: string
  icon?: ReactNode
  maxWidthClass?: string
  children: ReactNode
  onClose?: () => void
}

export function SiteDialog({
  ref,
  id,
  title,
  subtitle,
  icon,
  maxWidthClass = 'max-w-lg',
  children,
  onClose,
}: SiteDialogProps) {
  const titleId = useId()

  return (
    <dialog
      ref={ref}
      id={id}
      data-site-dialog
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}
      className={`m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] ${maxWidthClass} overflow-y-auto overscroll-contain border border-slate-300 bg-white p-0 text-left text-slate-900 shadow-2xl backdrop:bg-slate-950/65 backdrop:backdrop-blur-xs dark:border-sky-400/30 dark:bg-[#0d1526] dark:text-slate-100`}
    >
      <div>
        <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 bg-white py-2 pl-4 pr-2 sm:pl-5 dark:border-slate-800 dark:bg-[#0d1526]">
          <div className="flex min-w-0 items-center gap-2.5">
            {icon}
            <div className="min-w-0">
              <h2 id={titleId} className="text-base font-bold">
                {title}
              </h2>
              {subtitle && (
                <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">{subtitle}</p>
              )}
            </div>
          </div>
          <form method="dialog">
            <button
              type="submit"
              autoFocus
              aria-label={`关闭${title}`}
              className="grid size-11 cursor-pointer place-items-center text-slate-600 hover:bg-sky-500/10 hover:text-sky-700 dark:text-slate-300 dark:hover:text-sky-300"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </form>
        </header>
        {children}
      </div>
    </dialog>
  )
}

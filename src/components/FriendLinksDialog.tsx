import { Link2, X } from 'lucide-react'
import type { Ref } from 'react'
import type { FriendLink } from '../types/ranking'
import { FriendLinkCards } from './FriendLinksView'

interface FriendLinksDialogProps {
  links: FriendLink[]
  ref: Ref<HTMLDialogElement>
}

export function FriendLinksDialog({ links, ref }: FriendLinksDialogProps) {
  return (
    <dialog
      ref={ref}
      id="friend-links-dialog"
      aria-labelledby="friend-links-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto overscroll-contain border border-slate-300 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/65 backdrop:backdrop-blur-xs dark:border-sky-400/30 dark:bg-[#0d1526] dark:text-slate-100"
    >
      <div>
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 bg-white py-2 pl-4 pr-2 sm:pl-5 dark:border-slate-800 dark:bg-[#0d1526]">
          <h2 id="friend-links-title" className="flex items-center gap-2.5 text-base font-bold">
            <Link2 aria-hidden="true" className="size-5 shrink-0 text-sky-600 dark:text-sky-400" />
            友情链接
          </h2>
          <form method="dialog">
            <button
              type="submit"
              autoFocus
              aria-label="关闭友情链接"
              className="grid size-11 cursor-pointer place-items-center text-slate-600 hover:bg-sky-500/10 hover:text-sky-700 dark:text-slate-300 dark:hover:text-sky-300"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </form>
        </div>
        <div className="grid gap-3 p-4 sm:p-5">
          <FriendLinkCards links={links} />
        </div>
      </div>
    </dialog>
  )
}

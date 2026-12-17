import { Link2 } from 'lucide-react'
import type { Ref } from 'react'
import type { FriendLink } from '../types/ranking'
import { FriendLinkCards, resolveFriendLinkTitle } from './FriendLinksView'
import { SiteDialog } from './SiteDialog'

interface FriendLinksDialogProps {
  links: FriendLink[]
  ref: Ref<HTMLDialogElement>
}

export function FriendLinksDialog({ links, ref }: FriendLinksDialogProps) {
  return (
    <SiteDialog
      ref={ref}
      id="friend-links-dialog"
      title="友情链接"
      icon={<Link2 aria-hidden="true" className="size-5 shrink-0 text-sky-600 dark:text-sky-400" />}
    >
      <div className="grid gap-3 p-4 sm:p-5">
        <FriendLinkCards links={links.map((link) => ({ ...link, name: resolveFriendLinkTitle(link) }))} />
      </div>
    </SiteDialog>
  )
}

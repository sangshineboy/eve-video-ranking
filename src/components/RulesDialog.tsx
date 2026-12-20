import { Scale } from 'lucide-react'
import type { Ref } from 'react'
import type { RuleInfo } from '../types/ranking'
import { RulesView } from './RulesView'
import { SiteDialog } from './SiteDialog'

interface RulesDialogProps {
  ref: Ref<HTMLDialogElement>
  rule: RuleInfo
  minimumViews?: number
  rankingHref: string
}

export function RulesDialog({ ref, rule, minimumViews, rankingHref }: RulesDialogProps) {
  return (
    <SiteDialog
      ref={ref}
      id="rules-dialog"
      title="计分规则"
      subtitle={`周刊哔哩哔哩排行榜 #852 综合公式 · ${rule.id}`}
      icon={<Scale aria-hidden="true" className="size-5 shrink-0 text-sky-600 dark:text-sky-400" />}
      maxWidthClass="max-w-5xl"
    >
      <div className="p-4 sm:p-5">
        <RulesView rule={rule} minimumViews={minimumViews} rankingHref={rankingHref} inModal />
      </div>
    </SiteDialog>
  )
}

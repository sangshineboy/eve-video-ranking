import { ArrowLeft, Compass, ExternalLink, Link2 } from 'lucide-react'
import type { FriendLink } from '../types/ranking'

const CROSS_SITE_NAMES: Record<string, string> = {
  'xn--eve-0i3e503eduh.top': '星海漫游笔记',
  'www.xn--eve-0i3e503eduh.top': '星海漫游笔记',
  'tools.xn--eve-0i3e503eduh.top': '星海漫游笔记 · 工具箱',
  'videos.xn--eve-0i3e503eduh.top': '星海漫游笔记 · 视频榜',
  'tieba.xn--eve-0i3e503eduh.top': '星海漫游笔记 · 故事榜',
}

export function resolveFriendLinkTitle(link: FriendLink): string {
  try {
    const host = new URL(link.url).hostname.toLowerCase()
    const mapped = CROSS_SITE_NAMES[host]
    if (mapped) return mapped
  } catch {
    // Fall through to configured title when URL is malformed.
  }
  return link.name || link.url
}

interface FriendLinksViewProps {
  links: FriendLink[]
  rankingHref: string
}

export function FriendLinksView({ links, rankingHref }: FriendLinksViewProps) {
  return (
    <div className="space-y-8">
      {/* Heading */}
      <section className="space-y-2">
        <p className="font-mono-num text-xs tracking-[0.22em] text-sky-600 dark:text-sky-400 uppercase">
          NEW EDEN PORTAL // FRIEND LINKS
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white flex items-center gap-3">
          <Link2 className="w-7 h-7 sm:w-8 sm:h-8 text-sky-500 shrink-0" />
          <span>友情链接</span>
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
          收录星海漫游笔记同系列站点与相关资料导航，点击任意卡片即可在新标签页访问。
        </p>
      </section>

      {/* Links Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <FriendLinkCards links={links} />
      </section>

      {/* Back Link */}
      <div>
        <a
          href={rankingHref}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-sky-500 hover:text-sky-600 dark:hover:text-sky-300 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>返回历史视频榜</span>
        </a>
      </div>
    </div>
  )
}

export function FriendLinkCards({ links }: { links: FriendLink[] }) {
  return links.map((link) => (
    <a
      key={link.url}
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      className="hud-panel hud-card-hover min-w-0 p-5 sm:p-6 flex flex-col justify-between gap-4 group"
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="shrink-0 w-9 h-9 flex items-center justify-center border border-sky-500/40 bg-sky-500/10 text-sky-600 dark:text-sky-400 group-hover:border-amber-400 group-hover:text-amber-500 transition-colors">
              <Compass className="w-4 h-4" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors wrap-anywhere">
              {resolveFriendLinkTitle(link)}
            </h3>
          </div>
          {link.tag && (
            <span className="shrink-0 px-2 py-0.5 text-[11px] font-mono-num border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300">
              {link.tag}
            </span>
          )}
        </div>

        {link.desc && (
          <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {link.desc}
          </p>
        )}
      </div>

      <div className="pt-3 border-t border-dashed border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 text-xs">
        <span className="font-mono-num text-slate-500 dark:text-slate-400 truncate">
          {link.display_host || link.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
        </span>
        <span className="shrink-0 inline-flex items-center gap-1 font-semibold text-sky-600 dark:text-sky-400 group-hover:underline">
          <span>访问站点</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </span>
      </div>
    </a>
  ))
}

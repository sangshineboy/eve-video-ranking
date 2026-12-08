import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'

export function BackToRanking() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const ranking = document.getElementById('ranking-main')
    if (!ranking) return

    const update = () => setVisible(ranking.getBoundingClientRect().top < -160)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  if (!visible) return null

  const returnToRanking = () => {
    const ranking = document.getElementById('ranking-main')
    if (!ranking) return

    const headerHeight = document.getElementById('site-header')?.offsetHeight ?? 0
    window.scrollTo({
      top: window.scrollY + ranking.getBoundingClientRect().top - headerHeight - 8,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }

  return (
    <button
      type="button"
      aria-label="返回主榜"
      title="返回主榜"
      onClick={returnToRanking}
      className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-35 grid size-11 cursor-pointer place-items-center border border-sky-500/60 bg-white text-sky-700 shadow-lg hover:bg-sky-50 dark:border-sky-400/40 dark:bg-slate-900 dark:text-sky-300 dark:hover:bg-slate-800"
    >
      <ArrowUp aria-hidden="true" className="size-5" />
    </button>
  )
}

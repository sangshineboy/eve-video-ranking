import { useMemo, useState } from 'react'
import { Calculator, ExternalLink, Scale } from 'lucide-react'
import type { RuleInfo } from '../types/ranking'
import { calculateScoreClient } from '../utils/scoringClient'
import { formatCompact, formatNumber } from '../utils/format'

interface RulesViewProps {
  rule: RuleInfo
  minimumViews?: number
  rankingHref: string
  inModal?: boolean
}

export function RulesView({ rule, minimumViews = 0, rankingHref, inModal = false }: RulesViewProps) {
  const [calcInput, setCalcInput] = useState({
    view: 1024434,
    reply: 2648,
    danmaku: 6418,
    favorite: 18351,
    coin: 11188,
    partCount: 1,
  })

  const calcResult = useMemo(() => calculateScoreClient(calcInput), [calcInput])

  const updateField = (key: keyof typeof calcInput, value: string) => {
    const parsed = Math.max(key === 'partCount' ? 1 : 0, Math.floor(Number(value) || 0))
    setCalcInput((prev) => ({ ...prev, [key]: parsed }))
  }

  return (
    <div className={inModal ? 'space-y-5' : 'space-y-8'}>
      {/* Heading */}
      {!inModal && (
        <section className="space-y-2">
          <p className="font-mono-num text-xs tracking-[0.22em] text-sky-600 dark:text-sky-400 uppercase">
            HOW THE RANKING WORKS · {rule.id}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
            收录与计分
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
            沿用 <code className="font-mono-num">weekly-production</code> 独立实现的周刊哔哩哔哩排行榜 #852 主榜综合公式，公开全部五个修正系数、舍入细节、同分规则与去噪口径。
          </p>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-6 items-start">
        {/* Left: Official Rules Documentation */}
        <article className="hud-panel overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200 dark:border-sky-400/20 bg-slate-100/90 dark:bg-sky-950/35 font-mono-num text-xs font-semibold text-slate-700 dark:text-sky-300 flex items-center gap-2">
            <Scale className="w-4 h-4 text-amber-500" />
            <span>综合计分规则说明 ({rule.id})</span>
          </div>

          <div className="p-6 space-y-6 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">1. 综合得分主公式</h2>
              <div className="p-4 bg-slate-950 text-sky-300 font-mono-num text-base sm:text-lg font-bold border border-sky-500/40 overflow-x-auto">
                {rule.formula}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                其中：<b className="text-slate-800 dark:text-slate-200">V</b> 播放量 ·{' '}
                <b className="text-slate-800 dark:text-slate-200">R</b> 评论数 ·{' '}
                <b className="text-slate-800 dark:text-slate-200">M</b> 弹幕数 ·{' '}
                <b className="text-slate-800 dark:text-slate-200">F</b> 收藏数 ·{' '}
                <b className="text-slate-800 dark:text-slate-200">K</b> 投币数 ·{' '}
                <b className="text-slate-800 dark:text-slate-200">N</b> 分 P 数。点赞与分享单列展示，不参与当前版本计分。
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. 五项修正系数 (P / A / B / C / D)</h2>
              <div className="space-y-2">
                {Object.entries(rule.coefficients).map(([k, formula]) => (
                  <div
                    key={k}
                    className="flex flex-col sm:flex-row sm:items-center gap-2 p-3 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800"
                  >
                    <span className="font-mono-num text-lg font-extrabold text-amber-600 dark:text-amber-400 w-8 shrink-0">
                      {k}
                    </span>
                    <code className="font-mono-num text-xs text-slate-800 dark:text-sky-200 break-all">
                      {formula}
                    </code>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">3. 精度、零值与同分处理</h2>
              <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
                <li>{rule.rounding}</li>
                <li>{rule.tie_break}</li>
                <li>{rule.zero_handling}</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">4. 全历史累计榜 vs 周期净增量榜</h2>
              <p className="text-xs sm:text-sm">{rule.delta_policy}</p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">5. 收录范围与数据快照</h2>
              <p className="text-xs sm:text-sm">
                榜单经人工整理收录 B 站 EVE 视频，覆盖端游和手游《星战前夜：无烬星河》。排名采用各作品在公开快照中的指标，各作品的数据快照时间可能不同。榜单上方标示最近快照时间。
              </p>
              {minimumViews > 0 && (
                <p className="text-xs sm:text-sm">本期作品的累计播放量需达到 {formatCompact(minimumViews)} 次。</p>
              )}
              <p className="text-xs sm:text-sm">
                综合得分用于比较样本中的互动热度。简介为 50–150 字的观前导览，战史、录音与争议说法中的内容可结合原片和其他资料核对。
              </p>
            </section>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-4 text-xs">
              <span className="text-slate-500">参考出处：</span>
              <a
                href={rule.sources[0]}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:underline"
              >
                <span>周刊哔哩哔哩排行榜 #852</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={rule.sources[1]}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:underline"
              >
                <span>weekly-production RANKING.md</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </article>

        {/* Right: Interactive Score Calculator */}
        <aside className="hud-panel overflow-hidden lg:sticky lg:top-24">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-sky-400/20 bg-slate-100/90 dark:bg-sky-950/35 font-mono-num text-xs font-semibold text-slate-700 dark:text-sky-300 flex items-center gap-2">
            <Calculator className="w-4 h-4 text-amber-500" />
            <span>交互式综合得分试算器</span>
          </div>

          <div className="p-5 space-y-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              输入任意 B 站视频指标（默认预填 WWB2 纪录片数据），即时验算 #852 综合得分与五项修正系数：
            </p>

            <div className="grid grid-cols-2 gap-3">
              {[
                ['view', '播放量 (V)'],
                ['reply', '评论数 (R)'],
                ['danmaku', '弹幕数 (M)'],
                ['favorite', '收藏数 (F)'],
                ['coin', '投币数 (K)'],
                ['partCount', '分 P 数 (N)'],
              ].map(([key, label]) => (
                <label key={key} className="block">
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">{label}</span>
                  <input
                    type="number"
                    min={key === 'partCount' ? 1 : 0}
                    value={calcInput[key as keyof typeof calcInput]}
                    onChange={(e) => updateField(key as keyof typeof calcInput, e.target.value)}
                    className="w-full font-mono-num text-xs px-2.5 py-1.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-sky-500"
                  />
                </label>
              ))}
            </div>

            {/* Result Box */}
            <div className="p-4 bg-slate-950 border border-sky-500/40 text-center">
              <span className="block text-[11px] text-sky-400 font-mono-num uppercase tracking-widest">
                CALCULATED SCORE
              </span>
              <strong className="font-mono-num text-3xl font-extrabold text-amber-400 block mt-1">
                {formatNumber(calcResult.score)}
              </strong>
              <span className="font-mono-num text-[11px] text-slate-400">
                取整前：{calcResult.breakdown.rawScore.toLocaleString('zh-CN')}
              </span>
            </div>

            {/* Coefficients Matrix */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-center font-mono-num">
              {[
                ['P', calcResult.breakdown.P.toFixed(3)],
                ['A', calcResult.breakdown.A.toFixed(3)],
                ['B', calcResult.breakdown.B.toFixed(2)],
                ['C', calcResult.breakdown.C.toFixed(2)],
                ['D', calcResult.breakdown.D.toFixed(3)],
              ].map(([k, v]) => (
                <div key={k} className="p-1.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="text-[10px] text-slate-400">{k}</div>
                  <div className="text-xs font-bold text-sky-600 dark:text-sky-400">{v}</div>
                </div>
              ))}
            </div>

            {!inModal && (
              <a
                href={rankingHref}
                className="block w-full py-2 text-center text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white transition-colors"
              >
                返回历史视频榜
              </a>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}

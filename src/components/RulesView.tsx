import { useMemo, useState } from 'react'
import { Calculator, Check, Copy, ExternalLink, Scale, Terminal } from 'lucide-react'
import type { RuleInfo } from '../types/ranking'
import { calculateScoreClient } from '../utils/scoringClient'
import { formatNumber } from '../utils/format'

interface RulesViewProps {
  rule: RuleInfo
  onBackToRanking: () => void
}

const BROWSER_EXPORT_SNIPPET = `(async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const kws = ["EVE Online", "EVE 星战前夜", "EVE 无烬星河"];
  const bvids = new Set();
  for (const kw of kws) {
    const r = await fetch(
      \`https://api.bilibili.com/x/web-interface/wbi/search/type?search_type=video&order=click&page=1&page_size=30&keyword=\${encodeURIComponent(kw)}\`,
      { credentials: "include" }
    ).then((x) => x.json());
    for (const v of r.data?.result || []) if (v.bvid) bvids.add(v.bvid);
    await sleep(2500);
  }
  const works = [];
  for (const bvid of bvids) {
    const r = await fetch(\`https://api.bilibili.com/x/web-interface/view?bvid=\${bvid}\`, { credentials: "include" }).then((x) => x.json());
    const d = r.data;
    if (d && d.stat) {
      works.push({
        bvid: d.bvid, aid: d.aid, title: d.title, author: d.owner?.name || "",
        pic: d.pic ? d.pic.replace(/^http:/, "https:") : "",
        tname: d.tname || "", desc: (d.desc || "").slice(0, 260),
        source_url: \`https://www.bilibili.com/video/\${d.bvid}/\`,
        published_at: new Date(d.pubdate * 1000 + 8 * 3600 * 1000).toISOString().replace("Z", "+08:00"),
        published_date: new Date(d.pubdate * 1000 + 8 * 3600 * 1000).toISOString().slice(0, 10),
        observed_at: new Date(Date.now() + 8 * 3600 * 1000).toISOString().replace("Z", "+08:00"),
        duration: d.duration, partCount: d.videos || 1,
        view: d.stat.view, reply: d.stat.reply, danmaku: d.stat.danmaku,
        favorite: d.stat.favorite, coin: d.stat.coin, like: d.stat.like, share: d.stat.share,
      });
    }
    await sleep(2500);
  }
  const blob = new Blob([JSON.stringify({ observed_at: new Date().toISOString(), works }, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = \`eve-snapshot-\${new Date().toISOString().slice(0, 10)}.json\`;
  a.click();
  console.log("导出完成，共", works.length, "条");
})();`

export function RulesView({ rule, onBackToRanking }: RulesViewProps) {
  const [calcInput, setCalcInput] = useState({
    view: 1024434,
    reply: 2648,
    danmaku: 6418,
    favorite: 18351,
    coin: 11188,
    partCount: 1,
  })
  const [copiedSnippet, setCopiedSnippet] = useState(false)

  const calcResult = useMemo(() => calculateScoreClient(calcInput), [calcInput])

  const updateField = (key: keyof typeof calcInput, value: string) => {
    const parsed = Math.max(key === 'partCount' ? 1 : 0, Math.floor(Number(value) || 0))
    setCalcInput((prev) => ({ ...prev, [key]: parsed }))
  }

  const copySnippet = () => {
    navigator.clipboard?.writeText(BROWSER_EXPORT_SNIPPET)
    setCopiedSnippet(true)
    window.setTimeout(() => setCopiedSnippet(false), 2000)
  }

  return (
    <div className="space-y-8">
      {/* Heading */}
      <section className="space-y-2">
        <p className="font-mono-num text-xs tracking-[0.22em] text-sky-600 dark:text-sky-400 uppercase">
          HOW THE RANKING WORKS · {rule.id}
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
          好作品值得被看见，怎么算也全部写清楚。
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
          沿用 <code className="font-mono-num">weekly-production</code> 独立实现的周刊哔哩哔哩排行榜 #852 主榜综合公式，公开全部五个修正系数、舍入细节、同分规则与去噪口径。
        </p>
      </section>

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
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">5. EVE 相关性去噪与平台划分</h2>
              <p className="text-xs sm:text-sm">
                收录对象为 B 站上围绕《EVE Online》（欧服宁静 / 国服晨曦、曙光）及官方授权手游《星战前夜：无烬星河》创作的视频。脚本内置白名单与关键词过滤，自动剔除同名歌手 Eve、星刃（伊芙）、寄生前夜等无关噪音；同时通过关键词、创作者与发布时间规则划分「端游」与「手游」，并支持通过 <code className="font-mono-num">data/editorial.json</code> 人工复核覆盖。
              </p>
            </section>

            <section className="space-y-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Terminal className="w-4 h-4 text-sky-500 shrink-0" />
                  <span>B 站浏览器控制台快照导出脚本（免 412 风控）</span>
                </h2>
                <button
                  type="button"
                  onClick={copySnippet}
                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 text-xs border border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300 hover:bg-sky-500/20 cursor-pointer"
                >
                  {copiedSnippet ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSnippet ? '已复制脚本' : '复制脚本'}</span>
                </button>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                在已登录状态的 B 站网页按 F12 打开 Console 运行，间隔 2.5 秒安全拉取最新数据并下载 JSON 快照（含封面 <code className="font-mono-num">pic</code>），保存至 <code className="font-mono-num">data/snapshots/</code> 后运行 <code className="font-mono-num">pnpm.cmd run build</code> 即可更新；也可直接将手动保存的封面图按 <code className="font-mono-num">&lt;BV号&gt;.jpg/.png</code> 放入 <code className="font-mono-num">public/assets/covers/</code> 自动生效。提示：浏览器脚本复用登录态，请仅低频个人使用，勿调小请求间隔，以免触发 B 站临时风控（-352 / -412）。
              </p>
              <pre className="p-3 bg-slate-950 text-slate-300 font-mono-num text-[11px] overflow-x-auto max-h-52 border border-slate-800">
                {BROWSER_EXPORT_SNIPPET}
              </pre>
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

            <button
              type="button"
              onClick={onBackToRanking}
              className="w-full py-2 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white transition-colors cursor-pointer"
            >
              返回历史视频榜
            </button>
          </div>
        </aside>
      </div>
    </div>
  )
}

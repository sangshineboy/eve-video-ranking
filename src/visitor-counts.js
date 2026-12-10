const isLoopback = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
const apiBase = import.meta.env.VITE_VISITOR_API_URL
const localApiBase = 'http://127.0.0.1:4331'
const officialOrigin = 'https://videos.xn--eve-0i3e503eduh.top'
const site = 'video'
const countSelector = '[data-eve-visitor-counts]'
const dayKey = () => new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10)

try {
  localStorage.removeItem('eve-privacy-choice-v2')
  localStorage.removeItem('eve-visitor-id-v1')
} catch {
  // Browsers can block local storage.
}
for (const name of ['eve_ranking_visitor', 'vercount_uv_' + location.host.replace(/[^a-zA-Z0-9_-]/g, '_')]) {
  document.cookie = name + '=; Path=/; Max-Age=0; SameSite=Lax'
}

let counts = null
let loading = false

function renderCounts() {
  const format = (value, unit) => value == null ? '—' : `${value.toLocaleString('zh-CN')} ${unit}`
  const metrics = [
    `今日访问量 ${format(counts?.todayViews, '次')}`,
    `总访问量 ${format(counts?.totalViews, '次')}`,
    `总访问人数 ${format(counts?.total, '人')}`,
  ]
  document.querySelectorAll(countSelector).forEach(element => {
    if (element.children.length === metrics.length && metrics.every((text, index) => element.children[index].textContent === text)) return
    element.replaceChildren(...metrics.map(text => {
      const metric = document.createElement('span')
      metric.className = 'whitespace-nowrap'
      metric.textContent = text
      return metric
    }))
  })
}

function validCount(value) {
  return Number.isSafeInteger(value) && value >= 0 ? value : null
}

async function readJson(endpoint) {
  const response = await fetch(endpoint, {
    method: 'GET',
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    signal: AbortSignal.timeout(5000),
  })
  if (!response.ok) throw new Error('Visitor statistics unavailable')
  return response.json()
}

async function readConfiguredCounts(base, day) {
  const data = await readJson(base.replace(/\/+$/, '') + '/api/v1/visitors/' + site)
  return {
    day,
    todayViews: data?.day === day ? validCount(data.todayViews) : null,
    totalViews: validCount(data?.totalViews),
    total: validCount(data?.total),
  }
}

async function readVercount(day) {
  const endpoint = new URL('https://events.vercount.one/api/v2/log')
  endpoint.searchParams.set('url', `${officialOrigin}/daily/${day}`)
  const result = await readJson(endpoint)
  if (result?.status !== 'success') throw new Error('Vercount statistics unavailable')
  return {
    day,
    todayViews: validCount(result.data?.page_pv),
    totalViews: validCount(result.data?.site_pv),
    total: validCount(result.data?.site_uv),
  }
}

async function updateCounts() {
  const day = dayKey()
  if (loading || counts?.day === day || !/^https?:$/.test(location.protocol)) return

  const readers = []
  if (isLoopback) readers.push(() => readConfiguredCounts(localApiBase, day))
  if (apiBase && (!isLoopback || apiBase.replace(/\/+$/, '') !== localApiBase)) {
    readers.push(() => readConfiguredCounts(apiBase, day))
  }
  if (isLoopback || (!apiBase && location.origin === officialOrigin)) readers.push(() => readVercount(day))

  loading = true
  try {
    for (const read of readers) {
      try {
        const result = await read()
        if ([result.todayViews, result.totalViews, result.total].some(value => value !== null)) {
          if (day === dayKey()) counts = result
          break
        }
      } catch {
        // Try the next configured read-only source, if available.
      }
    }
  } finally {
    loading = false
    renderCounts()
    if (day !== dayKey()) void updateCounts()
  }
}

let lastDay = dayKey()
setInterval(() => {
  const day = dayKey()
  if (day === lastDay) return
  lastDay = day
  counts = null
  renderCounts()
  void updateCounts()
}, 30000)
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) void updateCounts()
})
new MutationObserver(records => {
  if (records.some(record => Array.from(record.addedNodes).some(node =>
    node instanceof Element && (node.matches(countSelector) || node.querySelector(countSelector))))) {
    renderCounts()
  }
}).observe(document.body, { childList: true, subtree: true })

renderCounts()
void updateCounts()

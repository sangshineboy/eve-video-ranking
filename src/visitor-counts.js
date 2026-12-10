const isLoopback = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
const apiBase = import.meta.env.VITE_VISITOR_API_URL || (isLoopback ? 'http://127.0.0.1:4331' : '')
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
let countStatus = '正在加载访问统计…'

function renderCounts() {
  const number = value => value?.toLocaleString('zh-CN') ?? '—'
  const metrics = counts && [
    `今日访问量 ${number(counts.todayViews)}${counts.todayViews == null ? '' : ' 次'}`,
    `总访问量 ${number(counts.totalViews)}${counts.totalViews == null ? '' : ' 次'}`,
    `总访问人数 ${number(counts.total)} 人`,
  ]
  document.querySelectorAll(countSelector).forEach(element => {
    if (!metrics) {
      if (element.textContent !== countStatus) element.textContent = countStatus
      return
    }
    if (element.children.length === metrics.length && metrics.every((text, index) => element.children[index].textContent === text)) return
    element.replaceChildren(...metrics.map(text => {
      const metric = document.createElement('span')
      metric.className = 'whitespace-nowrap'
      metric.textContent = text
      return metric
    }))
  })
}

async function updateCounts() {
  if (!apiBase || !/^https?:$/.test(location.protocol)) {
    countStatus = '访问统计服务未配置'
    renderCounts()
    return
  }
  if (loading || counts?.day === dayKey()) return

  loading = true
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 5000)
  countStatus = '正在加载访问统计…'
  renderCounts()
  try {
    const endpoint = apiBase.replace(/\/+$/, '') + '/api/v1/visitors/' + site
    const response = await fetch(endpoint, {
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: controller.signal,
    })
    if (!response.ok) throw new Error('Visitor statistics unavailable')
    const data = await response.json()
    if (!Number.isSafeInteger(data.today) || !Number.isSafeInteger(data.total) ||
        data.today < 0 || data.total < data.today || typeof data.day !== 'string') {
      throw new Error('Invalid visitor counts')
    }
    const { todayViews, totalViews } = data
    const validViews = Number.isSafeInteger(todayViews) && Number.isSafeInteger(totalViews) &&
      todayViews >= 0 && totalViews >= todayViews
    counts = { ...data, todayViews: validViews ? todayViews : null, totalViews: validViews ? totalViews : null }
  } catch {
    countStatus = '访问统计暂不可用'
  } finally {
    clearTimeout(timeout)
    loading = false
    renderCounts()
  }
}

let lastDay = dayKey()
setInterval(() => {
  const day = dayKey()
  if (day === lastDay) return
  lastDay = day
  counts = null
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

void updateCounts()

(() => {
  const config = document.querySelector('meta[name="eve-privacy"]').dataset;
  const apiBase = import.meta.env.VITE_VISITOR_API_URL;
  const root = document.documentElement;
  const en = root.lang.toLowerCase().startsWith('en');
  const analytics = Boolean(config.site && apiBase);
  const key = 'eve-privacy-choice-v2';
  const visitorKey = 'eve-visitor-id-v1';

  function readChoice() {
    try {
      const value = localStorage.getItem(key);
      return value === 'necessary' || (analytics && value === 'analytics') ? value : '';
    } catch {
      return '';
    }
  }

  let choice = readChoice();
  function publish() {
    const enabled = choice === 'analytics';
    const updated = root.dataset.eveAnalytics !== String(enabled);
    root.dataset.eveAnalytics = String(enabled);
    if (analytics && !enabled) expireAnalyticsStorage();
    if (updated) void updateCounts();
  }

  function expireAnalyticsStorage() {
    try {
      localStorage.removeItem(visitorKey);
      const legacyCookie = 'eve_ranking_visitor';
      document.cookie = legacyCookie + '=; Path=/; Max-Age=0; SameSite=Lax';
    } catch {
      // Browsers can block storage entirely.
    }
  }

  const countSelector = '[data-eve-visitor-counts]';
  const isPreview = !/^https?:$/.test(location.protocol) || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  let counts = null;
  let request = null;
  let countStatus = en ? 'Visitor statistics are off' : '访客统计未启用';
  const dayKey = () => new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);

  function renderCounts() {
    const text = counts
      ? en
        ? `Today: ${counts.today.toLocaleString('en')} · All time: ${counts.total.toLocaleString('en')}`
        : `今日访问人数 ${counts.today.toLocaleString('zh-CN')} 人 · 累计访问人数 ${counts.total.toLocaleString('zh-CN')} 人`
      : countStatus;
    document.querySelectorAll(countSelector).forEach(element => {
      if (element.textContent !== text) element.textContent = text;
    });
  }

  function browserId() {
    if (choice !== 'analytics') return null;
    let id = localStorage.getItem(visitorKey);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(visitorKey, id);
    }
    return id;
  }

  async function updateCounts(force = false) {
    if (choice !== 'analytics' || !apiBase || isPreview) {
      request?.abort();
      request = null;
      counts = null;
      countStatus = isPreview
        ? (en ? 'Local preview is excluded' : '本地预览不计入访客统计')
        : choice !== 'analytics'
          ? (en ? 'Visitor statistics are off' : '访客统计未启用')
          : (en ? 'Statistics service not configured' : '访客统计服务未配置');
      renderCounts();
      window.dispatchEvent(new CustomEvent('eve-visitor-counts', { detail: null }));
      return;
    }
    if (request || (!force && counts?.day === dayKey())) return;

    const controller = new AbortController();
    request = controller;
    const timeout = setTimeout(() => controller.abort(), 5000);
    countStatus = en ? 'Loading visitor counts…' : '正在加载访客人数…';
    renderCounts();
    try {
      const id = navigator.locks
        ? await navigator.locks.request(visitorKey, browserId)
        : browserId();
      if (!id || request !== controller) return;
      const endpoint = apiBase.replace(/\/+$/, '') + '/api/v1/visitors/' + config.site;
      const response = await fetch(endpoint, {
        method: 'POST',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visitorId: id }),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error('Visitor statistics unavailable');
      const data = await response.json();
      if (!Number.isSafeInteger(data.today) || !Number.isSafeInteger(data.total) ||
          data.today < 0 || data.total < data.today || typeof data.day !== 'string') {
        throw new Error('Invalid visitor counts');
      }
      if (request !== controller) return;
      counts = data;
    } catch {
      if (request !== controller) return;
      counts = null;
      countStatus = en ? 'Visitor statistics unavailable' : '访客统计暂不可用';
    } finally {
      clearTimeout(timeout);
      if (request === controller) {
        request = null;
        renderCounts();
        window.dispatchEvent(new CustomEvent('eve-visitor-counts', { detail: counts }));
      }
    }
  }

  let lastDay = dayKey();
  setInterval(() => {
    const day = dayKey();
    if (day === lastDay) return;
    lastDay = day;
    counts = null;
    void updateCounts();
  }, 30000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) void updateCounts();
  });
  window.addEventListener('eve-visitor-refresh', () => void updateCounts(true));
  new MutationObserver(records => {
    if (records.some(record => Array.from(record.addedNodes).some(node =>
      node instanceof Element && (node.matches(countSelector) || node.querySelector(countSelector) || node.matches(controlSelector) || node.querySelector(controlSelector))))) {
      renderCounts();
      renderControls();
    }
  }).observe(document.body, { childList: true, subtree: true });

  const controlSelector = '[data-eve-visitor-choice]';

  function renderControls() {
    if (!analytics || !apiBase || isPreview) return;
    document.querySelectorAll(controlSelector).forEach(slot => {
      let checkbox = slot.querySelector('input');
      if (!checkbox) {
        const label = document.createElement('label');
        checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        label.append(checkbox, en
          ? ' Allow visitor statistics (random browser ID to deduplicate visits)'
          : ' 允许访客统计（用随机浏览器标识去重）');
        checkbox.addEventListener('change', () => save(checkbox.checked ? 'analytics' : 'necessary'));
        slot.append(label);
      }
      checkbox.checked = choice === 'analytics';
    });
  }

  function save(value) {
    choice = value;
    try {
      localStorage.setItem(key, value);
    } catch {
      // The choice still applies to the current page.
    }
    publish();
    renderControls();
  }

  window.addEventListener('storage', event => {
    if (event.key !== key && event.key !== null) return;
    choice = readChoice();
    publish();
    renderControls();
  });
  publish();
  renderControls();
})();

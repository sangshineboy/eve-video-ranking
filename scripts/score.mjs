/**
 * EVE 视频榜 · 计分、周期净增量与分类引擎
 *
 * 计分公式严格采用 weekly-production 的 aigirl-weekly-score-v1（周刊哔哩哔哩排行榜 #852）：
 *   S = (V * P * A + R * B * 50 + K * C * 20 + F * C) * D
 *   P = round(4 / (N + 3), 3)
 *   A = min(1, (1,000,000 + V) / (2 * V))   // V=0 时取 1，不提前舍入
 *   B = round(min(1, (20 * F + 10 * K) / (V + 10 * K + 50 * R)), 2)
 *   C = round(min(1, (50 * R + M) / (2 * V + 10 * F + 20 * K)), 2)
 *   D = round(log10(R + M + 10) / log10(V + F + K + 10), 3)
 *
 * 精度与同分：
 *   - 十进制 ROUND_HALF_UP（P、D 三位，B、C 两位，A 不提前舍入，S 取整）
 *   - 点赞与分享单列展示，不参与本版本计分
 *   - 按综合得分降序，同分按区分大小写的 BV 号字典升序
 */

export const RULE_VERSION = 'aigirl-weekly-score-v1'

export const RULE_INFO = {
  id: RULE_VERSION,
  name: '周刊哔哩哔哩排行榜 #852 综合公式',
  formula: 'S = (V × P × A + R × B × 50 + K × C × 20 + F × C) × D',
  coefficients: {
    P: 'round(4 / (N + 3), 3)  // 分 P 修正，三位小数',
    A: 'min(1, (1,000,000 + V) / (2 × V))  // 高播放衰减，上限 1，不提前舍入',
    B: 'round(min(1, (20 × F + 10 × K) / (V + 10 × K + 50 × R)), 2)  // 评论权重修正',
    C: 'round(min(1, (50 × R + M) / (2 × V + 10 × F + 20 × K)), 2)  // 投币/收藏修正',
    D: 'round(log10(R + M + 10) / log10(V + F + K + 10), 3)  // 互动密度修正',
  },
  rounding:
    '采用十进制 ROUND_HALF_UP 四舍五入：P、D 保留 3 位小数，B、C 保留 2 位小数，A 保留原精度不提前舍入，最终综合得分 S 四舍五入取整数。',
  tie_break:
    '按最终整数得分降序排列；得分完全相同时，按区分大小写的 BV 号字典升序排列，不使用未公布的二次加权。',
  zero_handling:
    'V = 0 时 A 取 1；B 或 C 的分母为 0 时该修正取 0；五项计分指标全为 0 时总分为 0。缺项、分 P 数 < 1 或计分指标为负时禁止直接排名。',
  delta_policy:
    '常规周榜/月榜先计算播放、评论、弹幕、收藏、投币五项指标的周期净增量，再代入同一公式；禁止用两次累计综合得分直接相减。周期内新投稿期初基线为 0；旧稿缺失期初快照或出现负增量时进入异常复核，不自动补 0。',
  sources: [
    'https://www.bilibili.com/video/BV1bQnL6LEpz/?t=36',
    'https://github.com/lmy414/weekly-production/blob/main/RANKING.md',
  ],
}

export const CATEGORIES = [
  '会战史话',
  '整活名场面',
  '高燃语音',
  '科普攻略',
  '官方宣传',
  '视觉摄影',
]

/** 十进制 ROUND_HALF_UP（仅处理非负数，加微小偏移消除常见二进制浮点误差） */
export function roundHalfUp(value, decimals = 0) {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`roundHalfUp 仅接受非负有限数，收到：${value}`)
  }
  const factor = 10 ** decimals
  return Math.floor(value * factor + 0.5 + 1e-12) / factor
}

function assertNonNegInt(val, name) {
  if (typeof val !== 'number' || !Number.isFinite(val) || val < 0 || !Number.isInteger(val)) {
    throw new Error(`指标 ${name} 必须为非负整数，收到：${val}`)
  }
  return val
}

/** 计算单条视频的综合得分与完整系数明细 */
export function scoreWork(work) {
  if (!work || typeof work !== 'object') throw new Error('作品对象为空')
  const bvid = String(work.bvid || '').trim()
  if (!bvid) throw new Error('缺少 bvid')

  const V = assertNonNegInt(work.view, 'view')
  const R = assertNonNegInt(work.reply, 'reply')
  const M = assertNonNegInt(work.danmaku, 'danmaku')
  const F = assertNonNegInt(work.favorite, 'favorite')
  const K = assertNonNegInt(work.coin, 'coin')
  const N = assertNonNegInt(work.partCount ?? work.part_count ?? work.videos ?? 1, 'partCount')
  if (N < 1) throw new Error(`分 P 数 partCount 必须 >= 1，收到：${N}`)

  const like = work.like == null ? 0 : assertNonNegInt(work.like, 'like')
  const share = work.share == null ? 0 : assertNonNegInt(work.share, 'share')

  const P = roundHalfUp(4 / (N + 3), 3)

  if (V === 0 && R === 0 && M === 0 && F === 0 && K === 0) {
    return {
      P,
      A: 1,
      B: 0,
      C: 0,
      D: 1,
      viewTerm: 0,
      replyTerm: 0,
      coinTerm: 0,
      favoriteTerm: 0,
      rawScore: 0,
      score: 0,
      like,
      share,
    }
  }

  const A = V === 0 ? 1 : Math.min(1, (1_000_000 + V) / (2 * V))

  const bDen = V + 10 * K + 50 * R
  const B = bDen === 0 ? 0 : roundHalfUp(Math.min(1, (20 * F + 10 * K) / bDen), 2)

  const cDen = 2 * V + 10 * F + 20 * K
  const C = cDen === 0 ? 0 : roundHalfUp(Math.min(1, (50 * R + M) / cDen), 2)

  const dDen = Math.log10(V + F + K + 10)
  const D = dDen === 0 ? 0 : roundHalfUp(Math.log10(R + M + 10) / dDen, 3)

  const viewTerm = V * P * A
  const replyTerm = R * B * 50
  const coinTerm = K * C * 20
  const favoriteTerm = F * C
  const rawScore = (viewTerm + replyTerm + coinTerm + favoriteTerm) * D
  const score = roundHalfUp(rawScore, 0)

  return {
    P,
    A,
    B,
    C,
    D,
    viewTerm: Number(viewTerm.toFixed(2)),
    replyTerm: Number(replyTerm.toFixed(2)),
    coinTerm: Number(coinTerm.toFixed(2)),
    favoriteTerm: Number(favoriteTerm.toFixed(2)),
    rawScore: Number(rawScore.toFixed(2)),
    score,
    like,
    share,
  }
}

/**
 * 周期净增量计算（用于常规周榜 / 月榜）
 * 严格遵循 RANKING.md：
 * - 周期内新投稿基线为 0
 * - 旧稿缺期初快照不补 0，返回 missing_baseline
 * - 计分指标出现负净增量返回 negative_delta，交人工复核
 */
export function computePeriodDelta(currWork, prevWork, periodBeginIso) {
  if (!currWork?.bvid) return { ok: false, reason: 'missing_bvid' }
  const beginMs = Date.parse(periodBeginIso)
  const pubMs = Date.parse(currWork.published_at || '')
  const isNewInPeriod = Number.isFinite(beginMs) && Number.isFinite(pubMs) && pubMs >= beginMs

  const baseline = isNewInPeriod
    ? { view: 0, reply: 0, danmaku: 0, favorite: 0, coin: 0, like: 0, share: 0 }
    : prevWork

  if (!baseline) {
    return {
      ok: false,
      reason: 'missing_baseline',
      message: '旧稿缺少期初快照，禁止自动补 0',
    }
  }

  const scoringKeys = ['view', 'reply', 'danmaku', 'favorite', 'coin']
  const displayKeys = ['like', 'share']
  const deltas = {}
  const negativeFields = []

  for (const key of scoringKeys) {
    const currVal = Number(currWork[key])
    const prevVal = Number(baseline[key])
    if (!Number.isFinite(currVal) || !Number.isFinite(prevVal)) {
      return { ok: false, reason: 'invalid_metric', message: `指标 ${key} 缺失或非法` }
    }
    const diff = currVal - prevVal
    if (diff < 0) negativeFields.push({ field: key, prev: prevVal, curr: currVal, diff })
    deltas[key] = diff
  }

  for (const key of displayKeys) {
    const currVal = Number(currWork[key] ?? 0)
    const prevVal = Number(baseline[key] ?? 0)
    deltas[key] = Math.max(0, currVal - prevVal)
  }

  if (negativeFields.length > 0) {
    return {
      ok: false,
      reason: 'negative_delta',
      negativeFields,
      message: `计分指标出现负净增量：${negativeFields.map((x) => `${x.field}(${x.diff})`).join(', ')}`,
    }
  }

  return {
    ok: true,
    isNewInPeriod,
    work: {
      ...currWork,
      ...deltas,
      cumulative_metrics: {
        view: currWork.view,
        reply: currWork.reply,
        danmaku: currWork.danmaku,
        favorite: currWork.favorite,
        coin: currWork.coin,
        like: currWork.like ?? 0,
        share: currWork.share ?? 0,
      },
    },
  }
}

/** 按综合得分降序排列；同分按区分大小写的 BV 号字典升序 */
export function rankWorks(works) {
  const scored = works.map((w) => ({
    ...w,
    calc: scoreWork(w),
  }))
  scored.sort((a, b) => {
    if (b.calc.score !== a.calc.score) return b.calc.score - a.calc.score
    return a.bvid < b.bvid ? -1 : a.bvid > b.bvid ? 1 : 0
  })
  return scored.map((item, idx) => ({
    rank: idx + 1,
    ...item,
  }))
}

/* ---------- 相关性过滤、端游/手游分类与内容分类 ---------- */

// 常见同名噪音：日本歌手 Eve、星刃(伊芙)、寄生前夜、Vtuber、影视歌曲等
const NOISE_RE =
  /(咒术回战|廻廻奇谭|回廻奇谭|ドラマツルギー|心海|ぼくらの|歌い手|翻唱|vocaloid|初音|vtuber|虚拟主播|星刃|stellar\s*blade|剑星|伊芙|寄生前夜|parasite\s*eve|wall-?e|圣诞夜|christmas\s*eve|new\s*year'?s\s*eve|adam\s*and\s*eve|eve'?s\s*room|真白花音|黑执事|自走棋)/i

// 强 EVE 游戏特征词
const EVE_STRONG_RE =
  /(星战前夜|无烬星河|无烬文明|eve\s*online|eve\s*ol|eve\s*echoes|evepc\.163\.com|star\.game\.163\.com\/evem|新伊甸|晨曦|宁静服|欧服|国际服|曙光服|加达里|艾玛|盖伦特|米玛塔尔|吉他海四|高安|低安|00区|虫洞|泰坦|超旗|大航|无畏舰|小航|乌鸦级|pibc|frt|凛冬|wwb2|星城|遥修老李|老李的蛋|馒头怒斥|十国联军|殷郡|蓝加|隐轰|星河通讯社)/i

// 明确归属端游 / 手游的官方或垂直创作者
const MOBILE_AUTHORS = new Set(['EVE无烬星河'])
const PC_AUTHORS = new Set(['EVE星战前夜晨曦', '银色汤勺', '舰长白杉', 'hitncl', 'EVE神崎'])

const MOBILE_RE =
  /(无烬星河|无烬文明|eve\s*echoes|star\.game\.163\.com\/evem|evem\.163\.com|手游|星战前夜[：:\s]*无烬|移动版|移动端|殷郡)/i
const PC_RE =
  /(eve\s*online|eve\s*ol|evepc\.163\.com|星战前夜[：:\s]*晨曦|晨曦|曙光服|欧服|国际服|宁静服|tranquility|端游|pc端|pibc|frt|凛冬|wwb2|49会战|十国联军|这个频道不许录音|吉他海四|n老板|遥修老李|老李的蛋|馒头怒斥|星城|瓦尔基里)/i

/** 判断一条视频是否为 EVE 游戏相关视频（排除歌手 Eve、星刃、群星、战锤等噪音） */
export function isRelevantEveVideo({ title = '', desc = '', tname = '', author = '', tags = [] } = {}) {
  if (MOBILE_AUTHORS.has(author) || PC_AUTHORS.has(author)) return true
  const text = [title, desc, tname, ...(Array.isArray(tags) ? tags : [])].join(' ')
  if (NOISE_RE.test(text) && !EVE_STRONG_RE.test(text)) return false
  if (EVE_STRONG_RE.test(text)) return true
  return /\beve\b/i.test(title) || /(星战前夜|无烬星河|新伊甸)/i.test(text)
}

/** 区分端游 / 手游 / 待核 */
export function classifyPlatform({
  title = '',
  desc = '',
  tname = '',
  author = '',
  published_date = '',
  published_at = '',
  tags = [],
} = {}) {
  if (MOBILE_AUTHORS.has(author)) return '手游'
  const head = [title, ...(Array.isArray(tags) ? tags : [])].join(' ')
  const full = `${head} ${desc} ${tname}`
  const isMobileHead = MOBILE_RE.test(head)
  const isPcHead = PC_RE.test(head)
  if (isMobileHead && !isPcHead) return '手游'
  if (isPcHead && !isMobileHead) return '端游'
  if (PC_AUTHORS.has(author)) return '端游'
  const isMobile = MOBILE_RE.test(full)
  const isPc = PC_RE.test(full)
  if (isMobile && !isPc) return '手游'
  if (isPc && !isMobile) return '端游'
  if (isMobile && isPc) return isMobileHead ? '手游' : '端游'
  // EVE 手游《无烬星河》2018-10 才在 EVE Vegas 首次曝光，此前必为端游
  const pub = String(published_date || published_at || '').slice(0, 10)
  if (pub && pub < '2018-10-01') return '端游'
  return '待核'
}

/** 自动归类 EVE 内容板块（可在 data/editorial.json 中人工覆盖） */
export function classifyCategory({ title = '', desc = '', author = '' } = {}) {
  const text = `${title} ${desc}`
  if (MOBILE_AUTHORS.has(author) || author === 'EVE星战前夜晨曦' || /(公测定档|宣传片|版本强势来袭|全新服务器|新内容.*公布|首曝|曝光|开发者访谈|殷郡情报|纳米核心|漫游赛季|百团峰会|旗舰CG|烟花.*致敬)/i.test(text)) {
    return '官方宣传'
  }
  if (/(游戏摄影|末日武器|典藏音乐|第一人称视角|瓦尔基里)/i.test(text)) {
    return '视觉摄影'
  }
  if (/(战斗语音|作战录音|高燃录音|语音剪辑|总指挥.*录音)/i.test(text)) {
    return '高燃语音'
  }
  if (/(鬼畜|怒斥群臣|戏耍老外|听错|手滑|美少女|Belike|地名能有多离谱|别人家的联盟会议|遥修老李|沉迷原神|分辨中国玩家|被击毁是一件值得庆祝)/i.test(text)) {
    return '整活名场面'
  }
  if (/(新手教程|入坑指南|究竟有多烧钱|造泰坦有多|摧毁一艘玩家的旗舰|欧美评分最高|圆梦太空|上过央视|模拟现实|时隔六年|游戏众生相|童年神作|解剖视频|退游的eve玩家)/i.test(text)) {
    return '科普攻略'
  }
  if (/(决战|战争|WWB2|会战|围攻|星城|偷袭|集结|泰坦被抓|谈判|下跪|总冠军|攻防战|种田.*征服|嚣张|最强.*差别|踢到钢板)/i.test(text)) {
    return '会战史话'
  }
  return '科普攻略'
}

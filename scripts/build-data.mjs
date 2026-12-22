/**
 * EVE 视频榜 · 统一数据构建脚本
 *
 * 读取：
 *   - data/site-config.json
 *   - data/editorial.json
 *   - data/issues/*.json + 关联的 data/snapshots/*.json
 *
 * 产出：
 *   1) src/data/generated/ranking-data.json  （前端网站与分享图工坊数据源）
 *   2) exports/<issue-id>/B站热门EVE视频榜-<issue-id>.xlsx  （多工作表 Excel）
 *   3) exports/<issue-id>/B站热门EVE视频榜-<issue-id>.md    （Markdown 榜单摘要）
 *   4) exports/<issue-id>/episode.json       （严格兼容 weekly-production/episode-v1）
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  RULE_INFO,
  RULE_VERSION,
  classifyCategory,
  classifyPlatform,
  computePeriodDelta,
  isRelevantEveVideo,
  rankWorks,
} from './score.mjs'
import { writeXlsx } from './xlsx-writer.mjs'
import { getWebCoverUrl } from './cover-policy.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DATA_DIR = path.join(ROOT, 'data')
const ISSUES_DIR = path.join(DATA_DIR, 'issues')
const EXPORTS_DIR = path.join(ROOT, 'exports')
const GENERATED_OUT = path.join(ROOT, 'src', 'data', 'generated', 'ranking-data.json')

const MISSING_GUIDE = '暂无导览，可直接观看原片。'

const SHEET_WIDTHS = [6, 12, 8, 10, 12, 15, 42, 16, 12, 6, 12, 10, 10, 10, 10, 10, 10, 8, 8, 8, 8, 8, 22, 42]

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'))
}

function beijingIso(date = new Date()) {
  const shifted = new Date(date.getTime() + 8 * 3600 * 1000)
  return shifted.toISOString().replace('Z', '+08:00')
}

function toSheetRows(list) {
  const header = [
    '名次',
    '综合得分',
    '平台',
    '服区',
    '类型',
    'BV号',
    '标题',
    'UP主',
    '发布日期',
    '分P',
    '播放(V)',
    '评论(R)',
    '弹幕(M)',
    '收藏(F)',
    '投币(K)',
    '点赞',
    '分享',
    '系数P',
    '系数A',
    '系数B',
    '系数C',
    '系数D',
    '观测时间',
    '链接',
  ]
  const body = list.map((w, i) => [
    i + 1,
    w.score,
    w.platform,
    w.server || '—',
    w.category,
    w.bvid,
    w.title,
    w.author,
    w.published_date,
    w.part_count,
    w.metrics.view,
    w.metrics.reply,
    w.metrics.danmaku,
    w.metrics.favorite,
    w.metrics.coin,
    w.metrics.like,
    w.metrics.share,
    w.breakdown.P,
    Number(w.breakdown.A.toFixed(4)),
    w.breakdown.B,
    w.breakdown.C,
    w.breakdown.D,
    w.observed_at,
    w.source_url,
  ])
  return [header, ...body]
}

/** 生成严格符合 weekly-production/episode-v1 校验规则的模板 */
export function buildWeeklyProductionEpisode(issue, siteConfig, limit = 25) {
  const top = issue.works.slice(0, Math.min(limit, 25))
  return {
    schema: 'weekly-production/episode-v1',
    id: issue.id,
    title: issue.title,
    period: {
      begin: issue.period.begin,
      end: issue.period.end,
      timezone: 'Asia/Shanghai',
    },
    metric_basis: issue.metric_basis,
    works: top.map((w) => ({
      bvid: w.bvid,
      rank: w.rank,
      score: w.score,
      title: w.title,
      short_title: w.short_title,
      author: w.author,
      source_url: w.source_url,
      published_at: w.published_at,
      observed_at: w.observed_at,
      part_count: w.part_count,
      metrics: w.metrics,
      video: `videos/${w.bvid}.mp4`,
      clip: { start: 0, end: Math.min(30, Math.max(1, Math.floor(w.duration || 30))) },
      provenance: {
        website: {
          category: w.category,
          summary: w.summary,
        },
      },
    })),
    copy: {
      opening_subtitle: issue.deck,
      outro_text: `数据快照归档于${siteConfig.site_name}，点击标题前往 B 站支持原作者。`,
    },
    music: {
      file: 'audio/bgm.flac',
      title: '待填入本地 BGM',
      artist: '待补充',
      source_url: 'https://www.bilibili.com/',
    },
    branding: {
      producer: siteConfig.site_name,
      website_name: siteConfig.site_name,
      website_url: siteConfig.site_url || siteConfig.friend_links?.[0]?.url || '',
      update_schedule: '全历史累计榜不定期刷新',
    },
  }
}

export function parseStartTimeSeconds(value) {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    return Math.floor(value)
  }
  if (typeof value !== 'string') return null
  const text = value.trim().replaceAll('：', ':')
  if (!/^\d+(?::[0-5]?\d){0,2}$/.test(text)) return null
  const sec = text.split(':').reduce((total, part) => total * 60 + Number(part), 0)
  return Number.isSafeInteger(sec) && sec > 0 ? sec : null
}

export function buildSourceUrl(rawUrl, bvid, note) {
  const base = note?.source_url?.trim() || rawUrl || `https://www.bilibili.com/video/${bvid}/`
  const startSec = parseStartTimeSeconds(note?.start_time)
  if (!startSec) return base
  try {
    const url = new URL(base)
    if (!url.searchParams.has('t')) {
      url.searchParams.set('t', String(startSec))
    }
    return url.href
  } catch {
    return base
  }
}

export function latestObservation(works, fallback) {
  let latest
  for (const { observed_at: time } of works) {
    if (Number.isFinite(Date.parse(time)) && (!latest || Date.parse(time) > Date.parse(latest))) {
      latest = time
    }
  }
  return latest || fallback
}

function processIssue(issueDef, editorial, siteConfig) {
  const currPath = path.resolve(ROOT, issueDef.snapshot)
  const currSnap = readJson(currPath)
  const prevSnap = issueDef.prev_snapshot ? readJson(path.resolve(ROOT, issueDef.prev_snapshot)) : null
  const prevMap = prevSnap ? new Map((prevSnap.works || []).map((w) => [w.bvid, w])) : new Map()

  const editorialWorks = editorial.works || {}
  const excludeSet = new Set([...(editorial.excluded_bvids || []), ...(issueDef.excluded_bvids || [])])
  const minimumViews = issueDef.minimum_views ?? 0

  const picks = readJson(path.join(DATA_DIR, 'picks.json'))
  const extras = []
  const valid = []
  const excluded = []
  let excludedLowViews = 0
  const skipped = []
  const seen = new Set()

  for (const raw of currSnap.works || []) {
    if (!raw?.bvid || seen.has(raw.bvid)) continue
    seen.add(raw.bvid)

    if (excludeSet.has(raw.bvid)) {
      excluded.push({ bvid: raw.bvid, title: raw.title || '', reason: '人工排除清单' })
      continue
    }

    const note = editorialWorks[raw.bvid] || {}
    if (!note.force_include && !isRelevantEveVideo(raw)) {
      excluded.push({ bvid: raw.bvid, title: raw.title || '', reason: '非 EVE 游戏相关（自动去噪）' })
      continue
    }

    let candidate = {
      ...raw,
      partCount: raw.partCount ?? raw.part_count ?? raw.videos ?? 1,
    }

    if (issueDef.metric_basis === 'weekly_delta') {
      const deltaRes = computePeriodDelta(candidate, prevMap.get(raw.bvid), issueDef.period.begin)
      if (!deltaRes.ok) {
        skipped.push({ bvid: raw.bvid, title: raw.title || '', reason: deltaRes.message || deltaRes.reason })
        continue
      }
      candidate = deltaRes.work
    }

    const platform = note.platform || raw.platform || classifyPlatform(candidate)
    const category = note.category || classifyCategory(candidate)
    const summary = note.summary?.trim() || MISSING_GUIDE
    const title = note.title?.trim() || candidate.title
    const shortTitle =
      note.short_title || (title.length > 28 ? `${title.slice(0, 27)}…` : title)

    try {
      rankWorks([candidate])
      const below = raw.view < minimumViews
      if (below) {
        excludedLowViews++
        if (issueDef.metric_basis !== 'cumulative' || !picks[raw.bvid]) continue
        if (raw.view <= 20000 && !note.pick_exception) continue
      }
      const target = below ? extras : valid
      target.push({
        ...candidate,
        title,
        source_url: buildSourceUrl(candidate.source_url, candidate.bvid, note),
        platform,
        category,
        summary,
        short_title: shortTitle,
        tags: note.tags || [],
        meme_ref: note.meme_ref || null,
        web_cover_url: getWebCoverUrl(note, raw.pic ?? raw.cover),
      })
    } catch (err) {
      skipped.push({ bvid: raw.bvid, title: raw.title || '', reason: err.message })
    }
  }

  const ranked = rankWorks(valid)
  for (const work of ranked) {
    if (work.summary === MISSING_GUIDE) continue
    const length = [...work.summary.replace(/\s/g, '')].length
    if (length < 50 || length > 150) {
      throw new Error(`视频 ${work.bvid} 的公开导览需为 50 至 150 字（当前 ${length} 字）`)
    }
  }
  const snapshotTime = currSnap.observed_at || beijingIso()
  const observedAt = latestObservation(ranked, snapshotTime)
  const picksUpdatedAt = latestObservation(
    [...ranked, ...extras].filter((w) => Boolean(picks[w.bvid])),
    snapshotTime,
  )

  const toCard = (w) => ({
    rank: w.rank,
    score: w.calc.score,
    bvid: w.bvid,
    aid: w.aid || 0,
    title: w.title,
    short_title: w.short_title,
    author: w.author || '未知 UP 主',
    platform: w.platform,
    server: editorialWorks[w.bvid]?.server || '',
    category: w.category,
    summary: w.summary,
    tags: w.tags,
    meme_ref: w.meme_ref,
    source_url: w.source_url || `https://www.bilibili.com/video/${w.bvid}/`,
    published_at: w.published_at || '',
    published_date: w.published_date || (w.published_at || '').slice(0, 10),
    observed_at: w.observed_at || snapshotTime,
    duration: Number(w.duration || 0),
    part_count: Number(w.partCount ?? w.part_count ?? 1),
    web_cover_url: w.web_cover_url,
    metrics: {
      view: w.view,
      reply: w.reply,
      danmaku: w.danmaku,
      favorite: w.favorite,
      coin: w.coin,
      like: w.like ?? 0,
      share: w.share ?? 0,
    },
    breakdown: {
      P: w.calc.P,
      A: Number(w.calc.A.toFixed(6)),
      B: w.calc.B,
      C: w.calc.C,
      D: w.calc.D,
      viewTerm: w.calc.viewTerm,
      replyTerm: w.calc.replyTerm,
      coinTerm: w.calc.coinTerm,
      favoriteTerm: w.calc.favoriteTerm,
      rawScore: w.calc.rawScore,
    },
  })
  const works = ranked.map(toCard)
  const pcCount = works.filter((w) => w.platform === '端游').length
  const mobileCount = works.filter((w) => w.platform === '手游').length
  const pendingCount = works.filter((w) => w.platform === '待核').length
  const totalViews = works.reduce((acc, w) => acc + w.metrics.view, 0)
  const authorCounts = new Map()
  for (const w of works) {
    authorCounts.set(w.author, (authorCounts.get(w.author) || 0) + 1)
  }
  const topAuthors = [...authorCounts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-CN'))
    .slice(0, 6)
    .map(([name, count]) => ({ name, count }))

  const issue = {
    id: issueDef.id,
    number: issueDef.number,
    title: issueDef.title,
    label: issueDef.label,
    metric_basis: issueDef.metric_basis,
    minimum_views: minimumViews,
    basis_label: issueDef.metric_basis === 'cumulative' ? '全历史累计榜' : '周期净增量榜',
    period: {
      begin: issueDef.period.begin,
      end: issueDef.period.end,
      label: issueDef.period.label,
      timezone: 'Asia/Shanghai',
    },
    published_at: issueDef.published_at || observedAt,
    date: (issueDef.published_at || observedAt).slice(0, 10).replace(/-/g, '.'),
    observed_at: observedAt,
    picks_updated_at: picksUpdatedAt,
    deck: issueDef.deck,
    intro: issueDef.intro,
    stats: {
      total_works: works.length,
      pc_works: pcCount,
      mobile_works: mobileCount,
      pending_works: pendingCount,
      authors: authorCounts.size,
      total_views: totalViews,
      excluded_noise: excluded.length,
      excluded_low_views: excludedLowViews,
      skipped_invalid: skipped.length,
    },
    top_authors: topAuthors,
    pick_extras: rankWorks(extras).map(w => ({ ...toCard(w), rank: 0, summary: picks[w.bvid] })),
    works,
  }

  // 导出本期的 Excel / Markdown / episode.json
  const outDir = path.join(EXPORTS_DIR, issue.id)
  fs.mkdirSync(outDir, { recursive: true })

  const rankedPc = works.filter((w) => w.platform === '端游')
  const rankedMobile = works.filter((w) => w.platform === '手游')
  const metaRows = [
    ['项目', '说明'],
    ['期号 ID', issue.id],
    ['榜单标题', issue.title],
    ['规则版本', RULE_VERSION],
    ['口径', `${issue.basis_label}（${issue.period.label}）`],
    ['计分公式', RULE_INFO.formula],
    ['舍入与同分', `${RULE_INFO.rounding} ${RULE_INFO.tie_break}`],
    ['最近快照时间', observedAt],
    ['有效入榜数', works.length],
    ['端游数', pcCount],
    ['手游数', mobileCount],
    ['待核平台数', pendingCount],
    ['自动去噪排除数', excluded.length],
    ['最低累计播放量', minimumViews],
    ['低于播放量门槛数', excludedLowViews],
    ['异常跳过数', skipped.length],
  ]

  const xlsxPath = path.join(outDir, `B站热门EVE视频榜-${issue.id}.xlsx`)
  writeXlsx(xlsxPath, [
    { name: '总榜', rows: toSheetRows(works), widths: SHEET_WIDTHS },
    { name: '端游榜', rows: toSheetRows(rankedPc), widths: SHEET_WIDTHS },
    { name: '手游榜', rows: toSheetRows(rankedMobile), widths: SHEET_WIDTHS },
    { name: '口径与计分说明', rows: metaRows, widths: [18, 86] },
  ])

  const fmt = (n) => (typeof n === 'number' ? n.toLocaleString('en-US') : '—')
  const mdLines = [
    `# ${issue.title}`,
    '',
    `> 期号：\`${issue.id}\` · 规则版本：\`${RULE_VERSION}\`（${issue.basis_label}）`,
    `> 收录区间：${issue.period.label} · 最近快照：${observedAt}`,
    `> 共收录 **${works.length}** 条有效作品（端游 ${pcCount} · 手游 ${mobileCount} · 待核 ${pendingCount} · 创作者 ${authorCounts.size} 位）`,
    '',
    '## 总榜',
    '',
    '| 名次 | 综合得分 | 平台 | 服区 | 类型 | 标题 | UP主 | 发布日期 | 播放 | 评论 | 弹幕 | 收藏 | 投币 | 点赞 | 链接 |',
    '| --- | ---: | --- | --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |',
    ...works.map(
      (w) =>
        `| ${w.rank} | ${fmt(w.score)} | ${w.platform} | ${w.server || '—'} | ${w.category} | ${w.title.replace(/\|/g, '\\|')} | ${w.author.replace(/\|/g, '\\|')} | ${w.published_date} | ${fmt(w.metrics.view)} | ${fmt(w.metrics.reply)} | ${fmt(w.metrics.danmaku)} | ${fmt(w.metrics.favorite)} | ${fmt(w.metrics.coin)} | ${fmt(w.metrics.like)} | [${w.bvid}](${w.source_url}) |`,
    ),
    '',
  ]
  const mdPath = path.join(outDir, `B站热门EVE视频榜-${issue.id}.md`)
  fs.writeFileSync(mdPath, mdLines.join('\n'), 'utf8')

  const epPath = path.join(outDir, 'episode.json')
  fs.writeFileSync(epPath, JSON.stringify(buildWeeklyProductionEpisode(issue, siteConfig, 25), null, 2), 'utf8')

  return { issue, xlsxPath, mdPath, epPath }
}

export function buildAll() {
  const siteConfig = readJson(path.join(DATA_DIR, 'site-config.json'))
  const editorial = readJson(path.join(DATA_DIR, 'editorial.json'))
  const issueFiles = fs
    .readdirSync(ISSUES_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort()

  if (issueFiles.length === 0) {
    throw new Error('data/issues/ 中没有任何期号配置文件')
  }

  const results = issueFiles.map((file) => processIssue(readJson(path.join(ISSUES_DIR, file)), editorial, siteConfig))
  const issues = results
    .map((r) => r.issue)
    .sort((a, b) => (b.published_at || '').localeCompare(a.published_at || '') || b.id.localeCompare(a.id))

  fs.mkdirSync(path.dirname(GENERATED_OUT), { recursive: true })
  const payload = {
    schema: 'eve-video-ranking/site-data-v1',
    built_at: beijingIso(),
    site: siteConfig,
    rule: RULE_INFO,
    issues,
  }
  fs.writeFileSync(GENERATED_OUT, JSON.stringify(payload, null, 2), 'utf8')

  console.log(`构建完成：共处理 ${issues.length} 期榜单`)
  for (const r of results) {
    const s = r.issue.stats
    console.log(
      `  - [${r.issue.id}] ${r.issue.title}：入榜 ${s.total_works} 条（端游 ${s.pc_works} / 手游 ${s.mobile_works} / 待核 ${s.pending_works}），去噪 ${s.excluded_noise} 条，低于播放量门槛 ${s.excluded_low_views} 条`,
    )
    console.log(`    Excel: ${path.relative(ROOT, r.xlsxPath)}`)
    console.log(`    MD:    ${path.relative(ROOT, r.mdPath)}`)
    console.log(`    EP:    ${path.relative(ROOT, r.epPath)}`)
  }
  console.log(`  站点数据：${path.relative(ROOT, GENERATED_OUT)}`)
  return payload
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  buildAll()
}

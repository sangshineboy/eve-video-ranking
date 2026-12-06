import QRCode from 'qrcode'
import type { RankedWork, RankingIssue, SiteConfig, ThemeMode } from '../types/ranking'
import { formatCompact, formatDuration, formatNumber, hashString, sectorCodeFromBvid } from './format'

export interface CardPalette {
  bg: string
  panel: string
  panelAlt: string
  heroBg: string
  border: string
  accent: string
  amber: string
  text: string
  muted: string
  gridLine: string
  dot: string
}

const DARK_PALETTE: CardPalette = {
  bg: '#060b16',
  panel: '#0c1527',
  panelAlt: '#101d35',
  heroBg: '#091428',
  border: '#254463',
  accent: '#38bdf8',
  amber: '#f59e0b',
  text: '#f1f5f9',
  muted: '#94a3b8',
  gridLine: 'rgba(56, 189, 248, 0.08)',
  dot: 'rgba(56, 189, 248, 0.14)',
}

const LIGHT_PALETTE: CardPalette = {
  bg: '#eef3f9',
  panel: '#ffffff',
  panelAlt: '#f6f9fd',
  heroBg: '#e1eef8',
  border: '#1e3a5f',
  accent: '#0284c7',
  amber: '#d97706',
  text: '#0f172a',
  muted: '#475569',
  gridLine: 'rgba(2, 132, 199, 0.1)',
  dot: 'rgba(15, 23, 42, 0.14)',
}

const FONT_SANS = '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", system-ui, sans-serif'
const FONT_MONO = '"JetBrains Mono", "Cascadia Code", Consolas, monospace'

export interface RenderCommonOptions {
  site: SiteConfig
  issue: RankingIssue
  theme: ThemeMode
  hostImageSrc: string
  qrEnabled?: boolean
  qrUrl?: string
}

export interface WeChatCoverBundle {
  masterDataUrl: string
  landscapeDataUrl: string
  squareDataUrl: string
}

function getPalette(theme: ThemeMode): CardPalette {
  return theme === 'dark' ? DARK_PALETTE : LIGHT_PALETTE
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null)
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

async function createQrCanvas(url: string, size: number): Promise<HTMLCanvasElement | null> {
  if (!url) return null
  try {
    const canvas = document.createElement('canvas')
    await QRCode.toCanvas(canvas, url, {
      width: size,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark: '#0f172a', light: '#ffffff' },
    })
    return canvas
  } catch {
    return null
  }
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const lines: string[] = []
  let current = ''
  for (const ch of text) {
    if (ch === '\n') {
      lines.push(current)
      current = ''
      continue
    }
    if (ctx.measureText(current + ch).width > maxWidth) {
      lines.push(current)
      current = ch
    } else {
      current += ch
    }
  }
  if (current) lines.push(current)
  if (lines.length > maxLines) {
    const trimmed = lines.slice(0, maxLines)
    let last = trimmed[maxLines - 1]
    while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
      last = last.slice(0, -1)
    }
    trimmed[maxLines - 1] = `${last}…`
    return trimmed
  }
  return lines
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number,
): number {
  const lines = wrapText(ctx, text, maxWidth, maxLines)
  lines.forEach((line, idx) => {
    ctx.fillText(line, x, y + idx * lineHeight)
  })
  return y + lines.length * lineHeight
}

function drawTacticalBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  p: CardPalette,
) {
  ctx.fillStyle = p.bg
  ctx.fillRect(0, 0, width, height)

  // Subtle tactical dot grid
  ctx.fillStyle = p.dot
  for (let y = 16; y < height; y += 24) {
    for (let x = 16; x < width; x += 24) {
      ctx.fillRect(x, y, 1.5, 1.5)
    }
  }

  // Outer HUD border + corner accents
  ctx.strokeStyle = p.border
  ctx.lineWidth = 2.5
  ctx.strokeRect(24, 24, width - 48, height - 48)

  ctx.strokeStyle = p.accent
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(24, 56)
  ctx.lineTo(24, 24)
  ctx.lineTo(56, 24)
  ctx.moveTo(width - 56, 24)
  ctx.lineTo(width - 24, 24)
  ctx.lineTo(width - 24, 56)
  ctx.stroke()

  ctx.strokeStyle = p.amber
  ctx.beginPath()
  ctx.moveTo(24, height - 56)
  ctx.lineTo(24, height - 24)
  ctx.lineTo(56, height - 24)
  ctx.moveTo(width - 56, height - 24)
  ctx.lineTo(width - 24, height - 24)
  ctx.lineTo(width - 24, height - 56)
  ctx.stroke()
}

function drawHeaderBar(
  ctx: CanvasRenderingContext2D,
  width: number,
  site: SiteConfig,
  issue: RankingIssue,
  p: CardPalette,
) {
  // Brand Stamp
  ctx.fillStyle = '#0c1c34'
  ctx.fillRect(48, 46, 72, 56)
  ctx.strokeStyle = p.accent
  ctx.lineWidth = 2
  ctx.strokeRect(48, 46, 72, 56)
  ctx.fillStyle = '#38bdf8'
  ctx.font = `800 26px ${FONT_MONO}`
  ctx.textBaseline = 'middle'
  ctx.fillText('EVE', 57, 75)

  // Site Title
  ctx.textBaseline = 'top'
  ctx.fillStyle = p.text
  ctx.font = `700 32px ${FONT_SANS}`
  ctx.fillText(site.site_name, 136, 46)

  ctx.fillStyle = p.accent
  ctx.font = `600 13px ${FONT_MONO}`
  ctx.fillText(`${site.site_en}  //  ${site.producer}`, 138, 86)

  // Issue Tag Right
  ctx.textAlign = 'right'
  ctx.fillStyle = p.amber
  ctx.font = `700 24px ${FONT_MONO}`
  ctx.fillText(`ISSUE #${issue.number}`, width - 48, 50)
  ctx.fillStyle = p.muted
  ctx.font = `500 15px ${FONT_MONO}`
  ctx.fillText(issue.date, width - 48, 82)
  ctx.textAlign = 'left'

  // Divider
  ctx.strokeStyle = p.border
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(48, 122)
  ctx.lineTo(width - 48, 122)
  ctx.stroke()
}

function drawTacticalPlate(
  ctx: CanvasRenderingContext2D,
  work: RankedWork,
  x: number,
  y: number,
  w: number,
  h: number,
  detailed = false,
) {
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()

  const seed = hashString(work.bvid)
  const sector = sectorCodeFromBvid(work.bvid)
  const isMobile = work.platform === '手游'
  const primary = isMobile ? '#f59e0b' : '#38bdf8'
  const secondary = isMobile ? '#38bdf8' : '#f59e0b'

  // Deep Space Background
  ctx.fillStyle = '#070e1d'
  ctx.fillRect(x, y, w, h)

  const gx = x + w * (0.68 + ((seed % 15) / 100))
  const gy = y + h * (0.35 + (((seed >>> 4) % 25) / 100))
  const grad = ctx.createRadialGradient(gx, gy, 8, gx, gy, w * 0.65)
  grad.addColorStop(0, isMobile ? 'rgba(245, 158, 11, 0.30)' : 'rgba(56, 189, 248, 0.30)')
  grad.addColorStop(0.6, 'rgba(15, 23, 42, 0.08)')
  grad.addColorStop(1, 'rgba(5, 10, 20, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(x, y, w, h)

  // Grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.1)'
  ctx.lineWidth = 1
  const step = detailed ? 64 : 32
  for (let px = x + step; px < x + w; px += step) {
    ctx.beginPath()
    ctx.moveTo(px, y)
    ctx.lineTo(px, y + h)
    ctx.stroke()
  }
  for (let py = y + step; py < y + h; py += step) {
    ctx.beginPath()
    ctx.moveTo(x, py)
    ctx.lineTo(x + w, py)
    ctx.stroke()
  }

  // Orbital Target Rings
  ctx.strokeStyle = `${primary}66`
  ctx.lineWidth = detailed ? 2 : 1.2
  ctx.setLineDash([8, 6])
  ctx.beginPath()
  ctx.arc(gx, gy, h * 0.36, 0, Math.PI * 2)
  ctx.stroke()
  ctx.setLineDash([])

  ctx.strokeStyle = `${secondary}77`
  ctx.beginPath()
  ctx.arc(gx, gy, h * 0.2, 0, Math.PI * 2)
  ctx.stroke()

  // Stars
  for (let i = 0; i < (detailed ? 22 : 8); i++) {
    const sx = x + 12 + ((seed + i * 97) % Math.max(10, w - 24))
    const sy = y + 12 + (((seed >>> (i % 8)) + i * 53) % Math.max(10, h - 24))
    ctx.fillStyle = i % 2 === 0 ? 'rgba(186, 230, 253, 0.65)' : 'rgba(253, 230, 138, 0.65)'
    ctx.fillRect(sx, sy, detailed ? 2.5 : 1.5, detailed ? 2.5 : 1.5)
  }

  // Overlay Labels
  ctx.textBaseline = 'top'
  const pad = detailed ? 32 : 10
  ctx.fillStyle = 'rgba(6, 11, 22, 0.85)'
  ctx.fillRect(x + pad, y + pad, detailed ? 196 : 86, detailed ? 34 : 20)
  ctx.strokeStyle = primary
  ctx.lineWidth = 1.5
  ctx.strokeRect(x + pad, y + pad, detailed ? 196 : 86, detailed ? 34 : 20)
  ctx.fillStyle = primary
  ctx.font = `700 ${detailed ? 16 : 10}px ${FONT_MONO}`
  ctx.fillText(`${work.platform} · ${work.category}`, x + pad + (detailed ? 12 : 6), y + pad + (detailed ? 9 : 5))

  if (detailed) {
    ctx.textAlign = 'right'
    ctx.fillStyle = '#94a3b8'
    ctx.font = `600 18px ${FONT_MONO}`
    ctx.fillText(`SECTOR ${sector} // ${work.bvid}`, x + w - pad, y + pad + 6)
    ctx.textAlign = 'left'

    // Large Centered Telemetry Title
    ctx.fillStyle = '#f8fafc'
    ctx.font = `700 42px ${FONT_SANS}`
    drawWrappedText(ctx, work.short_title, x + pad, y + h * 0.34, w - pad * 2.5, 58, 2)

    ctx.fillStyle = '#7dd3fc'
    ctx.font = `600 22px ${FONT_MONO}`
    ctx.fillText(`UP主 // ${work.author}    投稿 // ${work.published_date}`, x + pad, y + h - 82)

    if (work.duration > 0) {
      ctx.textAlign = 'right'
      ctx.fillStyle = '#fbbf24'
      ctx.font = `700 24px ${FONT_MONO}`
      ctx.fillText(`DURATION ${formatDuration(work.duration)}`, x + w - pad, y + h - 82)
      ctx.textAlign = 'left'
    }
  } else {
    ctx.fillStyle = '#e2e8f0'
    ctx.font = `700 13px ${FONT_SANS}`
    drawWrappedText(ctx, work.short_title, x + pad, y + h * 0.42, w - pad * 2, 18, 2)
    ctx.fillStyle = '#7dd3fc'
    ctx.font = `600 10px ${FONT_MONO}`
    ctx.fillText(sector, x + pad, y + h - 18)
  }

  ctx.restore()
  ctx.strokeStyle = primary
  ctx.lineWidth = detailed ? 2 : 1.5
  ctx.strokeRect(x, y, w, h)
}

async function drawFooterBar(
  ctx: CanvasRenderingContext2D,
  width: number,
  y: number,
  site: SiteConfig,
  p: CardPalette,
  qrEnabled: boolean,
  qrUrl: string,
) {
  ctx.strokeStyle = p.border
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(48, y)
  ctx.lineTo(width - 48, y)
  ctx.stroke()

  ctx.textBaseline = 'top'
  ctx.fillStyle = p.accent
  ctx.font = `700 26px ${FONT_SANS}`
  ctx.fillText(site.tagline, 54, y + 22)

  ctx.fillStyle = p.text
  ctx.font = `600 18px ${FONT_MONO}`
  const displayUrl = site.site_url || site.main_url || `${site.site_name} · ${site.producer}`
  ctx.fillText(displayUrl, 54, y + 66)

  ctx.fillStyle = p.muted
  ctx.font = `400 15px ${FONT_SANS}`
  const footerNote = `出品：${site.producer} · 规则：周刊 #852 综合公式 · 作品版权归原作者所有${qrEnabled && qrUrl ? ' · 扫码查看详情' : ''}`
  ctx.fillText(footerNote, 54, y + 104)

  if (qrEnabled && qrUrl) {
    const qrCanvas = await createQrCanvas(qrUrl, 148)
    if (qrCanvas) {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(width - 204, y + 14, 156, 156)
      ctx.strokeStyle = p.accent
      ctx.lineWidth = 2
      ctx.strokeRect(width - 204, y + 14, 156, 156)
      ctx.drawImage(qrCanvas, width - 200, y + 18, 148, 148)
    }
  }
}

/** 1. 导出整期榜单长图（1200px 宽 PNG） */
export async function renderIssueLongChart(
  options: RenderCommonOptions & {
    works: RankedWork[]
    subtitleLabel?: string
  },
): Promise<string> {
  const { site, issue, theme, hostImageSrc, works, subtitleLabel, qrEnabled = false, qrUrl = '' } = options
  const p = getPalette(theme)
  const width = 1200
  const rowHeight = 132
  const rowGap = 12
  const heroBottom = 528
  const listTop = 590
  const footerY = listTop + works.length * (rowHeight + rowGap) + 20
  const height = footerY + 196

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!

  drawTacticalBackground(ctx, width, height, p)
  drawHeaderBar(ctx, width, site, issue, p)

  // Hero Box
  ctx.fillStyle = p.heroBg
  ctx.fillRect(48, 146, width - 96, heroBottom - 146)
  ctx.strokeStyle = p.border
  ctx.lineWidth = 2
  ctx.strokeRect(48, 146, width - 96, heroBottom - 146)

  // Grid inside hero
  ctx.strokeStyle = p.gridLine
  ctx.lineWidth = 1
  for (let gx = 76; gx < width - 48; gx += 32) {
    ctx.beginPath()
    ctx.moveTo(gx, 147)
    ctx.lineTo(gx, heroBottom - 1)
    ctx.stroke()
  }
  for (let gy = 178; gy < heroBottom; gy += 32) {
    ctx.beginPath()
    ctx.moveTo(49, gy)
    ctx.lineTo(width - 49, gy)
    ctx.stroke()
  }

  // Label Chip
  const chipText = subtitleLabel || issue.label
  ctx.font = `700 20px ${FONT_SANS}`
  const chipW = Math.min(420, ctx.measureText(chipText).width + 32)
  ctx.fillStyle = p.amber
  ctx.fillRect(78, 178, chipW, 38)
  ctx.fillStyle = '#070b14'
  ctx.textBaseline = 'middle'
  ctx.fillText(chipText, 94, 197)

  // Big Stacked Headline
  ctx.textBaseline = 'top'
  ctx.fillStyle = p.text
  ctx.font = `800 66px ${FONT_SANS}`
  ctx.fillText('新伊甸', 78, 236)
  ctx.fillStyle = p.accent
  ctx.fillText('视频排行榜', 78, 314)

  ctx.fillStyle = p.muted
  ctx.font = `600 23px ${FONT_SANS}`
  ctx.fillText(
    `展示 Top ${works.length}（本期共 ${issue.stats.total_works} 部 · ${issue.stats.authors} 位创作者）`,
    78,
    404,
  )
  ctx.fillStyle = p.amber
  ctx.font = `600 18px ${FONT_MONO}`
  ctx.fillText(`TOTAL VIEWS: ${formatCompact(issue.stats.total_views)}  //  ${issue.basis_label}`, 78, 452)

  // Host Image on Right of Hero
  const hostImg = await loadImage(hostImageSrc)
  if (hostImg) {
    const boxW = 360
    const boxH = 360
    const scale = Math.min(boxW / hostImg.width, boxH / hostImg.height)
    const dw = hostImg.width * scale
    const dh = hostImg.height * scale
    ctx.drawImage(hostImg, width - 78 - boxW + (boxW - dw) / 2, heroBottom - dh - 6, dw, dh)
  }

  // Period Strip
  ctx.fillStyle = p.accent
  ctx.font = `600 18px ${FONT_MONO}`
  ctx.fillText(`${issue.period.label}   |   规则：${issue.basis_label} (#852)`, 52, 548)

  // Work Rows
  let y = listTop
  for (const w of works) {
    ctx.fillStyle = p.panel
    ctx.fillRect(48, y, width - 96, rowHeight)
    ctx.strokeStyle = w.rank <= 3 ? p.amber : p.border
    ctx.lineWidth = w.rank <= 3 ? 2 : 1.5
    ctx.strokeRect(48, y, width - 96, rowHeight)

    // Rank Number
    ctx.fillStyle = w.rank === 1 ? '#f59e0b' : w.rank === 2 ? '#38bdf8' : w.rank === 3 ? '#fb923c' : p.accent
    ctx.font = `800 38px ${FONT_MONO}`
    ctx.textBaseline = 'middle'
    ctx.fillText(String(w.rank).padStart(2, '0'), 66, y + rowHeight / 2)

    // Mini Tactical Plate
    drawTacticalPlate(ctx, w, 134, y + 12, 192, 108, false)

    // Title & Meta
    ctx.textBaseline = 'top'
    ctx.fillStyle = p.text
    ctx.font = `700 23px ${FONT_SANS}`
    drawWrappedText(ctx, w.title, 346, y + 16, 560, 32, 2)

    ctx.fillStyle = p.muted
    ctx.font = `500 16px ${FONT_SANS}`
    ctx.fillText(
      `UP主 / ${w.author}   ·   ${w.platform}   ·   ${w.category}   ·   播放 ${formatCompact(w.metrics.view)}`,
      346,
      y + 92,
    )

    // Score on Right
    ctx.textAlign = 'right'
    ctx.fillStyle = w.rank <= 3 ? p.amber : p.text
    ctx.font = `800 28px ${FONT_MONO}`
    ctx.fillText(formatNumber(w.score), width - 70, y + 36)
    ctx.fillStyle = p.muted
    ctx.font = `500 14px ${FONT_SANS}`
    ctx.fillText('综合得分', width - 70, y + 76)
    ctx.textAlign = 'left'

    y += rowHeight + rowGap
  }

  await drawFooterBar(ctx, width, footerY, site, p, qrEnabled, qrUrl)
  return canvas.toDataURL('image/png')
}

/** 2. 导出单条作品分享卡（1200 × 1490 PNG，严格对标 weekly-production 尺寸） */
export async function renderWorkShareCard(
  options: RenderCommonOptions & {
    work: RankedWork
  },
): Promise<string> {
  const { site, issue, theme, work, qrEnabled = false, qrUrl = '' } = options
  const p = getPalette(theme)
  const width = 1200
  const height = 1490

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!

  drawTacticalBackground(ctx, width, height, p)
  drawHeaderBar(ctx, width, site, issue, p)

  // Issue Banner Strip
  ctx.fillStyle = p.panelAlt
  ctx.fillRect(48, 146, width - 96, 54)
  ctx.strokeStyle = p.border
  ctx.lineWidth = 1.5
  ctx.strokeRect(48, 146, width - 96, 54)
  ctx.fillStyle = p.accent
  ctx.font = `600 20px ${FONT_SANS}`
  ctx.textBaseline = 'middle'
  ctx.fillText(`${issue.label}  /  ${issue.basis_label}  /  ${work.platform} · ${work.category}`, 68, 173)

  // Rank Box Top Right
  ctx.fillStyle = work.rank <= 3 ? p.amber : p.accent
  ctx.fillRect(996, 220, 156, 122)
  ctx.fillStyle = '#070b14'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  ctx.font = `800 54px ${FONT_MONO}`
  ctx.fillText(String(work.rank).padStart(2, '0'), 1074, 234)
  ctx.font = `700 18px ${FONT_SANS}`
  ctx.fillText('本期名次', 1074, 304)
  ctx.textAlign = 'left'

  // Video Title & Author
  ctx.fillStyle = p.text
  ctx.font = `800 34px ${FONT_SANS}`
  drawWrappedText(ctx, work.title, 54, 222, 916, 48, 2)

  ctx.fillStyle = p.muted
  ctx.font = `600 21px ${FONT_SANS}`
  ctx.fillText(`UP主 / ${work.author}    ·    ${work.bvid}    ·    投稿 ${work.published_date}`, 54, 336)

  // Main 16:9 Visual Showcase (1104 × 621)
  const localCover = work.cover_local ? await loadImage(work.cover_local) : null
  if (localCover) {
    ctx.drawImage(localCover, 48, 392, 1104, 621)
    ctx.strokeStyle = p.accent
    ctx.lineWidth = 2
    ctx.strokeRect(48, 392, 1104, 621)
  } else {
    drawTacticalPlate(ctx, work, 48, 392, 1104, 621, true)
  }

  // Score & Metrics Row
  ctx.fillStyle = p.accent
  ctx.font = `600 18px ${FONT_SANS}`
  ctx.fillText('综合得分 (#852)', 56, 1044)
  ctx.fillStyle = work.rank <= 3 ? p.amber : p.text
  ctx.font = `800 56px ${FONT_MONO}`
  ctx.fillText(formatNumber(work.score), 54, 1076)

  const metricCols: Array<[string, number]> = [
    ['播放', work.metrics.view],
    ['投币', work.metrics.coin],
    ['收藏', work.metrics.favorite],
    ['点赞', work.metrics.like],
  ]
  metricCols.forEach(([label, val], idx) => {
    const mx = 488 + idx * 168
    ctx.fillStyle = p.muted
    ctx.font = `500 18px ${FONT_SANS}`
    ctx.fillText(label, mx, 1056)
    ctx.fillStyle = p.text
    ctx.font = `700 26px ${FONT_MONO}`
    ctx.fillText(formatCompact(val), mx, 1094)
  })

  // Formula Telemetry Strip
  ctx.fillStyle = p.panelAlt
  ctx.fillRect(48, 1156, width - 96, 38)
  ctx.strokeStyle = p.border
  ctx.lineWidth = 1
  ctx.strokeRect(48, 1156, width - 96, 38)
  ctx.fillStyle = p.muted
  ctx.font = `500 15px ${FONT_MONO}`
  ctx.textBaseline = 'middle'
  ctx.fillText(
    `COEFFS: P=${work.breakdown.P.toFixed(3)} · A=${work.breakdown.A.toFixed(4)} · B=${work.breakdown.B.toFixed(2)} · C=${work.breakdown.C.toFixed(2)} · D=${work.breakdown.D.toFixed(3)} · 评论 ${formatNumber(work.metrics.reply)} · 弹幕 ${formatNumber(work.metrics.danmaku)}`,
    64,
    1175,
  )

  // Public Summary
  ctx.textBaseline = 'top'
  ctx.fillStyle = p.text
  ctx.font = `500 22px ${FONT_SANS}`
  drawWrappedText(ctx, work.summary, 54, 1212, 1090, 34, 2)

  await drawFooterBar(ctx, width, 1296, site, p, qrEnabled, qrUrl)
  return canvas.toDataURL('image/png')
}

/**
 * 3. 微信公众号单张母版封面生成器（完全遵循 weekly-production v1.2.1 双裁切规范）
 *    - 母版：2538 × 1080 JPEG（2.35:1 唯一上传文件）
 *    - 中心安全区：(729, 0, 1080, 1080) 完整容纳刊名、期号、标语与主持形象
 *    - 2.35:1 预览 (1410 × 600 PNG) 与 1:1 预览 (1080 × 1080 PNG) 直接从编码后的母版裁切/缩放生成
 */
export async function renderWeChatCovers(
  options: RenderCommonOptions & {
    customTitleTop?: string
    customTitleBottom?: string
    customTagline?: string
  },
): Promise<WeChatCoverBundle> {
  const {
    site,
    issue,
    theme,
    hostImageSrc,
    customTitleTop = '新伊甸',
    customTitleBottom = '视频榜',
    customTagline = '星海留影，\n传奇上榜。',
  } = options
  const p = getPalette(theme)
  const width = 2538
  const height = 1080
  const centerLeft = 729 // (2538 - 1080) / 2

  const master = document.createElement('canvas')
  master.width = width
  master.height = height
  const ctx = master.getContext('2d')!

  drawTacticalBackground(ctx, width, height, p)

  // Inner Tactical Canvas Area
  const left = 42
  const top = 128
  const right = width - 42
  const bottom = height - 76
  ctx.fillStyle = p.heroBg
  ctx.fillRect(left, top, right - left, bottom - top)
  ctx.strokeStyle = p.border
  ctx.lineWidth = 3
  ctx.strokeRect(left, top, right - left, bottom - top)

  // Grid inside main panel
  ctx.strokeStyle = p.gridLine
  ctx.lineWidth = 1.2
  for (let x = left + 36; x < right; x += 36) {
    ctx.beginPath()
    ctx.moveTo(x, top + 2)
    ctx.lineTo(x, bottom - 2)
    ctx.stroke()
  }
  for (let y = top + 36; y < bottom; y += 36) {
    ctx.beginPath()
    ctx.moveTo(left + 2, y)
    ctx.lineTo(right - 2, y)
    ctx.stroke()
  }

  /* ===== CENTRAL 1080×1080 SAFE ZONE (x: 729 .. 1809) ===== */
  // Top-left stamp inside safe square
  ctx.fillStyle = '#0c1c34'
  ctx.fillRect(centerLeft + 44, 42, 76, 60)
  ctx.strokeStyle = p.accent
  ctx.lineWidth = 2.5
  ctx.strokeRect(centerLeft + 44, 42, 76, 60)
  ctx.fillStyle = '#38bdf8'
  ctx.font = `800 28px ${FONT_MONO}`
  ctx.textBaseline = 'middle'
  ctx.fillText('EVE', centerLeft + 54, 73)

  ctx.textBaseline = 'top'
  ctx.fillStyle = p.accent
  ctx.font = `700 24px ${FONT_MONO}`
  ctx.fillText('NEW EDEN RANKING', centerLeft + 136, 44)
  ctx.fillStyle = p.muted
  ctx.font = `600 18px ${FONT_SANS}`
  ctx.fillText(`${site.producer} · 新伊甸放映室`, centerLeft + 136, 76)

  // Top-right Issue badge inside safe square
  ctx.fillStyle = p.amber
  ctx.fillRect(centerLeft + 802, 42, 234, 58)
  ctx.fillStyle = '#070b14'
  ctx.font = `800 30px ${FONT_MONO}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(`ISSUE ${issue.number}`, centerLeft + 919, 72)
  ctx.textAlign = 'left'

  // Label Pill inside safe square
  ctx.textBaseline = 'top'
  ctx.font = `700 24px ${FONT_SANS}`
  const pillW = Math.min(390, Math.max(180, ctx.measureText(issue.label).width + 36))
  ctx.fillStyle = p.accent
  ctx.fillRect(centerLeft + 68, 162, pillW, 46)
  ctx.fillStyle = '#070b14'
  ctx.fillText(issue.label, centerLeft + 86, 172)

  // Big Brand Title (with shadow)
  ctx.font = `900 118px ${FONT_SANS}`
  ctx.fillStyle = theme === 'dark' ? 'rgba(56, 189, 248, 0.25)' : 'rgba(255, 255, 255, 0.9)'
  ctx.fillText(customTitleTop, centerLeft + 73, 250)
  ctx.fillText(customTitleBottom, centerLeft + 73, 392)
  ctx.fillStyle = p.text
  ctx.fillText(customTitleTop, centerLeft + 68, 244)
  ctx.fillStyle = p.accent
  ctx.fillText(customTitleBottom, centerLeft + 68, 386)

  // Tagline
  ctx.fillStyle = p.amber
  ctx.font = `700 42px ${FONT_SANS}`
  drawWrappedText(ctx, customTagline, centerLeft + 70, 566, 440, 60, 2)

  // Core Numbers inside safe square
  ctx.fillStyle = p.text
  ctx.font = `700 30px ${FONT_MONO}`
  ctx.fillText(`${issue.stats.total_works} 部精选作品`, centerLeft + 70, 742)
  ctx.fillStyle = p.muted
  ctx.font = `600 26px ${FONT_SANS}`
  ctx.fillText(`${issue.stats.authors} 位创作者 · #852 公式`, centerLeft + 70, 796)
  ctx.fillStyle = p.accent
  ctx.font = `600 22px ${FONT_MONO}`
  ctx.fillText(`端游 ${issue.stats.pc_works}  /  手游 ${issue.stats.mobile_works}`, centerLeft + 70, 852)

  // Host Portrait on Right Half of Safe Square (x: 1218 .. 1775)
  const artX = centerLeft + 492
  const artY = 186
  const artW = 548
  const artH = bottom - artY - 6

  // Holographic backing circle behind host
  ctx.save()
  ctx.beginPath()
  ctx.rect(artX, artY, artW, artH)
  ctx.clip()
  const cx = artX + artW * 0.52
  const cy = artY + artH * 0.54
  const glow = ctx.createRadialGradient(cx, cy, 20, cx, cy, 280)
  glow.addColorStop(0, 'rgba(56, 189, 248, 0.34)')
  glow.addColorStop(0.65, 'rgba(245, 158, 11, 0.12)')
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(artX, artY, artW, artH)

  ctx.strokeStyle = p.accent
  ctx.lineWidth = 3
  ctx.setLineDash([12, 10])
  ctx.beginPath()
  ctx.arc(cx, cy, 240, 0, Math.PI * 2)
  ctx.stroke()
  ctx.setLineDash([])

  const hostImg = await loadImage(hostImageSrc)
  if (hostImg) {
    const scale = Math.min((artW - 20) / hostImg.width, (artH - 12) / hostImg.height)
    const dw = hostImg.width * scale
    const dh = hostImg.height * scale
    ctx.drawImage(hostImg, artX + (artW - dw) / 2, artY + artH - dh, dw, dh)
  }
  ctx.restore()

  // Bottom bar inside safe square
  ctx.fillStyle = p.accent
  ctx.font = `600 24px ${FONT_SANS}`
  ctx.fillText(issue.basis_label, centerLeft + 68, 1022)
  ctx.textAlign = 'right'
  ctx.fillStyle = p.muted
  ctx.font = `600 24px ${FONT_MONO}`
  ctx.fillText(issue.date, centerLeft + 1036, 1022)
  ctx.textAlign = 'left'

  /* ===== LEFT WING (0 .. 729) — Extra context for 2.35:1 landscape ===== */
  ctx.fillStyle = p.accent
  ctx.font = `700 30px ${FONT_SANS}`
  ctx.fillText(`${site.site_name} · ${site.producer}`, 86, 52)

  ctx.fillStyle = p.amber
  ctx.font = `700 40px ${FONT_SANS}`
  ctx.fillText('EVE ONLINE + 无烬星河', 86, 224)

  ctx.fillStyle = p.text
  ctx.font = `800 58px ${FONT_SANS}`
  drawWrappedText(ctx, '每一份星海创作，\n都值得被看见。', 86, 354, 560, 82, 2)

  ctx.fillStyle = p.muted
  ctx.font = `600 25px ${FONT_SANS}`
  ctx.fillText('会战史话 / 整活名场面 / 高燃语音 / 科普摄影', 86, 608)

  ctx.fillStyle = p.accent
  ctx.font = `600 24px ${FONT_MONO}`
  ctx.fillText(`TOTAL VIEWS // ${formatCompact(issue.stats.total_views)}`, 86, 682)

  ctx.fillStyle = p.muted
  ctx.font = `500 22px ${FONT_MONO}`
  ctx.fillText(issue.period.label, 52, 1022)

  /* ===== RIGHT WING (1809 .. 2538) — Extra stats for 2.35:1 landscape ===== */
  ctx.fillStyle = p.accent
  ctx.font = `700 40px ${FONT_SANS}`
  ctx.fillText('本期收录片单', 1916, 224)

  ctx.fillStyle = p.amber
  ctx.font = `900 210px ${FONT_MONO}`
  ctx.fillText(String(issue.stats.total_works), 1906, 316)

  ctx.fillStyle = p.text
  ctx.font = `700 50px ${FONT_SANS}`
  ctx.fillText('部高热作品', 1916, 588)

  ctx.fillStyle = p.muted
  ctx.font = `600 34px ${FONT_SANS}`
  ctx.fillText(`${issue.stats.authors} 位创作者`, 1916, 686)

  ctx.fillStyle = p.accent
  ctx.font = `600 24px ${FONT_MONO}`
  ctx.fillText('原作直链 · 指标透明 · #852 公式', 1916, 780)

  // Tactical Star Reticles in Wings
  for (const [sx, sy] of [
    [590, 815],
    [2345, 365],
  ]) {
    ctx.strokeStyle = p.amber
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(sx - 24, sy)
    ctx.lineTo(sx + 24, sy)
    ctx.moveTo(sx, sy - 24)
    ctx.lineTo(sx, sy + 24)
    ctx.stroke()
    ctx.strokeStyle = p.accent
    ctx.lineWidth = 2.5
    ctx.strokeRect(sx - 12, sy - 12, 24, 24)
  }

  // Encode Master JPEG first, then derive both previews from the exact encoded master pixels!
  const masterDataUrl = master.toDataURL('image/jpeg', 0.95)
  const encodedMaster = await loadImage(masterDataUrl)

  // Landscape Preview (1410 × 600 PNG)
  const landCanvas = document.createElement('canvas')
  landCanvas.width = 1410
  landCanvas.height = 600
  const lctx = landCanvas.getContext('2d')!
  if (encodedMaster) lctx.drawImage(encodedMaster, 0, 0, 1410, 600)

  // Square Preview (1080 × 1080 PNG, exact crop x=729..1809)
  const sqCanvas = document.createElement('canvas')
  sqCanvas.width = 1080
  sqCanvas.height = 1080
  const sctx = sqCanvas.getContext('2d')!
  if (encodedMaster) sctx.drawImage(encodedMaster, centerLeft, 0, 1080, 1080, 0, 0, 1080, 1080)

  return {
    masterDataUrl,
    landscapeDataUrl: landCanvas.toDataURL('image/png'),
    squareDataUrl: sqCanvas.toDataURL('image/png'),
  }
}

export function triggerDownload(dataUrl: string, filename: string) {
  const link = document.createElement('a')
  link.href = dataUrl
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
}

export async function copyDataUrlToClipboard(dataUrl: string): Promise<boolean> {
  try {
    const res = await fetch(dataUrl)
    const blob = await res.blob()
    await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })])
    return true
  } catch {
    return false
  }
}

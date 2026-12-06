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
  qrEnabled?: boolean
  qrUrl?: string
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

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
) {
  const sw = img.naturalWidth || img.width
  const sh = img.naturalHeight || img.height
  if (!sw || !sh) return
  const srcRatio = sw / sh
  const dstRatio = dw / dh
  let sx = 0
  let sy = 0
  let cw = sw
  let ch = sh
  if (srcRatio > dstRatio) {
    cw = sh * dstRatio
    sx = (sw - cw) / 2
  } else if (srcRatio < dstRatio) {
    ch = sw / dstRatio
    sy = (sh - ch) / 2
  }
  ctx.drawImage(img, sx, sy, cw, ch, dx, dy, dw, dh)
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
  ctx.fillText(site.site_en, 138, 86)

  // Archive Tag Right
  ctx.textAlign = 'right'
  ctx.fillStyle = p.amber
  ctx.font = `700 22px ${FONT_MONO}`
  ctx.fillText('ALL-TIME ARCHIVE', width - 48, 50)
  ctx.fillStyle = p.muted
  ctx.font = `500 15px ${FONT_MONO}`
  ctx.fillText(`SNAPSHOT ${issue.date}`, width - 48, 82)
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
  const displayUrl = site.site_url || site.site_name
  ctx.fillText(displayUrl, 54, y + 66)

  ctx.fillStyle = p.muted
  ctx.font = `400 15px ${FONT_SANS}`
  const footerNote = `${site.site_name} · 规则：周刊 #852 综合公式 · 作品版权归原作者所有${qrEnabled && qrUrl ? ' · 扫码查看详情' : ''}`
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

/** 1. 导出历史榜单长图（1200px 宽 PNG） */
export async function renderIssueLongChart(
  options: RenderCommonOptions & {
    works: RankedWork[]
    subtitleLabel?: string
  },
): Promise<string> {
  const { site, issue, theme, works, subtitleLabel, qrEnabled = false, qrUrl = '' } = options
  const p = getPalette(theme)
  const width = 1200
  const rowHeight = 132
  const rowGap = 12
  const heroBottom = 468
  const listTop = 530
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
  const chipW = Math.min(440, ctx.measureText(chipText).width + 32)
  ctx.fillStyle = p.amber
  ctx.fillRect(78, 178, chipW, 38)
  ctx.fillStyle = '#070b14'
  ctx.textBaseline = 'middle'
  ctx.fillText(chipText, 94, 197)

  // Big Headline
  ctx.textBaseline = 'top'
  ctx.fillStyle = p.text
  ctx.font = `800 58px ${FONT_SANS}`
  ctx.fillText('新伊甸', 78, 238)
  ctx.fillStyle = p.accent
  ctx.fillText('历史视频排行榜', 274, 238)

  ctx.fillStyle = p.muted
  ctx.font = `600 22px ${FONT_SANS}`
  ctx.fillText(
    `展示 Top ${works.length}（全榜共 ${issue.stats.total_works} 部 · 端游 ${issue.stats.pc_works} / 手游 ${issue.stats.mobile_works} · ${issue.stats.authors} 位创作者）`,
    78,
    330,
  )
  ctx.fillStyle = p.amber
  ctx.font = `600 18px ${FONT_MONO}`
  ctx.fillText(`TOTAL VIEWS: ${formatCompact(issue.stats.total_views)}  //  ${issue.basis_label}`, 78, 384)

  // Period Strip
  ctx.fillStyle = p.accent
  ctx.font = `600 18px ${FONT_MONO}`
  ctx.fillText(`${issue.period.label}   |   规则：${issue.basis_label} (#852)`, 52, 488)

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

    // Mini Cover or Tactical Plate
    const rowCover = w.cover_local ? await loadImage(w.cover_local) : null
    if (rowCover) {
      drawImageCover(ctx, rowCover, 134, y + 12, 192, 108)
      ctx.strokeStyle = p.border
      ctx.lineWidth = 1.5
      ctx.strokeRect(134, y + 12, 192, 108)
    } else {
      drawTacticalPlate(ctx, w, 134, y + 12, 192, 108, false)
    }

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
  ctx.fillText('总榜名次', 1074, 304)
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
    drawImageCover(ctx, localCover, 48, 392, 1104, 621)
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

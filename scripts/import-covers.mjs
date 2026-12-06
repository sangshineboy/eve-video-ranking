/**
 * B 站视频封面清单导出 & 唧唧 (JiJiDown) 下载封面自动归档脚本
 *
 * 用法：
 *   1) 仅生成/刷新待补封面清单：
 *      node scripts/import-covers.mjs
 *
 *   2) 从唧唧下载目录自动匹配并归档到 public/assets/covers/<bvid>.<ext>（不删除原文件）：
 *      node scripts/import-covers.mjs --from "D:\Downloads\JiJiDown"
 *
 *   3) 仅预览匹配结果、不实际复制：
 *      node scripts/import-covers.mjs --from "D:\Downloads\JiJiDown" --dry-run
 *
 *   4) 覆盖已存在的本地封面：
 *      node scripts/import-covers.mjs --from "D:\Downloads\JiJiDown" --overwrite
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const RANKING_DATA = path.join(ROOT, 'src', 'data', 'generated', 'ranking-data.json')
const COVERS_DIR = path.join(ROOT, 'public', 'assets', 'covers')
const CHECKLIST_DIR = path.join(ROOT, 'exports', 'eve-alltime-001')
const CHECKLIST_FILE = path.join(CHECKLIST_DIR, '封面待补清单.txt')

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp'])

function normalizeText(raw) {
  return String(raw || '')
    .toLowerCase()
    .replace(/\.(jpg|jpeg|png|webp)$/i, '')
    .replace(/(?:[-_\s]*(?:封面|cover|thumb|thumbnail|高清封面))+$/gi, '')
    .replace(/[\s\-_—–·•.,!?;:'"`~@#$%^&*()+=\[\]{}()<>\\/|，。！？；：、“”‘’【】（）《》〈〉「」『』]/g, '')
}

function bigrams(str) {
  const set = new Set()
  if (str.length < 2) {
    if (str) set.add(str)
    return set
  }
  for (let i = 0; i < str.length - 1; i++) {
    set.add(str.slice(i, i + 2))
  }
  return set
}

function diceSimilarity(a, b) {
  if (!a || !b) return 0
  if (a === b) return 1
  const sa = bigrams(a)
  const sb = bigrams(b)
  let inter = 0
  for (const g of sa) {
    if (sb.has(g)) inter++
  }
  return (2 * inter) / (sa.size + sb.size)
}

function detectExistingCover(bvid) {
  if (!fs.existsSync(COVERS_DIR)) return ''
  for (const ext of IMAGE_EXTS) {
    const p = path.join(COVERS_DIR, `${bvid}${ext}`)
    if (fs.existsSync(p)) return p
  }
  return ''
}

function collectImages(dir, out = []) {
  if (!fs.existsSync(dir)) return out
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name)
    if (ent.isDirectory()) {
      collectImages(full, out)
    } else if (ent.isFile()) {
      const ext = path.extname(ent.name).toLowerCase()
      if (IMAGE_EXTS.has(ext)) {
        out.push(full)
      }
    }
  }
  return out
}

export function matchImageToWork(filePath, works) {
  const baseName = path.basename(filePath, path.extname(filePath))
  const parentName = path.basename(path.dirname(filePath))
  const combined = `${parentName} ${baseName}`

  // 1) 优先匹配文件名或父目录中的 BV 号
  const bvMatch = combined.match(/BV[0-9A-Za-z]{10}/i)
  if (bvMatch) {
    const bvLower = bvMatch[0].toLowerCase()
    const exact = works.find((w) => w.bvid.toLowerCase() === bvLower)
    if (exact) return { work: exact, method: 'bvid', score: 1 }
  }

  // 2) 按标题规范化匹配（优先文件名，其次父目录名）
  const normFile = normalizeText(baseName)
  const normParent = normalizeText(parentName)
  const candidates = [normFile, normParent].filter((s) => s.length >= 4)
  if (candidates.length === 0) return null

  const scored = works.map((w) => {
    const normTitle = normalizeText(w.title)
    let best = 0
    for (const c of candidates) {
      if (c === normTitle) {
        best = Math.max(best, 1)
      } else if (
        c.length >= 8 &&
        (normTitle.startsWith(c) || c.startsWith(normTitle) || normTitle.includes(c) || c.includes(normTitle))
      ) {
        const ratio = Math.min(c.length, normTitle.length) / Math.max(c.length, normTitle.length)
        best = Math.max(best, 0.78 + ratio * 0.2)
      } else {
        best = Math.max(best, diceSimilarity(c, normTitle))
      }
    }
    return { work: w, score: best }
  })

  scored.sort((a, b) => b.score - a.score)
  const top1 = scored[0]
  const top2 = scored[1]
  if (!top1) return null

  if (top1.score >= 0.96) {
    return { work: top1.work, method: 'title-exact', score: top1.score }
  }
  if (top1.score >= 0.72 && (!top2 || top1.score - top2.score >= 0.1)) {
    return { work: top1.work, method: 'title-fuzzy', score: top1.score }
  }

  return null
}

function writeChecklist(works) {
  fs.mkdirSync(CHECKLIST_DIR, { recursive: true })
  const covered = works.filter((w) => Boolean(detectExistingCover(w.bvid)))
  const missing = works.filter((w) => !detectExistingCover(w.bvid))

  const lines = [
    '# 新伊甸视频榜 · B 站封面待补清单',
    `# 当前进度：已归档 ${covered.length} / ${works.length}，待补 ${missing.length} 条`,
    '# 用法：复制下方任意 B 站链接或 BV 号到唧唧 (JiJiDown)，点击左上角「下载封面」保存；',
    '#       下载完一批后运行：pnpm.cmd run covers:import -- --from "<唧唧下载目录>"',
    '#       然后运行：pnpm.cmd run build 即可生效。',
    '',
  ]

  if (missing.length === 0) {
    lines.push('全部 69 条视频封面均已补齐！')
  } else {
    for (const w of missing) {
      const rank = String(w.rank).padStart(2, '0')
      lines.push(`[NO.${rank}] ${w.bvid} | ${w.title}`)
      lines.push(`        ${w.source_url}`)
    }
  }

  fs.writeFileSync(CHECKLIST_FILE, `${lines.join('\r\n')}\r\n`, 'utf8')
  return { coveredCount: covered.length, missingCount: missing.length }
}

function parseArgs(argv) {
  const args = { from: '', dryRun: false, overwrite: false }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--from' && argv[i + 1]) {
      args.from = argv[++i]
    } else if (a === '--dry-run') {
      args.dryRun = true
    } else if (a === '--overwrite') {
      args.overwrite = true
    }
  }
  return args
}

function main() {
  if (!fs.existsSync(RANKING_DATA)) {
    console.error('[错误] 未找到 src/data/generated/ranking-data.json，请先运行 pnpm.cmd run data:build')
    process.exit(1)
  }

  const dataset = JSON.parse(fs.readFileSync(RANKING_DATA, 'utf8'))
  const works = dataset.issues?.[0]?.works || []
  const args = parseArgs(process.argv.slice(2))

  if (!args.from) {
    const { coveredCount, missingCount } = writeChecklist(works)
    console.log(`封面清单已刷新：${path.relative(ROOT, CHECKLIST_FILE)}`)
    console.log(`当前进度：已归档 ${coveredCount} / ${works.length}，待补 ${missingCount} 条`)
    return
  }

  const srcDir = path.resolve(args.from)
  if (!fs.existsSync(srcDir) || !fs.statSync(srcDir).isDirectory()) {
    console.error(`[错误] 目录不存在或不可访问：${srcDir}`)
    process.exit(1)
  }

  fs.mkdirSync(COVERS_DIR, { recursive: true })
  const images = collectImages(srcDir)
  console.log(`扫描目录：${srcDir}（发现图片 ${images.length} 张）\n`)

  let imported = 0
  let skippedExisting = 0
  const unmatched = []

  for (const imgPath of images) {
    const match = matchImageToWork(imgPath, works)
    if (!match) {
      unmatched.push(imgPath)
      continue
    }

    const { work, method, score } = match
    const existing = detectExistingCover(work.bvid)
    if (existing && !args.overwrite) {
      skippedExisting++
      continue
    }

    const ext = path.extname(imgPath).toLowerCase()
    const target = path.join(COVERS_DIR, `${work.bvid}${ext}`)
    const relSrc = path.relative(srcDir, imgPath)
    const rankStr = String(work.rank).padStart(2, '0')

    if (args.dryRun) {
      console.log(`[预览] NO.${rankStr} ${work.bvid} <= ${relSrc} (${method}, ${(score * 100).toFixed(0)}%)`)
    } else {
      if (existing && existing !== target) {
        fs.unlinkSync(existing)
      }
      fs.copyFileSync(imgPath, target)
      console.log(`[归档] NO.${rankStr} ${work.bvid}${ext} <= ${relSrc} (${method}, ${(score * 100).toFixed(0)}%)`)
    }
    imported++
  }

  const { coveredCount, missingCount } = writeChecklist(works)
  console.log('\n--------------------------------------------------')
  console.log(`${args.dryRun ? '预览匹配' : '本次新归档'}：${imported} 张 | 已有跳过：${skippedExisting} 张 | 未匹配：${unmatched.length} 张`)
  console.log(`总进度：已归档 ${coveredCount} / ${works.length}，待补 ${missingCount} 条`)
  console.log(`最新待补清单：${path.relative(ROOT, CHECKLIST_FILE)}`)

  if (unmatched.length > 0) {
    console.log('\n以下图片未能自动匹配到榜单作品（可手动改名为 <BV号>.jpg 放入 public/assets/covers/）：')
    for (const u of unmatched.slice(0, 20)) {
      console.log(`  - ${path.relative(srcDir, u)}`)
    }
    if (unmatched.length > 20) {
      console.log(`  ... 其余 ${unmatched.length - 20} 张略`)
    }
  }

  if (!args.dryRun && imported > 0) {
    console.log('\n下一步：运行 pnpm.cmd run build 让新封面立即生效。')
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  main()
}

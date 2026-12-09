/**
 * 新建期号配置文件向导
 *
 * 用法示例：
 *   1) 新建周期净增量周榜：
 *      node scripts/new-issue.mjs --id eve-weekly-002 --number 002 --basis weekly_delta \
 *        --prev data/snapshots/2026-11-25-alltime.json \
 *        --curr data/snapshots/2026-12-02.json \
 *        --begin 2026-11-25T00:00:00+08:00 --end 2026-12-02T00:00:00+08:00
 *
 *   2) 新建累计特辑：
 *      node scripts/new-issue.mjs --id eve-monthly-2026-12 --number 002 --basis cumulative \
 *        --curr data/snapshots/2026-12-31.json
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const ISSUES_DIR = path.join(ROOT, 'data', 'issues')

const args = process.argv.slice(2)
const getArg = (flag, fallback = '') => {
  const idx = args.indexOf(flag)
  return idx >= 0 && args[idx + 1] ? args[idx + 1] : fallback
}

const id = getArg('--id')
if (!id || !/^[a-z0-9][a-z0-9-]{0,79}$/.test(id)) {
  console.error('请通过 --id 提供有效的小写期号，例如：--id eve-weekly-002')
  process.exit(1)
}

const number = getArg('--number', '002')
const basis = getArg('--basis', 'weekly_delta')
const curr = getArg('--curr', 'data/snapshots/2026-11-25-alltime.json')
const prev = getArg('--prev', '')
const now = new Date()
const endIso = getArg('--end', new Date(now.getTime() + 8 * 3600 * 1000).toISOString().replace('Z', '+08:00'))
const beginIso = getArg(
  '--begin',
  new Date(now.getTime() - 7 * 86400 * 1000 + 8 * 3600 * 1000).toISOString().replace('Z', '+08:00'),
)
const title = getArg(
  '--title',
  basis === 'cumulative' ? `EVE 视频榜 · 特辑 #${number}` : `新伊甸视频周榜 · 第 ${number} 期`,
)

const outPath = path.join(ISSUES_DIR, `${id}.json`)
if (fs.existsSync(outPath)) {
  console.error(`期号文件已存在：${outPath}`)
  process.exit(1)
}

const payload = {
  id,
  number,
  title,
  label: basis === 'cumulative' ? '累计特辑' : '本周主榜',
  metric_basis: basis,
  snapshot: curr,
  ...(prev ? { prev_snapshot: prev } : {}),
  period: {
    begin: beginIso,
    end: endIso,
    label: `${beginIso.slice(0, 10).replace(/-/g, '.')} — ${endIso.slice(0, 10).replace(/-/g, '.')}`,
  },
  published_at: endIso,
  deck:
    basis === 'cumulative'
      ? '收录 B 站高热 EVE 端游与手游《无烬星河》视频，按周刊 #852 综合公式透明排榜。'
      : '汇总本期 B 站 EVE 端游与手游视频周期净增量，记录新伊甸这一周的热度焦点。',
  intro: '本期榜单由EVE 视频榜自动核算生成，所有视频版权与热度荣誉归属原作者。',
}

fs.mkdirSync(ISSUES_DIR, { recursive: true })
fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), 'utf8')
console.log(`已创建期号配置：${path.relative(ROOT, outPath)}`)
console.log('接下来运行 pnpm run data:build 即可生成网页数据、Excel 与 Markdown 榜单。')

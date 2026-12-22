import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {
  roundHalfUp,
  scoreWork,
  rankWorks,
  computePeriodDelta,
  isRelevantEveVideo,
  classifyPlatform,
  classifyCategory,
} from './score.mjs'
import { writeXlsx } from './xlsx-writer.mjs'
import { buildSourceUrl, latestObservation, parseStartTimeSeconds } from './build-data.mjs'

test('优先采用作品实际采集时间，按时区比较，缺失时回退到快照时间', () => {
  const snapshot = '2026-12-13T00:00:00+08:00'
  const latest = '2026-12-22T13:00:00Z'
  assert.equal(latestObservation([
    { observed_at: latest }, { observed_at: '2026-12-22T20:00:00+08:00' }, {},
  ], snapshot), latest)
  assert.equal(latestObservation([{ observed_at: 'invalid' }], snapshot), snapshot)
})

test('roundHalfUp 遵守十进制四舍五入', () => {
  assert.equal(roundHalfUp(1.005, 2), 1.01)
  assert.equal(roundHalfUp(2.5, 0), 3)
  assert.equal(roundHalfUp(0.125, 2), 0.13)
  assert.equal(roundHalfUp(4 / 4, 3), 1)
  assert.equal(roundHalfUp(4 / 5, 3), 0.8)
})

test('aigirl-weekly-score-v1 综合公式与边界值计算正确', () => {
  const zero = scoreWork({
    bvid: 'BV1zero000001',
    view: 0,
    reply: 0,
    danmaku: 0,
    favorite: 0,
    coin: 0,
    partCount: 1,
  })
  assert.equal(zero.score, 0)
  assert.equal(zero.A, 1)

  // 检验全历史第 1 名实际数值：BV1rx41147vd -> 1,768,022
  const top1 = scoreWork({
    bvid: 'BV1rx41147vd',
    view: 3955400,
    reply: 6614,
    danmaku: 21720,
    favorite: 44863,
    coin: 55591,
    like: 89997,
    share: 27248,
    partCount: 1,
  })
  assert.equal(top1.score, 1768022)
  assert.equal(top1.P, 1)
  assert.ok(top1.A < 1 && top1.A > 0.6)

  // 缺指标或非法输入拒绝排名
  assert.throws(() =>
    scoreWork({ bvid: 'BV1bad0000001', view: 100, reply: 1, danmaku: 1, favorite: undefined, coin: 1, partCount: 1 }),
  )
  assert.throws(() =>
    scoreWork({ bvid: 'BV1neg0000001', view: -1, reply: 0, danmaku: 0, favorite: 0, coin: 0, partCount: 1 }),
  )
  assert.throws(() =>
    scoreWork({ bvid: 'BV1p000000001', view: 100, reply: 0, danmaku: 0, favorite: 0, coin: 0, partCount: 0 }),
  )
})

test('rankWorks 按综合得分降序、同分按区分大小写的 BV 号升序', () => {
  const base = { view: 10000, reply: 100, danmaku: 50, favorite: 200, coin: 150, partCount: 1 }
  const ranked = rankWorks([
    { ...base, bvid: 'BV1b00000001' },
    { ...base, bvid: 'BV1A00000001' },
    { ...base, bvid: 'BV1a00000001', view: 50000, favorite: 1000, coin: 500 },
  ])
  assert.deepEqual(
    ranked.map((x) => x.bvid),
    ['BV1a00000001', 'BV1A00000001', 'BV1b00000001'],
  )
  assert.deepEqual(
    ranked.map((x) => x.rank),
    [1, 2, 3],
  )
})

test('computePeriodDelta 严格遵循周期净增量与异常熔断口径', () => {
  const begin = '2026-11-25T00:00:00+08:00'

  // 周期内新稿：基线为 0
  const fresh = computePeriodDelta(
    {
      bvid: 'BV1new0000001',
      published_at: '2026-11-26T12:00:00+08:00',
      view: 5000,
      reply: 50,
      danmaku: 20,
      favorite: 100,
      coin: 80,
      like: 300,
      share: 15,
    },
    null,
    begin,
  )
  assert.equal(fresh.ok, true)
  assert.equal(fresh.work.view, 5000)

  // 旧稿缺期初快照：拒绝补 0
  const missing = computePeriodDelta(
    {
      bvid: 'BV1old0000001',
      published_at: '2024-01-01T00:00:00+08:00',
      view: 5000,
      reply: 50,
      danmaku: 20,
      favorite: 100,
      coin: 80,
    },
    null,
    begin,
  )
  assert.equal(missing.ok, false)
  assert.equal(missing.reason, 'missing_baseline')

  // 旧稿出现负增量：拒绝静默清零
  const neg = computePeriodDelta(
    {
      bvid: 'BV1old0000002',
      published_at: '2024-01-01T00:00:00+08:00',
      view: 5000,
      reply: 40,
      danmaku: 20,
      favorite: 100,
      coin: 80,
    },
    { view: 4500, reply: 50, danmaku: 20, favorite: 90, coin: 70 },
    begin,
  )
  assert.equal(neg.ok, false)
  assert.equal(neg.reason, 'negative_delta')

  // 旧稿正常净增量
  const normal = computePeriodDelta(
    {
      bvid: 'BV1old0000003',
      published_at: '2024-01-01T00:00:00+08:00',
      view: 6000,
      reply: 80,
      danmaku: 35,
      favorite: 150,
      coin: 110,
      like: 400,
      share: 25,
    },
    { view: 5000, reply: 50, danmaku: 20, favorite: 100, coin: 80, like: 300, share: 20 },
    begin,
  )
  assert.equal(normal.ok, true)
  assert.equal(normal.work.view, 1000)
  assert.equal(normal.work.reply, 30)
})

test('相关性去噪、平台识别与内容分类准确', () => {
  assert.equal(isRelevantEveVideo({ title: '【Eve】廻廻奇谭 MV 咒术回战' }), false)
  assert.equal(isRelevantEveVideo({ title: '星刃 Stellar Blade 伊芙全服装展示' }), false)
  assert.equal(isRelevantEveVideo({ title: 'EVE - 欧服华人正面决战十国联军！' }), true)
  assert.equal(isRelevantEveVideo({ title: '【EVE手游】星战前夜：无烬星河新手攻略' }), true)

  assert.equal(classifyPlatform({ title: '【EVE手游】无烬星河 T2 长枪无畏宣传片' }), '手游')
  assert.equal(classifyPlatform({ title: '【EVE欧服】N老板的黑历史' }), '端游')
  assert.equal(classifyPlatform({ title: 'EVE 新手教程', published_date: '2017-10-20' }), '端游')

  assert.equal(classifyCategory({ title: '16万人参战！WWB2-游戏史上最大的战争', author: '舰长白杉' }), '会战史话')
  assert.equal(classifyCategory({ title: '你见过这样的宇宙级摄影吗？【EVE游戏摄影】', author: '可达Hutch' }), '视觉摄影')
  assert.equal(classifyCategory({ title: '【EVE手游】公测定档8月5日！', author: 'EVE无烬星河' }), '官方宣传')
})

test('parseStartTimeSeconds 与 buildSourceUrl 正确生成带时间戳的视频链接', () => {
  assert.equal(parseStartTimeSeconds('02:15'), 135)
  assert.equal(parseStartTimeSeconds('1：02：03'), 3723)
  assert.equal(parseStartTimeSeconds(23), 23)
  assert.equal(parseStartTimeSeconds('0'), null)
  assert.equal(parseStartTimeSeconds('bad'), null)

  assert.equal(
    buildSourceUrl('', 'BV1Je4y1d7WV', { start_time: '00:23' }),
    'https://www.bilibili.com/video/BV1Je4y1d7WV/?t=23',
  )
  assert.equal(
    buildSourceUrl('', 'BV1Vx411N7xi', { source_url: 'https://www.bilibili.com/video/BV1Vx411N7xi/?p=2&t=135', start_time: '00:10' }),
    'https://www.bilibili.com/video/BV1Vx411N7xi/?p=2&t=135',
  )
})

test('writeXlsx 写出有效 ZIP/OOXML 文件', () => {
  const tmp = path.join(os.tmpdir(), `eve-rank-xlsx-${Date.now()}.xlsx`)
  try {
    writeXlsx(tmp, [
      {
        name: '总榜',
        rows: [
          ['名次', '综合得分', '标题'],
          [1, 1768022, 'EVE - 欧服华人正面决战十国联军'],
        ],
        widths: [8, 12, 36],
      },
    ])
    const buf = fs.readFileSync(tmp)
    assert.equal(buf[0], 0x50) // 'P'
    assert.equal(buf[1], 0x4b) // 'K'
    assert.ok(buf.length > 500)
  } finally {
    if (fs.existsSync(tmp)) fs.unlinkSync(tmp)
  }
})

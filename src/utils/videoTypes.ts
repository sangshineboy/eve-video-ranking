import type { RankedWork } from '../types/ranking'

export const VIDEO_TYPE_OPTIONS = [
  '会战名场面',
  '语音名场面',
  '玩家名场面',
  '官方名场面',
  '名曲名场面',
  '整活名场面',
  '散打名场面',
  'H叔名场面',
  '其他名场面',
] as const

const MUSIC_RE = /名曲|主题曲|音乐|歌曲|BGM|GMV|MV/i

const VIDEO_TYPE_OVERRIDES: Record<string, string> = {
  BV1A54y1z7f9: '玩家名场面',
  BV1eW41137i1: '玩家名场面',
  BV1Zs411w7Xx: '其他名场面',
  BV1nt411X7vr: '其他名场面',
  BV1PK411j76n: '其他名场面',
  BV1aT4y1u7rK: '其他名场面',
  BV1ke4y1W7y7: '其他名场面',
  BV1PK411H71Q: '其他名场面',
  BV11S4y1f7yt: '名曲名场面',
  BV1ca411m7Pt: '名曲名场面',
  BV1uY4y1N7iT: '名曲名场面',
  BV1gF411x7LG: '名曲名场面',
  BV18C41157kw: '名曲名场面',
  BV1S5411j7GK: '官方名场面',
  BV1hpbp6oEkf: '整活名场面',
  BV1Gs411w7r3: '其他名场面',
  BV1xs411w7Bo: '其他名场面',
  BV1wb411P76h: '其他名场面',
  BV1rb411S7uz: '其他名场面',
  BV1w5411T7KW: '其他名场面',
  BV1nM4y1N7WU: '其他名场面',
  BV1MZ4y1S74K: '其他名场面',
  BV1r44y1M7Yp: '其他名场面',
  BV1n94y1f7BU: '其他名场面',
  BV1m8411V7MD: '其他名场面',
  BV1KJ411g7Ep: '整活名场面',
  BV1Yt4y1r7GM: '玩家名场面',
}

export function getVideoType(work: Pick<RankedWork, 'bvid' | 'author' | 'category' | 'title' | 'tags'>): string {
  const override = VIDEO_TYPE_OVERRIDES[work.bvid]
  if (override) return override

  if (work.author === 'hitncl') return 'H叔名场面'
  if (work.category === '高燃语音' || (work.tags || []).includes('语音名场面')) return '语音名场面'

  const text = `${work.title} ${(work.tags || []).join(' ')}`
  if (MUSIC_RE.test(text)) return '名曲名场面'

  if (work.category === '会战史话') return '会战名场面'
  if (work.category === '官方宣传') return '官方名场面'
  if (work.category === '整活名场面') return '整活名场面'
  if (work.category === '科普攻略') return '玩家名场面'
  return '其他名场面'
}

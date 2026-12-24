import type { RankedWork } from '../types/ranking'

export const VIDEO_TYPE_OPTIONS = [
  '会战精选',
  '语音精选',
  '深度解析',
  '新伊甸名曲',
  '玩家整活',
  '泰坦把自己投出去了',
  '长枪高手',
  '玻色高手',
  '炸弹仙人',
  'N老板名场面',
  '游戏运营',
  '其他',
] as const

const MUSIC_RE = /名曲|主题曲|音乐|歌曲|翻唱|BGM|GMV|MV/i

const VIDEO_TYPE_OVERRIDES: Record<string, string | readonly string[]> = {
  // 泰坦把自己投出去了
  BV1nZ421m7QU: '泰坦把自己投出去了',
  BV1Na411u7a2: '泰坦把自己投出去了',
  BV1Je4y1d7WV: '泰坦把自己投出去了',
  BV1Qy411a7yP: '泰坦把自己投出去了',
  BV1aD421H7Ac: '泰坦把自己投出去了',
  BV1DkVjexErD: '泰坦把自己投出去了',
  BV1zu6eYKEnY: '泰坦把自己投出去了',
  BV1cx411F7Xk: '泰坦把自己投出去了',

  // 长枪高手
  BV1EZ421t7Lb: '长枪高手',
  BV1L7411e7te: '长枪高手',
  BV1f7CfYmEDp: '长枪高手',
  BV1kC4y1372o: '长枪高手',
  BV1Qp51zNEgw: '长枪高手',
  BV1RcU7zLEHL: '长枪高手',
  BV1KAse6iEcy: ['长枪高手', '玩家整活'],
  BV16G411j7gz: '长枪高手',
  BV1Mt411Z7w8: '长枪高手',

  // 玻色高手
  BV1rb411S7uz: ['玻色高手', '玩家整活'],
  BV1At411b76V: '玻色高手',
  BV1iW411T7RD: '玻色高手',
  BV14tTD6rEw5: '玻色高手',
  BV1hVT26vEzD: '玻色高手',
  BV1gW41137bP: '玻色高手',
  BV1NtMa6XEkB: ['玻色高手', '玩家整活'],
  BV1TW41197on: ['玻色高手', '玩家整活'],

  // 炸弹仙人
  BV1PW411n7AZ: '炸弹仙人',
  BV1w4411U7Rv: '炸弹仙人',
  BV1b2UPB7EDF: '炸弹仙人',
  BV1DW411y7Wy: '炸弹仙人',
  BV1RZtDzXEW6: '炸弹仙人',
  BV1Eg411h7MM: '炸弹仙人',
  BV1fa411c7bj: '炸弹仙人',
  BV1jm411o72n: '炸弹仙人',
  BV1f44y1M7JR: '炸弹仙人',
  BV1BW41147KY: '炸弹仙人',
  BV1UJgv6kEQU: '炸弹仙人',
  BV1K1gw62EQJ: '炸弹仙人',
  BV1XoCozkEvr: '炸弹仙人',
  BV1iA4y1Q7Zz: ['炸弹仙人', '深度解析'],
  BV12Ugi6rEiu: '炸弹仙人',
  BV167411b7vJ: ['深度解析', '炸弹仙人'],
  BV1jJ411y7x9: ['炸弹仙人', '玩家整活'],
  BV1Ht411u72m: '炸弹仙人',
  BV1YM411q7B4: '炸弹仙人',
  BV1YhPXeTE8u: '炸弹仙人',
  BV1TqjUzgEhb: '炸弹仙人',

  // N老板名场面（BV1eW41137i1 同时归入「泰坦把自己投出去了」，BV1rK4y1H7iN 同时归入「新伊甸名曲」）
  BV1SE411R73i: 'N老板名场面',
  BV1A54y1z7f9: 'N老板名场面',
  BV1Yt4y1r7GM: 'N老板名场面',
  BV1eW41137i1: ['N老板名场面', '泰坦把自己投出去了'],
  BV1rK4y1H7iN: ['新伊甸名曲', 'N老板名场面'],
  BV1SwdLBaEtA: 'N老板名场面',
  BV1vBBFYhE41: 'N老板名场面',
  BV1iz4y1o7RT: 'N老板名场面',
  BV1PD4y1D7PH: 'N老板名场面',
  BV1ft411H7kt: 'N老板名场面',
  BV1XE411F7DH: ['N老板名场面', '玩家整活'],
  BV16x411Y7ba: ['N老板名场面', '玩家整活'],
  BV11W411v7NS: ['N老板名场面', '深度解析'],

  // 新伊甸名曲
  BV1Yx411P783: '新伊甸名曲',
  BV1eK4y1E7Dm: '新伊甸名曲',
  BV1uY4y1N7iT: '新伊甸名曲',
  BV11S4y1f7yt: '新伊甸名曲',
  BV1ca411m7Pt: '新伊甸名曲',
  BV1gF411x7LG: '新伊甸名曲',
  BV18C41157kw: '新伊甸名曲',
  BV1gR4y147uz: '新伊甸名曲',
  BV1VW411S7zt: '新伊甸名曲',
  BV18r4y1w759: '新伊甸名曲',
  BV1j4411z75B: '新伊甸名曲',
  BV1Zs411f7sb: '新伊甸名曲',
  BV1qW411G7b9: '新伊甸名曲',
  BV1pe411V79z: '新伊甸名曲',
  BV1vK4y1c7YG: '新伊甸名曲',
  BV1B44y1g7i9: '新伊甸名曲',
  BV13p4y1H7kW: '新伊甸名曲',
  BV17K421i7ZS: '新伊甸名曲',
  BV1t14y1M7qo: '新伊甸名曲',

  // 游戏运营
  BV1Gs411w7r3: '游戏运营',
  BV1xs411w7Bo: '游戏运营',
  BV1HP411F7f4: '游戏运营',
  BV1th41167Lr: '游戏运营',
  BV1MB4y1G7nS: '游戏运营',
  BV1EY411d77m: '游戏运营',
  BV1ni4y1g7vg: '游戏运营',
  BV1cJ411678v: '游戏运营',

  // 深度解析
  BV12z4y1s759: '深度解析',
  BV1Ft4y1V7eJ: '深度解析',
  BV1jY4y1P7vX: '深度解析',
  BV1nY411z75h: '深度解析',
  BV1o14y1v7tK: '深度解析',
  BV1ys4y1a79K: '深度解析',
  BV1r44y1M7Yp: '深度解析',
  BV1ke4y1W7y7: '深度解析',
  BV1PK411j76n: '深度解析',
  BV1aT4y1u7rK: '深度解析',
  BV1PK411H71Q: '深度解析',
  BV1nM4y1N7WU: '深度解析',
  BV1NLDXBDEf2: '深度解析',
  BV1nt411X7vr: '深度解析',
  BV1Zs411w7Xx: '深度解析',
  BV1pW411n7Fd: '深度解析',
  BV1cw4m1U7qg: '深度解析',
  BV1UikqYwE1z: '深度解析',
  BV1dj411q75v: '深度解析',
  BV1d44y1Y7Xe: '深度解析',
  BV1vb411y77T: '深度解析',
  BV1Ks411q7D4: '深度解析',
  BV13C4y1a7xu: '深度解析',
  BV1hzUpzREiL: '深度解析',
  BV1SE411t7BL: '深度解析',

  // 会战精选
  BV1bs411o7Wo: '会战精选',
  BV1px411P72F: '会战精选',

  // 语音精选
  BV19x411P7hh: '语音精选',
  BV1kx411A7Qr: '语音精选',
  BV1nC4y1S7v5: '语音精选',
  BV1sm411B72H: '语音精选',
  BV12T4y1m7m8: '语音精选',
  BV1kq4y1y7Py: '语音精选',

  // 玩家整活
  BV1hpbp6oEkf: '玩家整活',
  BV1KJ411g7Ep: '玩家整活',
  BV1wb411P76h: '玩家整活',
  BV1kL411T7BU: '玩家整活',
  BV1jt9yBHEMR: '玩家整活',

  // 其他
  BV1yK4y1o726: '其他',
  BV1S5411j7GK: '其他',
  BV1Vx411N7xi: '其他',
  BV1tZHW6TEbS: '其他',
  BV1KA411r7Ka: '其他',
  BV1qt4y1C7K7: '其他',
  BV1Kt41117fe: '其他',
  BV1nb4y1u76v: '其他',
}

export function getVideoTypes(work: Pick<RankedWork, 'bvid' | 'author' | 'category' | 'title' | 'tags'>): string[] {
  const override = VIDEO_TYPE_OVERRIDES[work.bvid]
  if (override) return typeof override === 'string' ? [override] : [...override]

  if (work.category === '高燃语音' || (work.tags || []).includes('语音名场面')) return ['语音精选']

  const text = `${work.title} ${(work.tags || []).join(' ')}`
  if (MUSIC_RE.test(text)) return ['新伊甸名曲']

  if (work.category === '会战史话') return ['会战精选']
  if (work.category === '官方宣传') return ['游戏运营']
  if (work.category === '整活名场面') return ['玩家整活']
  if (work.category === '科普攻略') return ['深度解析']
  return ['其他']
}

export function getVideoType(work: Pick<RankedWork, 'bvid' | 'author' | 'category' | 'title' | 'tags'>): string {
  return getVideoTypes(work)[0]
}

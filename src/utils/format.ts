export function formatNumber(n: number): string {
  return Math.round(n).toLocaleString('zh-CN')
}

export function formatCompact(n: number): string {
  if (!Number.isFinite(n)) return '—'
  if (n >= 100_000_000) return `${(n / 100_000_000).toFixed(2).replace(/\.?0+$/, '')}亿`
  if (n >= 10_000) return `${(n / 10_000).toFixed(1).replace(/\.?0+$/, '')}万`
  return n.toLocaleString('zh-CN')
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '--:--'
  const total = Math.floor(seconds)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function formatObservedTime(iso: string): string {
  if (!iso) return '—'
  return iso.replace('T', ' ').replace(/\.\d+/, '').replace('+08:00', ' CST').replace('Z', ' UTC')
}

/** 根据 BV 号生成稳定哈希（用于战术封面网格、星系编号等视觉元素） */
export function hashString(input: string): number {
  let h = 2166136261
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** 将 BV 号映射为类似新伊甸星系格式的视觉编号（纯装饰） */
export function sectorCodeFromBvid(bvid: string): string {
  const h = hashString(bvid)
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  const c1 = letters[h % letters.length]
  const c2 = letters[(h >>> 5) % letters.length]
  const num = String((h >>> 10) % 900 + 100)
  return `${c1}${c2}-${num}`
}

export function formatUtcClock(date: Date): string {
  return `${String(date.getUTCHours()).padStart(2, '0')}:${String(date.getUTCMinutes()).padStart(2, '0')}:${String(date.getUTCSeconds()).padStart(2, '0')}`
}

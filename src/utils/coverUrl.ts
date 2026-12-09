const BILIBILI_COVER_BASE =
  /^https:\/\/i[0-2]\.hdslb\.com\/bfs\/(?:archive|storyff)\/[^@?]+\.(?:jpe?g|png|webp|avif)$/i

export function isBilibiliCoverUrl(url: string): boolean {
  return BILIBILI_COVER_BASE.test(url)
}

/**
 * 在 B 站 CDN 图片地址后追加缩放/裁切参数，例如 `@480w_270h_1c.webp`。
 * 1c 表示居中裁切，保证 16:9 不变形；非 B 站地址原样返回。
 */
export function resizeBilibiliCover(
  url: string,
  width: number,
  height: number,
  format: 'webp' | 'jpg' = 'webp',
): string {
  if (!url) return url
  const base = url.split('@')[0]
  if (!isBilibiliCoverUrl(base)) return url
  return `${base}@${Math.round(width)}w_${Math.round(height)}h_1c.${format}`
}

/** 按宽度列表生成 srcset，默认 16:9。 */
export function bilibiliCoverSrcSet(url: string, widths: number[], ratio = 16 / 9): string {
  if (!url) return ''
  return widths
    .map((w) => `${resizeBilibiliCover(url, w, w / ratio)} ${w}w`)
    .join(', ')
}

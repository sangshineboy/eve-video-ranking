const BILIBILI_COVER_URL = /^https:\/\/i[0-2]\.hdslb\.com\/bfs\/archive\/[a-z0-9]+\.(?:jpe?g|png|webp|avif)$/i

function isLicensedWebCover(note) {
  const cover = note.web_cover
  if (cover?.web_display !== true || cover.delivery !== 'bilibili-cdn-direct') return false
  if (typeof cover.rights_holder !== 'string' || !cover.rights_holder.trim()) return false
  if (typeof cover.permission_reference !== 'string' || !cover.permission_reference.trim()) return false
  if (typeof cover.url !== 'string' || !BILIBILI_COVER_URL.test(cover.url.trim())) return false
  return true
}

/**
 * 解析单条作品在网页上使用的封面地址。
 * - hide_cover 为 true 时始终回退占位图。
 * - 优先使用 data/editorial.json 中登记了授权记录的 web_cover。
 * - 未登记时直连快照中的 B 站 CDN 封面，仅接受符合规则的 HTTPS 地址。
 */
export function getWebCoverUrl(note, directPic) {
  if (note.hide_cover) return ''

  if (isLicensedWebCover(note)) return note.web_cover.url.trim()

  const direct = typeof directPic === 'string' ? directPic.trim() : ''
  if (BILIBILI_COVER_URL.test(direct)) return direct

  return ''
}

const BILIBILI_COVER_URL = /^https:\/\/i[0-2]\.hdslb\.com\/bfs\/archive\/[a-z0-9]+\.(?:jpe?g|png|webp|avif)$/i

export function getWebCoverUrl(note) {
  if (note.hide_cover) return ''

  const cover = note.web_cover
  if (cover?.web_display !== true || cover.delivery !== 'bilibili-cdn-direct') return ''
  if (typeof cover.rights_holder !== 'string' || !cover.rights_holder.trim()) return ''
  if (typeof cover.permission_reference !== 'string' || !cover.permission_reference.trim()) return ''
  if (typeof cover.url !== 'string' || !BILIBILI_COVER_URL.test(cover.url.trim())) return ''

  return cover.url.trim()
}

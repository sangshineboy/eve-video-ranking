import assert from 'node:assert/strict'
import test from 'node:test'
import { getWebCoverUrl } from './cover-policy.mjs'

const approved = {
  url: 'https://i0.hdslb.com/bfs/archive/abcdef.jpg',
  web_display: true,
  delivery: 'bilibili-cdn-direct',
  rights_holder: '封面作者测试署名',
  permission_reference: '测试授权记录',
}

const directPic = 'https://i2.hdslb.com/bfs/archive/0123456789abcdef.jpg'

test('登记授权封面优先，未登记时回退到 B 站 CDN 直链', () => {
  assert.equal(getWebCoverUrl({ web_cover: approved }, directPic), approved.url)
  assert.equal(getWebCoverUrl({}, directPic), directPic)
  assert.equal(getWebCoverUrl({ web_cover: approved, hide_cover: true }, directPic), '')
  assert.equal(getWebCoverUrl({ hide_cover: true }, directPic), '')
})

test('缺少完整授权记录时不采用 web_cover，但仍可回退直链', () => {
  for (const change of [
    { web_display: false },
    { delivery: 'local-copy' },
    { rights_holder: '' },
    { permission_reference: ' ' },
    { url: approved.url.replace('https:', 'http:') },
    { url: approved.url.replace('hdslb.com', 'hdslb.com.example.org') },
    { url: approved.url.replace('/bfs/archive/', '/bfs/face/') },
  ]) {
    assert.equal(getWebCoverUrl({ web_cover: { ...approved, ...change } }), '')
    assert.equal(getWebCoverUrl({ web_cover: { ...approved, ...change } }, directPic), directPic)
  }
})

test('直链同样只接受符合规则的 B 站 HTTPS 封面', () => {
  assert.equal(getWebCoverUrl({ pic: approved.url, cover_local: './assets/covers/legacy.jpg' }), '')
  for (const bad of [
    '',
    'http://i2.hdslb.com/bfs/archive/x.jpg',
    'https://evil.example.org/cover.jpg',
    'https://i2.hdslb.com/bfs/face/x.jpg',
  ]) {
    assert.equal(getWebCoverUrl({}, bad), '')
  }
})

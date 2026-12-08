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

test('只有同时具备网页展示与直连许可记录的 B 站封面才用于榜单', () => {
  assert.equal(getWebCoverUrl({ web_cover: approved }), approved.url)
  assert.equal(getWebCoverUrl({ pic: approved.url, cover_local: './assets/covers/legacy.jpg' }), '')
  assert.equal(getWebCoverUrl({ web_cover: approved, hide_cover: true }), '')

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
  }
})

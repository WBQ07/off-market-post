import { describe, expect, it } from 'vitest'
import { areaText, DEFAULT_CRITERIA, sanitizePosts, signature, templatePosts } from '../src/lib/post'

describe('szablony postów', () => {
  it('dają 3 wersje z podpisem dla obu grup odbiorców', () => {
    for (const audience of ['posrednicy', 'wlasciciele'] as const) {
      const posts = templatePosts({ ...DEFAULT_CRITERIA, audience })
      expect(posts).toHaveLength(3)
      for (const p of posts) expect(p.body).toContain(signature(DEFAULT_CRITERIA))
    }
  })
  it('dla właścicieli nie używa żargonu pośredników', () => {
    const text = templatePosts({ ...DEFAULT_CRITERIA, audience: 'wlasciciele' }).map((p) => p.body).join(' ')
    expect(text).not.toMatch(/prowizj|MPZP/i)
  })
  it('opisuje zakres powierzchni', () => {
    expect(areaText({ ...DEFAULT_CRITERIA, areaMin: 1000, areaMax: 3000 })).toBe('1000–3000 m²'.replace('1000', (1000).toLocaleString('pl-PL')).replace('3000', (3000).toLocaleString('pl-PL')))
    expect(areaText({ ...DEFAULT_CRITERIA, areaMin: null, areaMax: null })).toBe('')
  })
})

describe('walidacja odpowiedzi AI', () => {
  it('odrzuca śmieci i przycina do 3 postów', () => {
    expect(sanitizePosts(null)).toEqual([])
    const many = { posts: Array.from({ length: 5 }, () => ({ label: 'x', headline: '<b>H</b>', body: 'treść posta, wystarczająco długa' })) }
    const out = sanitizePosts(many)
    expect(out).toHaveLength(3)
    expect(out[0].headline).toBe('bH/b')
  })
})

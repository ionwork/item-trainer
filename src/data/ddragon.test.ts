import { describe, expect, it } from 'vitest'
import { buildItems, isShopItem, stripHtml } from './ddragon'

const item = (over: Record<string, unknown> = {}) => ({
  name: 'Void Staff',
  description: '<mainText><stats>95 Ability Power</stats><br>Text</mainText>',
  gold: { total: 3000, purchasable: true },
  tags: ['SpellDamage'],
  maps: { '11': true },
  image: { full: '3135.png' },
  ...over,
})

describe('Data Dragon Filter', () => {
  it('lässt nur Summoner\'s-Rift-Shop-Items durch', () => {
    expect(isShopItem('3135', item())).toBe(true)
    expect(isShopItem('323070', item())).toBe(false) // Modus-Variante
    expect(isShopItem('7050', item({ name: 'Gangplank Placeholder' }))).toBe(false)
    expect(isShopItem('2421', item({ hideFromAll: true }))).toBe(false)
    expect(isShopItem('3011', item({ gold: { total: 1900, purchasable: false } }))).toBe(false)
    expect(isShopItem('3135', item({ maps: { '11': false } }))).toBe(false)
  })

  it('baut deutsche und englische Namen zusammen', () => {
    const items = buildItems({ '3135': item({ name: 'Leerenstab' }) }, { '3135': item() })
    expect(items['3135']).toMatchObject({ name_de: 'Leerenstab', name_en: 'Void Staff', gold: 3000 })
    expect(items['3135']?.text_de).toBe('95 Ability Power\nText')
  })

  it('entfernt HTML', () => {
    expect(stripHtml('<b>a</b><br><br><br><br>b')).toBe('a\n\nb')
  })
})

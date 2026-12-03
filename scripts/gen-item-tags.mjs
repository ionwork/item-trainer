// Generates knowledge/item-tags.json from the latest Data Dragon item.json.
// Run after a patch: npm run gen:tags. Tags come from DD stats and item text only.
import { writeFileSync } from 'node:fs'

const DD = 'https://ddragon.leagueoflegends.com'
const version = (await (await fetch(`${DD}/api/versions.json`)).json())[0]
const load = async (lang) => (await (await fetch(`${DD}/cdn/${version}/data/${lang}/item.json`)).json()).data
const [en, de] = await Promise.all([load('en_US'), load('de_DE')])

const text = (v) => v.description.replace(/<br>/g, ' ').replace(/<[^>]+>/g, '')

// Same filter as src/data/ddragon.ts isShopItem: Summoner's Rift, real store item.
export const isShopItem = (id, v) =>
  id.length <= 4 &&
  v.maps?.['11'] === true &&
  !v.name.includes('Placeholder') &&
  !v.hideFromAll &&
  v.inStore !== false &&
  !v.requiredChampion &&
  !v.requiredAlly &&
  v.gold.purchasable !== false

const rules = [
  ['ap', (v) => v.tags.includes('SpellDamage')],
  ['ad', (v) => v.tags.includes('Damage')],
  ['hp', (v) => v.tags.includes('Health')],
  ['armor', (v) => v.tags.includes('Armor')],
  ['mr', (v) => v.tags.includes('SpellBlock') || v.tags.includes('MagicResist')],
  ['attack_speed', (v) => v.tags.includes('AttackSpeed')],
  ['crit', (v) => v.tags.includes('CriticalStrike')],
  ['ability_haste', (v) => v.tags.includes('AbilityHaste')],
  ['mana', (v) => v.tags.includes('Mana')],
  ['tenacity', (v) => v.tags.includes('Tenacity')],
  ['lifesteal', (v) => v.tags.includes('LifeSteal')],
  ['omnivamp', (v, t) => v.tags.includes('SpellVamp') || /Omnivamp/.test(t)],
  ['on_hit', (v) => v.tags.includes('OnHit')],
  ['magic_pen', (v, t) => v.tags.includes('MagicPenetration') || /Magic Penetration/.test(t)],
  ['magic_pen_pct', (_, t) => /\d+% Magic Penetration/.test(t)],
  ['mr_shred', (_, t) => /reduc\w* (their|the target's)? ?Magic Resist/i.test(t)],
  ['armor_pen', (v, t) => v.tags.includes('ArmorPenetration') || /Lethality|Armor Penetration/.test(t)],
  ['lethality', (_, t) => /Lethality/.test(t)],
  ['armor_pen_pct', (_, t) => /\d+% Armor Penetration/.test(t)],
  ['armor_shred', (_, t) => /reduces the target's Armor/.test(t)],
  ['antiheal', (_, t) => /Wounds/.test(t)],
  ['anti_crit', (_, t) => /less damage from Critical Strikes/i.test(t)],
  ['anti_attack', (_, t) => /incoming damage from Attacks|Reduce the Attack Speed of nearby/.test(t)],
  ['spellshield', (_, t) => /Spell Shield/.test(t)],
  ['stasis', (_, t) => /Stasis/.test(t)],
  ['cleanse', (_, t) => /Removes? all crowd control/i.test(t)],
  ['magic_shield', (_, t) => /magic (damage )?shield/i.test(t)],
  ['heal_power', (_, t) => /Heal and Shield Power/.test(t)],
  ['ally_heal', (_, t) => /(Heal|Restore)\w* .*(an ally|allied)/i.test(t)],
  ['true_damage', (_, t) => /true damage/i.test(t) && !/Magic and true damage/.test(t)],
  ['hp_pct_damage', (_, t) => /(max(imum)? Health|current Health|missing Health)[^.]*damage|damage[^.]*(max Health|current Health)/i.test(t) && !/your max Health/.test(t)],
  ['slow', (v) => v.tags.includes('Slow')],
  ['boots', (v) => v.tags.includes('Boots')],
]

const cls = (id, v) => {
  if (v.tags.includes('Boots')) return v.depth === 3 ? 'boots_t3' : 'boots'
  if (v.tags.includes('Consumable')) return 'consumable'
  if (v.tags.includes('Trinket')) return 'trinket'
  if (v.tags.includes('GoldPer') || v.tags.includes('Jungle') && !v.from) return 'starter'
  if (!v.from && v.gold.total <= 500 && v.tags.includes('Lane')) return 'starter'
  if (!v.from) return 'basic'
  if (v.into) return 'epic'
  return 'legendary'
}

const items = {}
for (const [id, v] of Object.entries(en)) {
  if (!isShopItem(id, v)) continue
  const t = text(v)
  const c = cls(id, v)
  const tags = rules.filter(([, f]) => f(v, t)).map(([n]) => n)
  if (c === 'boots_t3') tags.push('quest_only')
  items[id] = { name_en: v.name, name_de: de[id]?.name ?? v.name, gold: v.gold.total, class: c, from: v.from ?? [], tags }
}

writeFileSync(
  new URL('../knowledge/item-tags.json', import.meta.url),
  JSON.stringify({ patch: version, source: `${DD}/cdn/${version}/data/en_US/item.json`, items }, null, 1) + '\n',
)
console.log(`item-tags.json: ${Object.keys(items).length} items, Data Dragon ${version}`)

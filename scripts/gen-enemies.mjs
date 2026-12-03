// Generates knowledge/enemies.json from
//   knowledge/raw/lolalytics-builds-<patch>.json  (build paths per champion+role, lolalytics)
//   knowledge/item-tags.json                       (npm run gen:tags)
//   knowledge/champion-kit.json                    (kit facts not in Data Dragon, unverified)
//   Data Dragon champion.json                      (names, tags, info ratings)
// Run after a patch: npm run gen:tags && npm run gen:enemies
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'

const K = new URL('../knowledge/', import.meta.url)
const json = (f) => JSON.parse(readFileSync(new URL(f, K), 'utf8'))
const rawFile = readdirSync(new URL('raw/', K)).filter((f) => f.startsWith('lolalytics-builds-')).sort().pop()
const raw = json(`raw/${rawFile}`)
const { items, patch } = json('item-tags.json')
const kit = json('champion-kit.json')

const DD = 'https://ddragon.leagueoflegends.com'
const load = async (lang) => (await (await fetch(`${DD}/cdn/${patch}/data/${lang}/champion.json`)).json()).data
const [en, de] = await Promise.all([load('en_US'), load('de_DE')])

const has = (id, tag) => items[id]?.tags.includes(tag) ?? false
const isBoots = (id) => items[id]?.class === 'boots'
const isFull = (id) => items[id] && (items[id].class === 'legendary' || isBoots(id))
const count = (ids, f) => ids.filter(f).length

// First 6 unique items: at most one pair of boots, only legendaries and T2 boots.
function sixItems(ordered) {
  const out = []
  for (const id of ordered) {
    if (!isFull(id) || out.includes(id)) continue
    if (isBoots(id) && out.some(isBoots)) continue
    out.push(id)
    if (out.length === 6) break
  }
  return out
}

// Data Dragon's primary tag decides, the core build corrects it (tank items, crit, lethality).
function archetype(ddTags, core) {
  const c = core.filter((id) => !isBoots(id))
  const n = (tag) => count(c, (id) => has(id, tag))
  const tankItems = count(c, (id) => (has(id, 'armor') || has(id, 'mr')) && !has(id, 'ad') && !has(id, 'ap'))
  const [primary] = ddTags
  if (tankItems >= 2 || (primary === 'Tank' && tankItems >= 1)) return 'tank'
  if (ddTags.includes('Marksman') && n('crit') > 0) return 'crit_adc'
  if (primary === 'Marksman') return 'marksman'
  if (primary === 'Assassin' || (ddTags.includes('Assassin') && n('lethality') > 0)) return 'assassin'
  if (primary === 'Support') {
    if (ddTags.includes('Tank')) return 'tank'
    if (ddTags.includes('Marksman')) return 'marksman'
    return 'enchanter'
  }
  if (primary === 'Fighter' || primary === 'Tank') return 'bruiser'
  return 'mage'
}

function damage(arch, info, ids) {
  if (arch === 'enchanter') return 'AP'
  if (arch === 'tank') return info.magic > info.attack ? 'AP' : 'AD'
  const ap = count(ids, (id) => has(id, 'ap'))
  const ad = count(ids, (id) => has(id, 'ad'))
  if (ap >= ad * 2) return 'AP'
  if (ad >= ap * 2) return 'AD'
  return 'mixed'
}

// Variant = core first, then the preferred items from this champion's own lolalytics list, then the rest.
const VARIANT_PREFS = {
  tank: ['armor', 'mr'],
  // Counter-builds, chosen per player profile (rules.json profiles.*.enemyVariant).
  vs_ap: ['mr', 'spellshield', 'stasis', 'cleanse', 'magic_shield'],
  vs_tank: ['antiheal', 'armor_pen_pct', 'hp_pct_damage', 'true_damage', 'mr_shred', 'magic_pen_pct', 'armor_shred'],
  vs_ad: ['armor', 'anti_crit', 'anti_attack', 'stasis'],
}

const champions = {}
for (const b of Object.values(raw)) {
  const c = en[b.id]
  if (!c) throw new Error(`Champion ${b.id} fehlt in Data Dragon ${patch}`)
  const pool = [...b.core, ...b.options, ...b.situational]
  const standard = sixItems([...b.core, ...b.options])
  const variants = [{ name: 'standard', items: standard }]
  for (const [name, tags] of Object.entries(VARIANT_PREFS)) {
    const pref = pool.filter((id) => tags.some((t) => has(id, t)) && !b.core.includes(id))
    const v = sixItems([...b.core, ...pref, ...pool])
    if (pref.filter(isFull).length >= 2 && v.join() !== standard.join()) variants.push({ name, items: v })
  }
  const healItems = standard.filter((id) => has(id, 'lifesteal') || has(id, 'omnivamp') || has(id, 'ally_heal'))
  const arch = archetype(c.tags, b.core)
  const e = (champions[b.id] ??= {
    id: b.id,
    key: c.key,
    name_en: c.name,
    name_de: de[b.id]?.name ?? c.name,
    ddTags: c.tags,
    heals: kit.heals.includes(b.id),
    trueDamage: kit.trueDamage.includes(b.id),
    percentHp: kit.percentHp.includes(b.id),
    ccHigh: kit.ccHigh.includes(b.id),
    roles: {},
  })
  e.roles[b.role] = {
    archetype: arch,
    damage: damage(arch, c.info, standard),
    healItems,
    start: b.start,
    variants,
  }
}

writeFileSync(
  new URL('enemies.json', K),
  JSON.stringify(
    {
      patch,
      sources: {
        builds: `lolalytics.com/lol/{champion}/build/?lane={lane}, ${rawFile}`,
        pool: 'lolalytics.com/lol/tierlist/?lane={lane}, Top 40 nach Pick-Rate',
        champions: `${DD}/cdn/${patch}/data/en_US/champion.json`,
        kit: 'knowledge/champion-kit.json',
      },
      confidence: { builds: 'verified', archetype: 'derived', damage: 'derived', healItems: 'verified', heals: 'unverified', trueDamage: 'unverified', percentHp: 'unverified', ccHigh: 'unverified' },
      champions,
    },
    null,
    1,
  ) + '\n',
)
console.log(`enemies.json: ${Object.keys(champions).length} champions, ${Object.keys(raw).length} role builds`)

import {
  CHAMPIONS,
  ITEMS,
  PROFILES,
  RULES,
  componentsOf,
  hasTag,
  itemName,
  type Flag,
  type Me,
  type Rule,
  type Trigger,
} from './knowledge'
import type { EnemyState } from './simulate'

export interface Context {
  me: Me
  enemies: EnemyState[]
  myItems: string[]
}

/** What fired a rule: an enemy, optionally with the item that did it. */
export interface Hit {
  championId: string
  itemId?: string
}

export interface ActiveRule {
  rule: Rule
  hits: Hit[]
}

export type Tier = 'optimal' | 'vertretbar' | 'falsch'

export interface Verdict {
  tier: Tier
  reason: string
  ruleId: string
  concept: string
  trigger: Hit[]
  betterItem?: string
}

const HEAL_TAGS = ['lifesteal', 'omnivamp', 'ally_heal']

const countsAs = (damage: string, type: 'AD' | 'AP') => damage === type || damage === 'mixed'

/** Evaluates one trigger condition. Keys may carry a numeric suffix (enemyDamage2) to repeat a condition. */
function check(key: string, cond: unknown, ctx: Context): { ok: boolean; hits: Hit[] } {
  const enemies = ctx.enemies
  const inRange = (n: number, c: { min?: number; max?: number }) => n >= (c.min ?? 0) && n <= (c.max ?? Infinity)
  const byChamp = (list: EnemyState[]): Hit[] => list.map((e) => ({ championId: e.slot.champ.id }))
  switch (key.replace(/\d+$/, '') as keyof Trigger) {
    case 'enemyHeals': {
      const c = cond as NonNullable<Trigger['enemyHeals']>
      const hits: Hit[] = []
      for (const e of enemies) {
        const item = e.items.find((id) => HEAL_TAGS.some((t) => hasTag(id, t)))
        if (item) hits.push({ championId: e.slot.champ.id, itemId: item })
        else if (e.slot.champ.heals || e.slot.build.archetype === 'enchanter') hits.push({ championId: e.slot.champ.id })
      }
      return { ok: hits.length >= c.min, hits }
    }
    case 'enemyItemTag': {
      const c = cond as NonNullable<Trigger['enemyItemTag']>
      const hits = enemies.flatMap((e) => e.items.filter((id) => hasTag(id, c.tag)).map((itemId) => ({ championId: e.slot.champ.id, itemId })))
      return { ok: inRange(hits.length, c), hits }
    }
    case 'enemyArchetype': {
      const c = cond as NonNullable<Trigger['enemyArchetype']>
      const list = enemies.filter((e) => c.in.includes(e.slot.build.archetype))
      return { ok: list.length >= c.min, hits: byChamp(list) }
    }
    case 'enemyDamage': {
      const c = cond as NonNullable<Trigger['enemyDamage']>
      const list = enemies.filter((e) => countsAs(e.slot.build.damage, c.type))
      return { ok: list.length >= c.min, hits: byChamp(list) }
    }
    case 'enemyFlag': {
      const c = cond as NonNullable<Trigger['enemyFlag']>
      const list = enemies.filter((e) => e.slot.champ[c.flag as Flag])
      return { ok: inRange(list.length, c), hits: byChamp(list) }
    }
    case 'enemyChampion': {
      const c = cond as NonNullable<Trigger['enemyChampion']>
      const list = enemies.filter((e) => c.in.includes(e.slot.champ.id))
      return { ok: list.length >= c.min, hits: byChamp(list) }
    }
    case 'myLacksTag':
      return { ok: !ctx.myItems.some((id) => hasTag(id, cond as string)), hits: [] }
    default:
      throw new Error(`Unbekannter Trigger: ${key}`)
  }
}

/** Owning an upgrade (Morellonomicon, Spellslinger's Shoes) counts as owning its components. */
export const owns = (myItems: string[], id: string) => myItems.some((m) => m === id || componentsOf(m).includes(id))

/** Finished items: legendaries and boots (T2/T3). */
export const finishedCount = (myItems: string[]) =>
  myItems.filter((id) => ['legendary', 'boots', 'boots_t3'].includes(ITEMS[id]?.class ?? '')).length

/** Rules that fire for this context and are not yet satisfied, highest priority first. */
export function activeRules(ctx: Context, opts: { ignoreFromItem?: boolean } = {}): ActiveRule[] {
  const out: ActiveRule[] = []
  for (const rule of RULES) {
    if (rule.champion !== ctx.me) continue
    if (!opts.ignoreFromItem && finishedCount(ctx.myItems) < rule.fromItem) continue
    if (rule.recommend.some((id) => owns(ctx.myItems, id))) continue
    const results = Object.entries(rule.trigger).map(([k, c]) => check(k, c, ctx))
    if (results.every((r) => r.ok)) out.push({ rule, hits: results.flatMap((r) => r.hits) })
  }
  out.push({ rule: baselineRule(ctx), hits: [] })
  return out.sort((a, b) => b.rule.priority - a.rule.priority)
}

const fits = (me: Me, id: string) =>
  ITEMS[id]?.class.startsWith('boots') ||
  PROFILES[me].core.includes(id) ||
  PROFILES[me].options.includes(id) ||
  (PROFILES[me].fitAnyTag.some((t) => hasTag(id, t)) && !PROFILES[me].fitNoneTag.some((t) => hasTag(id, t)))

/** Standard build as a rule: next core item, then the options. Any fitting legendary is acceptable. */
function baselineRule(ctx: Context): Rule {
  const p = PROFILES[ctx.me]
  const core = p.core.filter((id) => !owns(ctx.myItems, id))
  const next = core.length ? core.slice(0, 1) : p.options.filter((id) => !owns(ctx.myItems, id))
  const acceptable = Object.keys(ITEMS).filter((id) => ITEMS[id]?.class === 'legendary' && fits(ctx.me, id))
  return {
    id: `${ctx.me}-standard`,
    champion: ctx.me,
    concept: 'core',
    trigger: {},
    fromItem: 0,
    recommend: next,
    acceptable: [...core, ...acceptable],
    wrong: [],
    priority: 50,
    reason_de: core.length
      ? `Kein Gegner zwingt dich zu einer Anpassung. Dein Standard-Core geht weiter mit ${next.map(itemName).join(' / ')}.`
      : `Kein Gegner zwingt dich zu einer Anpassung. Standard-Optionen: ${next.map(itemName).join(', ')}.`,
    source: p.source,
    patch: '26.23',
    confidence: p.confidence,
  }
}

/** "Darius (Sterak's Gage), Soraka" from rule hits. */
export function describeHits(hits: Hit[]): string {
  const byChamp = new Map<string, Set<string>>()
  for (const h of hits) {
    const set = byChamp.get(h.championId) ?? new Set<string>()
    if (h.itemId) set.add(itemName(h.itemId))
    byChamp.set(h.championId, set)
  }
  return [...byChamp]
    .map(([id, items]) => {
      const name = CHAMPIONS[id]?.name_en ?? id
      return items.size ? `${name} (${[...items].join(', ')})` : name
    })
    .join(', ')
}

export const reasonOf = (a: ActiveRule) => a.rule.reason_de.replace('{enemies}', describeHits(a.hits))

const firstUnowned = (ids: string[], myItems: string[]) => ids.find((id) => !owns(myItems, id))

/** Best items for this context, best first. */
export function recommendations(ctx: Context): string[] {
  return [...new Set(activeRules(ctx).flatMap((a) => a.rule.recommend.filter((id) => !owns(ctx.myItems, id))))]
}

export function evaluate(choice: string, ctx: Context): Verdict {
  const active = activeRules(ctx)
  const top = active[0] as ActiveRule
  const better = firstUnowned(top.rule.recommend, ctx.myItems) ?? recommendations(ctx)[0]
  const verdict = (tier: Tier, a: ActiveRule, reason = reasonOf(a)): Verdict => ({
    tier,
    reason,
    ruleId: a.rule.id,
    concept: a.rule.concept,
    trigger: a.hits,
    ...(tier === 'optimal' ? {} : { betterItem: better }),
  })

  if (ITEMS[choice]?.class === 'legendary' && ctx.myItems.includes(choice))
    return verdict('falsch', top, `Du hast ${itemName(choice)} schon. Legendäre Items wirken nicht doppelt. ${reasonOf(top)}`)
  if (!fits(ctx.me, choice))
    return { ...verdict('falsch', top, `${PROFILES[ctx.me].fitReason_de} Jetzt zählt: ${reasonOf(top)}`), concept: 'fit' }

  if (top.rule.recommend.includes(choice)) return verdict('optimal', top)

  const other = active.find((a) => a.rule.recommend.includes(choice))
  if (other) {
    const why = other.rule.concept === 'core' ? `${itemName(choice)} gehört zu deinem Standard-Build.` : reasonOf(other)
    return verdict('vertretbar', other, `${why} Wichtiger ist gerade aber: ${reasonOf(top)}`)
  }

  if (top.rule.acceptable.includes(choice)) return verdict('vertretbar', top)
  if (top.rule.recommend.some((id) => componentsOf(id).includes(choice)))
    return verdict('vertretbar', top, `${itemName(choice)} ist eine Komponente von ${itemName(better ?? '')}. ${reasonOf(top)}`)

  const blamed = active.find((a) => a.rule.wrong.includes(choice)) ?? top
  return verdict('falsch', blamed, reasonOf(blamed))
}

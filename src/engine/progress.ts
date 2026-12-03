import { RULES, hasTag, type Champion, type Me, type Role, type Trigger } from './knowledge'

/** Mistake counts per concept, kept across rounds, one set per player. */
export type Stats = Record<string, number>
// Robert's stats predate the player menu and keep the original key.
const keyFor = (player: string) => (player === 'robert' ? 'item-trainer-mistakes-v1' : `item-trainer-mistakes-v1-${player}`)

export function loadStats(player: string): Stats {
  try {
    return JSON.parse(localStorage.getItem(keyFor(player)) ?? '{}') as Stats
  } catch {
    return {}
  }
}

export function saveMistakes(player: string, concepts: string[]): Stats {
  const stats = loadStats(player)
  for (const c of concepts) stats[c] = (stats[c] ?? 0) + 1
  try {
    localStorage.setItem(keyFor(player), JSON.stringify(stats))
  } catch {
    // Storage blocked: the round still works, only repetition is lost.
  }
  return stats
}

/** Most frequent concepts in a list, most frequent first. */
export function topConcepts(concepts: string[], n = 3): [string, number][] {
  const counts = new Map<string, number>()
  for (const c of concepts) counts.set(c, (counts.get(c) ?? 0) + 1)
  return [...counts].sort((a, b) => b[1] - a[1]).slice(0, n)
}

/** Could this champion in this role help fire a rule with this trigger? */
function contributes(trigger: Record<string, unknown>, champ: Champion, role: Role): boolean {
  const build = champ.roles[role]
  if (!build) return false
  const items = build.variants.flatMap((v) => v.items)
  return Object.entries(trigger).some(([key, cond]) => {
    switch (key.replace(/\d+$/, '') as keyof Trigger) {
      case 'enemyHeals':
        return champ.heals || build.archetype === 'enchanter' || build.healItems.length > 0
      case 'enemyItemTag':
        return (cond as { max?: number }).max === undefined && items.some((id) => hasTag(id, (cond as { tag: string }).tag))
      case 'enemyArchetype':
        return (cond as { in: string[] }).in.includes(build.archetype)
      case 'enemyDamage': {
        const type = (cond as { type: string }).type
        return build.damage === type || build.damage === 'mixed'
      }
      case 'enemyFlag':
        return (cond as { max?: number }).max === undefined && champ[(cond as { flag: 'heals' }).flag]
      case 'enemyChampion':
        return (cond as { in: string[] }).in.includes(champ.id)
      default:
        return false
    }
  })
}

/** Draft weight: enemies that train the concepts you keep getting wrong show up more often (max 4x). */
export function weightFor(me: Me, stats: Stats) {
  const rules = RULES.filter((r) => r.champion === me && (stats[r.concept] ?? 0) > 0)
  return (champ: Champion, role: Role) => {
    const bonus = rules.filter((r) => contributes(r.trigger, champ, role)).reduce((s, r) => s + Math.min(stats[r.concept] ?? 0, 3), 0)
    return 1 + Math.min(bonus, 3)
  }
}

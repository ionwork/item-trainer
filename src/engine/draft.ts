import { CHAMPIONS, PROFILES, ROLES, type Champion, type Me, type Role, type RoleBuild } from './knowledge'
import { rng } from './rng'

export interface Slot {
  champ: Champion
  role: Role
  build: RoleBuild
  /** Build variant the simulator follows (enemies only). */
  variant: string
}

export interface Draft {
  seed: number
  me: Me
  myRole: Role
  allies: Slot[]
  enemies: Slot[]
}

/** Variant weights: standard twice as likely; only the counter-variant against my champion shows up. */
function variantWeight(name: string, me: Me) {
  if (name === 'standard') return 2
  if (name.startsWith('vs_')) return name === PROFILES[me].enemyVariant ? 1.5 : 0
  return 1
}

/**
 * 4 allies (my role excluded) and 5 enemies (one per role), no champion twice.
 * `extraWeight(champ, role)` lets later rounds favour enemies that trigger weak concepts (default 1).
 */
export function generateDraft(me: Me, seed: number, extraWeight: (c: Champion, r: Role) => number = () => 1): Draft {
  const r = rng(seed)
  const myRole = PROFILES[me].role
  const used = new Set([PROFILES[me].championId])
  const pickFor = (role: Role, enemy: boolean): Slot => {
    const options = Object.values(CHAMPIONS).filter((c) => c.roles[role] && !used.has(c.id))
    const champ = r.weighted(options, options.map((c) => (enemy ? extraWeight(c, role) : 1)))
    used.add(champ.id)
    const build = champ.roles[role] as RoleBuild
    const variants = build.variants.filter((v) => variantWeight(v.name, me) > 0)
    const variant = r.weighted(variants, variants.map((v) => variantWeight(v.name, me))).name
    return { champ, role, build, variant }
  }
  const allies = ROLES.filter((role) => role !== myRole).map((role) => pickFor(role, false))
  const enemies = ROLES.map((role) => pickFor(role, true))
  return { seed, me, myRole, allies, enemies }
}

/** Draft from fixed champion ids (tests, replay). Uses the standard variant unless given. */
export function fixedDraft(me: Me, enemies: [string, Role, string?][]): Draft {
  return {
    seed: 0,
    me,
    myRole: PROFILES[me].role,
    allies: [],
    enemies: enemies.map(([id, role, variant]) => {
      const champ = CHAMPIONS[id]
      const build = champ?.roles[role]
      if (!champ || !build) throw new Error(`${id} hat keinen Build für ${role}`)
      return { champ, role, build, variant: variant ?? 'standard' }
    }),
  }
}

// Typed access to knowledge/*.json. Patch updates only touch the JSON files.
import itemTagsJson from '../../knowledge/item-tags.json'
import enemiesJson from '../../knowledge/enemies.json'
import rulesJson from '../../knowledge/rules.json'
import meaningJson from '../../knowledge/item-meaning.json'

export type Me = 'annie' | 'amumu' | 'ahri' | 'qiyana' | 'ezreal' | 'yunara' | 'kaisa' | 'caitlyn'
export type Role = 'top' | 'jungle' | 'middle' | 'bottom' | 'support'
export const ROLES: Role[] = ['top', 'jungle', 'middle', 'bottom', 'support']
export type Archetype = 'assassin' | 'tank' | 'bruiser' | 'mage' | 'crit_adc' | 'marksman' | 'enchanter'
export type Damage = 'AD' | 'AP' | 'mixed'
export type Confidence = 'verified' | 'derived' | 'unverified'

export interface ItemInfo {
  name_en: string
  name_de: string
  gold: number
  class: string
  from: string[]
  tags: string[]
}

export interface RoleBuild {
  archetype: Archetype
  damage: Damage
  healItems: string[]
  start: string[]
  variants: { name: string; items: string[] }[]
}

export interface Champion {
  id: string
  key: string
  name_en: string
  name_de: string
  ddTags: string[]
  heals: boolean
  trueDamage: boolean
  percentHp: boolean
  ccHigh: boolean
  roles: Partial<Record<Role, RoleBuild>>
}

export type Flag = 'heals' | 'trueDamage' | 'percentHp' | 'ccHigh'

export interface Trigger {
  enemyHeals?: { min: number }
  enemyItemTag?: { tag: string; min?: number; max?: number }
  enemyArchetype?: { in: Archetype[]; min: number }
  enemyDamage?: { type: 'AD' | 'AP'; min: number }
  enemyFlag?: { flag: Flag; min?: number; max?: number }
  enemyChampion?: { in: string[]; min: number }
  myLacksTag?: string
}

export interface Rule {
  id: string
  champion: Me
  concept: string
  trigger: Record<string, unknown>
  fromItem: number
  recommend: string[]
  acceptable: string[]
  wrong: string[]
  priority: number
  reason_de: string
  source: string
  patch: string
  confidence: Confidence
}

export interface Profile {
  name_de: string
  championId: string
  role: Role
  start: string[]
  startAlternatives: Record<string, string[]>
  core: string[]
  options: string[]
  questUpgrades: Record<string, string>
  fitAnyTag: string[]
  fitNoneTag: string[]
  fitReason_de: string
  /** Counter-build variant enemies may follow against this champion (enemies.json). */
  enemyVariant: string
  source: string
  confidence: Confidence
}

export const ITEMS = itemTagsJson.items as Record<string, ItemInfo>
export const DATA_PATCH = itemTagsJson.patch
export const CHAMPIONS = enemiesJson.champions as unknown as Record<string, Champion>
export const RULES = rulesJson.rules as Rule[]
export const PROFILES = rulesJson.profiles as Record<Me, Profile>
export const THREAT = rulesJson.threat as unknown as Record<Me, Record<Archetype, [number, string]>> & { source: string }
export const MATCHUPS = rulesJson.matchups as Record<Me, { hard: string[]; easy: string[]; source: string }>
export const CONCEPTS = rulesJson.concepts as Record<string, string>

export const itemName = (id: string) => ITEMS[id]?.name_en ?? id
export const hasTag = (id: string, tag: string) => ITEMS[id]?.tags.includes(tag) ?? false

/** All component ids an item is built from, recursively. */
export function componentsOf(id: string): string[] {
  const from = ITEMS[id]?.from ?? []
  return from.flatMap((c) => [c, ...componentsOf(c)])
}

/** What an enemy's item means for me, and whether it is an alarm signal. */
export function itemMeaning(me: Me, id: string): { alarm: boolean; text: string } {
  const hit = (meaningJson[me as keyof typeof meaningJson] as { tag: string; alarm: boolean; text_de: string }[]).find((m) => hasTag(id, m.tag))
  return hit ? { alarm: hit.alarm, text: hit.text_de } : { alarm: false, text: 'Kein direkter Einfluss auf deine Itemwahl.' }
}

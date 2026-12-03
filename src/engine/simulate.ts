import { ITEMS } from './knowledge'
import type { Draft, Slot } from './draft'

export const CHECKPOINTS = [
  { minute: 8, items: 1 },
  { minute: 14, items: 2 },
  { minute: 20, items: 3 },
  { minute: 26, items: 4 },
  { minute: 32, items: 5 },
] as const

/** From checkpoint index 2 (min 20) mid laners have finished the role quest: T2 boots become T3. */
export const QUEST_DONE_AT = 2

const t3For = (t2: string) => Object.entries(ITEMS).find(([, v]) => v.class === 'boots_t3' && v.from.includes(t2))?.[0]

export function upgradeBoots(items: string[]): string[] {
  return items.map((id) => (ITEMS[id]?.class === 'boots' ? (t3For(id) ?? id) : id))
}

export function enemyItemsAt(slot: Slot, checkpoint: number): string[] {
  const variant = slot.build.variants.find((v) => v.name === slot.variant) ?? slot.build.variants[0]
  const n = CHECKPOINTS[checkpoint]?.items ?? 6
  const items = (variant?.items ?? []).slice(0, n)
  return slot.role === 'middle' && checkpoint >= QUEST_DONE_AT ? upgradeBoots(items) : items
}

export interface EnemyState {
  slot: Slot
  items: string[]
}

export const enemiesAt = (draft: Draft, checkpoint: number): EnemyState[] =>
  draft.enemies.map((slot) => ({ slot, items: enemyItemsAt(slot, checkpoint) }))

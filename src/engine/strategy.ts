import { CONCEPTS, ITEMS, PROFILES, RULES, itemName, type Me } from './knowledge'
import { activeRules, evaluate, reasonOf, type Context, type Hit, type Tier, type Verdict } from './evaluate'
import type { Draft } from './draft'

/** Focus tags offered in the strategy phase: every concept a rule can ask for, plus distractors. */
export const FOCUS_TAGS = [
  'antiheal', 'magic_pen', 'anti_tank', 'anti_burst', 'spellshield', 'full_ap', 'tenacity',
  'armor', 'mr', 'mixed', 'anti_crit', 'anti_attack', 'hp_vs_resist', 'utility',
  'armor_pen', 'anti_shield', 'lethality',
] as const

export interface ConceptFeedback {
  concept: string
  status: 'hit' | 'missed' | 'extra'
  reason: string
  trigger: Hit[]
}

export interface StrategyFeedback {
  concepts: ConceptFeedback[]
  start: { tier: Tier; reason: string; betterItem?: string }
  core: (Verdict & { item: string })[]
}

/** Draft-time context: enemies without items yet. */
export const draftContext = (draft: Draft, myItems: string[] = []): Context => ({
  me: draft.me,
  enemies: draft.enemies.map((slot) => ({ slot, items: [] })),
  myItems,
})

const label = (c: string) => CONCEPTS[c] ?? c

/** Concepts the draft asks for, each with the strongest rule behind it. */
export function expectedConcepts(draft: Draft) {
  const byConcept = new Map<string, ReturnType<typeof activeRules>[number]>()
  for (const a of activeRules(draftContext(draft), { ignoreFromItem: true }))
    if (a.rule.concept !== 'core' && !byConcept.has(a.rule.concept)) byConcept.set(a.rule.concept, a)
  return byConcept
}

function evaluateStart(me: Me, start: string[]): StrategyFeedback['start'] {
  const p = PROFILES[me]
  const required = p.start.filter((id) => ITEMS[id]?.class !== 'consumable')
  for (const id of required) {
    if (start.includes(id)) continue
    const alt = (p.startAlternatives[id] ?? []).find((a) => start.includes(a))
    if (alt) return { tier: 'vertretbar', reason: `${itemName(alt)} geht, Standard ist aber ${itemName(id)}.`, betterItem: id }
    return { tier: 'falsch', reason: `Dein Standard-Start ist ${p.start.map(itemName).join(' + ')}. ${itemName(id)} fehlt.`, betterItem: id }
  }
  return { tier: 'optimal', reason: `Standard-Start: ${p.start.map(itemName).join(' + ')}.` }
}

export function evaluateStrategy(draft: Draft, focus: string[], start: string[], core: string[]): StrategyFeedback {
  const expected = expectedConcepts(draft)
  const name = PROFILES[draft.me].name_de
  const concepts: ConceptFeedback[] = []
  for (const [concept, a] of expected)
    concepts.push(
      focus.includes(concept)
        ? { concept, status: 'hit', reason: reasonOf(a), trigger: a.hits }
        : { concept, status: 'missed', reason: `${label(concept)} fehlt. ${reasonOf(a)}`, trigger: a.hits },
    )
  for (const concept of focus.filter((c) => !expected.has(c))) {
    const ever = RULES.some((r) => r.champion === draft.me && r.concept === concept)
    concepts.push({
      concept,
      status: 'extra',
      reason: ever
        ? `Kein Gegner in diesem Draft verlangt „${label(concept)}“.`
        : `„${label(concept)}“ gehört nicht zu ${name}s Itemisierung.`,
      trigger: [],
    })
  }
  const coreVerdicts = core.map((item, i) => ({ item, ...evaluate(item, draftContext(draft, core.slice(0, i))) }))
  return { concepts, start: evaluateStart(draft.me, start), core: coreVerdicts }
}

export const strategyErrors = (f: StrategyFeedback) =>
  f.concepts.filter((c) => c.status !== 'hit').length + (f.start.tier === 'falsch' ? 1 : 0) + f.core.filter((v) => v.tier === 'falsch').length

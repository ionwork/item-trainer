import type { Hit, Verdict } from '../engine/evaluate'
import { CONCEPTS, RULES } from '../engine/knowledge'
import { ChampIcon, ConfidenceNote, ItemIcon, TierBadge, useDD, useItemName } from './common'

/** Enemies (and their items) that fired a rule. */
export function Triggers({ hits }: { hits: Hit[] }) {
  const dd = useDD()
  if (!hits.length) return null
  const byChamp = new Map<string, string[]>()
  for (const h of hits) byChamp.set(h.championId, [...(byChamp.get(h.championId) ?? []), ...(h.itemId ? [h.itemId] : [])])
  return (
    <div className="flex flex-wrap gap-3">
      {[...byChamp].map(([id, items]) => (
        <span key={id} className="flex items-center gap-1 rounded-[var(--radius-inner)] bg-surface-2 p-1 pr-2">
          <ChampIcon id={id} size={28} />
          {[...new Set(items)].map((it) => (
            <ItemIcon key={it} id={it} size={28} />
          ))}
          <span className="ml-1 text-sm">{dd.champions[id]?.name_de ?? id}</span>
        </span>
      ))}
    </div>
  )
}

export function VerdictCard({ item, verdict }: { item: string; verdict: Verdict }) {
  const name = useItemName()
  const rule = RULES.find((r) => r.id === verdict.ruleId)
  const anim = verdict.tier === 'falsch' ? 'animate-shake animate-flash-bad' : verdict.tier === 'optimal' ? 'animate-flash-good' : 'animate-rise'
  return (
    <div className={`flex flex-col gap-3 rounded-[var(--radius-outer)] bg-surface p-4 ${anim}`}>
      <div className="flex items-center gap-3">
        <ItemIcon id={item} size={44} />
        <div className="flex-1">
          <div className="font-semibold">{name(item)}</div>
          <div className="text-sm text-muted">{CONCEPTS[verdict.concept] ?? verdict.concept}</div>
        </div>
        {rule && <ConfidenceNote confidence={rule.confidence} />}
        <TierBadge tier={verdict.tier} />
      </div>
      <p className="text-sm leading-relaxed">
        {verdict.tier !== 'optimal' && <strong className="mr-1">Warum {verdict.tier === 'falsch' ? 'falsch' : 'nur vertretbar'}:</strong>}
        {verdict.reason}
      </p>
      <Triggers hits={verdict.trigger} />
      {verdict.betterItem && (
        <div className="flex items-center gap-2 text-sm">
          <strong>Richtig wäre:</strong>
          <ItemIcon id={verdict.betterItem} size={32} />
          <span>{name(verdict.betterItem)}</span>
        </div>
      )}
      {rule && <p className="text-xs text-muted">Quelle: {rule.source}</p>}
    </div>
  )
}

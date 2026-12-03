import { useEffect, useRef } from 'react'
import { CHECKPOINTS } from '../engine/simulate'
import { CONCEPTS, PROFILES } from '../engine/knowledge'
import { saveMistakes, topConcepts } from '../engine/progress'
import type { Hit, Tier } from '../engine/evaluate'
import type { Run } from '../App'
import { Button, ItemIcon, Panel, TierBadge, useItemName } from './common'
import { Triggers } from './Verdict'

interface Mistake {
  where: string
  tier: Tier
  concept: string
  item?: string
  better?: string
  reason: string
  trigger: Hit[]
}

const POINTS: Record<Tier, number> = { optimal: 100, vertretbar: 50, falsch: 0 }

export function summarize(run: Run) {
  const mistakes: Mistake[] = []
  let score = 0
  let max = 0
  const s = run.strategy
  if (s) {
    for (const c of s.concepts) {
      max += 50
      if (c.status === 'hit') score += 50
      else mistakes.push({ where: 'Strategie · Fokus', tier: 'falsch', concept: c.concept, reason: c.reason, trigger: c.trigger })
    }
    max += 100
    score += POINTS[s.start.tier]
    if (s.start.tier !== 'optimal')
      mistakes.push({ where: 'Strategie · Start', tier: s.start.tier, concept: 'core', better: s.start.betterItem, reason: s.start.reason, trigger: [] })
    s.core.forEach((v, i) => {
      max += 100
      score += POINTS[v.tier]
      if (v.tier !== 'optimal')
        mistakes.push({ where: `Strategie · Core ${i + 1}`, tier: v.tier, concept: v.concept, item: v.item, better: v.betterItem, reason: v.reason, trigger: v.trigger })
    })
  }
  for (const p of run.picks) {
    max += 100
    score += POINTS[p.verdict.tier]
    if (p.verdict.tier !== 'optimal')
      mistakes.push({
        where: `Minute ${CHECKPOINTS[p.checkpoint]?.minute}`,
        tier: p.verdict.tier,
        concept: p.verdict.concept,
        item: p.item,
        better: p.verdict.betterItem,
        reason: p.verdict.reason,
        trigger: p.verdict.trigger,
      })
  }
  return { score, max, mistakes }
}

export function EndScreen({ run, onAgain }: { run: Run; onAgain: () => void }) {
  const name = useItemName()
  const { score, max, mistakes } = summarize(run)
  const wrongConcepts = mistakes.filter((m) => m.tier === 'falsch').map((m) => m.concept)
  const top = topConcepts(wrongConcepts)
  const saved = useRef(false)
  useEffect(() => {
    if (saved.current) return
    saved.current = true
    saveMistakes(run.player, wrongConcepts)
  }, [wrongConcepts])
  const pct = max ? Math.round((score / max) * 100) : 0

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Auswertung: {PROFILES[run.draft.me].name_de}</h1>
          <p className="mt-1 text-muted">
            <span className="num text-4xl font-bold text-text">{score}</span>
            <span className="num"> / {max}</span> Punkte · <span className="num">{pct}</span> %
          </p>
        </div>
        <Button variant="primary" onClick={onAgain}>
          Nochmal
        </Button>
      </div>

      <Panel>
        <h2 className="font-semibold">Hier lagst du am häufigsten falsch</h2>
        {top.length ? (
          <ol className="mt-3 flex flex-col gap-2">
            {top.map(([c, n]) => (
              <li key={c} className="flex items-center justify-between rounded-[var(--radius-inner)] bg-surface-2 px-3 py-2">
                <span>{CONCEPTS[c] ?? c}</span>
                <span className="num text-muted">{n}×</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-2 text-sm text-muted">Kein klarer Fehler. Die nächste Runde fragt deine bisherigen Schwächen trotzdem öfter ab.</p>
        )}
      </Panel>

      <Panel>
        <h2 className="font-semibold">Alle Fehler und Abzüge</h2>
        {mistakes.length === 0 && <p className="mt-2 text-sm text-muted">Fehlerfreie Runde.</p>}
        <ul className="mt-3 flex flex-col gap-3">
          {mistakes.map((m, i) => (
            <li key={i} className="flex flex-col gap-2 rounded-[var(--radius-inner)] bg-surface-2 p-3">
              <div className="flex flex-wrap items-center gap-2">
                <TierBadge tier={m.tier} />
                <span className="text-sm text-muted">{m.where}</span>
                <span className="text-sm">{CONCEPTS[m.concept] ?? m.concept}</span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-sm">
                {m.item && (
                  <span className="flex items-center gap-2">
                    <ItemIcon id={m.item} size={28} /> {name(m.item)}
                  </span>
                )}
                {m.better && (
                  <span className="flex items-center gap-2">
                    <strong>Richtig wäre:</strong> <ItemIcon id={m.better} size={28} /> {name(m.better)}
                  </span>
                )}
              </div>
              <p className="text-sm leading-relaxed">{m.reason}</p>
              <Triggers hits={m.trigger} />
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  )
}

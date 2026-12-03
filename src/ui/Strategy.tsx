import { useMemo, useState } from 'react'
import { CONCEPTS, ITEMS, PROFILES, RULES } from '../engine/knowledge'
import { rng } from '../engine/rng'
import { FOCUS_TAGS, evaluateStrategy, strategyErrors, type StrategyFeedback } from '../engine/strategy'
import type { Draft } from '../engine/draft'
import { ARCHETYPE_LABEL, Button, ChampIcon, DAMAGE_LABEL, ItemIcon, Panel, TierBadge, useDD, useItemName } from './common'
import { Triggers, VerdictCard } from './Verdict'

/** Core candidates: standard build, every item a rule for this champion names, shuffled per round. */
function coreCandidates(draft: Draft) {
  const p = PROFILES[draft.me]
  const ids = new Set([...p.core, ...p.options])
  for (const r of RULES) if (r.champion === draft.me) for (const id of [...r.recommend, ...r.acceptable, ...r.wrong]) ids.add(id)
  const full = [...ids].filter((id) => ['legendary', 'boots'].includes(ITEMS[id]?.class ?? ''))
  const r = rng(draft.seed)
  return full.map((id) => [r.next(), id] as const).sort((a, b) => a[0] - b[0]).map(([, id]) => id)
}

const startCandidates = () =>
  Object.keys(ITEMS).filter((id) => ITEMS[id]?.class === 'starter' || (ITEMS[id]?.class === 'consumable' && (ITEMS[id]?.gold ?? 0) <= 150))

export function StrategyScreen({ draft, onDone }: { draft: Draft; onDone: (f: StrategyFeedback) => void }) {
  const dd = useDD()
  const name = useItemName()
  const [focus, setFocus] = useState<string[]>([])
  const [start, setStart] = useState<string[]>([])
  const [core, setCore] = useState<string[]>([])
  const [feedback, setFeedback] = useState<StrategyFeedback | null>(null)
  const candidates = useMemo(() => coreCandidates(draft), [draft])
  const starters = useMemo(startCandidates, [])
  const locked = feedback !== null

  const toggle = <T,>(list: T[], x: T) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x])
  const addStart = (id: string) => {
    if (locked) return
    const max = ITEMS[id]?.class === 'consumable' ? 2 : 1
    setStart((st) => (st.filter((s) => s === id).length < max ? [...st, id] : st.filter((s) => s !== id)))
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1fr_18rem]">
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Strategie: Plane Fokus, Start und Core</h1>
          <p className="mt-1 text-muted">Wähle, worauf du achten musst. Danach legst du Start-Items und die Reihenfolge deiner ersten drei Items fest.</p>
        </div>

        <Panel>
          <h2 className="font-semibold">Fokus gegen diesen Draft</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {FOCUS_TAGS.map((t) => {
              const fb = feedback?.concepts.find((c) => c.concept === t)
              const on = focus.includes(t)
              const color = fb ? (fb.status === 'hit' ? 'ring-2 ring-good' : 'ring-2 ring-bad animate-shake') : on ? 'ring-2 ring-accent' : ''
              return (
                <button
                  key={t}
                  type="button"
                  disabled={locked}
                  onClick={() => setFocus((f) => toggle(f, t))}
                  aria-pressed={on}
                  className={`rounded-full px-3 py-1.5 text-sm transition ${on ? 'bg-accent/15 text-text' : 'bg-surface-2 text-muted hover:text-text'} ${color}`}
                >
                  {CONCEPTS[t]}
                </button>
              )
            })}
          </div>
          {feedback && (
            <ul className="mt-4 flex flex-col gap-3">
              {feedback.concepts.map((c) => (
                <li key={c.concept} className="flex flex-col gap-2 rounded-[var(--radius-inner)] bg-surface-2 p-3 animate-rise">
                  <div className="flex items-center gap-2">
                    <TierBadge tier={c.status === 'hit' ? 'optimal' : 'falsch'} />
                    <strong>{CONCEPTS[c.concept]}</strong>
                    <span className="text-sm text-muted">{c.status === 'hit' ? 'richtig erkannt' : c.status === 'missed' ? 'übersehen' : 'unnötig'}</span>
                  </div>
                  <p className="text-sm">{c.reason}</p>
                  <Triggers hits={c.trigger} />
                </li>
              ))}
              {feedback.concepts.length === 0 && <li className="text-sm text-muted">Dieser Draft verlangt keinen besonderen Fokus. Bleib beim Standard-Build.</li>}
            </ul>
          )}
        </Panel>

        <Panel>
          <h2 className="font-semibold">Start-Items</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {starters.map((id) => (
              <ItemIcon key={id} id={id} size={40} selected={start.includes(id)} onClick={() => addStart(id)} title={`${name(id)} (${ITEMS[id]?.gold} Gold)`} />
            ))}
          </div>
          <p className="mt-3 text-sm text-muted">
            Gewählt: {start.length ? start.map(name).join(' + ') : 'nichts'}
            {' · '}
            <span className="num">{start.reduce((s, id) => s + (ITEMS[id]?.gold ?? 0), 0)}</span> Gold
          </p>
          {feedback && (
            <div className={`mt-3 flex flex-col gap-2 rounded-[var(--radius-inner)] bg-surface-2 p-3 ${feedback.start.tier === 'falsch' ? 'animate-shake' : 'animate-rise'}`}>
              <div className="flex items-center gap-2">
                <TierBadge tier={feedback.start.tier} />
                <span className="text-sm">{feedback.start.reason}</span>
              </div>
              {feedback.start.betterItem && (
                <div className="flex items-center gap-2 text-sm">
                  <strong>Richtig wäre:</strong> <ItemIcon id={feedback.start.betterItem} size={28} /> {name(feedback.start.betterItem)}
                </div>
              )}
            </div>
          )}
        </Panel>

        <Panel>
          <h2 className="font-semibold">Core-Reihenfolge (Item 1 → 3)</h2>
          <div className="mt-3 flex items-center gap-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center gap-3">
                {i > 0 && <span className="text-muted">→</span>}
                <ItemIcon id={core[i] ?? null} size={52} onClick={core[i] && !locked ? () => setCore(core.filter((_, j) => j !== i)) : undefined} />
              </div>
            ))}
            <span className="text-sm text-muted">{core.length < 3 ? 'Klicke Items unten in Kaufreihenfolge.' : 'Klick auf ein Item entfernt es.'}</span>
          </div>
          {!locked && (
            <div className="mt-4 flex flex-wrap gap-2">
              {candidates.map((id) => (
                <ItemIcon
                  key={id}
                  id={id}
                  size={40}
                  dim={core.includes(id)}
                  onClick={() => setCore((c) => (c.length < 3 && !c.includes(id) ? [...c, id] : c))}
                  title={`${name(id)} (${ITEMS[id]?.gold} Gold)`}
                />
              ))}
            </div>
          )}
          {feedback && (
            <div className="mt-4 flex flex-col gap-3">
              {feedback.core.map((v, i) => (
                <div key={i}>
                  <div className="mb-1 text-sm text-muted">Item {i + 1}</div>
                  <VerdictCard item={v.item} verdict={v} />
                </div>
              ))}
            </div>
          )}
        </Panel>

        <div className="flex items-center gap-4">
          {feedback ? (
            <>
              <Button variant="primary" onClick={() => onDone(feedback)}>
                Zur Simulation: Minute 8
              </Button>
              <span className="text-sm text-muted">
                <span className="num">{strategyErrors(feedback)}</span> Fehler in der Planung
              </span>
            </>
          ) : (
            <Button variant="primary" disabled={core.length < 3 || start.length === 0} onClick={() => setFeedback(evaluateStrategy(draft, focus, start, core))}>
              Bestätigen
            </Button>
          )}
        </div>
      </div>

      <aside className="flex flex-col gap-2 lg:sticky lg:top-4 lg:self-start">
        <h2 className="text-sm text-muted">Gegnerteam</h2>
        {draft.enemies.map((s) => (
          <div key={s.role} className="flex items-center gap-3 rounded-[var(--radius-outer)] bg-surface p-2">
            <ChampIcon id={s.champ.id} size={40} />
            <div className="text-sm">
              <div className="font-semibold">{dd.champions[s.champ.id]?.name_de}</div>
              <div className="text-muted">
                {ARCHETYPE_LABEL[s.build.archetype]} · {DAMAGE_LABEL[s.build.damage]}
              </div>
            </div>
          </div>
        ))}
      </aside>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { championSplash } from '../data/ddragon'
import { CONCEPTS, PROFILES, type Me } from '../engine/knowledge'
import { loadStats, topConcepts } from '../engine/progress'
import { Button, ROLE_LABEL } from './common'

const CHOICES: Me[] = ['annie', 'amumu']

export function StartScreen({ onRolled }: { onRolled: (me: Me) => void }) {
  const [rolling, setRolling] = useState(false)
  const [shown, setShown] = useState<Me | null>(null)
  const [result, setResult] = useState<Me | null>(null)
  const weak = topConcepts(Object.entries(loadStats()).flatMap(([c, n]) => Array<string>(n).fill(c)))

  useEffect(() => {
    if (!rolling) return
    const final: Me = Math.random() < 0.5 ? 'annie' : 'amumu'
    let i = 0
    const tick = setInterval(() => setShown(CHOICES[i++ % 2] as Me), 110)
    const stop = setTimeout(() => {
      clearInterval(tick)
      setShown(final)
      setResult(final)
      setRolling(false)
    }, 1400)
    return () => {
      clearInterval(tick)
      clearTimeout(stop)
    }
  }, [rolling])

  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center gap-8 py-10 text-center">
      <div>
        <h1 className="text-4xl font-bold tracking-tight">Welches Item kaufst du jetzt?</h1>
        <p className="mt-3 text-muted">
          Du spielst Annie Mid oder Amumu Jungle. Lies den Draft, plane deine Items und reagiere an fünf Checkpoints auf die Builds der Gegner.
        </p>
      </div>

      <div className="flex gap-6">
        {CHOICES.map((me) => {
          const p = PROFILES[me]
          const active = shown === me
          return (
            <figure
              key={me}
              className={`w-44 overflow-hidden rounded-[var(--radius-outer)] bg-surface p-2 transition ${
                active ? 'ring-2 ring-accent' : shown ? 'opacity-40' : ''
              }`}
            >
              <img src={championSplash(p.championId)} alt={p.name_de} className="aspect-[308/560] w-full rounded-[var(--radius-inner)] object-cover" />
              <figcaption className="py-2 font-semibold">
                {p.name_de} <span className="font-normal text-muted">{ROLE_LABEL[p.role]}</span>
              </figcaption>
            </figure>
          )
        })}
      </div>

      {result ? (
        <div className="flex animate-rise flex-col items-center gap-4">
          <p className="text-lg">
            Du spielst <strong>{PROFILES[result].name_de}</strong> {ROLE_LABEL[PROFILES[result].role]}.
          </p>
          <Button variant="primary" onClick={() => onRolled(result)}>
            Zum Draft
          </Button>
        </div>
      ) : (
        <Button variant="primary" className="px-12 text-lg" disabled={rolling} onClick={() => setRolling(true)}>
          {rolling ? 'Würfle Rolle …' : 'Play'}
        </Button>
      )}

      {weak.length > 0 && (
        <p className="text-sm text-muted">
          Diese Runde übt öfter: {weak.map(([c]) => CONCEPTS[c] ?? c).join(', ')}
        </p>
      )}
    </div>
  )
}

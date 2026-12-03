import type { ReactNode } from 'react'
import { CHAMPIONS, CONCEPTS, PROFILES, type Me } from '../engine/knowledge'
import { PLAYERS, type Player } from '../engine/players'
import { loadStats, topConcepts } from '../engine/progress'
import { ARCHETYPE_LABEL, ChampIcon, ItemIcon, ROLE_LABEL } from './common'

/** One row of the selection list: round icon, bold name, muted sub line, extra content on the right. */
function Row({ icon, title, sub, right, onClick }: { icon: ReactNode; title: string; sub: string; right?: ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center gap-4 px-4 py-3 text-left transition hover:bg-surface-2 focus-visible:bg-surface-2">
      <span className="shrink-0">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{title}</span>
        <span className="block truncate text-sm text-muted">{sub}</span>
      </span>
      {right}
    </button>
  )
}

const List = ({ children }: { children: ReactNode }) => (
  <div className="w-full divide-y divide-line/60 overflow-hidden rounded-[var(--radius-outer)] bg-surface">{children}</div>
)

const Initial = ({ name }: { name: string }) => (
  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent/15 text-lg font-bold text-accent">{name[0]}</span>
)

export function PlayerScreen({ onPick }: { onPick: (p: Player) => void }) {
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6 py-6 sm:py-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Wer bist du?</h1>
        <p className="mt-2 text-muted">Jeder Spieler übt seine eigenen Champions. Deine Fehler werden getrennt gespeichert.</p>
      </div>
      <List>
        {PLAYERS.map((p) => (
          <Row
            key={p.id}
            icon={<Initial name={p.name} />}
            title={p.name}
            sub={p.champions.map((c) => PROFILES[c].name_de).join(' · ')}
            right={
              <span className="hidden gap-1 sm:flex">
                {p.champions.map((c) => (
                  <ChampIcon key={c} id={PROFILES[c].championId} size={28} round />
                ))}
              </span>
            }
            onClick={() => onPick(p)}
          />
        ))}
      </List>
    </div>
  )
}

export function ChampionScreen({ player, onPick, onBack }: { player: Player; onPick: (me: Me) => void; onBack: () => void }) {
  const weak = topConcepts(Object.entries(loadStats(player.id)).flatMap(([c, n]) => Array<string>(n).fill(c)))
  const random = () => onPick(player.champions[Math.floor(Math.random() * player.champions.length)] as Me)

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6 py-6 sm:py-10">
      <div>
        <button type="button" onClick={onBack} className="text-sm text-muted hover:text-text">
          ← Spieler wechseln
        </button>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{player.name}, welchen Champion spielst du?</h1>
        <p className="mt-2 text-muted">Lies den Draft, plane deine Items und reagiere an fünf Checkpoints auf die Builds der Gegner.</p>
      </div>
      <List>
        <Row
          icon={<Initial name="?" />}
          title="Zufällig"
          sub={`Einer von ${player.champions.length} Champions`}
          onClick={random}
        />
        {player.champions.map((c) => {
          const p = PROFILES[c]
          return (
            <Row
              key={c}
              icon={<ChampIcon id={p.championId} size={44} round />}
              title={p.name_de}
              sub={`${ROLE_LABEL[p.role]} · ${ARCHETYPE_LABEL[CHAMPIONS[p.championId]?.roles[p.role]?.archetype ?? ''] ?? ''}`}
              right={
                <span className="flex gap-1">
                  {p.core.map((id) => (
                    <ItemIcon key={id} id={id} size={28} />
                  ))}
                </span>
              }
              onClick={() => onPick(c)}
            />
          )
        })}
      </List>
      {weak.length > 0 && <p className="text-sm text-muted">Diese Runde übt öfter: {weak.map(([c]) => CONCEPTS[c] ?? c).join(', ')}</p>}
    </div>
  )
}

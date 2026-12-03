import { useState } from 'react'
import { championIcon, championSplash } from '../data/ddragon'
import { MATCHUPS, PROFILES, ROLES, THREAT, itemName, type Me } from '../engine/knowledge'
import type { Draft, Slot } from '../engine/draft'
import { ARCHETYPE_LABEL, Button, ConfidenceNote, DAMAGE_LABEL, ROLE_LABEL, useDD } from './common'

const THREAT_LABEL = ['', 'Niedrig', 'Mittel', 'Hoch']

export function matchupOf(me: Me, champId: string): 'gut' | 'schlecht' | null {
  if (MATCHUPS[me].hard.includes(champId)) return 'schlecht'
  if (MATCHUPS[me].easy.includes(champId)) return 'gut'
  return null
}

function Card({ slot, me, active, onSelect }: { slot: Slot; me?: boolean; active?: boolean; onSelect?: () => void }) {
  const dd = useDD()
  const name = dd.champions[slot.champ.id]?.name_de ?? slot.champ.name_en
  const content = (
    <>
      <img src={championSplash(slot.champ.id)} alt="" className="hidden aspect-[308/400] w-full rounded-[var(--radius-inner)] object-cover object-top sm:block" />
      <img src={championIcon(dd.version, slot.champ.id)} alt="" className="aspect-square w-full rounded-[var(--radius-inner)] sm:hidden" />
      <span className="mt-1.5 block truncate text-xs font-semibold sm:mt-2 sm:text-base">{me ? 'Du' : name}</span>
      <span className="block truncate text-xs text-muted sm:text-sm">{me ? `${name} · ${ROLE_LABEL[slot.role]}` : ROLE_LABEL[slot.role]}</span>
    </>
  )
  const ring = me ? 'ring-2 ring-accent' : active ? 'ring-2 ring-text' : ''
  if (!onSelect) return <div className={`rounded-[var(--radius-outer)] bg-surface p-1.5 text-center sm:p-2 ${ring}`}>{content}</div>
  return (
    <button
      type="button"
      onClick={onSelect}
      onMouseEnter={onSelect}
      onFocus={onSelect}
      className={`rounded-[var(--radius-outer)] bg-surface p-1.5 text-center transition sm:p-2 hover:bg-surface-2 ${ring}`}
    >
      {content}
    </button>
  )
}

export function EnemyInfo({ me, slot }: { me: Me; slot: Slot }) {
  const dd = useDD()
  const { champ, build } = slot
  const [level, why] = THREAT[me][build.archetype]
  const matchup = matchupOf(me, champ.id)
  const healText = build.healItems.length
    ? `Ja, über ${build.healItems.map(itemName).join(', ')}`
    : champ.heals || build.archetype === 'enchanter'
      ? 'Ja, über seine Fähigkeiten'
      : 'Nein'
  const rows: [string, string, boolean?][] = [
    ['Archetyp', ARCHETYPE_LABEL[build.archetype] ?? build.archetype],
    ['Schaden', DAMAGE_LABEL[build.damage] + (champ.trueDamage ? ' + True Damage' : '') + (champ.percentHp ? ', %-HP' : ''), champ.trueDamage || champ.percentHp],
    ['Heilung', healText, !build.healItems.length && champ.heals],
    ['Harter CC', champ.ccHigh ? 'Viel' : 'Wenig', true],
  ]
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_1.2fr]">
      <div>
        <h3 className="text-xl font-semibold">
          {dd.champions[champ.id]?.name_de ?? champ.name_en} <span className="font-normal text-muted">{ROLE_LABEL[slot.role]}</span>
        </h3>
        <dl className="mt-3 grid grid-cols-[6.5rem_1fr] sm:grid-cols-[8rem_1fr] gap-x-4 gap-y-2 text-sm">
          {rows.map(([k, v, kit]) => (
            <div key={k} className="contents">
              <dt className="text-muted">{k}</dt>
              <dd className="flex flex-wrap items-center gap-2">
                {v} {kit && <ConfidenceNote confidence="unverified" />}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="flex flex-col gap-3 text-sm">
        <p>
          <span className="text-muted">Bedrohung für {PROFILES[me].name_de}: </span>
          <strong className={level === 3 ? 'text-bad' : level === 2 ? 'text-ok' : 'text-good'}>{THREAT_LABEL[level]}</strong>
          <span className="block text-muted">{why}</span>
        </p>
        <p>
          <span className="text-muted">Matchup: </span>
          {matchup ? (
            <strong className={matchup === 'gut' ? 'text-good' : 'text-bad'}>{matchup === 'gut' ? 'Gutes Matchup' : 'Schlechtes Matchup'}</strong>
          ) : (
            <span>Kein auffälliges Matchup</span>
          )}
          {matchup && <span className="block text-muted">Quelle: {MATCHUPS[me].source}</span>}
        </p>
      </div>
    </div>
  )
}

export function DraftScreen({ draft, onNext }: { draft: Draft; onNext: () => void }) {
  const [selected, setSelected] = useState(0)
  const me = draft.me
  const myChamp = PROFILES[me].championId
  const mySlot: Slot = {
    champ: { id: myChamp } as Slot['champ'],
    role: draft.myRole,
    build: draft.enemies[0]!.build,
    variant: 'standard',
  }
  const myTeam = ROLES.map((r) => (r === draft.myRole ? mySlot : draft.allies.find((a) => a.role === r)!))
  const enemy = draft.enemies[selected]

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Draft: Wer steht dir gegenüber?</h1>
          <p className="mt-1 text-muted">Fahre über die Gegner. Präge dir Schadenstyp, Heilung und Bedrohung ein: Danach planst du deine Items.</p>
        </div>
        <Button variant="primary" onClick={onNext}>
          Weiter zur Strategie
        </Button>
      </div>

      <div>
        <h2 className="mb-2 text-sm text-muted">Dein Team</h2>
        <div className="grid grid-cols-5 gap-1.5 sm:gap-3">
          {myTeam.map((s) => (
            <Card key={s.role} slot={s} me={s === mySlot} />
          ))}
        </div>
      </div>

      <div>
        <h2 className="mb-2 text-sm text-muted">Gegnerteam</h2>
        <div className="grid grid-cols-5 gap-1.5 sm:gap-3">
          {draft.enemies.map((s, i) => (
            <Card key={s.role} slot={s} active={i === selected} onSelect={() => setSelected(i)} />
          ))}
        </div>
      </div>

      {enemy && (
        <section className="rounded-[var(--radius-outer)] bg-surface p-4 sm:p-6" aria-live="polite">
          <EnemyInfo me={me} slot={enemy} />
        </section>
      )}
    </div>
  )
}

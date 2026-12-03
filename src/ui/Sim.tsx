import { useMemo, useState } from 'react'
import { CHECKPOINTS, QUEST_DONE_AT, enemiesAt, upgradeBoots } from '../engine/simulate'
import { evaluate } from '../engine/evaluate'
import { ITEMS, PROFILES, hasTag, itemMeaning, type Me } from '../engine/knowledge'
import type { Draft } from '../engine/draft'
import type { Pick } from '../App'
import { Button, ChampIcon, ItemIcon, Panel, ROLE_LABEL, useDD, useItemName } from './common'
import { VerdictCard } from './Verdict'

const CATEGORIES: [string, (id: string) => boolean][] = [
  ['Alle', () => true],
  ['Legendär', (id) => ITEMS[id]?.class === 'legendary'],
  ['Stiefel', (id) => ITEMS[id]?.class === 'boots'],
  ['Komponenten', (id) => ['basic', 'epic'].includes(ITEMS[id]?.class ?? '')],
  ['AP', (id) => hasTag(id, 'ap')],
  ['AD', (id) => hasTag(id, 'ad')],
  ['Armor', (id) => hasTag(id, 'armor')],
  ['Magic Resist', (id) => hasTag(id, 'mr')],
  ['Leben', (id) => hasTag(id, 'hp')],
  ['Magic Pen', (id) => hasTag(id, 'magic_pen')],
  ['Antiheal', (id) => hasTag(id, 'antiheal')],
  ['Schutz', (id) => ['stasis', 'spellshield', 'anti_crit', 'anti_attack', 'cleanse', 'magic_shield'].some((t) => hasTag(id, t))],
]

type Focus = { kind: 'enemy'; champ: string; item: string } | { kind: 'shop'; item: string } | null

function ItemDetail({ me, item, enemy }: { me: Me; item: string; enemy?: string }) {
  const dd = useDD()
  const it = dd.items[item]
  const meaning = enemy ? itemMeaning(me, item) : null
  return (
    <div className="flex flex-col gap-3 animate-rise">
      <div className="flex items-center gap-3">
        <ItemIcon id={item} size={48} />
        <div>
          <div className="font-semibold">{it?.name_de ?? item}</div>
          <div className="text-sm text-muted">
            {it?.name_en} · <span className="num">{it?.gold ?? 0}</span> Gold
          </div>
        </div>
      </div>
      {meaning && (
        <div className={`rounded-[var(--radius-inner)] p-3 text-sm ${meaning.alarm ? 'bg-bad/15' : 'bg-surface-2'}`}>
          <div className={`font-semibold ${meaning.alarm ? 'text-bad' : 'text-muted'}`}>
            {meaning.alarm ? 'Alarmsignal' : 'Kein Alarm'} für {PROFILES[me].name_de}
          </div>
          <p className="mt-1">{meaning.text}</p>
        </div>
      )}
      <div>
        <div className="text-sm text-muted">Was das Item tut</div>
        <p className="mt-1 whitespace-pre-line text-sm leading-relaxed">{it?.text_de}</p>
      </div>
    </div>
  )
}

export function SimScreen({ draft, onDone }: { draft: Draft; onDone: (picks: Pick[]) => void }) {
  const dd = useDD()
  const name = useItemName()
  const me = draft.me
  const [cp, setCp] = useState(0)
  const [picks, setPicks] = useState<Pick[]>([])
  const [focus, setFocus] = useState<Focus>(null)
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState(0)
  const enemies = useMemo(() => enemiesAt(draft, cp), [draft, cp])
  const myItems = picks.map((p) => p.item)
  const current = picks.find((p) => p.checkpoint === cp)
  const questDone = cp >= QUEST_DONE_AT && draft.myRole === 'middle'
  const shownMine = questDone ? upgradeBoots(myItems) : myItems
  const minute = CHECKPOINTS[cp]?.minute ?? 0

  const shop = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filter = CATEGORIES[cat]?.[1] ?? (() => true)
    return Object.values(dd.items)
      .filter((it) => ITEMS[it.id]?.class !== 'boots_t3' && !['trinket', 'starter'].includes(ITEMS[it.id]?.class ?? ''))
      .filter((it) => !q || it.name_de.toLowerCase().includes(q) || it.name_en.toLowerCase().includes(q))
      .filter((it) => filter(it.id))
      .sort((a, b) => b.gold - a.gold)
  }, [dd, query, cat])

  const buy = (item: string) => {
    const verdict = evaluate(item, { me, enemies, myItems })
    setPicks([...picks, { checkpoint: cp, item, verdict }])
    setFocus(null)
  }
  const next = () => {
    if (cp + 1 < CHECKPOINTS.length) {
      setCp(cp + 1)
      setFocus(null)
    } else onDone(picks)
  }

  const row = (champ: string, label: string, sub: string, items: string[], enemy: boolean, key: string) => (
    <div key={key} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-2">
      <ChampIcon id={champ} size={44} round />
      <div className="min-w-0 flex-1 sm:w-36 sm:flex-none">
        <div className="truncate font-semibold">{label}</div>
        <div className="truncate text-sm text-muted">{sub}</div>
      </div>
      <div className="order-last flex w-full gap-1.5 sm:order-none sm:w-auto">
        {Array.from({ length: 6 }, (_, i) => {
          const id = items[i] ?? null
          const sel = focus?.kind === 'enemy' && focus.champ === champ && focus.item === id
          return (
            <ItemIcon
              key={i}
              id={id}
              size={40}
              selected={sel}
              onClick={id && enemy ? () => setFocus({ kind: 'enemy', champ, item: id }) : undefined}
            />
          )
        })}
      </div>
      <div className="ml-auto text-right">
        <span className="num">{items.reduce((s, id) => s + (dd.items[id]?.gold ?? 0), 0).toLocaleString('de-DE')}</span>
        <span className="block text-xs text-muted">Gold in Items</span>
      </div>
    </div>
  )

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">
            Minute <span className="num">{minute}</span>: Was kaufst du?
          </h1>
          <p className="mt-1 text-muted">
            Checkpoint <span className="num">{cp + 1}</span> von <span className="num">{CHECKPOINTS.length}</span>. Klicke auf Gegner-Items, um zu sehen, was
            sie für dich bedeuten.
            {questDone && ' Mid-Quest erfüllt: Deine Stiefel sind auf Tier 3 aufgewertet.'}
          </p>
        </div>
      </div>

      <Panel className="sm:p-6">
        <h2 className="text-sm text-muted">Scoreboard</h2>
        <div className="mt-2">
          {row(PROFILES[me].championId, 'Du', `${PROFILES[me].name_de} · ${ROLE_LABEL[draft.myRole]}`, shownMine, false, 'me')}
        </div>
        <div className="mt-3 divide-y divide-line/60">
          {enemies.map((e) =>
            row(e.slot.champ.id, dd.champions[e.slot.champ.id]?.name_de ?? e.slot.champ.name_en, ROLE_LABEL[e.slot.role] ?? '', e.items, true, e.slot.role),
          )}
        </div>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <Panel>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-semibold">Shop</h2>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Item suchen (deutsch oder englisch)"
              aria-label="Item suchen"
              className="w-full min-w-0 flex-1 rounded-[var(--radius-inner)] sm:min-w-56 bg-surface-2 px-3 py-2 text-sm outline-none placeholder:text-muted focus:ring-2 focus:ring-accent"
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {CATEGORIES.map(([label], i) => (
              <button
                key={label}
                type="button"
                onClick={() => setCat(i)}
                aria-pressed={cat === i}
                className={`rounded-full px-3 py-1 text-sm ${cat === i ? 'bg-accent text-accent-ink' : 'bg-surface-2 text-muted hover:text-text'}`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-3">
            {shop.map((it) => (
              <button
                key={it.id}
                type="button"
                disabled={!!current}
                onClick={() => setFocus({ kind: 'shop', item: it.id })}
                className={`flex flex-col items-center gap-1 rounded-[var(--radius-inner)] p-1 transition hover:bg-surface-2 disabled:opacity-50 ${
                  focus?.kind === 'shop' && focus.item === it.id ? 'bg-surface-2 ring-2 ring-accent' : ''
                }`}
                title={it.name_de}
              >
                <ItemIcon id={it.id} size={44} dim={myItems.includes(it.id) && ITEMS[it.id]?.class === 'legendary'} />
                <span className="num text-xs text-muted">{it.gold}</span>
              </button>
            ))}
            {shop.length === 0 && <p className="col-span-full text-sm text-muted">Kein Item gefunden.</p>}
          </div>
        </Panel>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-4 lg:self-start">
          {current ? (
            <>
              <VerdictCard item={current.item} verdict={current.verdict} />
              <Button variant="primary" onClick={next}>
                {cp + 1 < CHECKPOINTS.length ? `Weiter zu Minute ${CHECKPOINTS[cp + 1]?.minute}` : 'Zur Auswertung'}
              </Button>
            </>
          ) : focus?.kind === 'shop' ? (
            <Panel className="flex flex-col gap-4">
              <ItemDetail me={me} item={focus.item} />
              <Button variant="primary" onClick={() => buy(focus.item)}>
                {name(focus.item)} kaufen
              </Button>
            </Panel>
          ) : null}
          {focus?.kind === 'enemy' && (
            <Panel>
              <div className="mb-3 flex items-center gap-2 text-sm text-muted">
                <ChampIcon id={focus.champ} size={24} /> {dd.champions[focus.champ]?.name_de} hat gebaut:
              </div>
              <ItemDetail me={me} item={focus.item} enemy={focus.champ} />
            </Panel>
          )}
          {!current && !focus && (
            <Panel>
              <p className="text-sm text-muted">Wähle ein Item im Shop und bestätige den Kauf. Ein Kauf pro Checkpoint.</p>
            </Panel>
          )}
        </aside>
      </div>
    </div>
  )
}

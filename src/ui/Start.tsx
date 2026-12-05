import { useEffect, useState, type ReactNode } from 'react'
import { championSplash } from '../data/ddragon'
import { CHAMPIONS, CONCEPTS, PROFILES, type Me } from '../engine/knowledge'
import { PLAYERS, type Player } from '../engine/players'
import { loadStats, topConcepts } from '../engine/progress'
import { AnnikaBlock, Goddess } from './Annika'
import { Critter } from './critters'
import { ARCHETYPE_LABEL, ChampIcon, ItemIcon, ROLE_LABEL } from './common'

/** One row of the selection list: round icon, bold name, muted sub line, extra content on the right. */
function Row({
  icon, title, sub, right, onClick, onHover,
}: { icon: ReactNode; title: string; sub: string; right?: ReactNode; onClick: () => void; onHover?: (on: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => onHover?.(true)}
      onMouseLeave={() => onHover?.(false)}
      onFocus={() => onHover?.(true)}
      onBlur={() => onHover?.(false)}
      className="flex w-full items-center gap-4 px-4 py-3 text-left transition hover:bg-surface-2 focus-visible:bg-surface-2">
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
  <div className="w-full divide-y divide-line/60 overflow-hidden rounded-[var(--radius-outer)] bg-surface/85 backdrop-blur-sm [animation:card-in_500ms_cubic-bezier(.2,.8,.2,1)_100ms_both]">{children}</div>
)

const Initial = ({ name }: { name: string }) => (
  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent/15 text-lg font-bold text-accent">{name[0]}</span>
)

const INTRO_MS = 2600
/** Intro plays on every page load, never for reduced motion. */
export const wantsIntro = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function Intro({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, INTRO_MS)
    return () => clearTimeout(t)
  }, [onDone])
  return (
    <div
      className="fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center bg-bg [animation:intro-out_500ms_ease-in_2100ms_forwards]"
      onClick={onDone}
      role="presentation"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,color-mix(in_srgb,var(--color-accent)_14%,transparent),transparent_60%)]" />
      <span className="relative text-xs font-semibold uppercase text-accent [animation:intro-text_900ms_ease-out_200ms_both] sm:text-sm">
        Willkommen zum
      </span>
      <h1 className="gold-text relative mt-3 text-5xl font-black uppercase tracking-tight [animation:intro-title_900ms_cubic-bezier(.2,.8,.2,1)_500ms_both,shimmer_2.4s_linear_900ms_infinite] sm:text-7xl">
        Item-Trainer
      </h1>
      <div className="relative mt-6 flex w-72 items-center gap-3 sm:w-96">
        <span className="h-px flex-1 origin-right bg-gradient-to-l from-accent to-transparent [animation:intro-line_800ms_ease-out_300ms_both]" />
        <span className="h-2.5 w-2.5 border border-accent bg-accent/30 [animation:intro-gem_500ms_ease-out_600ms_both]" />
        <span className="h-px flex-1 origin-left bg-gradient-to-r from-accent to-transparent [animation:intro-line_800ms_ease-out_300ms_both]" />
      </div>
    </div>
  )
}

/** Full-page backdrop: the active champion's splash, blurred and dark, crossfading between champions. */
function Backdrop({ ids, active }: { ids: string[]; active: string | null }) {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
      {ids.map((id) => (
        <img
          key={id}
          src={splash(id)}
          alt=""
          className={`absolute inset-0 h-full w-full object-cover blur-[2px] transition-[opacity,transform] duration-700 ${
            active === id ? 'scale-105 opacity-35' : 'scale-110 opacity-0'
          }`}
        />
      ))}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,transparent_0%,var(--color-bg)_80%)]" />
    </div>
  )
}

const splash = (id: string) => `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${id}_0.jpg`

export function PlayerScreen({ onPick, onCafe, onSecret }: { onPick: (p: Player) => void; onCafe: () => void; onSecret: () => void }) {
  const [hover, setHover] = useState<Player | null>(null)
  const [goddess, setGoddess] = useState(false)
  const [chosen, setChosen] = useState<Player | null>(null)
  const featured = (p: Player) => PROFILES[p.champions[0] as Me].championId
  const active = chosen ?? hover

  const choose = (p: Player) => {
    if (chosen) return
    setChosen(p)
    setTimeout(() => onPick(p), p.id === 'susi' ? 2200 : 550)
  }

  return (
    <>
      <Backdrop ids={PLAYERS.map(featured)} active={active ? featured(active) : null} />
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-8 py-6 sm:py-12">
          <div className="text-center [animation:rise_500ms_ease-out_both]">
            <span className="text-xs font-semibold uppercase tracking-[0.32em] text-accent">Item-Trainer</span>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">Wer bist du, Summoner?</h1>
            <p className="mt-3 text-muted">Jeder Spieler übt seine eigenen Champions. Fehler werden getrennt gespeichert.</p>
          </div>

          <div className="grid w-full gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {PLAYERS.map((p, i) => {
              const on = active === p
              const faded = chosen && chosen !== p
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => choose(p)}
                  onMouseEnter={() => setHover(p)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(p)}
                  onBlur={() => setHover(null)}
                  style={{ animationDelay: `${150 + i * 120}ms` }}
                  className={`group relative h-44 overflow-hidden rounded-[var(--radius-outer)] bg-surface text-left [animation:card-in_600ms_cubic-bezier(.2,.8,.2,1)_both] transition-[transform,opacity] duration-300 sm:aspect-[308/520] sm:h-auto ${
                    faded ? 'scale-95 opacity-30' : on ? 'sm:-translate-y-1.5' : ''
                  }`}
                >
                  <img
                    src={championSplash(featured(p))}
                    alt=""
                    className={`absolute inset-0 h-full w-full object-cover object-[50%_20%] transition duration-700 ${
                      on ? 'scale-110 brightness-100 saturate-100' : 'scale-100 brightness-[.55] saturate-[.7]'
                    }`}
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-bg via-bg/40 to-transparent" />
                  {/* Gold frame: breathes while idle, burns bright on hover. */}
                  <span
                    className={`pointer-events-none absolute inset-0 rounded-[var(--radius-outer)] transition duration-300 ${
                      on
                        ? 'shadow-[inset_0_0_0_1.5px_var(--color-accent),0_0_48px_-6px_color-mix(in_srgb,var(--color-accent)_60%,transparent)]'
                        : '[animation:glow_3.2s_ease-in-out_infinite]'
                    }`}
                  />
                  <span
                    className={`absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,#fff6dc,transparent)] bg-[length:50%_100%] bg-no-repeat transition-opacity duration-300 [animation:shimmer_1.8s_linear_infinite] ${
                      on ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                  <span className="absolute inset-x-0 bottom-0 flex flex-col gap-3 p-4 sm:p-5">
                    <span className={`text-2xl font-black uppercase tracking-wide sm:text-3xl ${on ? 'gold-text' : 'text-text'}`}>{p.name}</span>
                    <span className="flex gap-1.5">
                      {p.champions.map((c, j) => (
                        <span
                          key={c}
                          style={{ transitionDelay: on ? `${j * 50}ms` : '0ms' }}
                          className={`transition duration-300 ${on ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-80'}`}
                        >
                          <ChampIcon id={PROFILES[c].championId} size={32} round />
                        </span>
                      ))}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
          <AnnikaBlock onClick={() => setGoddess(true)} />
        </div>
      {/* Hidden door: invisible, only the pointer cursor gives it away. */}
      <button type="button" aria-label="Geheimer Zugang" onClick={onSecret} className="fixed bottom-0 right-0 z-40 h-20 w-20 cursor-pointer opacity-0" />
      {goddess && (
        <Goddess
          onClose={() => setGoddess(false)}
          onCafe={onCafe}
          onSusi={() => {
            const susi = PLAYERS.find((p) => p.id === 'susi')
            setGoddess(false)
            if (susi) choose(susi)
          }}
        />
      )}
      {chosen?.id === 'susi' && <SusiHey onClick={() => onPick(chosen)} />}
    </>
  )
}

/** Short hello for Susi with a few bobbing poros; click skips it. */
function SusiHey({ onClick }: { onClick: () => void }) {
  return (
    <div
      role="status"
      onClick={onClick}
      className="fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center bg-bg/90 p-4 text-center backdrop-blur-sm [animation:rise_300ms_ease-out_both]">
      <h2 className="text-5xl font-black tracking-tight sm:text-7xl">Heyy Susi</h2>
      <p className="mt-3 text-xl text-muted sm:text-2xl">Have fun!</p>
      <div className="mt-8 flex gap-3">
        {[0, 1, 2].map((i) => (
          <span key={i} className="w-16 [animation:card-in_500ms_cubic-bezier(.2,.8,.2,1)_both] sm:w-20" style={{ animationDelay: `${200 + i * 120}ms` }}>
            <span className="block [animation:bob_1.6s_ease-in-out_infinite]" style={{ animationDelay: `${-i * 0.3}s` }}>
              <Critter kind="poro" happy={i === 1} />
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}

export function ChampionScreen({ player, onPick }: { player: Player; onPick: (me: Me) => void }) {
  const weak = topConcepts(Object.entries(loadStats(player.id)).flatMap(([c, n]) => Array<string>(n).fill(c)))
  const [hover, setHover] = useState<string | null>(null)
  const random = () => onPick(player.champions[Math.floor(Math.random() * player.champions.length)] as Me)

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6 py-6 sm:py-10">
      <Backdrop ids={player.champions.map((c) => PROFILES[c].championId)} active={hover} />
      <div className="[animation:rise_400ms_ease-out_both]">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{player.name}, welchen Champion spielst du?</h1>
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
              onHover={(on) => setHover(on ? p.championId : null)}
            />
          )
        })}
      </List>
      {weak.length > 0 && <p className="text-sm text-muted">Diese Runde übt öfter: {weak.map(([c]) => CONCEPTS[c] ?? c).join(', ')}</p>}
    </div>
  )
}

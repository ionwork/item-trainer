import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Critter, Heart } from './critters'
import { ChampIcon } from './common'

const GOLD = 'bg-[linear-gradient(100deg,#9c7433,#d9b56c,#fff6dc,#f3dfa6,#d9b56c,#9c7433)] bg-[length:200%_100%]'

/** Particles rising from the block on hover: hearts and sparkles at fixed spots. */
const FLOATERS = Array.from({ length: 12 }, (_, i) => ({ left: 4 + ((i * 37) % 92), delay: (i * 0.23) % 1.6, heart: i % 3 !== 0 }))
/** Sparkles of the entrance, spread over the screen. */
const SPARKS = Array.from({ length: 34 }, (_, i) => ({ x: (i * 37 + 11) % 100, y: (i * 61 + 7) % 100, d: (i * 0.29) % 2.6, s: 8 + ((i * 7) % 12) }))

/** Poros and kitties that pop out around the bar on hover: on top, underneath and at both ends. */
type Spot = { side: 'top' | 'bottom' | 'left' | 'right'; at: number }
const CROWD: (Spot & { kind: 'poro' | 'cat'; coat: number; tilt: number })[] = [
  ...[4, 14, 25, 36, 47, 58, 69, 80, 91].map((at) => ({ side: 'top' as const, at })),
  ...[9, 20, 31, 42, 53, 64, 75, 86, 96].map((at) => ({ side: 'bottom' as const, at })),
  { side: 'left' as const, at: 50 },
  { side: 'right' as const, at: 50 },
].map((s, i) => ({ ...s, kind: i % 2 ? ('cat' as const) : ('poro' as const), coat: (i * 3) % 5, tilt: ((i * 7) % 5) * 4 - 8 }))

const SPOT_CLASS: Record<Spot['side'], string> = {
  top: 'bottom-full -translate-x-1/2 translate-y-[22%] origin-bottom',
  bottom: 'top-full -translate-x-1/2 -translate-y-[14%] origin-top',
  left: 'right-full top-1/2 -translate-y-1/2 translate-x-[30%] origin-right w-16 sm:w-20',
  right: 'left-full top-1/2 -translate-y-1/2 -translate-x-[30%] origin-left w-16 sm:w-20',
}

const Sparkle = ({ size, className = '' }: { size: number; className?: string }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden>
    <path d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12z" fill="#fff1c7" />
  </svg>
)

export function AnnikaBlock({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative my-6 w-full rounded-[var(--radius-outer)] p-[1.5px] hover:z-10 text-left [animation:card-in_600ms_cubic-bezier(.2,.8,.2,1)_600ms_both] transition duration-300 hover:-translate-y-1 hover:shadow-[0_0_70px_-10px_color-mix(in_srgb,var(--color-accent)_75%,transparent)] focus-visible:-translate-y-1">
      <span className={`absolute inset-0 rounded-[var(--radius-outer)] ${GOLD} [animation:shimmer_5s_linear_infinite] group-hover:[animation-duration:1.6s]`} />
      <span className="relative flex items-center justify-between gap-4 overflow-hidden rounded-[calc(var(--radius-outer)-1.5px)] bg-[radial-gradient(ellipse_at_left,#6b4e1a,#2a1f0c_75%)] px-5 py-4 sm:px-8">
        <span className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,color-mix(in_srgb,var(--color-accent)_30%,transparent),transparent_70%)] opacity-0 transition duration-500 group-hover:opacity-100" />
        <span className="relative">
          <span className="block text-xs font-semibold uppercase tracking-[0.32em] text-accent">Ich bin</span>
          <span className="gold-text block text-3xl font-black uppercase tracking-wide [animation:shimmer_3s_linear_infinite] sm:text-4xl">Annika</span>
        </span>
        <span className="relative flex items-end">
          <span className="w-16 translate-y-full opacity-0 transition duration-500 group-hover:-translate-y-1 group-hover:-rotate-6 group-hover:scale-110 group-hover:opacity-100 sm:w-20">
            <Critter kind="poro" happy />
          </span>
          <span className="-ml-2 w-14 translate-y-full opacity-0 transition delay-75 duration-500 group-hover:-translate-y-1 group-hover:rotate-6 group-hover:scale-110 group-hover:opacity-100 sm:w-16">
            <Critter kind="cat" coat={0} happy />
          </span>
        </span>
        {FLOATERS.map((f, i) => (
          <span
            key={i}
            className="pointer-events-none absolute bottom-0 opacity-0 group-hover:[animation:rise-up_1.8s_ease-out_infinite]"
            style={{ left: `${f.left}%`, animationDelay: `${f.delay}s` }}>
            {f.heart ? <Heart className="h-4 w-4" /> : <Sparkle size={14} />}
          </span>
        ))}
      </span>
      {CROWD.map((c, i) => (
        <span
          key={i}
          aria-hidden
          className={`pointer-events-none absolute w-11 scale-0 opacity-0 transition-[scale,opacity] duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover:scale-100 group-hover:opacity-100 sm:w-14 ${SPOT_CLASS[c.side]}`}
          style={{ left: c.side === 'top' || c.side === 'bottom' ? `${c.at}%` : undefined, transitionDelay: `${(i % 10) * 40}ms`, rotate: `${c.tilt}deg` }}>
          <span className="block [animation:bob_1.6s_ease-in-out_infinite]" style={{ animationDelay: `${-i * 0.17}s` }}>
            <Critter kind={c.kind} coat={c.coat} happy={i % 3 === 0} />
          </span>
        </span>
      ))}
    </button>
  )
}

export function Goddess({ onSusi, onCafe, onClose }: { onSusi: () => void; onCafe: () => void; onClose: () => void }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onClose])

  const card =
    'group flex items-center gap-4 rounded-[var(--radius-outer)] bg-surface/90 p-5 text-left ring-1 ring-accent/40 backdrop-blur transition duration-300 hover:-translate-y-1 hover:ring-2 hover:ring-accent hover:shadow-[0_0_50px_-8px_color-mix(in_srgb,var(--color-accent)_70%,transparent)]'

  return createPortal(
    <div
      role="dialog"
      aria-modal
      aria-labelledby="annika-hey"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-bg/95 p-4 [animation:rise_300ms_ease-out_both]">
      {/* Light rays turning slowly behind a golden halo: the goddess arrives. */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[200vmax] w-[200vmax] -translate-x-1/2 -translate-y-1/2 [animation:fade-in_1.2s_ease-out_both]">
        <div className="h-full w-full bg-[repeating-conic-gradient(color-mix(in_srgb,var(--color-accent)_20%,transparent)_0deg_5deg,transparent_5deg_15deg)] [animation:rays-spin_40s_linear_infinite] [mask-image:radial-gradient(circle,black,transparent_32%)]" />
      </div>
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-accent)_45%,transparent),transparent_65%)] [animation:halo_1.4s_cubic-bezier(.2,.8,.2,1)_both,halo-pulse_3s_ease-in-out_1.4s_infinite]" />
      {SPARKS.map((s, i) => (
        <span key={i} className="pointer-events-none absolute [animation:twinkle_2.6s_ease-in-out_infinite]" style={{ left: `${s.x}%`, top: `${s.y}%`, animationDelay: `${s.d}s` }}>
          {i % 4 === 0 ? <Heart className="h-4 w-4 opacity-80" /> : <Sparkle size={s.s} />}
        </span>
      ))}

      <div className="relative flex w-full max-w-2xl flex-col items-center text-center">
        <p className="text-xs font-semibold uppercase text-accent [animation:intro-text_900ms_ease-out_200ms_both] sm:text-sm">Eine Göttin betritt das Spiel</p>
        <div className="mt-3 [filter:drop-shadow(0_0_28px_color-mix(in_srgb,var(--color-accent)_55%,transparent))]">
          <h2
            id="annika-hey"
            className="gold-text text-5xl font-black tracking-tight [animation:goddess-rise_1.1s_cubic-bezier(.2,.8,.2,1)_500ms_both,shimmer_2.4s_linear_1.6s_infinite] sm:text-7xl">
            Heyyy Annika
          </h2>
        </div>
        <p className="mt-4 text-lg [animation:rise_500ms_ease-out_1300ms_both]">Was willst du machen?</p>

        <div className="mt-8 grid w-full gap-4 sm:grid-cols-2">
          <button type="button" onClick={onSusi} className={`${card} [animation:card-in_600ms_cubic-bezier(.2,.8,.2,1)_1500ms_both]`}>
            <span className="shrink-0 rounded-full ring-2 ring-accent/60 transition group-hover:ring-accent">
              <ChampIcon id="Caitlyn" size={56} round />
            </span>
            <span>
              <span className="block font-semibold">Mich über Susi lustig machen</span>
              <span className="block text-sm text-muted">Ab zu Susis Champions</span>
            </span>
          </button>
          <button type="button" onClick={onCafe} className={`${card} [animation:card-in_600ms_cubic-bezier(.2,.8,.2,1)_1650ms_both]`}>
            <span className="flex w-16 shrink-0 items-end transition duration-300 group-hover:-translate-y-1">
              <span className="w-10">
                <Critter kind="poro" happy />
              </span>
              <span className="-ml-3 w-8">
                <Critter kind="cat" coat={1} happy />
              </span>
            </span>
            <span>
              <span className="block font-semibold">Poros & Kitties petten</span>
              <span className="block text-sm text-muted">Ab ins pinke Café</span>
            </span>
          </button>
        </div>
        <button type="button" onClick={onClose} className="mt-6 text-sm text-muted [animation:rise_500ms_ease-out_1900ms_both] hover:text-text">
          Zurück
        </button>
      </div>
    </div>,
    document.body,
  )
}

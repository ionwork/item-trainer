import { useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'

export type Kind = 'poro' | 'cat'
/** normal, happy (eyes ^^), love (poro: tongue out and grin, kitty: wink), sleep (eyes shut). */
export type Mood = 'normal' | 'happy' | 'love' | 'sleep'

export const CAT_COATS = [
  { fur: '#f6a85f', light: '#ffdcb5' },
  { fur: '#c9c3d6', light: '#eeebf4' },
  { fur: '#fffaf6', light: '#ffffff' },
  { fur: '#4a4152', light: '#776c84' },
  { fur: '#e9c9a0', light: '#fbecd8' },
]
const INK = '#2a1f24'
const LINE = 'rgba(80,40,70,.22)'

type EyeMode = 'open' | 'happy' | 'sleep' | 'wink'

function Eye({ mode, x, y, big }: { mode: Exclude<EyeMode, 'wink'>; x: number; y: number; big: number }) {
  if (mode === 'happy') return <path d={`M${x - 5} ${y + 1}q5-6 10 0`} stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />
  if (mode === 'sleep') return <path d={`M${x - 5} ${y}q5 4.5 10 0`} stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" />
  return (
    <g>
      <ellipse cx={x} cy={y} rx={big * 0.8} ry={big} fill={INK} />
      <circle cx={x + 1.4} cy={y - 1.8} r={big * 0.35} fill="#fff" />
    </g>
  )
}

function Eyes({ mode, l, r, y, big }: { mode: EyeMode; l: number; r: number; y: number; big: number }) {
  return (
    <g>
      <Eye mode={mode === 'wink' ? 'happy' : mode} x={l} y={y} big={big} />
      <Eye mode={mode === 'wink' ? 'open' : mode} x={r} y={y} big={big} />
    </g>
  )
}

const PORO_FLUFF: [number, number, number][] = [
  [22, 56, 10], [27, 43, 11], [38, 36, 12], [52, 34, 12], [65, 38, 11], [75, 47, 10], [80, 61, 9], [20, 68, 9], [79, 72, 8],
]

function Poro({ mood }: { mood: Mood }) {
  const shapes = (
    <>
      {PORO_FLUFF.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
      ))}
      <ellipse cx="50" cy="65" rx="33" ry="26" />
    </>
  )
  const eyes: EyeMode = mood === 'normal' ? 'open' : mood === 'sleep' ? 'sleep' : 'happy'
  return (
    <svg viewBox="0 0 100 100" width="100%" aria-hidden className="overflow-visible">
      <ellipse cx="50" cy="93" rx="30" ry="5" fill="#000" opacity=".12" />
      <path d="M49 34c-6-8 0-16 6-16-3 6 0 11 2 15z" fill="#fff" stroke={LINE} strokeWidth="1.2" />
      <g fill="#fff" stroke={LINE} strokeWidth="2.4">{shapes}</g>
      <g fill="#fff">{shapes}</g>
      <g fill="#a8744c" stroke="#7d5235" strokeWidth="1.2" strokeLinejoin="round">
        <path d="M31 45C24 30 7 29 4 43c-1 6 3 11 8 9 0-8 7-10 15-4z" />
        <path d="M69 45c7-15 24-16 27-2 1 6-3 11-8 9 0-8-7-10-15-4z" />
      </g>
      <path d="M10 38c3-4 8-5 12-3M90 38c-3-4-8-5-12-3" stroke="#c99a72" strokeWidth="2" fill="none" strokeLinecap="round" />
      <ellipse cx="36" cy="88" rx="6.5" ry="4" fill="#ece5f1" />
      <ellipse cx="64" cy="88" rx="6.5" ry="4" fill="#ece5f1" />
      <ellipse cx="28" cy="66" rx="5" ry="3" fill="#ffadc6" opacity={mood === 'love' ? 0.95 : 0.6} />
      <ellipse cx="72" cy="66" rx="5" ry="3" fill="#ffadc6" opacity={mood === 'love' ? 0.95 : 0.6} />
      <Eyes mode={eyes} l={38} r={62} y={57} big={5.4} />
      {mood === 'sleep' ? (
        <path d="M45 70q5 3 10 0" stroke={INK} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      ) : mood === 'love' ? (
        <>
          <path d="M39 68c6 5 16 5 22 0 3 15-3 26-11 26s-14-11-11-26z" fill="#ff6f9c" />
          <path d="M50 72v13" stroke="#e0507d" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M36 66c8 7 20 7 28 0" stroke={INK} strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M42 69c5 3 11 3 16 0 2 10-2 18-8 18s-10-8-8-18z" fill="#ff6f9c" />
          <path d="M50 72v9" stroke="#e0507d" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M41 69c6 4 12 4 18 0" stroke={INK} strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}

function Cat({ mood, coat }: { mood: Mood; coat: number }) {
  const { fur, light } = CAT_COATS[coat % CAT_COATS.length] ?? CAT_COATS[0]!
  const eyes: EyeMode = mood === 'normal' ? 'open' : mood === 'sleep' ? 'sleep' : mood === 'love' ? 'wink' : 'happy'
  return (
    <svg viewBox="0 0 100 100" width="100%" aria-hidden className="overflow-visible">
      <ellipse cx="50" cy="93" rx="26" ry="4.5" fill="#000" opacity=".12" />
      <path d="M67 85c17 2 23-11 17-23-2-4-8-3-6 1 4 9-2 15-12 14z" fill={fur} stroke={LINE} strokeWidth="1.2" />
      <ellipse cx="50" cy="74" rx="22" ry="17" fill={fur} stroke={LINE} strokeWidth="1.2" />
      <ellipse cx="50" cy="78" rx="12" ry="11" fill={light} />
      <ellipse cx="41" cy="89" rx="6" ry="3.8" fill={light} stroke={LINE} />
      <ellipse cx="59" cy="89" rx="6" ry="3.8" fill={light} stroke={LINE} />
      <path d="M28 41l2-24 16 13zM72 41l-2-24-16 13z" fill={fur} stroke={LINE} strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M31.5 35l1-12 9 8zM68.5 35l-1-12-9 8z" fill="#ffb6c8" />
      <ellipse cx="50" cy="46" rx="25" ry="21" fill={fur} stroke={LINE} strokeWidth="1.2" />
      <ellipse cx="50" cy="55" rx="9.5" ry="6.5" fill={light} />
      <ellipse cx="34" cy="54" rx="4" ry="2.4" fill="#ff9fb8" opacity={mood === 'love' ? 0.95 : 0.55} />
      <ellipse cx="66" cy="54" rx="4" ry="2.4" fill="#ff9fb8" opacity={mood === 'love' ? 0.95 : 0.55} />
      <Eyes mode={eyes} l={40} r={60} y={46} big={4.6} />
      <path d="M47.5 51.5h5l-2.5 3z" fill="#ff8fae" />
      {mood === 'love' ? (
        <path d="M45.5 55q4.5 7 9 0z" fill="#ff7aa0" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
      ) : (
        <path d="M50 54.5q-2 3-4.5 1.5M50 54.5q2 3 4.5 1.5" stroke={INK} strokeWidth="1.3" fill="none" strokeLinecap="round" />
      )}
      <g stroke={INK} strokeWidth=".9" opacity=".35" strokeLinecap="round">
        <path d="M37 54l-13-2M37 56.5l-13 2.5M63 54l13-2M63 56.5l13 2.5" />
      </g>
    </svg>
  )
}

export function Critter({ kind, coat = 0, happy = false, mood }: { kind: Kind; coat?: number; happy?: boolean; mood?: Mood }) {
  const m = mood ?? (happy ? 'happy' : 'normal')
  return kind === 'poro' ? <Poro mood={m} /> : <Cat mood={m} coat={coat} />
}

export const Heart = ({ className = '', style }: { className?: string; style?: CSSProperties }) => (
  <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden>
    <path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" fill="#ff5c93" stroke="#fff" strokeWidth="1.5" />
  </svg>
)

/** Hearts flying out of the screen centre in every direction. */
export function HeartBurst({ count = 28 }: { count?: number }) {
  const [hearts] = useState(() =>
    Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.4
      const d = 140 + Math.random() * 260
      return { tx: Math.cos(a) * d, ty: Math.sin(a) * d - 40, rot: Math.random() * 60 - 30, size: 18 + Math.random() * 26, delay: Math.random() * 250 }
    }),
  )
  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-[70]" aria-hidden>
      {hearts.map((h, i) => (
        <Heart
          key={i}
          className="absolute left-1/2 top-1/2 [animation:burst_1.6s_cubic-bezier(.2,.8,.2,1)_both]"
          style={
            { width: h.size, height: h.size, '--tx': `${h.tx}px`, '--ty': `${h.ty}px`, '--rot': `${h.rot}deg`, animationDelay: `${h.delay}ms` } as CSSProperties
          }
        />
      ))}
    </div>,
    document.body,
  )
}

/** Shared first step of both minigames: kitty or poro? */
export function PickAnimal({ title, onPick, onBack }: { title: string; onPick: (k: Kind) => void; onBack: () => void }) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 py-6 text-center [animation:card-in_500ms_cubic-bezier(.2,.8,.2,1)_both]">
      <button type="button" onClick={onBack} className="self-start text-sm text-muted hover:text-text">
        ← Zurück ins Café
      </button>
      <h1 className="text-3xl font-black tracking-tight text-[#ff9cc2] sm:text-4xl">{title}</h1>
      <div className="grid w-full gap-4 sm:grid-cols-2">
        {(['cat', 'poro'] as const).map((k, i) => (
          <button
            key={k}
            type="button"
            onClick={() => onPick(k)}
            style={{ animationDelay: `${150 + i * 120}ms` }}
            className="group flex flex-col items-center gap-3 rounded-[var(--radius-outer)] bg-[#fff3f8] p-6 ring-2 ring-[#ffc2da] transition duration-300 [animation:card-in_600ms_cubic-bezier(.2,.8,.2,1)_both] hover:-translate-y-1.5 hover:shadow-[0_20px_50px_-12px_#ff5c93] hover:ring-[#ff5c93]">
            <span className="relative w-36 transition duration-300 group-hover:-rotate-3 group-hover:scale-110 sm:w-44">
              <span className="block transition group-hover:opacity-0">
                <Critter kind={k} />
              </span>
              <span className="absolute inset-0 opacity-0 transition group-hover:opacity-100">
                <Critter kind={k} mood="love" />
              </span>
            </span>
            <span className="text-2xl font-black text-[#d0457a]">{k === 'cat' ? 'Kitty' : 'Poro'}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

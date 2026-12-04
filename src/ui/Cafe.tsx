import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'

type Kind = 'poro' | 'cat'

const CAT_COATS = [
  { fur: '#f6a85f', light: '#ffdcb5' },
  { fur: '#c9c3d6', light: '#eeebf4' },
  { fur: '#fffaf6', light: '#ffffff' },
  { fur: '#4a4152', light: '#776c84' },
  { fur: '#e9c9a0', light: '#fbecd8' },
]
const INK = '#2a1f24'
const LINE = 'rgba(80,40,70,.22)'

function Eyes({ happy, l, r, y, big }: { happy: boolean; l: number; r: number; y: number; big: number }) {
  if (happy)
    return (
      <g stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round">
        <path d={`M${l - 5} ${y + 1}q5-6 10 0`} />
        <path d={`M${r - 5} ${y + 1}q5-6 10 0`} />
      </g>
    )
  return (
    <g>
      <ellipse cx={l} cy={y} rx={big * 0.8} ry={big} fill={INK} />
      <ellipse cx={r} cy={y} rx={big * 0.8} ry={big} fill={INK} />
      <circle cx={l + 1.4} cy={y - 1.8} r={big * 0.35} fill="#fff" />
      <circle cx={r + 1.4} cy={y - 1.8} r={big * 0.35} fill="#fff" />
    </g>
  )
}

const PORO_FLUFF: [number, number, number][] = [
  [22, 56, 10], [27, 43, 11], [38, 36, 12], [52, 34, 12], [65, 38, 11], [75, 47, 10], [80, 61, 9], [20, 68, 9], [79, 72, 8],
]

function Poro({ happy }: { happy: boolean }) {
  const shapes = (
    <>
      {PORO_FLUFF.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
      ))}
      <ellipse cx="50" cy="65" rx="33" ry="26" />
    </>
  )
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
      <ellipse cx="28" cy="66" rx="5" ry="3" fill="#ffadc6" opacity=".6" />
      <ellipse cx="72" cy="66" rx="5" ry="3" fill="#ffadc6" opacity=".6" />
      <Eyes happy={happy} l={38} r={62} y={57} big={5.4} />
      <path d="M42 69c5 3 11 3 16 0 2 10-2 18-8 18s-10-8-8-18z" fill="#ff6f9c" />
      <path d="M50 72v9" stroke="#e0507d" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M41 69c6 4 12 4 18 0" stroke={INK} strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  )
}

function Cat({ happy, coat }: { happy: boolean; coat: number }) {
  const { fur, light } = CAT_COATS[coat % CAT_COATS.length] ?? CAT_COATS[0]!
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
      <ellipse cx="34" cy="54" rx="4" ry="2.4" fill="#ff9fb8" opacity=".55" />
      <ellipse cx="66" cy="54" rx="4" ry="2.4" fill="#ff9fb8" opacity=".55" />
      <Eyes happy={happy} l={40} r={60} y={46} big={4.6} />
      <path d="M47.5 51.5h5l-2.5 3z" fill="#ff8fae" />
      <path d="M50 54.5q-2 3-4.5 1.5M50 54.5q2 3 4.5 1.5" stroke={INK} strokeWidth="1.3" fill="none" strokeLinecap="round" />
      <g stroke={INK} strokeWidth=".9" opacity=".35" strokeLinecap="round">
        <path d="M37 54l-13-2M37 56.5l-13 2.5M63 54l13-2M63 56.5l13 2.5" />
      </g>
    </svg>
  )
}

export function Critter({ kind, coat = 0, happy = false }: { kind: Kind; coat?: number; happy?: boolean }) {
  return kind === 'poro' ? <Poro happy={happy} /> : <Cat happy={happy} coat={coat} />
}

export const Heart = ({ className = '', style }: { className?: string; style?: CSSProperties }) => (
  <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden>
    <path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" fill="#ff5c93" stroke="#fff" strokeWidth="1.5" />
  </svg>
)

interface Guest {
  id: number
  kind: Kind
  coat: number
  x: number
  y: number
  flip: boolean
  pets: number
  hearts: number[]
}

/** Floor area in % of the room; guests stand with their feet on (x, y). */
const FLOOR = { x0: 6, x1: 94, y0: 50, y1: 92 }
const MAX_GUESTS = 40
const rand = (a: number, b: number) => a + Math.random() * (b - a)
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
let uid = 0
const makeGuest = (atDoor: boolean, kind?: Kind): Guest => ({
  id: uid++,
  kind: kind ?? (Math.random() < 0.5 ? 'poro' : 'cat'),
  coat: Math.floor(Math.random() * CAT_COATS.length),
  x: atDoor ? -10 : rand(FLOOR.x0 + 10, FLOOR.x1 - 10),
  y: atDoor ? 62 : rand(FLOOR.y0 + 8, FLOOR.y1 - 4),
  flip: false,
  pets: 0,
  hearts: [],
})

export function Cafe({ onBack }: { onBack: () => void }) {
  const [guests, setGuests] = useState<Guest[]>(() => [makeGuest(false, 'cat'), makeGuest(false, 'poro'), makeGuest(false, 'cat')])
  const [pets, setPets] = useState(0)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])
  const room = useRef<HTMLDivElement>(null)
  /** Where "you" are: the last pointer position in the room, in %. */
  const you = useRef({ x: 50, y: 88 })
  const petsRef = useRef(0)
  petsRef.current = pets

  const update = (id: number, f: (g: Guest) => Guest) => setGuests((gs) => gs.map((g) => (g.id === id ? f(g) : g)))

  const spawn = () => {
    const g = makeGuest(true)
    setGuests((gs) => (gs.length >= MAX_GUESTS ? gs : [...gs, g]))
    setTimeout(() => update(g.id, (x) => ({ ...x, x: rand(10, 45), y: rand(FLOOR.y0 + 6, FLOOR.y1 - 4) })), 60)
  }

  // More petting, more guests: one every third pet, and bigger groups the longer you pet.
  useEffect(() => {
    if (pets === 0 || pets % 3) return
    const n = 1 + Math.floor(pets / 15)
    const timers = Array.from({ length: n }, (_, i) => setTimeout(spawn, i * 450))
    return () => timers.forEach(clearTimeout)
  }, [pets])

  // Wander; the more you pet, the more they walk over to you.
  useEffect(() => {
    const t = setInterval(() => {
      const lure = Math.min(0.85, petsRef.current / 25)
      setGuests((gs) =>
        gs.map((g) => {
          if (g.x < 0 || Math.random() < 0.45) return g
          const near = Math.random() < lure
          const x = clamp(near ? you.current.x + rand(-16, 16) : rand(FLOOR.x0, FLOOR.x1), FLOOR.x0, FLOOR.x1)
          const y = clamp(near ? you.current.y + rand(-12, 4) : rand(FLOOR.y0, FLOOR.y1), FLOOR.y0, FLOOR.y1)
          return { ...g, x, y, flip: x < g.x }
        }),
      )
    }, 2400)
    return () => clearInterval(t)
  }, [])

  const track = (e: PointerEvent) => {
    const r = room.current?.getBoundingClientRect()
    if (!r) return
    you.current = {
      x: clamp(((e.clientX - r.left) / r.width) * 100, FLOOR.x0, FLOOR.x1),
      y: clamp(((e.clientY - r.top) / r.height) * 100, FLOOR.y0, FLOOR.y1),
    }
  }

  const pet = (id: number) => {
    const heart = uid++
    setPets((p) => p + 1)
    update(id, (g) => ({ ...g, pets: g.pets + 1, hearts: [...g.hearts, heart] }))
    setTimeout(() => update(id, (g) => ({ ...g, hearts: g.hearts.filter((h) => h !== heart) })), 1300)
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4 py-4 [animation:card-in_500ms_cubic-bezier(.2,.8,.2,1)_both]">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <button type="button" onClick={onBack} className="text-sm text-muted hover:text-text">
            ← Zurück
          </button>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#ff9cc2] sm:text-3xl">Annikas Poro & Kitty Café</h1>
        </div>
        <div className="flex items-center gap-4 rounded-full bg-[#ff5c93]/15 px-4 py-2 text-sm font-semibold text-[#ffb3cf]">
          <span className="flex items-center gap-1.5">
            <Heart className="h-4 w-4" />
            <span className="num">{pets}</span> gepettet
          </span>
          <span>
            <span className="num">{guests.length}</span> Gäste
          </span>
        </div>
      </div>

      <div
        ref={room}
        onPointerMove={track}
        onPointerDown={track}
        className="relative h-[72dvh] min-h-[460px] touch-manipulation select-none overflow-hidden rounded-[var(--radius-outer)] bg-[#fff3f8] shadow-[0_0_0_1px_#ffc2da,0_30px_80px_-30px_#ff5c93]">
        {/* Wall: dotted wallpaper, arched window, neon sign, shelf. */}
        <div className="absolute inset-x-0 top-0 h-[44%] bg-[#ffc9de] bg-[radial-gradient(circle,#ffe3ee_2px,transparent_2.6px)] bg-[length:22px_22px]" />
        <div className="absolute left-[11%] top-[16%] h-[24%] w-[18%] sm:left-[9%] sm:top-[8%] sm:h-[30%] sm:w-[16%] overflow-hidden rounded-t-full border-[5px] border-white bg-[linear-gradient(#bfe6ff,#e8f6ff)] shadow-[0_6px_18px_-6px_#d0587f]">
          <div className="absolute inset-y-0 left-1/2 w-[5px] -translate-x-1/2 bg-white" />
          <div className="absolute inset-x-0 top-[55%] h-[5px] bg-white" />
          <div className="absolute bottom-[12%] left-[15%] h-[14%] w-[40%] rounded-full bg-white/90" />
        </div>
        <div className="absolute left-1/2 top-[7%] -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-white/80 px-3 py-1 text-[11px] font-black sm:px-5 sm:py-1.5 uppercase tracking-[0.18em] text-white [text-shadow:0_0_6px_#ff5c93,0_0_18px_#ff5c93] shadow-[0_0_18px_#ff8cb4,inset_0_0_12px_#ff8cb4] sm:text-lg">
          Poro & Kitty Café
        </div>
        <div className="absolute right-[8%] top-[22%] flex w-[22%] items-end justify-around border-b-[6px] border-[#e98fb2] pb-0.5">
          <span className="h-5 w-4 rounded-b-md bg-white shadow-[inset_0_-4px_0_#ffd1e2]" />
          <Heart className="h-6 w-6" />
          <span className="h-7 w-5 rounded-t-full bg-[#9ed7a8]" />
          <span className="h-5 w-4 rounded-b-md bg-white shadow-[inset_0_-4px_0_#ffd1e2]" />
        </div>
        <div className="absolute left-0 top-[14%] h-[30%] w-[7%] rounded-tr-2xl bg-[#e98fb2] shadow-[inset_-6px_0_0_#d77199]">
          <span className="absolute right-[22%] top-1/2 h-2 w-2 rounded-full bg-[#ffe08a]" />
        </div>
        <div className="absolute inset-x-0 top-[42%] h-[3%] bg-white shadow-[0_4px_10px_-4px_#e98fb2]" />
        {/* Floor: checkered tiles and a round rug. */}
        <div className="absolute inset-x-0 bottom-0 h-[55%] bg-[conic-gradient(#ffe1ec_25%,#fff7fa_0_50%,#ffe1ec_0_75%,#fff7fa_0)] bg-[length:72px_72px]" />
        <div className="absolute bottom-[10%] left-1/2 h-[26%] w-[56%] -translate-x-1/2 rounded-[50%] bg-[#ffb3cf]/70 shadow-[inset_0_0_0_8px_#ffc9dd]" />

        {pets === 0 && (
          <p className="pointer-events-none absolute bottom-4 left-1/2 z-[200] -translate-x-1/2 whitespace-nowrap rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-[#d0457a] shadow [animation:bob_1.6s_ease-in-out_infinite]">
            Tipp sie an, um sie zu petten
          </p>
        )}

        {guests.map((g) => (
          <button
            key={g.id}
            type="button"
            aria-label={g.kind === 'poro' ? 'Poro petten' : 'Katze petten'}
            onClick={() => pet(g.id)}
            className="absolute -translate-x-1/2 -translate-y-full cursor-pointer transition-[left,top] duration-[2200ms] ease-in-out focus-visible:outline-none"
            style={{ left: `${g.x}%`, top: `${g.y}%`, zIndex: Math.round(g.y), width: `clamp(64px, ${7 + g.y / 8}vw, 140px)` }}>
            <span className="block [animation:bob_1.8s_ease-in-out_infinite]" style={{ animationDelay: `${-(g.id % 7) * 0.26}s` }}>
              <span className="block" style={{ transform: g.flip ? 'scaleX(-1)' : undefined }}>
                <span key={g.pets} className={`block origin-bottom ${g.pets ? '[animation:squish_450ms_ease-out]' : ''}`}>
                  <Critter kind={g.kind} coat={g.coat} happy={g.hearts.length > 0} />
                </span>
              </span>
            </span>
            {g.hearts.map((h) =>
              [0, 1, 2].map((i) => (
                <Heart
                  key={`${h}-${i}`}
                  className="pointer-events-none absolute left-1/2 top-0 h-6 w-6 [animation:float-heart_1.2s_ease-out_both]"
                  style={{ '--dx': `${(i - 1) * 20}px`, animationDelay: `${i * 90}ms` } as CSSProperties}
                />
              )),
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

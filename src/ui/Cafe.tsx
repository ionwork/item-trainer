import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { CAT_COATS, Critter, Heart, type Kind } from './critters'
import { Nails } from './Nails'
import { Cuddle } from './Cuddle'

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

export function Cafe() {
  const [guests, setGuests] = useState<Guest[]>(() => [makeGuest(false, 'cat'), makeGuest(false, 'poro'), makeGuest(false, 'cat')])
  const [pets, setPets] = useState(0)
  const [mode, setMode] = useState<'cafe' | 'nails' | 'cuddle'>('cafe')
  const backToCafe = useCallback(() => setMode('cafe'), [])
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

  if (mode === 'nails') return <Nails onDone={backToCafe} />
  if (mode === 'cuddle') return <Cuddle onDone={backToCafe} />

  const sign =
    'absolute top-[43%] z-[160] flex -translate-y-1/2 items-center gap-2 rounded-full bg-white px-3 py-2 text-xs font-black text-[#d0457a] shadow-[0_8px_24px_-8px_#ff5c93] ring-2 ring-[#ff9cc2] transition hover:scale-105 hover:ring-[#ff5c93] active:scale-95 sm:px-4 sm:text-sm'

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4 py-4 [animation:card-in_500ms_cubic-bezier(.2,.8,.2,1)_both]">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#ff9cc2] sm:text-3xl">Annikas Poro & Kitty Café</h1>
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

        {/* Minigames: nail salon on the left, cuddling on the right. */}
        <button type="button" onClick={() => setMode('nails')} className={`${sign} left-[3%]`}>
          <svg viewBox="0 0 28 40" className="h-6 w-4" aria-hidden>
            <rect x="9" y="1" width="10" height="13" rx="2.5" fill="#3a2a35" />
            <rect x="3" y="15" width="22" height="24" rx="7" fill="#ff5c93" />
            <rect x="6.5" y="18" width="4" height="12" rx="2" fill="#fff" opacity=".55" />
          </svg>
          Poro Nägelmeisterin
        </button>
        <button type="button" onClick={() => setMode('cuddle')} className={`${sign} right-[3%]`}>
          <Heart className="h-5 w-5 [animation:bob_1.4s_ease-in-out_infinite]" />
          Poro oder Kitty cuddlen
        </button>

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

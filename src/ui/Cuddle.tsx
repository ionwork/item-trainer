import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Critter, Heart, PickAnimal, type Kind, type Mood } from './critters'

/** Five levels from easy to hard: the marker speeds up (track sweeps per second), the heart zone shrinks (% of the track). */
const LEVELS = [
  { speed: 0.45, zone: 30 },
  { speed: 0.6, zone: 22 },
  { speed: 0.8, zone: 16 },
  { speed: 1.05, zone: 11 },
  { speed: 1.35, zone: 7 },
]
const SAYS: Record<Kind, string[]> = {
  cat: ['Purr …', 'Purrr~', 'Purrrr~ ♥', 'PURRRRR', 'prrrrrrrr …'],
  poro: ['Hehe!', 'Mlem!', 'Hihihi!', 'Bleh :P', 'MLEEEM!!!'],
}
const NAME: Record<Kind, string> = { cat: 'Kitty', poro: 'Poro' }

const placeZone = (width: number) => ({ start: 5 + Math.random() * (90 - width), width })

function Game({ kind, onDone }: { kind: Kind; onDone: () => void }) {
  const [level, setLevel] = useState(0)
  const [zone, setZone] = useState(() => placeZone(LEVELS[0]!.zone))
  const [mood, setMood] = useState<Mood>('normal')
  const [hits, setHits] = useState(0)
  const [misses, setMisses] = useState(0)
  const pos = useRef(0)
  const paused = useRef(false)
  const marker = useRef<HTMLSpanElement>(null)
  const asleep = level >= LEVELS.length

  // Marker sweeps back and forth; time only runs while not paused, so it never jumps after a reaction.
  useEffect(() => {
    if (asleep) return
    const { speed } = LEVELS[level]!
    let t = 0
    let prev = performance.now()
    let raf = 0
    const frame = (now: number) => {
      if (!paused.current) t += (now - prev) / 1000
      prev = now
      const phase = (t * speed) % 2
      pos.current = (phase < 1 ? phase : 2 - phase) * 100
      if (marker.current) marker.current.style.left = `${pos.current}%`
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [level, asleep])

  useEffect(() => {
    if (!asleep) return
    const t = setTimeout(onDone, 5000)
    return () => clearTimeout(t)
  }, [asleep, onDone])

  const attempt = () => {
    if (paused.current || asleep) return
    const p = pos.current
    if (p >= zone.start && p <= zone.start + zone.width) {
      paused.current = true
      setHits((h) => h + 1)
      setMood('love')
      setTimeout(() => {
        const next = level + 1
        setLevel(next)
        setMood(next >= LEVELS.length ? 'sleep' : 'normal')
        if (next < LEVELS.length) setZone(placeZone(LEVELS[next]!.zone))
        paused.current = false
      }, 1300)
    } else {
      setMisses((m) => m + 1)
      // From level 4 on the heart zone jumps after a miss.
      if (level >= 3) setZone(placeZone(LEVELS[level]!.zone))
    }
  }
  const attemptRef = useRef(attempt)
  attemptRef.current = attempt
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.code !== 'Space' && e.code !== 'Enter') return
      e.preventDefault()
      attemptRef.current()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])

  const loving = mood === 'love'

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-4 py-4 [animation:card-in_500ms_cubic-bezier(.2,.8,.2,1)_both]">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <button type="button" onClick={onDone} className="text-sm text-muted hover:text-text">
            ← Zurück ins Café
          </button>
          <h1 className="text-2xl font-black tracking-tight text-[#ff9cc2] sm:text-3xl">{NAME[kind]} cuddlen</h1>
        </div>
        <div className="flex items-center gap-1" aria-label={`Stufe ${Math.min(level + 1, 5)} von 5`}>
          {LEVELS.map((_, i) => (
            <Heart key={i} className={`h-7 w-7 transition duration-500 ${i < level ? 'scale-110' : 'scale-90 opacity-25 grayscale'}`} />
          ))}
        </div>
      </div>

      <div className="relative flex h-[68dvh] min-h-[460px] select-none flex-col items-center justify-end overflow-hidden rounded-[var(--radius-outer)] bg-[radial-gradient(ellipse_at_50%_35%,#fff6fa,#ffd9e8_55%,#f5c0da)] px-4 pb-6 shadow-[0_0_0_1px_#ffc2da,0_30px_80px_-30px_#ff5c93]">
        {/* Night falls when the animal sleeps. */}
        <div className={`pointer-events-none absolute inset-0 bg-[#2a1840] transition-opacity duration-[1500ms] ${asleep ? 'opacity-60' : 'opacity-0'}`} />
        {asleep &&
          Array.from({ length: 18 }, (_, i) => (
            <span
              key={i}
              className="pointer-events-none absolute h-1.5 w-1.5 rounded-full bg-[#fff6c8] [animation:twinkle_2.4s_ease-in-out_infinite]"
              style={{ left: `${(i * 41 + 7) % 100}%`, top: `${(i * 23 + 5) % 45}%`, animationDelay: `${(i * 0.31) % 2.4}s` }}
            />
          ))}

        {/* The animal on its cushion: tap it to pet. */}
        <div className="relative mb-auto mt-[6%] flex flex-col items-center">
          {loving && (
            <span
              key={hits}
              className="absolute -top-4 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-4 py-1.5 text-lg font-black text-[#d0457a] shadow-[0_8px_20px_-8px_#ff5c93] [animation:pop_500ms_cubic-bezier(.2,.8,.2,1)_both]">
              {SAYS[kind][level]}
            </span>
          )}
          <button
            type="button"
            onClick={attempt}
            aria-label={`${NAME[kind]} petten`}
            disabled={asleep}
            className="relative w-[min(62vw,300px)] cursor-pointer focus-visible:outline-none">
            <span className={`block ${asleep ? '' : '[animation:bob_2s_ease-in-out_infinite]'}`}>
              <span key={hits} className={`block origin-bottom ${hits ? '[animation:squish_500ms_ease-out]' : ''}`}>
                <Critter kind={kind} coat={0} mood={mood} />
              </span>
            </span>
            {loving &&
              Array.from({ length: 6 }, (_, i) => (
                <Heart
                  key={`${hits}-${i}`}
                  className="pointer-events-none absolute left-1/2 top-[15%] h-8 w-8 [animation:float-heart_1.3s_ease-out_both]"
                  style={{ '--dx': `${(i - 2.5) * 34}px`, animationDelay: `${i * 70}ms` } as CSSProperties}
                />
              ))}
            {asleep &&
              ['z', 'Z', 'z', 'Z'].map((z, i) => (
                <span
                  key={i}
                  className="pointer-events-none absolute right-[8%] top-[10%] font-black text-white [animation:zzz_2.4s_ease-out_infinite] [text-shadow:0_2px_8px_#7b4bb0]"
                  style={{ fontSize: 18 + i * 8, animationDelay: `${i * 0.6}s` }}>
                  {z}
                </span>
              ))}
          </button>
          <span className="-mt-[6%] h-10 w-[min(70vw,340px)] rounded-[50%] bg-[#ff9cc2]/60 shadow-[inset_0_0_0_6px_#ffb3cf]" />
        </div>

        {asleep ? (
          <div className="relative flex flex-col items-center gap-3 text-center [animation:rise_600ms_ease-out_800ms_both]">
            <p className="text-2xl font-black text-white [text-shadow:0_2px_12px_#7b4bb0]">Psst … {NAME[kind]} ist eingeschlafen</p>
            <button type="button" onClick={onDone} className="rounded-full bg-white px-5 py-2 text-sm font-bold text-[#d0457a] hover:brightness-95">
              Leise zurück ins Café
            </button>
          </div>
        ) : (
          <div className="relative w-full max-w-xl">
            <div className="num mb-2 flex justify-between text-sm font-bold text-[#c0457a]">
              <span>Stufe {level + 1} von 5</span>
              <span>{misses > 0 && `Daneben: ${misses}`}</span>
            </div>
            <div key={misses} className={`relative h-6 rounded-full bg-white/80 shadow-[inset_0_2px_6px_rgba(208,69,122,.25)] ${misses ? 'animate-shake' : ''}`}>
              <span
                className="absolute inset-y-0 flex items-center justify-center rounded-full bg-[linear-gradient(90deg,#ff9cc2,#ff5c93,#ff9cc2)] shadow-[0_0_16px_#ff5c93] transition-[left,width] duration-300"
                style={{ left: `${zone.start}%`, width: `${zone.width}%` }}>
                <Heart className="h-4 w-4" />
              </span>
              <span ref={marker} className="absolute -top-2 h-10 w-1.5 -translate-x-1/2 rounded-full bg-[#2a1f24] shadow-[0_0_0_2px_#fff]" />
            </div>
            <p className="mt-3 text-center text-sm text-[#b03a6e]">
              Tipp {kind === 'cat' ? 'die Kitty' : 'den Poro'} an (oder Leertaste), wenn der Strich im Herz ist
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export function Cuddle({ onDone }: { onDone: () => void }) {
  const [kind, setKind] = useState<Kind | null>(null)
  if (!kind) return <PickAnimal title="Wen willst du cuddlen?" onPick={setKind} onBack={onDone} />
  return <Game kind={kind} onDone={onDone} />
}

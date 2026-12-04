import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { nextPhrase, pickFirst, press, rank, ROUNDS, startState, wpm, type TypeState } from '../engine/typing'
import { loadTrack, saveTrack } from './trackStore'

const GLYPHS = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ012345789Z:."=*+-<>|'
const glyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]!
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const GREEN = '#00ff66'
const MONO = '"Courier New", Courier, ui-monospace, monospace'

/** Shared with the canvas loop without re-rendering: how fast we fly, warp tunnel, glitch, rain brightness. */
interface Fx {
  speed: number
  warp: number
  warpTarget: number
  glitchUntil: number
  rain: number
}

type Phase = 'title' | 'enter' | 'type' | 'exit' | 'warp' | 'end'

// ---------------------------------------------------------------------------------------------
// Canvas world: a city of code towers flying past, falling code rain, and the warp tunnel.
// ---------------------------------------------------------------------------------------------

const CELL = 12
const FACE_W = 8
const FACE_H = 32
const FAR = 70
const GROUND = 1.3

function paintCell(g: CanvasRenderingContext2D, x: number, y: number) {
  g.fillStyle = '#010d05'
  g.fillRect(x * CELL, y * CELL, CELL, CELL)
  const r = Math.random()
  if (r > 0.55) return
  g.fillStyle = r < 0.05 ? '#b8ffd0' : `rgba(0,${150 + Math.floor(Math.random() * 105)},70,${0.3 + Math.random() * 0.6})`
  g.fillText(glyph(), x * CELL + CELL / 2, y * CELL + CELL / 2 + 1)
}

function makeFace() {
  const c = document.createElement('canvas')
  c.width = FACE_W * CELL
  c.height = FACE_H * CELL
  const g = c.getContext('2d')!
  g.font = `${CELL - 1}px "MS Gothic", monospace`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  for (let y = 0; y < FACE_H; y++) for (let x = 0; x < FACE_W; x++) paintCell(g, x, y)
  return c
}

interface Tower {
  x: number
  hw: number
  h: number
  d: number
  z: number
  face: number
}
const tower = (z: number): Tower => {
  const side = Math.random() < 0.5 ? -1 : 1
  return { x: side * (1.9 + Math.random() * 9), hw: 0.5 + Math.random() * 1.1, h: 3 + Math.random() * 11, d: 1 + Math.random() * 3, z, face: Math.floor(Math.random() * 6) }
}

function useWorld(cityRef: RefObject<HTMLCanvasElement | null>, rainRef: RefObject<HTMLCanvasElement | null>, fx: RefObject<Fx>) {
  useEffect(() => {
    const city = cityRef.current
    const rain = rainRef.current
    const g1 = city?.getContext('2d')
    const g2 = rain?.getContext('2d')
    if (!city || !rain || !g1 || !g2) return

    const faces = Array.from({ length: 6 }, makeFace)
    const towers = Array.from({ length: 48 }, (_, i) => tower(1 + (i * FAR) / 48))
    const streaks = Array.from({ length: 240 }, () => ({ a: Math.random() * Math.PI * 2, r: Math.random(), v: 0.4 + Math.random() }))
    const FS = 16
    let W = 0
    let H = 0
    let dpr = 1
    let cols: { acc: number; y: number; v: number; prev: string }[] = []

    const resize = () => {
      dpr = Math.min(1.5, window.devicePixelRatio || 1)
      W = window.innerWidth
      H = window.innerHeight
      for (const c of [city, rain]) {
        c.width = Math.round(W * dpr)
        c.height = Math.round(H * dpr)
      }
      g1.setTransform(dpr, 0, 0, dpr, 0, 0)
      g2.setTransform(dpr, 0, 0, dpr, 0, 0)
      cols = Array.from({ length: Math.ceil(W / FS) }, () => ({ acc: 0, y: -Math.floor(Math.random() * 60), v: 10 + Math.random() * 16, prev: glyph() }))
    }
    resize()
    window.addEventListener('resize', resize)

    let travel = 0
    let prev = performance.now()
    let raf = 0
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000)
      prev = now
      const f = fx.current
      f.warp += (f.warpTarget - f.warp) * Math.min(1, dt * 5)
      const speed = f.speed
      const v = 2.5 + speed * 20 + f.warp * 70
      travel += v * dt

      // City
      const fl = H * 0.9
      const cx = W / 2 + Math.sin(now / 3000) * W * 0.02 * (0.3 + speed)
      const cy = H * 0.42 + Math.sin(now / 1700) * 6 * speed
      const sx = (x: number, z: number) => cx + (x * fl) / z
      const sy = (y: number, z: number) => cy + (y * fl) / z
      const bg = g1.createLinearGradient(0, 0, 0, H)
      bg.addColorStop(0, '#000')
      bg.addColorStop(1, '#001407')
      g1.fillStyle = bg
      g1.fillRect(0, 0, W, H)

      // Ground grid rushing toward you.
      g1.lineWidth = 1
      for (let k = 0; k < 36; k++) {
        const z = 1 + k * 2 - (travel % 2)
        if (z < 0.6) continue
        g1.strokeStyle = `rgba(0,255,102,${0.16 * (1 - z / 72)})`
        const y = sy(GROUND, z)
        g1.beginPath()
        g1.moveTo(0, y)
        g1.lineTo(W, y)
        g1.stroke()
      }
      for (let x = -12; x <= 12; x += 2) {
        g1.strokeStyle = 'rgba(0,255,102,.07)'
        g1.beginPath()
        g1.moveTo(sx(x, 0.6), sy(GROUND, 0.6))
        g1.lineTo(sx(x, FAR), sy(GROUND, FAR))
        g1.stroke()
      }

      for (const t of towers) {
        t.z -= v * dt
        if (t.z + t.d < 0.35) Object.assign(t, tower(t.z + FAR))
      }
      towers.sort((a, b) => b.z - a.z)
      for (const t of towers) {
        if (t.z < 0.35) continue
        const z0 = t.z
        const z1 = t.z + t.d
        const fog = clamp01(1 - z0 / FAR)
        g1.globalAlpha = fog * fog
        const inner = t.x > 0 ? t.x - t.hw : t.x + t.hw
        const outer = t.x > 0 ? t.x + t.hw : t.x - t.hw
        // Side wall facing the flight path.
        g1.fillStyle = '#021a0b'
        g1.strokeStyle = 'rgba(0,255,102,.4)'
        g1.beginPath()
        g1.moveTo(sx(inner, z0), sy(GROUND - t.h, z0))
        g1.lineTo(sx(inner, z1), sy(GROUND - t.h, z1))
        g1.lineTo(sx(inner, z1), sy(GROUND, z1))
        g1.lineTo(sx(inner, z0), sy(GROUND, z0))
        g1.closePath()
        g1.fill()
        g1.stroke()
        // Front face: a wall of glyphs.
        const l = sx(Math.min(inner, outer), z0)
        const r = sx(Math.max(inner, outer), z0)
        const top = sy(GROUND - t.h, z0)
        const bot = sy(GROUND, z0)
        g1.drawImage(faces[t.face]!, l, top, r - l, bot - top)
        g1.strokeStyle = 'rgba(140,255,180,.55)'
        g1.strokeRect(l, top, r - l, bot - top)
      }
      g1.globalAlpha = 1
      // Faces flicker: a few cells change every frame.
      const face = faces[Math.floor(Math.random() * faces.length)]!
      const fg = face.getContext('2d')!
      for (let i = 0; i < 8; i++) paintCell(fg, Math.floor(Math.random() * FACE_W), Math.floor(Math.random() * FACE_H))

      // Speed streaks and warp tunnel.
      const I = Math.max(f.warp, speed * 0.7 - 0.15)
      const m = Math.min(W, H)
      const maxR = Math.hypot(W, H) / 2
      if (I > 0.02) {
        g1.lineCap = 'round'
        for (const s of streaks) {
          s.r += s.v * (0.35 + I * 2.6) * dt
          if (s.r > 1) {
            s.r = Math.random() * 0.1
            s.a = Math.random() * Math.PI * 2
          }
          const r0 = s.r * maxR
          const len = (0.03 + I * 0.35) * m * (s.r + 0.15)
          g1.strokeStyle = `rgba(150,255,190,${Math.min(1, I) * (s.r + 0.1)})`
          g1.lineWidth = 1 + I * 2.2 * s.r
          g1.beginPath()
          g1.moveTo(cx + Math.cos(s.a) * r0, cy + Math.sin(s.a) * r0)
          g1.lineTo(cx + Math.cos(s.a) * (r0 + len), cy + Math.sin(s.a) * (r0 + len))
          g1.stroke()
        }
      }
      if (f.warp > 0.02) {
        const glow = g1.createRadialGradient(cx, cy, 0, cx, cy, m * (0.1 + f.warp * 0.5))
        glow.addColorStop(0, `rgba(230,255,240,${f.warp})`)
        glow.addColorStop(0.3, `rgba(0,255,102,${f.warp * 0.5})`)
        glow.addColorStop(1, 'rgba(0,255,102,0)')
        g1.fillStyle = glow
        g1.fillRect(0, 0, W, H)
      }

      // Glitch on a wrong key: slices of the frame jump sideways.
      if (now < f.glitchUntil) {
        for (let i = 0; i < 6; i++) {
          const y = Math.random() * H
          const h = 4 + Math.random() * 34
          g1.drawImage(city, 0, y * dpr, W * dpr, h * dpr, (Math.random() - 0.5) * 60, y, W, h)
        }
      }

      // Code rain on its own layer: heads step down cell by cell, the layer fades instead of clearing.
      g2.globalCompositeOperation = 'destination-out'
      g2.fillStyle = `rgba(0,0,0,${0.05 + f.warp * 0.3})`
      g2.fillRect(0, 0, W, H)
      g2.globalCompositeOperation = 'source-over'
      g2.font = `${FS}px "MS Gothic", "Hiragino Kaku Gothic Pro", monospace`
      g2.textAlign = 'center'
      g2.globalAlpha = f.rain
      cols.forEach((c, i) => {
        c.acc += c.v * (1 + speed * 2.5) * dt
        while (c.acc >= 1) {
          c.acc -= 1
          const x = i * FS + FS / 2
          g2.fillStyle = GREEN
          g2.fillText(c.prev, x, c.y * FS)
          c.y += 1
          c.prev = glyph()
          g2.fillStyle = '#dcffe8'
          g2.fillText(c.prev, x, (c.y + 1) * FS)
          if (c.y * FS > H && Math.random() > 0.96) c.y = -Math.floor(Math.random() * 20)
        }
      })
      g2.globalAlpha = 1

      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [cityRef, rainRef, fx])
}

// ---------------------------------------------------------------------------------------------
// Text that resolves out of the rain: each letter cycles through glyphs, then locks in.
// ---------------------------------------------------------------------------------------------

function useTicker(on: boolean, ms = 45) {
  const [, setT] = useState(0)
  useEffect(() => {
    if (!on) return
    const t = setInterval(() => setT((x) => x + 1), ms)
    return () => clearInterval(t)
  }, [on, ms])
}

function Resolve({ text, at, className = '', style }: { text: string; at: number; className?: string; style?: CSSProperties }) {
  const locks = useMemo(() => [...text].map(() => 150 + Math.random() * 900), [text])
  const done = performance.now() > at + 1100
  useTicker(!done)
  const now = performance.now()
  return (
    <span className={className} style={{ fontFamily: MONO, ...style }} aria-label={text}>
      {[...text].map((ch, i) => (
        <span key={i} aria-hidden className="inline-block text-center" style={{ width: ch === ' ' ? '0.9em' : '0.82em' }}>
          {ch === ' ' ? ' ' : now > at + locks[i]! ? ch : now > at + locks[i]! * 0.35 ? glyph() : ''}
        </span>
      ))}
    </span>
  )
}

const BANNERS: [number, string][] = [
  [20, 'SCHNELL'],
  [40, 'SCHNELLER'],
  [70, 'ÜBERTAKTET'],
  [110, 'LICHTGESCHWINDIGKEIT'],
  [160, 'DU BIST DER CODE'],
]

interface Stats {
  correct: number
  errors: number
  best: number
  typingMs: number
  phraseStart: number
}
const freshStats = (): Stats => ({ correct: 0, errors: 0, best: 0, typingMs: 0, phraseStart: 0 })

export function Simulation({ onExit }: { onExit: () => void }) {
  const cityRef = useRef<HTMLCanvasElement>(null)
  const rainRef = useRef<HTMLCanvasElement>(null)
  const fx = useRef<Fx>({ speed: 0.1, warp: 0, warpTarget: 0, glitchUntil: 0, rain: 1 })
  useWorld(cityRef, rainRef, fx)

  const [phase, setPhase] = useState<Phase>('title')
  const [level, setLevel] = useState(0)
  const [phrase, setPhrase] = useState(() => pickFirst())
  const [ts, setTs] = useState<TypeState>(startState)
  const [revealAt, setRevealAt] = useState(() => performance.now())
  const [zoom, setZoom] = useState<{ s: number; o: string; t: string; fade: boolean }>({ s: 1, o: '50% 50%', t: 'none', fade: false })
  const [pivot, setPivot] = useState<number | null>(null)
  const [hud, setHud] = useState({ wpm: 0, speed: 0 })
  const [banner, setBanner] = useState<{ text: string; n: number } | null>(null)
  const [wrongAt, setWrongAt] = useState(0)
  const [track, setTrack] = useState<File | null>(null)
  const stats = useRef<Stats>(freshStats())
  const used = useRef(new Set<string>())
  const keyTimes = useRef<number[]>([])
  const letters = useRef<(HTMLSpanElement | null)[]>([])
  const input = useRef<HTMLInputElement>(null)
  const audio = useRef<HTMLAudioElement | null>(null)
  const gain = useRef<{ ctx: AudioContext; node: GainNode } | null>(null)
  const timers = useRef<number[]>([])
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms))

  useEffect(() => {
    void loadTrack().then(setTrack)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onExit()
    window.addEventListener('keydown', esc)
    const ts = timers.current
    return () => {
      window.removeEventListener('keydown', esc)
      document.body.style.overflow = overflow
      ts.forEach(clearTimeout)
      audio.current?.pause()
      void gain.current?.ctx.close()
    }
  }, [onExit])

  useEffect(() => {
    fx.current.rain = phase === 'title' || phase === 'end' ? 1 : 0.35
  }, [phase])

  // Live speed: words per minute over the last five seconds plus the combo drive every effect.
  // The music swells with progress through the run and with speed.
  useEffect(() => {
    const t = setInterval(() => {
      const now = performance.now()
      keyTimes.current = keyTimes.current.filter((k) => now - k < 5000)
      const live = wpm(keyTimes.current.length, 5000)
      const speed = phase === 'title' || phase === 'end' ? 0.1 : clamp01((live - 20) / 70) * 0.65 + clamp01(ts.combo / 80) * 0.35
      fx.current.speed += (speed - fx.current.speed) * 0.5
      setHud({ wpm: live, speed })
      const g = gain.current
      if (g) {
        const progress = phase === 'end' ? 1 : (level + ts.pos / phrase.length) / ROUNDS
        g.node.gain.setTargetAtTime(Math.min(1, 0.12 + 0.72 * progress + 0.16 * speed), g.ctx.currentTime, 0.6)
      }
    }, 200)
    return () => clearInterval(t)
  }, [phase, level, ts, phrase])

  const startMusic = () => {
    if (!track || gain.current) return
    const el = new Audio(URL.createObjectURL(track))
    el.loop = true
    const ctx = new AudioContext()
    const node = ctx.createGain()
    node.gain.value = 0.05
    ctx.createMediaElementSource(el).connect(node).connect(ctx.destination)
    audio.current = el
    gain.current = { ctx, node }
    void el.play()
  }

  const begin = () => {
    startMusic()
    stats.current = freshStats()
    used.current = new Set([phrase])
    setLevel(0)
    setTs(startState())
    setPivot(null)
    setPhase('enter')
    setRevealAt(performance.now())
    input.current?.focus()
  }

  // Enter: the new text comes out of the letter we dove into, shrinking from huge to normal.
  useLayoutEffect(() => {
    if (phase !== 'enter') return
    const el = letters.current[0]
    const o = el ? `${el.offsetLeft + el.offsetWidth / 2}px ${el.offsetTop + el.offsetHeight / 2}px` : '50% 50%'
    setZoom({ s: 9, o, t: 'none', fade: false })
    const raf = requestAnimationFrame(() =>
      requestAnimationFrame(() => setZoom({ s: 1, o, t: 'transform 1100ms cubic-bezier(.16,.84,.24,1), opacity 600ms ease-out', fade: false })),
    )
    later(() => {
      stats.current.phraseStart = performance.now()
      setPhase('type')
    }, 750)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, phrase])

  const finishPhrase = () => {
    stats.current.typingMs += performance.now() - stats.current.phraseStart
    if (level + 1 >= ROUNDS) {
      fx.current.warpTarget = 1
      setPhase('warp')
      later(() => {
        fx.current.warpTarget = 0
        setPhase('end')
        setRevealAt(performance.now())
      }, 1400)
      return
    }
    const next = nextPhrase(phrase, used.current, level + 1)
    used.current.add(next.phrase)
    const el = letters.current[next.pivot]
    const o = el ? `${el.offsetLeft + el.offsetWidth / 2}px ${el.offsetTop + el.offsetHeight / 2}px` : '50% 50%'
    setPivot(next.pivot)
    setZoom({ s: 1, o, t: 'none', fade: true })
    setPhase('exit')
    requestAnimationFrame(() =>
      requestAnimationFrame(() => setZoom({ s: 48, o, t: 'transform 950ms cubic-bezier(.7,0,.84,0), opacity 950ms ease-in', fade: true })),
    )
    later(() => {
      fx.current.warpTarget = 1
      setPhase('warp')
    }, 800)
    later(() => {
      fx.current.warpTarget = 0
      setPhrase(next.phrase)
      setTs(startState())
      setPivot(null)
      setLevel((l) => l + 1)
      setRevealAt(performance.now())
      setPhase('enter')
    }, 1500)
  }

  const type = (ch: string) => {
    if (phase !== 'type') return
    const r = press(phrase, ts, ch)
    setTs(r.state)
    if (!r.hit) {
      stats.current.errors++
      fx.current.glitchUntil = performance.now() + 160
      setWrongAt(performance.now())
      return
    }
    stats.current.correct++
    stats.current.best = Math.max(stats.current.best, r.state.combo)
    keyTimes.current.push(performance.now())
    const b = BANNERS.find(([n]) => n === r.state.combo)
    if (b) setBanner({ text: b[1], n: r.state.combo })
    if (r.done) finishPhrase()
  }

  const refocus = useCallback(() => input.current?.focus(), [])
  const restart = () => {
    const first = pickFirst()
    setPhrase(first)
    used.current = new Set([first])
    stats.current = freshStats()
    setLevel(0)
    setTs(startState())
    setPivot(null)
    setPhase('enter')
    setRevealAt(performance.now())
    input.current?.focus()
  }

  const playing = phase === 'enter' || phase === 'type' || phase === 'exit' || phase === 'warp'
  const recentError = performance.now() - wrongAt < 260
  const chroma = 0.5 + hud.speed * 5
  const fontPx = Math.max(28, Math.min(72, 2600 / phrase.length))
  const words = useMemo(() => {
    const out: { word: string; start: number }[] = []
    let i = 0
    for (const w of phrase.split(' ')) {
      out.push({ word: w, start: i })
      i += w.length + 1
    }
    return out
  }, [phrase])
  const depth = useMemo(() => words.map(() => Math.round((Math.random() - 0.5) * 120)), [words])
  // Brainfuck grows with the level: tilt, then depth layers, then waves, then the whole block rolls.
  const tilt = level >= 2
  const layered = level >= 4
  const wave = level >= 6
  const roll = level >= 8
  useTicker(phase === 'enter' || (phase === 'type' && recentError), 50)

  const st = stats.current
  const avg = wpm(st.correct, st.typingMs)
  const acc = st.correct + st.errors ? Math.round((st.correct / (st.correct + st.errors)) * 100) : 100

  return createPortal(
    <div className="fixed inset-0 z-[95] select-none overflow-hidden bg-black text-[#00ff66]" onClick={refocus} style={{ fontFamily: MONO }}>
      <canvas ref={cityRef} className="absolute inset-0 h-full w-full" />
      <canvas ref={rainRef} className="absolute inset-0 h-full w-full mix-blend-screen" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,.85))]" />

      <input
        ref={input}
        aria-label="Texteingabe"
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        className="fixed left-0 top-0 h-px w-px opacity-0"
        onInput={(e) => {
          const v = e.currentTarget.value
          e.currentTarget.value = ''
          for (const ch of v) type(ch)
        }}
        onBlur={() => playing && setTimeout(refocus, 0)}
      />

      <button
        type="button"
        onClick={onExit}
        className="absolute right-4 top-4 z-20 rounded border border-[#00ff66]/40 px-3 py-1 text-xs tracking-[0.3em] text-[#00ff66]/80 hover:border-[#00ff66] hover:text-[#00ff66]">
        ESC · VERLASSEN
      </button>

      {phase === 'title' && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-8 px-6 text-center">
          <Resolve
            text="SIMULATION"
            at={revealAt}
            className="text-4xl font-bold tracking-[0.25em] [text-shadow:0_0_18px_#00ff66,0_0_40px_rgba(0,255,102,.5)] sm:text-7xl"
          />
          <p className="max-w-md text-sm leading-relaxed text-[#9dffc0] [animation:fade-in_1s_ease-out_1.2s_both]">
            Tippe dich von Text zu Text durch die Stadt aus Code. Je schneller du bist, desto tiefer fällst du.
          </p>
          <div className="flex flex-col items-center gap-2 text-xs text-[#9dffc0]/80 [animation:fade-in_1s_ease-out_1.5s_both]">
            {track ? (
              <span>♪ {track.name}</span>
            ) : (
              <span>Keine Musik geladen. Die MP3 bleibt nur in diesem Browser.</span>
            )}
            <label className="cursor-pointer rounded border border-[#00ff66]/40 px-3 py-1 tracking-[0.2em] hover:border-[#00ff66] hover:text-[#00ff66]">
              {track ? 'ANDERE MUSIK' : 'MUSIK LADEN'}
              <input
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (!f) return
                  setTrack(f)
                  void saveTrack(f)
                }}
              />
            </label>
          </div>
          <button
            type="button"
            autoFocus
            onClick={begin}
            className="border border-[#00ff66] bg-[#00ff66]/10 px-10 py-3 text-lg font-bold tracking-[0.5em] shadow-[0_0_30px_-6px_#00ff66] transition hover:bg-[#00ff66] hover:text-black [animation:fade-in_1s_ease-out_1.8s_both]">
            EINTRETEN
          </button>
        </div>
      )}

      {playing && (
        <>
          {/* HUD */}
          <div className="num pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-4 p-4 pt-16 text-xs sm:pr-48 sm:pt-4 tracking-[0.2em] sm:text-sm">
            <span>
              EBENE {String(level + 1).padStart(2, '0')}/{ROUNDS}
            </span>
            <span className="flex gap-1">
              {Array.from({ length: ROUNDS }, (_, i) => (
                <span key={i} className={`h-1.5 w-4 sm:w-6 ${i < level ? 'bg-[#00ff66] shadow-[0_0_8px_#00ff66]' : i === level ? 'bg-[#00ff66]/50' : 'bg-[#00ff66]/15'}`} />
              ))}
            </span>
          </div>
          <div className="num pointer-events-none absolute bottom-0 left-0 z-10 flex gap-6 p-4 text-xs tracking-[0.2em] sm:text-sm">
            <span>
              <span className="text-2xl font-bold text-white [text-shadow:0_0_12px_#00ff66] sm:text-3xl">{String(hud.wpm).padStart(3, '0')}</span> WPM
            </span>
            <span>
              <span className="text-2xl font-bold text-white sm:text-3xl">{ts.combo}</span> COMBO
            </span>
          </div>
          <div className="pointer-events-none absolute bottom-0 right-0 z-10 p-4">
            <div className="h-24 w-2 overflow-hidden bg-[#00ff66]/15">
              <div className="w-full bg-[#00ff66] shadow-[0_0_12px_#00ff66] transition-[height,margin] duration-200" style={{ height: `${hud.speed * 100}%`, marginTop: `${(1 - hud.speed) * 100}%` }} />
            </div>
          </div>

          {banner && (
            <div key={banner.n} className="pointer-events-none absolute inset-x-0 top-[16%] z-10 text-center text-2xl font-bold text-white [animation:mx-banner_1400ms_ease-out_both] [text-shadow:0_0_20px_#00ff66,0_0_50px_#00ff66] sm:text-5xl">
              {banner.text}
            </div>
          )}

          {/* Dark pool behind the text, so it stays readable over the rain. */}
          <div className="pointer-events-none absolute inset-0 z-[4] bg-[radial-gradient(ellipse_65%_40%_at_center,rgba(0,0,0,.82),transparent)]" />
          {/* The text, nested so each layer can move on its own. */}
          <div className={`absolute inset-0 z-[5] flex items-center justify-center px-6 [perspective:1000px] ${phase === 'warp' ? 'opacity-0' : ''}`}>
            <div key={st.errors} className={recentError ? '[animation:mx-shake_260ms_linear]' : ''} style={{ transformStyle: 'preserve-3d' }}>
              <div className={roll ? '[animation:mx-roll_9s_ease-in-out_infinite]' : ''} style={{ transformStyle: 'preserve-3d' }}>
                <div className={tilt ? '[animation:mx-tilt_7s_ease-in-out_infinite_alternate]' : ''} style={{ transformStyle: 'preserve-3d' }}>
                  <div
                    className="relative flex max-w-[min(92vw,1100px)] flex-wrap justify-center gap-y-[0.35em] font-bold"
                    style={{
                      transform: `scale(${zoom.s})`,
                      transformOrigin: zoom.o,
                      transition: zoom.t,
                      opacity: phase === 'enter' && zoom.s > 1 ? 0.2 : 1,
                      fontSize: `max(17px, min(${fontPx}px, ${(fontPx / 9.5).toFixed(1)}vw))`,
                      transformStyle: 'preserve-3d',
                    }}>
                    {words.map(({ word, start }, w) => (
                      <span
                        key={start}
                        className={`inline-flex whitespace-nowrap ${layered ? '[animation:mx-depth_6s_ease-in-out_infinite]' : ''}`}
                        style={{ '--z': `${depth[w]}px`, animationDelay: `${-w * 0.7}s`, transformStyle: 'preserve-3d' } as CSSProperties}>
                        {[...word, ...(start + word.length < phrase.length ? [' '] : [])].map((ch, j) => {
                          const i = start + j
                          const doneCh = i < ts.pos
                          const cur = i === ts.pos && phase === 'type'
                          const hidden = zoom.fade && i !== pivot
                          const locked = performance.now() > revealAt + 120 + (i % 17) * 40
                          return (
                            <span
                              key={i}
                              ref={(el) => {
                                letters.current[i] = el
                              }}
                              className={`relative inline-block text-center transition-[opacity,color] duration-500 ${wave ? '[animation:mx-wave_2.2s_ease-in-out_infinite]' : ''}`}
                              style={{
                                width: ch === ' ' ? '0.7em' : '0.8em',
                                animationDelay: `${-i * 0.09}s`,
                                opacity: hidden ? 0 : doneCh ? 1 : 0.88,
                                color: cur && recentError ? '#ff3b5c' : doneCh || i === pivot ? '#eafff0' : cur ? '#ffffff' : GREEN,
                                textShadow: doneCh
                                  ? `${chroma}px 0 rgba(255,0,90,.55), ${-chroma}px 0 rgba(0,200,255,.55), 0 0 14px #00ff66, 0 0 32px rgba(0,255,102,.6)`
                                  : '0 0 3px #000, 0 0 12px #000, 0 0 10px rgba(0,255,102,.6)',
                              }}>
                              {phase === 'enter' && !locked ? glyph() : ch === ' ' ? ' ' : ch}
                              {cur && <span className="absolute inset-x-[8%] -bottom-[0.12em] h-[0.09em] bg-white shadow-[0_0_10px_#00ff66] [animation:mx-cursor_0.9s_steps(1)_infinite]" />}
                            </span>
                          )
                        })}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
          {phase === 'type' && level === 0 && ts.pos === 0 && (
            <p className="pointer-events-none absolute inset-x-0 bottom-[18%] z-10 text-center text-xs tracking-[0.3em] text-[#9dffc0]/80 [animation:fade-in_600ms_ease-out_both]">
              TIPPE DEN TEXT · FEHLER HALTEN DICH FEST
            </p>
          )}
        </>
      )}

      {phase === 'end' && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-6 px-6 text-center">
          <Resolve text="SIMULATION BEENDET" at={revealAt} className="text-2xl font-bold tracking-[0.2em] [text-shadow:0_0_18px_#00ff66] sm:text-5xl" />
          <Resolve text={rank(avg).toUpperCase()} at={revealAt + 600} className="text-xl tracking-[0.3em] text-white [text-shadow:0_0_14px_#00ff66] sm:text-3xl" />
          <div className="num grid grid-cols-2 gap-x-10 gap-y-4 text-left text-sm tracking-[0.2em] [animation:fade-in_800ms_ease-out_1.4s_both] sm:grid-cols-4">
            {[
              ['WPM', String(avg)],
              ['GENAUIGKEIT', `${acc} %`],
              ['BESTE COMBO', String(st.best)],
              ['ZEIT', `${Math.round(st.typingMs / 1000)} s`],
            ].map(([k, v]) => (
              <div key={k}>
                <div className="text-[10px] text-[#9dffc0]/70">{k}</div>
                <div className="text-3xl font-bold text-white [text-shadow:0_0_12px_#00ff66]">{v}</div>
              </div>
            ))}
          </div>
          <div className="flex gap-3 [animation:fade-in_800ms_ease-out_1.8s_both]">
            <button type="button" onClick={restart} className="border border-[#00ff66] bg-[#00ff66]/10 px-6 py-2 font-bold tracking-[0.3em] hover:bg-[#00ff66] hover:text-black">
              NOCHMAL
            </button>
            <button type="button" onClick={onExit} className="border border-[#00ff66]/40 px-6 py-2 tracking-[0.3em] hover:border-[#00ff66]">
              VERLASSEN
            </button>
          </div>
        </div>
      )}
    </div>,
    document.body,
  )
}

import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { Heart, HeartBurst, PickAnimal, type Kind } from './critters'

/** Canvas space; the paws, the paint and the gloss all share it. */
const W = 800
const H = 520

type Pattern = 'solid' | 'dots' | 'stripes' | 'hearts' | 'glitter' | 'gold' | 'silver'
type Stamp = 'goldball' | 'silverball' | 'pearl' | 'gem' | 'heart' | 'star'
type Tool = { kind: 'brush'; pattern: Pattern } | { kind: 'stamp'; stamp: Stamp }

const COLORS = ['#ff5c93', '#ff9cc2', '#ffd1e3', '#e63946', '#ff8a3d', '#ffd166', '#8bd3a8', '#5ec8e5', '#7b8cff', '#b388ff', '#ffffff', '#2a1f24']
const SIZES = [6, 12, 22, 36]
const PATTERNS: { id: Pattern; label: string }[] = [
  { id: 'solid', label: 'Uni' },
  { id: 'dots', label: 'Punkte' },
  { id: 'stripes', label: 'Streifen' },
  { id: 'hearts', label: 'Herzchen' },
  { id: 'glitter', label: 'Glitzer' },
  { id: 'gold', label: 'Gold' },
  { id: 'silver', label: 'Silber' },
]
const STAMPS: { id: Stamp; label: string }[] = [
  { id: 'goldball', label: 'Goldkugel' },
  { id: 'silverball', label: 'Silberkugel' },
  { id: 'pearl', label: 'Perle' },
  { id: 'gem', label: 'Strass' },
  { id: 'heart', label: 'Herz' },
  { id: 'star', label: 'Stern' },
]

const LOOK: Record<Kind, { fur: string; bean: string; claw: string; line: string }> = {
  poro: { fur: '#3a3541', bean: '#58515f', claw: '#efe8f0', line: '#141117' },
  cat: { fur: '#fff1e6', bean: '#ffb3c7', claw: '#ffffff', line: '#c98f7a' },
}

/** Ellipse as an SVG path, rotated by deg; also valid input for Path2D. */
function ellipse(cx: number, cy: number, rx: number, ry: number, deg = 0) {
  const a = (deg * Math.PI) / 180
  const dx = rx * Math.cos(a)
  const dy = rx * Math.sin(a)
  return `M${cx - dx} ${cy - dy}a${rx} ${ry} ${deg} 1 0 ${2 * dx} ${2 * dy}a${rx} ${ry} ${deg} 1 0 ${-2 * dx} ${-2 * dy}z`
}

const PALM_Y = 335
const TOES = [
  [-92, -112, 44],
  [-34, -160, 47],
  [34, -160, 47],
  [92, -112, 44],
] as const
const PAW_X = [235, 565]
const PAWS = PAW_X.map((cx) => ({
  cx,
  palm: ellipse(cx, PALM_Y, 120, 104),
  toes: TOES.map(([dx, dy, r]) => ellipse(cx + dx, PALM_Y + dy, r, r * 1.05)),
  claws: TOES.map(([dx, dy, r]) => ellipse(cx + dx * 1.12, PALM_Y + dy - r - 4, 12, 19, dx * 0.22)),
  beans: [ellipse(cx, PALM_Y + 22, 58, 46), ...TOES.map(([dx, dy, r]) => ellipse(cx + dx, PALM_Y + dy + 5, r * 0.5, r * 0.58))],
}))
/** Union of both paws: paint never leaves it. Same winding everywhere, so nonzero fill joins the parts. */
const SILHOUETTE = PAWS.map((p) => [p.palm, ...p.toes, ...p.claws].join('')).join('')

const GOLD = ['#8a6a2a', '#f7e08a', '#c9a24a', '#fff3b0', '#a8842f']
const SILVER = ['#8d939c', '#f4f6f8', '#b8bec6', '#ffffff', '#9aa1aa']

function bands(ctx: CanvasRenderingContext2D, stops: string[]) {
  const g = ctx.createLinearGradient(0, 0, W, H)
  const n = 10
  for (let i = 0; i <= n * stops.length - 1; i++) g.addColorStop(i / (n * stops.length - 1), stops[i % stops.length]!)
  return g
}

function tile(size: number, draw: (t: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  draw(c.getContext('2d')!)
  return c
}

function strokeStyle(ctx: CanvasRenderingContext2D, pattern: Pattern, color: string): string | CanvasGradient | CanvasPattern {
  const light = color === '#ffffff' ? '#ff9cc2' : '#ffffff'
  switch (pattern) {
    case 'gold':
      return bands(ctx, GOLD)
    case 'silver':
      return bands(ctx, SILVER)
    case 'dots':
      return ctx.createPattern(
        tile(18, (t) => {
          t.fillStyle = color
          t.fillRect(0, 0, 18, 18)
          t.fillStyle = light
          t.beginPath()
          t.arc(9, 9, 3.2, 0, Math.PI * 2)
          t.fill()
        }),
        'repeat',
      )!
    case 'stripes':
      return ctx.createPattern(
        tile(16, (t) => {
          t.fillStyle = color
          t.fillRect(0, 0, 16, 16)
          t.strokeStyle = light
          t.lineWidth = 4
          for (const o of [-16, 0, 16]) {
            t.beginPath()
            t.moveTo(o, 16)
            t.lineTo(o + 16, 0)
            t.stroke()
          }
        }),
        'repeat',
      )!
    case 'hearts':
      return ctx.createPattern(
        tile(24, (t) => {
          t.fillStyle = color
          t.fillRect(0, 0, 24, 24)
          t.fillStyle = light
          t.translate(6, 6)
          t.scale(0.5, 0.5)
          t.fill(new Path2D('M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z'))
        }),
        'repeat',
      )!
    default:
      return color
  }
}

function drawStamp(ctx: CanvasRenderingContext2D, stamp: Stamp, x: number, y: number, s: number, color: string) {
  const ball = (stops: string[]) => {
    const g = ctx.createRadialGradient(x - s * 0.35, y - s * 0.35, s * 0.1, x, y, s)
    stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c))
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(x, y, s, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(255,255,255,.85)'
    ctx.beginPath()
    ctx.arc(x - s * 0.35, y - s * 0.38, s * 0.22, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.save()
  ctx.shadowColor = 'rgba(40,10,30,.35)'
  ctx.shadowBlur = s * 0.5
  ctx.shadowOffsetY = s * 0.2
  if (stamp === 'goldball') ball(['#fffbe0', '#f2cf63', '#c29a3a', '#7a5a18'])
  else if (stamp === 'silverball') ball(['#ffffff', '#dfe3e8', '#a7aeb7', '#5f656e'])
  else if (stamp === 'pearl') ball(['#ffffff', '#fbf3f7', '#ead9e3', '#c7b0bf'])
  else if (stamp === 'gem') {
    const g = ctx.createLinearGradient(x - s, y - s, x + s, y + s)
    g.addColorStop(0, '#ffffff')
    g.addColorStop(0.45, '#cdeeff')
    g.addColorStop(0.7, '#ffd1ea')
    g.addColorStop(1, '#a9c8ff')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.moveTo(x, y - s)
    ctx.lineTo(x + s, y)
    ctx.lineTo(x, y + s)
    ctx.lineTo(x - s, y)
    ctx.closePath()
    ctx.fill()
    ctx.shadowColor = 'transparent'
    ctx.strokeStyle = 'rgba(255,255,255,.9)'
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(x - s, y)
    ctx.lineTo(x + s, y)
    ctx.moveTo(x, y - s)
    ctx.lineTo(x, y + s)
    ctx.stroke()
  } else if (stamp === 'heart') {
    ctx.translate(x - s, y - s * 1.05)
    ctx.scale(s / 12, s / 12)
    ctx.fillStyle = color === '#ffffff' ? '#ff5c93' : color
    ctx.fill(new Path2D('M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z'))
    ctx.shadowColor = 'transparent'
    ctx.fillStyle = 'rgba(255,255,255,.7)'
    ctx.beginPath()
    ctx.ellipse(8, 9, 2, 1.3, -0.6, 0, Math.PI * 2)
    ctx.fill()
  } else {
    const g = ctx.createRadialGradient(x, y, 0, x, y, s)
    g.addColorStop(0, '#fffbe0')
    g.addColorStop(1, '#e5b740')
    ctx.fillStyle = g
    ctx.beginPath()
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? s * 0.45 : s
      const a = (i * Math.PI) / 5 - Math.PI / 2
      ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r)
    }
    ctx.closePath()
    ctx.fill()
  }
  ctx.restore()
}

function glitter(ctx: CanvasRenderingContext2D, a: { x: number; y: number }, b: { x: number; y: number }, size: number, color: string) {
  const steps = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y) / 3)
  const palette = [color, color, '#ffffff', '#fff3b0', '#ffd1e3']
  for (let i = 0; i <= steps; i++) {
    const cx = a.x + ((b.x - a.x) * i) / steps
    const cy = a.y + ((b.y - a.y) * i) / steps
    for (let k = 0; k < size / 3; k++) {
      const r = Math.random() * (size / 2)
      const t = Math.random() * Math.PI * 2
      ctx.fillStyle = palette[Math.floor(Math.random() * palette.length)]!
      ctx.beginPath()
      ctx.arc(cx + Math.cos(t) * r, cy + Math.sin(t) * r, 0.7 + Math.random() * 1.6, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

/** Swatch previews of the patterns, as CSS. */
function swatch(p: Pattern, c: string) {
  const l = c === '#ffffff' ? '#ff9cc2' : '#ffffff'
  switch (p) {
    case 'dots':
      return { background: `radial-gradient(circle, ${l} 2px, transparent 2.5px) 0 0 / 9px 9px, ${c}` }
    case 'stripes':
      return { background: `repeating-linear-gradient(-45deg, ${c} 0 4px, ${l} 4px 7px)` }
    case 'hearts':
      return { background: c, color: l }
    case 'glitter':
      return { background: `radial-gradient(circle, #fff 1px, transparent 1.5px) 0 0 / 5px 6px, radial-gradient(circle, #fff3b0 1px, transparent 1.5px) 2px 3px / 7px 5px, ${c}` }
    case 'gold':
      return { background: `linear-gradient(135deg, ${GOLD.join(',')})` }
    case 'silver':
      return { background: `linear-gradient(135deg, ${SILVER.join(',')})` }
    default:
      return { background: c }
  }
}

function StampIcon({ stamp }: { stamp: Stamp }) {
  const ball = (a: string, b: string, c: string) => (
    <>
      <defs>
        <radialGradient id={`g-${stamp}`} cx="35%" cy="35%">
          <stop offset="0" stopColor={a} />
          <stop offset=".6" stopColor={b} />
          <stop offset="1" stopColor={c} />
        </radialGradient>
      </defs>
      <circle cx="12" cy="12" r="8" fill={`url(#g-${stamp})`} />
      <circle cx="9" cy="9" r="2" fill="#fff" opacity=".85" />
    </>
  )
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden>
      {stamp === 'goldball' && ball('#fffbe0', '#f2cf63', '#7a5a18')}
      {stamp === 'silverball' && ball('#ffffff', '#c9ced6', '#5f656e')}
      {stamp === 'pearl' && ball('#ffffff', '#f6eef3', '#c7b0bf')}
      {stamp === 'gem' && <path d="M12 3l9 9-9 9-9-9z" fill="#cdeeff" stroke="#9ab8ff" strokeWidth="1" />}
      {stamp === 'heart' && <path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" fill="#ff5c93" />}
      {stamp === 'star' && <path d="M12 3l2.6 6 6.4.5-4.9 4.2 1.5 6.3L12 16.6 6.4 20l1.5-6.3L3 9.5l6.4-.5z" fill="#f2cf63" />}
    </svg>
  )
}

const Bottle = ({ color }: { color: string }) => (
  <svg viewBox="0 0 28 40" className="h-10 w-7" aria-hidden>
    <rect x="9" y="1" width="10" height="13" rx="2.5" fill="#3a2a35" />
    <rect x="11" y="13" width="6" height="4" fill="#5a4652" />
    <rect x="3" y="16" width="22" height="23" rx="7" fill={color} stroke="rgba(80,40,70,.25)" />
    <rect x="6.5" y="19" width="4" height="12" rx="2" fill="#fff" opacity=".55" />
  </svg>
)

const panel = 'rounded-[var(--radius-outer)] bg-[#fff3f8] p-4 shadow-[0_10px_30px_-18px_#d0457a]'
const label = 'mb-2 block text-xs font-bold uppercase tracking-[0.18em] text-[#c0457a]'

function Salon({ kind, onDone }: { kind: Kind; onDone: () => void }) {
  const look = LOOK[kind]
  const canvas = useRef<HTMLCanvasElement>(null)
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null)
  const last = useRef<{ x: number; y: number } | null>(null)
  const history = useRef<ImageData[]>([])
  const [color, setColor] = useState(COLORS[0]!)
  const [size, setSize] = useState(1)
  const [tool, setTool] = useState<Tool>({ kind: 'brush', pattern: 'solid' })
  const [undoable, setUndoable] = useState(0)
  const [phase, setPhase] = useState<'paint' | 'camera' | 'photo'>('paint')

  useEffect(() => {
    const c = canvas.current
    if (!c) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    c.width = W * dpr
    c.height = H * dpr
    const ctx = c.getContext('2d')
    if (!ctx) return
    ctx.scale(dpr, dpr)
    ctx.clip(new Path2D(SILHOUETTE))
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctxRef.current = ctx
  }, [])

  useEffect(() => {
    if (phase !== 'photo') return
    const t = setTimeout(onDone, 4500)
    return () => clearTimeout(t)
  }, [phase, onDone])

  const snapshot = () => {
    const c = canvas.current
    const ctx = ctxRef.current
    if (!c || !ctx) return
    history.current = [...history.current.slice(-14), ctx.getImageData(0, 0, c.width, c.height)]
    setUndoable(history.current.length)
  }
  const undo = () => {
    const prev = history.current.pop()
    if (prev) ctxRef.current?.putImageData(prev, 0, 0)
    setUndoable(history.current.length)
  }
  const clear = () => {
    snapshot()
    ctxRef.current?.clearRect(0, 0, W, H)
  }

  const at = (e: PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H }
  }
  const paint = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const ctx = ctxRef.current
    if (!ctx || tool.kind !== 'brush') return
    const w = SIZES[size]!
    if (tool.pattern === 'glitter') return glitter(ctx, a, b, w * 1.4, color)
    ctx.strokeStyle = strokeStyle(ctx, tool.pattern, color)
    ctx.lineWidth = w
    ctx.beginPath()
    ctx.moveTo(a.x, a.y)
    ctx.lineTo(b.x, b.y)
    ctx.stroke()
  }
  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    snapshot()
    const p = at(e)
    if (tool.kind === 'stamp') {
      if (ctxRef.current) drawStamp(ctxRef.current, tool.stamp, p.x, p.y, [7, 10, 14, 19][size]!, color)
      return
    }
    last.current = p
    paint(p, p)
  }
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!last.current) return
    const p = at(e)
    paint(last.current, p)
    last.current = p
  }
  const up = () => {
    last.current = null
  }

  const chip = (on: boolean) =>
    `flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold transition ${
      on ? 'bg-[#ff5c93] text-white shadow-[0_6px_16px_-6px_#ff5c93]' : 'bg-white text-[#b03a6e] ring-1 ring-[#ffc2da] hover:ring-[#ff5c93]'
    }`

  const photo = phase === 'photo'

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4 py-4 [animation:card-in_500ms_cubic-bezier(.2,.8,.2,1)_both]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <button type="button" onClick={onDone} className="text-sm text-muted hover:text-text">
            ← Zurück ins Café
          </button>
          <h1 className="text-2xl font-black tracking-tight text-[#ff9cc2] sm:text-3xl">Poro Nägelmeisterin</h1>
        </div>
        {phase === 'paint' && (
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={undo} disabled={!undoable} className="rounded-full bg-surface-2 px-4 py-2 text-sm hover:bg-line disabled:opacity-40">
              Rückgängig
            </button>
            <button type="button" onClick={clear} className="rounded-full bg-surface-2 px-4 py-2 text-sm hover:bg-line">
              Alles abwischen
            </button>
            <button
              type="button"
              onClick={() => setPhase('camera')}
              className="flex items-center gap-2 rounded-full bg-[#ff5c93] px-5 py-2 text-sm font-bold text-white shadow-[0_8px_24px_-8px_#ff5c93] transition hover:brightness-110 active:scale-95">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
                <path d="M9 4l-1.5 2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-2.5L15 4zm3 4.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9z" />
              </svg>
              Fertig – Foto machen
            </button>
          </div>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-[1fr_270px]">
        {/* Salon stage: lilac wall, a towel, the two paws. */}
        <div className="relative overflow-hidden rounded-[var(--radius-outer)] bg-[radial-gradient(ellipse_at_top,#fff0f7,#f7d6ec_60%,#e9c6f0)] p-3 sm:p-5">
          <div
            className={`relative mx-auto aspect-[800/520] w-full transition duration-700 ${
              photo ? 'rotate-[-2deg] scale-[.88] rounded-md bg-white p-[2%] pb-[9%] shadow-[0_30px_60px_-15px_rgba(80,20,60,.55)]' : ''
            }`}>
            <div className="relative h-full w-full">
              <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden>
                <rect x="30" y="70" width="740" height="440" rx="44" fill="#ffffff" stroke="#ffc2da" strokeWidth="3" />
                <rect x="30" y="455" width="740" height="16" fill="#ffd1e3" />
                <rect x="30" y="480" width="740" height="8" fill="#ffd1e3" />
                {PAWS.map((p) => (
                  <g key={p.cx}>
                    <path d={[p.palm, ...p.toes, ...p.claws].join('')} fill="none" stroke={look.line} strokeOpacity=".45" strokeWidth="8" />
                    <path d={[p.palm, ...p.toes].join('')} fill={look.fur} />
                    {p.claws.map((c) => (
                      <path key={c} d={c} fill={look.claw} />
                    ))}
                    {p.beans.map((b) => (
                      <path key={b} d={b} fill={look.bean} />
                    ))}
                  </g>
                ))}
              </svg>
              <canvas
                ref={canvas}
                onPointerDown={down}
                onPointerMove={move}
                onPointerUp={up}
                onPointerCancel={up}
                aria-label="Pfoten anmalen"
                className={`absolute inset-0 h-full w-full touch-none ${phase === 'paint' ? (tool.kind === 'stamp' ? 'cursor-copy' : 'cursor-crosshair') : 'pointer-events-none'}`}
              />
              {/* Gloss on top, so polish looks wet and shiny. */}
              <svg viewBox={`0 0 ${W} ${H}`} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
                {PAWS.map((p) => (
                  <g key={p.cx} fill="#fff" opacity=".22">
                    <path d={ellipse(p.cx - 45, PALM_Y - 45, 42, 16, -25)} />
                    {TOES.map(([dx, dy, r]) => (
                      <path key={dx} d={ellipse(p.cx + dx - r * 0.3, PALM_Y + dy - r * 0.4, r * 0.32, r * 0.16, -30)} />
                    ))}
                    {TOES.map(([dx, dy, r]) => (
                      <path key={`c${dx}`} d={ellipse(p.cx + dx * 1.12 - 3, PALM_Y + dy - r - 10, 3, 8, dx * 0.22)} />
                    ))}
                  </g>
                ))}
              </svg>
            </div>
            {photo && (
              <div className="absolute inset-x-0 bottom-[1.5%] text-center font-black text-[#ff5c93] [font-size:clamp(14px,3vw,26px)]">
                Annikas Salon ♥
              </div>
            )}
          </div>

          {phase === 'camera' && <Viewfinder onShoot={() => setPhase('photo')} />}
          {photo && (
            <>
              {/* Portal: the page wrapper animates transform, which would trap a fixed overlay inside it. */}
              {createPortal(<div className="pointer-events-none fixed inset-0 z-[80] bg-white [animation:flash_700ms_ease-out_both]" />, document.body)}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="text-6xl font-black text-white [animation:pop_700ms_cubic-bezier(.2,.8,.2,1)_300ms_both] [paint-order:stroke] [-webkit-text-stroke:10px_#ff5c93] [text-shadow:0_8px_30px_#ff5c93] sm:text-8xl">
                  Cuteeee!!!
                </span>
              </div>
              <HeartBurst />
            </>
          )}
        </div>

        {phase === 'paint' ? (
          <div className="grid content-start gap-3 sm:grid-cols-2 md:grid-cols-1">
            <div className={panel}>
              <span className={label}>Farben</span>
              <div className="grid grid-cols-6 gap-1 md:grid-cols-4">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`Farbe ${c}`}
                    onClick={() => setColor(c)}
                    className={`flex justify-center rounded-lg py-1 transition ${color === c ? '-translate-y-1 bg-[#ffe1ec] ring-2 ring-[#ff5c93]' : 'hover:-translate-y-0.5'}`}>
                    <Bottle color={c} />
                  </button>
                ))}
              </div>
            </div>
            <div className={panel}>
              <span className={label}>Pinselstärke</span>
              <div className="flex items-center justify-between gap-2">
                {SIZES.map((s, i) => (
                  <button
                    key={s}
                    type="button"
                    aria-label={`Pinsel ${i + 1}`}
                    onClick={() => setSize(i)}
                    className={`flex h-12 flex-1 items-center justify-center rounded-xl transition ${size === i ? 'bg-[#ffe1ec] ring-2 ring-[#ff5c93]' : 'bg-white ring-1 ring-[#ffc2da]'}`}>
                    <span className="rounded-full" style={{ width: s * 0.85, height: s * 0.85, background: color, boxShadow: '0 0 0 1px rgba(80,40,70,.25)' }} />
                  </button>
                ))}
              </div>
            </div>
            <div className={panel}>
              <span className={label}>Muster</span>
              <div className="flex flex-wrap gap-1.5">
                {PATTERNS.map((p) => (
                  <button key={p.id} type="button" onClick={() => setTool({ kind: 'brush', pattern: p.id })} className={chip(tool.kind === 'brush' && tool.pattern === p.id)}>
                    <span className="flex h-4 w-4 items-center justify-center rounded-full text-[9px] ring-1 ring-black/10" style={swatch(p.id, color)}>
                      {p.id === 'hearts' ? '♥' : ''}
                    </span>
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            <div className={panel}>
              <span className={label}>Deko</span>
              <div className="flex flex-wrap gap-1.5">
                {STAMPS.map((s) => (
                  <button key={s.id} type="button" onClick={() => setTool({ kind: 'stamp', stamp: s.id })} className={chip(tool.kind === 'stamp' && tool.stamp === s.id)}>
                    <StampIcon stamp={s.id} />
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className={`${panel} flex flex-col items-center justify-center gap-3 text-center`}>
            <Heart className="h-10 w-10 [animation:bob_1.4s_ease-in-out_infinite]" />
            <p className="font-bold text-[#c0457a]">{photo ? 'Foto gespeichert – so cute!' : 'Bitte lächeln …'}</p>
            {photo && (
              <button type="button" onClick={onDone} className="rounded-full bg-[#ff5c93] px-5 py-2 text-sm font-bold text-white hover:brightness-110">
                Zurück ins Café
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

/** In-game camera: frame corners, focus box, REC-style header, one shutter button. */
function Viewfinder({ onShoot }: { onShoot: () => void }) {
  const corner = 'absolute h-10 w-10 border-white'
  return (
    <div className="absolute inset-0 [animation:fade-in_300ms_ease-out_both]">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(20,5,20,.55))]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,transparent_33%,rgba(255,255,255,.25)_33%,rgba(255,255,255,.25)_calc(33%+1px),transparent_calc(33%+1px),transparent_66%,rgba(255,255,255,.25)_66%,rgba(255,255,255,.25)_calc(66%+1px),transparent_calc(66%+1px)),linear-gradient(to_bottom,transparent_33%,rgba(255,255,255,.25)_33%,rgba(255,255,255,.25)_calc(33%+1px),transparent_calc(33%+1px),transparent_66%,rgba(255,255,255,.25)_66%,rgba(255,255,255,.25)_calc(66%+1px),transparent_calc(66%+1px))]" />
      <span className={`${corner} left-4 top-4 border-l-4 border-t-4 rounded-tl-xl`} />
      <span className={`${corner} right-4 top-4 border-r-4 border-t-4 rounded-tr-xl`} />
      <span className={`${corner} bottom-4 left-4 border-b-4 border-l-4 rounded-bl-xl`} />
      <span className={`${corner} bottom-4 right-4 border-b-4 border-r-4 rounded-br-xl`} />
      <span className="absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-lg border-2 border-[#ffe08a] [animation:bob_1.2s_ease-in-out_infinite]" />
      <div className="num absolute left-8 top-7 flex items-center gap-2 text-xs font-bold text-white">
        <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#ff3b5c]" /> FOTO
      </div>
      <div className="num absolute right-8 top-7 text-xs font-bold text-white">ISO 100 · 1/60</div>
      <button
        type="button"
        onClick={onShoot}
        aria-label="Auslöser"
        className="absolute bottom-6 left-1/2 flex h-16 w-16 -translate-x-1/2 items-center justify-center rounded-full bg-white/30 ring-4 ring-white transition hover:scale-105 active:scale-90">
        <span className="h-12 w-12 rounded-full bg-white" />
      </button>
    </div>
  )
}

export function Nails({ onDone }: { onDone: () => void }) {
  const [kind, setKind] = useState<Kind | null>(null)
  if (!kind) return <PickAnimal title="Wessen Tatzen machst du heute?" onPick={setKind} onBack={onDone} />
  return <Salon kind={kind} onDone={onDone} />
}

import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { DODGE_CHANCE, DODGE_PRESSES, findTarget, MAX_HP, pickText, rank, WAVE_KILLS, wpm } from '../engine/typing'
import { loadTrack, saveTrack } from './trackStore'

const GLYPHS = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ012345789Z:."=*+-<>|'
const glyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]!
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const rand = (a: number, b: number) => a + Math.random() * (b - a)
const GREEN = '#00ff66'
const MONO = '"Courier New", Courier, ui-monospace, monospace'

// World
const FAR = 70
const GROUND = 1.3
const SPAWN_Z = 30
const STOP_Z = 3.4
const AGENT_H = 1.85
const DODGE_MS = 1700

// ---------------------------------------------------------------------------------------------
// Sprites: towers and agents are shapes filled with glyphs.
// ---------------------------------------------------------------------------------------------

const CELL = 12
const FACE_W = 8
const FACE_H = 32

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

const SPR_W = 64
const SPR_H = 160
/** Walk frames 0-3, frame 4 is the aiming pose. */
function makeAgent(frame: number) {
  const c = document.createElement('canvas')
  c.width = SPR_W
  c.height = SPR_H
  const g = c.getContext('2d')!
  const swing = frame === 4 ? 0 : Math.sin((frame / 4) * Math.PI * 2)
  const limb = (x: number, y: number, ang: number, w: number, len: number, foot = false) => {
    g.save()
    g.translate(x, y)
    g.rotate(ang)
    g.fillRect(-w / 2, 0, w, len)
    if (foot) g.fillRect(-w / 2, len - 6, w + 5, 7)
    g.restore()
  }
  g.fillStyle = '#fff'
  limb(26, 92, swing * 0.35, 12, 64, true)
  limb(38, 92, -swing * 0.35, 12, 64, true)
  g.beginPath()
  g.moveTo(13, 37)
  g.lineTo(51, 37)
  g.lineTo(47, 98)
  g.lineTo(17, 98)
  g.closePath()
  g.fill()
  limb(13, 39, -swing * 0.3, 10, 52)
  if (frame === 4) {
    // Gun arm forward: foreshortened, the hand with the pistol in front of the chest.
    limb(51, 39, 0.9, 10, 26)
    g.fillRect(28, 52, 16, 12)
  } else limb(51, 39, swing * 0.3, 10, 52)
  g.fillRect(27, 26, 10, 12)
  g.beginPath()
  g.ellipse(32, 16, 10, 13, 0, 0, Math.PI * 2)
  g.fill()
  // Fill the silhouette with code.
  g.globalCompositeOperation = 'source-in'
  g.fillStyle = '#004d1c'
  g.fillRect(0, 0, SPR_W, SPR_H)
  g.globalCompositeOperation = 'source-atop'
  g.font = '7px "MS Gothic", monospace'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  for (let y = 0; y < SPR_H; y += 7)
    for (let x = 0; x < SPR_W; x += 6) {
      g.fillStyle = Math.random() < 0.08 ? '#d8ffe4' : `rgba(0,${160 + Math.floor(Math.random() * 95)},80,${0.5 + Math.random() * 0.5})`
      g.fillText(glyph(), x + 3, y + 4)
    }
  // Details on top: sunglasses, shirt and tie, gun.
  g.globalCompositeOperation = 'source-over'
  g.fillStyle = '#000'
  g.fillRect(21, 12, 22, 6)
  g.fillStyle = '#d8ffe4'
  g.fillRect(24, 13, 4, 1.5)
  g.fillRect(36, 13, 4, 1.5)
  g.fillStyle = 'rgba(200,255,220,.85)'
  g.beginPath()
  g.moveTo(27, 37)
  g.lineTo(32, 52)
  g.lineTo(37, 37)
  g.closePath()
  g.fill()
  g.fillStyle = '#00140a'
  g.beginPath()
  g.moveTo(32, 40)
  g.lineTo(30, 60)
  g.lineTo(32, 66)
  g.lineTo(34, 60)
  g.closePath()
  g.fill()
  if (frame === 4) {
    g.fillStyle = '#000'
    g.fillRect(30, 54, 12, 7)
  }
  return c
}

// ---------------------------------------------------------------------------------------------
// Game state lives in a ref; the canvas loop owns it, React only shows the HUD.
// ---------------------------------------------------------------------------------------------

interface Agent {
  id: number
  x: number
  z: number
  text: string
  typed: number
  speed: number
  state: 'spawn' | 'walk' | 'aim' | 'dead'
  t: number
  walk: number
  fireIn: number
  variant: number
}
interface Bullet {
  x0: number
  z0: number
  xEnd: number
  p: number
  dodgeable: boolean
  dodged: boolean
}
interface Bit {
  x: number
  y: number
  vx: number
  vy: number
  ch: string
  life: number
}
interface Game {
  agents: Agent[]
  bullets: Bullet[]
  bits: Bit[]
  tracers: { x: number; y: number; t: number }[]
  target: number | null
  hp: number
  corruption: number
  hitFlash: number
  glitchUntil: number
  kills: number
  wave: number
  spawnIn: number
  correct: number
  errors: number
  combo: number
  best: number
  started: number
  dodge: { until: number; got: number } | null
  dodgeResult: { ok: boolean; at: number } | null
  dying: number
  keyTimes: number[]
}
const newGame = (): Game => ({
  agents: [],
  bullets: [],
  bits: [],
  tracers: [],
  target: null,
  hp: MAX_HP,
  corruption: 0,
  hitFlash: 0,
  glitchUntil: 0,
  kills: 0,
  wave: 0,
  spawnIn: 1.2,
  correct: 0,
  errors: 0,
  combo: 0,
  best: 0,
  started: performance.now(),
  dodge: null,
  dodgeResult: null,
  dying: 0,
  keyTimes: [],
})

type Phase = 'title' | 'play' | 'dying' | 'end'

let agentId = 0

interface Hud {
  hp: number
  kills: number
  wave: number
  combo: number
  wpm: number
  dodge: { got: number; left: number } | null
  dodgeResult: boolean | null
}

export function Simulation({ onExit }: { onExit: () => void }) {
  const cityRef = useRef<HTMLCanvasElement>(null)
  const rainRef = useRef<HTMLCanvasElement>(null)
  const shakeRef = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const game = useRef<Game>(newGame())
  const phaseRef = useRef<Phase>('title')
  const [phase, setPhaseState] = useState<Phase>('title')
  const [hud, setHud] = useState<Hud>({ hp: MAX_HP, kills: 0, wave: 0, combo: 0, wpm: 0, dodge: null, dodgeResult: null })
  const [banner, setBanner] = useState<{ text: string; n: number } | null>(null)
  const [track, setTrack] = useState<File | null>(null)
  const [final, setFinal] = useState({ kills: 0, wave: 0, wpm: 0, acc: 100, secs: 0, best: 0 })
  const audio = useRef<{ el: HTMLAudioElement; ctx: AudioContext; gain: GainNode; filter: BiquadFilterNode } | null>(null)

  const setPhase = useCallback((p: Phase) => {
    phaseRef.current = p
    setPhaseState(p)
  }, [])
  const say = useCallback((text: string) => setBanner((b) => ({ text, n: (b?.n ?? 0) + 1 })), [])

  useEffect(() => {
    void loadTrack().then(setTrack)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onExit()
    window.addEventListener('keydown', esc)
    return () => {
      window.removeEventListener('keydown', esc)
      document.body.style.overflow = overflow
      audio.current?.el.pause()
      void audio.current?.ctx.close()
    }
  }, [onExit])

  // ------------------------------------------------------------------------------------------
  // Main loop: world, agents, bullets, corruption.
  // ------------------------------------------------------------------------------------------
  useEffect(() => {
    const city = cityRef.current
    const rain = rainRef.current
    const g1 = city?.getContext('2d')
    const g2 = rain?.getContext('2d')
    if (!city || !rain || !g1 || !g2) return

    const faces = Array.from({ length: 6 }, makeFace)
    const agentSprites = Array.from({ length: 3 }, () => Array.from({ length: 5 }, (_, f) => makeAgent(f)))
    const towers = Array.from({ length: 48 }, (_, i) => tower(1 + (i * FAR) / 48))
    const streaks = Array.from({ length: 160 }, () => ({ a: Math.random() * Math.PI * 2, r: Math.random(), v: 0.4 + Math.random() }))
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
    let runPhase = 0
    let prev = performance.now()
    let hudAt = 0
    let raf = 0

    const hit = (g: Game, now: number) => {
      g.hp -= 1
      g.hitFlash = 1
      g.glitchUntil = now + 650
      g.combo = 0
      if (g.hp <= 0 && phaseRef.current === 'play') {
        g.dying = now
        g.target = null
        setPhase('dying')
      }
    }

    const frame = (now: number) => {
      const realDt = Math.min(0.05, (now - prev) / 1000)
      prev = now
      const g = game.current
      const phase = phaseRef.current
      const playing = phase === 'play'
      const slow = g.dodge ? 0.18 : 1
      const dt = realDt * slow
      const targetCorr = phase === 'title' ? 0 : phase === 'dying' || phase === 'end' ? 1 : 1 - g.hp / MAX_HP
      g.corruption += (targetCorr - g.corruption) * Math.min(1, realDt * 3)
      g.hitFlash = Math.max(0, g.hitFlash - realDt * 2.5)
      const corr = g.corruption

      // ---- Simulation step ----
      if (playing) {
        g.spawnIn -= dt
        const alive = g.agents.filter((a) => a.state !== 'dead')
        const maxAlive = Math.min(6, 2 + Math.floor(g.wave / 2))
        if (g.spawnIn <= 0 && alive.length < maxAlive) {
          const taken = new Set(alive.map((a) => a.text[0]!))
          g.agents.push({
            id: agentId++,
            x: rand(-2.1, 2.1),
            z: SPAWN_Z + rand(-3, 3),
            text: pickText(g.wave, taken),
            typed: 0,
            speed: 1.7 + g.wave * 0.22 + rand(-0.2, 0.3),
            state: 'spawn',
            t: 0,
            walk: Math.random(),
            fireIn: 0,
            variant: Math.floor(Math.random() * 3),
          })
          g.spawnIn = Math.max(1.1, 3.6 - g.wave * 0.3) + rand(0, 1)
        }
        for (const a of g.agents) {
          a.t += dt
          if (a.state === 'spawn' && a.t > 1.1) {
            a.state = 'walk'
            a.t = 0
          } else if (a.state === 'walk') {
            a.z -= a.speed * dt
            a.walk += dt * (1.2 + a.speed * 0.4)
            if (a.z <= STOP_Z) {
              a.state = 'aim'
              a.fireIn = 1.1
            }
          } else if (a.state === 'aim') {
            a.fireIn -= dt
            if (a.fireIn <= 0) {
              // 25 % luck: time slows down and you get a chance to dodge.
              const lucky = !!g.dodge || Math.random() < DODGE_CHANCE
              if (lucky && !g.dodge) g.dodge = { until: now + DODGE_MS, got: 0 }
              g.bullets.push({ x0: a.x + 0.12, z0: a.z, xEnd: rand(-0.35, 0.35), p: 0, dodgeable: lucky, dodged: false })
              a.fireIn = Math.max(1.4, 2.8 - g.wave * 0.15)
            }
          }
        }
        // Dodge window: enough space presses in time, or the bullets land.
        if (g.dodge) {
          if (g.dodge.got >= DODGE_PRESSES) {
            for (const b of g.bullets) if (b.dodgeable) b.dodged = true
            g.dodge = null
            g.dodgeResult = { ok: true, at: now }
          } else if (now > g.dodge.until) {
            for (const b of g.bullets) b.dodgeable = false
            g.dodge = null
            g.dodgeResult = { ok: false, at: now }
          }
        }
        for (const b of g.bullets) {
          // Regular bullets take 0.9 s; dodgeable ones are timed to land as the window closes.
          b.p += b.dodgeable && !b.dodged ? realDt / (DODGE_MS / 1000) : dt / 0.9
          if (b.p >= 1 && !b.dodged) hit(g, now)
        }
        g.bullets = g.bullets.filter((b) => b.p < (b.dodged ? 1.4 : 1))
        if (g.kills >= (g.wave + 1) * WAVE_KILLS) {
          g.wave++
          say(`WELLE ${g.wave + 1}`)
        }
      }
      if (phase === 'dying' && now - g.dying > 2600) {
        const ms = now - g.started
        setFinal({
          kills: g.kills,
          wave: g.wave + 1,
          wpm: wpm(g.correct, ms),
          acc: g.correct + g.errors ? Math.round((g.correct / (g.correct + g.errors)) * 100) : 100,
          secs: Math.round(ms / 1000),
          best: g.best,
        })
        setPhase('end')
      }

      // ---- Render: city ----
      const run = phase === 'title' ? 3 : phase === 'end' ? 1.5 : phase === 'dying' ? 0.5 : 6 + g.wave * 0.4
      const v = run * slow
      travel += v * realDt
      runPhase += realDt * (phase === 'play' ? 9 : 3) * slow
      const fl = H * 0.9
      const shake = corr * 10 + g.hitFlash * 18
      const cx = W / 2 + Math.sin(runPhase / 2) * 4
      const cy = H * 0.42 + Math.abs(Math.sin(runPhase)) * (phase === 'play' ? 7 : 2)
      const sx = (x: number, z: number) => cx + (x * fl) / z
      const sy = (y: number, z: number) => cy + (y * fl) / z

      const bg = g1.createLinearGradient(0, 0, 0, H)
      bg.addColorStop(0, '#000')
      bg.addColorStop(1, '#001407')
      g1.fillStyle = bg
      g1.fillRect(0, 0, W, H)
      g1.lineWidth = 1
      for (let k = 0; k < 36; k++) {
        const z = 1 + k * 2 - (travel % 2)
        if (z < 0.6) continue
        g1.strokeStyle = `rgba(0,255,102,${0.18 * (1 - z / 72)})`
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
        t.z -= v * realDt
        if (t.z + t.d < 0.35) Object.assign(t, tower(t.z + FAR))
      }

      // Towers and agents share one depth order.
      const list: { z: number; draw: () => void }[] = []
      for (const t of towers) {
        if (t.z < 0.35) continue
        list.push({
          z: t.z,
          draw: () => {
            const z0 = t.z
            const z1 = t.z + t.d
            const fog = clamp01(1 - z0 / FAR)
            g1.globalAlpha = fog * fog
            const inner = t.x > 0 ? t.x - t.hw : t.x + t.hw
            const outer = t.x > 0 ? t.x + t.hw : t.x - t.hw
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
            const l = sx(Math.min(inner, outer), z0)
            const r = sx(Math.max(inner, outer), z0)
            const top = sy(GROUND - t.h, z0)
            const bot = sy(GROUND, z0)
            g1.drawImage(faces[t.face]!, l, top, r - l, bot - top)
            g1.strokeStyle = 'rgba(140,255,180,.55)'
            g1.strokeRect(l, top, r - l, bot - top)
            g1.globalAlpha = 1
          },
        })
      }
      const labels: (() => void)[] = []
      g.agents.forEach((a, i) => {
        if (a.state === 'dead') return
        list.push({
          z: a.z,
          draw: () => {
            const h = (AGENT_H * fl) / a.z
            const w = h * 0.4
            const x = sx(a.x, a.z) - w / 2
            const y = sy(GROUND, a.z) - h
            const spr = agentSprites[(a.variant + Math.floor(now / 180)) % 3]![a.state === 'aim' ? 4 : Math.floor(a.walk * 4) % 4]!
            g1.globalAlpha = clamp01(1.25 - a.z / FAR)
            g1.shadowColor = GREEN
            g1.shadowBlur = 14
            if (a.state === 'spawn') {
              // Materialise top-down out of the rain, with a bright scan line.
              const p = clamp01(a.t / 1.1)
              g1.drawImage(spr, 0, 0, SPR_W, SPR_H * p, x, y, w, h * p)
              g1.shadowBlur = 0
              g1.fillStyle = '#dcffe8'
              g1.fillRect(x - 4, y + h * p - 1, w + 8, 2)
              g1.font = '12px "MS Gothic", monospace'
              for (let k = 0; k < 6; k++) g1.fillText(glyph(), x + Math.random() * w, y + h * p + Math.random() * h * (1 - p))
            } else g1.drawImage(spr, x, y, w, h)
            g1.shadowBlur = 0
            g1.globalAlpha = 1
            if (a.state === 'aim' && a.fireIn < 0.45 && Math.floor(now / 70) % 2) {
              g1.fillStyle = '#ffffff'
              g1.beginPath()
              g1.arc(x + w * 0.55, y + h * 0.36, Math.max(2, w * 0.08), 0, Math.PI * 2)
              g1.fill()
            }
            if (a.state === 'spawn') return
            labels.push(() => {
              const size = Math.round(Math.min(26, Math.max(14, 12 + 34 / a.z)))
              g1.font = `bold ${size}px ${MONO}`
              const done = a.text.slice(0, a.typed)
              const rest = a.text.slice(a.typed)
              const tw = g1.measureText(a.text).width
              const lx = sx(a.x, a.z) - tw / 2
              const ly = y - size * 0.9
              const targeted = g.target === i
              g1.globalAlpha = clamp01(1.4 - a.z / 26)
              g1.fillStyle = 'rgba(0,0,0,.78)'
              g1.strokeStyle = targeted ? '#ffffff' : 'rgba(0,255,102,.55)'
              g1.lineWidth = targeted ? 2 : 1
              g1.beginPath()
              g1.roundRect(lx - 8, ly - size, tw + 16, size * 1.45, 6)
              g1.fill()
              g1.stroke()
              g1.textBaseline = 'alphabetic'
              g1.fillStyle = '#ffffff'
              g1.shadowColor = GREEN
              g1.shadowBlur = targeted ? 10 : 0
              // Corruption scrambles a letter for a frame, more often the worse it gets.
              const shown = corr > 0.2 && Math.random() < corr * 0.06 ? rest.replace(/./, glyph()) : rest
              g1.fillText(done, lx, ly)
              g1.fillStyle = targeted ? '#b8ffd0' : GREEN
              g1.fillText(shown, lx + g1.measureText(done).width, ly)
              g1.shadowBlur = 0
              g1.globalAlpha = 1
              if (targeted) {
                const rx = sx(a.x, a.z)
                const ry = y + h * 0.35
                const rr = Math.max(14, w * 0.7)
                g1.strokeStyle = '#ffffff'
                g1.lineWidth = 1.5
                g1.beginPath()
                g1.arc(rx, ry, rr, 0, Math.PI * 2)
                g1.moveTo(rx - rr - 6, ry)
                g1.lineTo(rx - rr + 6, ry)
                g1.moveTo(rx + rr - 6, ry)
                g1.lineTo(rx + rr + 6, ry)
                g1.stroke()
              }
            })
          },
        })
      })
      list.sort((a, b) => b.z - a.z).forEach((d) => d.draw())
      labels.forEach((l) => l())
      const face = faces[Math.floor(Math.random() * faces.length)]!
      const fg = face.getContext('2d')!
      for (let i = 0; i < 8; i++) paintCell(fg, Math.floor(Math.random() * FACE_W), Math.floor(Math.random() * FACE_H))

      // Glyph shards of destroyed agents.
      g1.font = '14px "MS Gothic", monospace'
      for (const b of g.bits) {
        b.x += b.vx * realDt
        b.y += b.vy * realDt
        b.vy += 500 * realDt
        b.life -= realDt
        g1.fillStyle = `rgba(180,255,210,${clamp01(b.life)})`
        g1.fillText(b.ch, b.x, b.y)
      }
      g.bits = g.bits.filter((b) => b.life > 0)

      // Your shots.
      for (const t of g.tracers) {
        t.t += realDt
        const a = clamp01(1 - t.t / 0.18)
        g1.strokeStyle = `rgba(230,255,240,${a})`
        g1.lineWidth = 3
        g1.beginPath()
        g1.moveTo(W * 0.62, H)
        g1.lineTo(t.x, t.y)
        g1.stroke()
        const flash = g1.createRadialGradient(W * 0.62, H, 0, W * 0.62, H, 120)
        flash.addColorStop(0, `rgba(255,255,255,${a})`)
        flash.addColorStop(1, 'rgba(0,255,102,0)')
        g1.fillStyle = flash
        g1.fillRect(W * 0.62 - 120, H - 120, 240, 120)
      }
      g.tracers = g.tracers.filter((t) => t.t < 0.18)

      // Bullets: rippling in slow motion, bending away when dodged.
      for (const b of g.bullets) {
        const p = Math.min(b.p, 1.4)
        const z = Math.max(0.35, b.z0 + (0.35 - b.z0) * Math.min(p, 1))
        let x = b.x0 + (b.xEnd - b.x0) * Math.min(p, 1)
        if (b.dodged) x += (p - 0.6) * (p - 0.6) * 6 * Math.sign(b.xEnd || 1)
        const y = GROUND - 1.25 + (0.15 - (GROUND - 1.25)) * Math.min(p, 1)
        const px = sx(x, z)
        const py = sy(y, z)
        const r = Math.min(40, Math.max(2, (0.03 * fl) / z))
        if (g.dodge || b.dodged) {
          for (let k = 1; k <= 4; k++) {
            g1.strokeStyle = `rgba(200,255,220,${0.35 / k})`
            g1.lineWidth = 1.5
            g1.beginPath()
            g1.ellipse(px, py, r * (1 + k * 0.9), r * (1 + k * 0.9) * 0.8, 0, 0, Math.PI * 2)
            g1.stroke()
          }
        }
        g1.fillStyle = '#ffffff'
        g1.shadowColor = '#ffffff'
        g1.shadowBlur = 16
        g1.beginPath()
        g1.arc(px, py, r, 0, Math.PI * 2)
        g1.fill()
        g1.shadowBlur = 0
      }

      // Speed streaks while running.
      const I = phase === 'play' ? 0.25 + g.wave * 0.05 : 0.1
      const m = Math.min(W, H)
      const maxR = Math.hypot(W, H) / 2
      g1.lineCap = 'round'
      for (const s of streaks) {
        s.r += s.v * (0.35 + I * 2) * realDt * slow
        if (s.r > 1) {
          s.r = Math.random() * 0.1
          s.a = Math.random() * Math.PI * 2
        }
        const r0 = s.r * maxR
        const len = (0.02 + I * 0.2) * m * (s.r + 0.15)
        g1.strokeStyle = `rgba(150,255,190,${I * (s.r + 0.1) * 0.7})`
        g1.lineWidth = 1
        g1.beginPath()
        g1.moveTo(cx + Math.cos(s.a) * r0, cy + Math.sin(s.a) * r0)
        g1.lineTo(cx + Math.cos(s.a) * (r0 + len), cy + Math.sin(s.a) * (r0 + len))
        g1.stroke()
      }

      if (g.dodge) {
        g1.fillStyle = 'rgba(220,255,235,.06)'
        g1.fillRect(0, 0, W, H)
      }

      // ---- Corruption: glitches grow with every hit, until everything breaks ----
      const storm = phase === 'dying' ? 1 + clamp01((now - g.dying) / 2000) : 0
      const glitchy = now < g.glitchUntil ? 1 : 0
      const level = Math.max(corr * 0.85, glitchy, storm)
      if (level > 0.05 && Math.random() < 0.1 + level * 0.8) {
        const strips = 2 + Math.floor(level * 18)
        for (let i = 0; i < strips; i++) {
          const y = Math.random() * H
          const h = 3 + Math.random() * (20 + level * 60)
          g1.drawImage(city, 0, y * dpr, W * dpr, h * dpr, (Math.random() - 0.5) * (30 + level * 160), y, W, h)
        }
        g1.globalAlpha = 0.25 * Math.min(1, level)
        g1.globalCompositeOperation = 'lighter'
        g1.drawImage(city, (4 + level * 14) * (Math.random() < 0.5 ? -1 : 1), 0, W, H)
        g1.globalCompositeOperation = 'source-over'
        g1.globalAlpha = 1
        for (let i = 0; i < Math.floor(level * 12); i++) {
          g1.fillStyle = Math.random() < 0.5 ? 'rgba(0,0,0,.85)' : `rgba(0,255,102,${0.15 + level * 0.3})`
          g1.fillRect(Math.random() * W, Math.random() * H, rand(20, 40 + level * 220), rand(4, 10 + level * 60))
        }
        g1.font = `${Math.round(rand(14, 40))}px "MS Gothic", monospace`
        g1.fillStyle = 'rgba(220,255,230,.8)'
        for (let i = 0; i < Math.floor(level * 20); i++) g1.fillText(glyph(), Math.random() * W, Math.random() * H)
      }
      if (level > 0.1) {
        g1.fillStyle = `rgba(0,0,0,${0.12 * Math.min(1, level)})`
        for (let y = 0; y < H; y += 4) g1.fillRect(0, y, W, 1.5)
      }
      if (g.hitFlash > 0) {
        g1.fillStyle = `rgba(255,255,255,${g.hitFlash * 0.35})`
        g1.fillRect(0, 0, W, H)
      }

      // ---- Rain layer ----
      g2.globalCompositeOperation = 'destination-out'
      g2.fillStyle = 'rgba(0,0,0,.06)'
      g2.fillRect(0, 0, W, H)
      g2.globalCompositeOperation = 'source-over'
      g2.font = `${FS}px "MS Gothic", "Hiragino Kaku Gothic Pro", monospace`
      g2.textAlign = 'center'
      g2.globalAlpha = phase === 'play' ? 0.3 : 0.9
      cols.forEach((c, i) => {
        c.acc += c.v * (1 + level) * realDt * slow
        if (level > 0.3 && Math.random() < level * 0.01) c.y += Math.floor(rand(-8, 8))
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

      // Whole screen: turns red with corruption, shakes on hits.
      const root = shakeRef.current
      if (root) {
        const s = shake + storm * 14
        root.style.transform = s > 0.5 ? `translate(${(Math.random() - 0.5) * s}px, ${(Math.random() - 0.5) * s}px)` : ''
        root.style.filter =
          corr > 0.01 || storm ? `hue-rotate(${-Math.min(1, corr) * 130}deg) saturate(${1 + corr * 0.8}) contrast(${1 + corr * 0.35 + storm * 0.3})` : ''
      }

      // ---- Music: louder over time, muffled with corruption, tape-stop when you die ----
      const au = audio.current
      if (au) {
        const t = au.ctx.currentTime
        const prog = phase === 'play' ? clamp01((now - g.started) / 150000) : phase === 'title' ? 0 : 1
        au.gain.gain.setTargetAtTime(Math.min(1, 0.18 + prog * 0.55 + g.wave * 0.04 + corr * 0.15), t, 0.5)
        au.filter.frequency.setTargetAtTime(phase === 'end' ? 900 : 18000 * (1 - corr * 0.85) ** 2 + 400, t, 0.3)
        au.el.playbackRate = phase === 'dying' ? Math.max(0.5, 1 - (now - g.dying) / 4000) : g.dodge ? 0.8 : 1
      }

      // ---- HUD, ~7 times a second ----
      if (now - hudAt > 140) {
        hudAt = now
        g.keyTimes = g.keyTimes.filter((k) => now - k < 6000)
        if (g.dodgeResult && now - g.dodgeResult.at > 1200) g.dodgeResult = null
        setHud({
          hp: g.hp,
          kills: g.kills,
          wave: g.wave,
          combo: g.combo,
          wpm: wpm(g.keyTimes.length, 6000),
          dodge: g.dodge ? { got: g.dodge.got, left: Math.max(0, g.dodge.until - now) } : null,
          dodgeResult: g.dodgeResult ? g.dodgeResult.ok : null,
        })
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [say, setPhase])

  // ------------------------------------------------------------------------------------------
  // Input
  // ------------------------------------------------------------------------------------------
  const type = (ch: string) => {
    const g = game.current
    if (phaseRef.current !== 'play') return
    if (g.dodge) {
      if (ch === ' ') g.dodge.got++
      return
    }
    const miss = () => {
      g.errors++
      g.combo = 0
      g.glitchUntil = performance.now() + 140
    }
    if (g.target === null) {
      if (ch === ' ') return
      const i = findTarget(
        g.agents.map((a) => ({ text: a.text, z: a.z, alive: a.state === 'walk' || a.state === 'aim' })),
        ch,
      )
      if (i < 0) return miss()
      g.target = i
      g.agents[i]!.typed = 0
    }
    const a = g.agents[g.target]
    if (!a || a.state === 'dead') {
      g.target = null
      return
    }
    if (ch !== a.text[a.typed]) return miss()
    a.typed++
    g.correct++
    g.combo++
    g.best = Math.max(g.best, g.combo)
    g.keyTimes.push(performance.now())
    if (a.typed < a.text.length) return
    // Shot: the agent bursts into glyphs.
    a.state = 'dead'
    g.target = null
    g.kills++
    const H = window.innerHeight
    const fl = H * 0.9
    const px = window.innerWidth / 2 + (a.x * fl) / a.z
    const top = H * 0.42 + ((GROUND - AGENT_H) * fl) / a.z
    const hh = (AGENT_H * fl) / a.z
    g.tracers.push({ x: px, y: top + hh * 0.35, t: 0 })
    for (let k = 0; k < 46; k++)
      g.bits.push({ x: px + rand(-0.2, 0.2) * hh, y: top + Math.random() * hh, vx: rand(-160, 160), vy: rand(-260, 40), ch: glyph(), life: rand(0.6, 1.3) })
    g.agents = g.agents.filter((x) => x.state !== 'dead')
    if (g.combo === 25) say('SAUBER')
    if (g.combo === 60) say('UNAUFHALTSAM')
    if (g.combo === 120) say('DU BIST DER CODE')
  }

  const startMusic = () => {
    if (!track || audio.current) return
    const el = new Audio(URL.createObjectURL(track))
    el.loop = true
    el.preservesPitch = false
    const ctx = new AudioContext()
    const gain = ctx.createGain()
    gain.gain.value = 0.05
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 18000
    ctx.createMediaElementSource(el).connect(filter).connect(gain).connect(ctx.destination)
    audio.current = { el, ctx, gain, filter }
    void el.play()
  }

  const begin = () => {
    startMusic()
    game.current = newGame()
    setBanner(null)
    setPhase('play')
    say('WELLE 1')
    input.current?.focus()
  }

  const refocus = useCallback(() => input.current?.focus(), [])

  return createPortal(
    <div className="fixed inset-0 z-[95] select-none overflow-hidden bg-black text-[#00ff66]" onClick={refocus} style={{ fontFamily: MONO }}>
      <div ref={shakeRef} className="absolute inset-0">
        <canvas ref={cityRef} className="absolute inset-0 h-full w-full" />
        <canvas ref={rainRef} className="absolute inset-0 h-full w-full mix-blend-screen" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,.8))]" />

        <input
          ref={input}
          aria-label="Texteingabe"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          className="fixed left-0 top-0 h-px w-px opacity-0"
          onKeyDown={(e) => {
            // Wrong target picked: Backspace lets it go.
            if (e.key === 'Backspace' && game.current.target !== null) {
              game.current.agents[game.current.target]!.typed = 0
              game.current.target = null
            }
          }}
          onInput={(e) => {
            const v = e.currentTarget.value
            e.currentTarget.value = ''
            for (const ch of v) type(ch)
          }}
          onBlur={() => phaseRef.current === 'play' && setTimeout(refocus, 0)}
        />

        <button
          type="button"
          onClick={onExit}
          className="absolute right-4 top-4 z-20 rounded border border-[#00ff66]/40 px-3 py-1 text-xs tracking-[0.3em] text-[#00ff66]/80 hover:border-[#00ff66] hover:text-[#00ff66]">
          ESC · VERLASSEN
        </button>

        {phase === 'title' && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-7 px-6 text-center">
            <h1 className="text-4xl font-bold tracking-[0.25em] [animation:mx-banner-in_1.2s_ease-out_both] [text-shadow:0_0_18px_#00ff66,0_0_40px_rgba(0,255,102,.5)] sm:text-7xl">
              SIMULATION
            </h1>
            <div className="max-w-lg space-y-2 rounded bg-black/70 p-4 text-sm leading-relaxed text-[#9dffc0] [animation:fade-in_1s_ease-out_.8s_both]">
              <p>Du rennst durch die Stadt aus Code. Agenten tauchen aus der Schrift auf und kommen auf dich zu.</p>
              <p>Tippe das Wort über einem Agenten, um ihn abzuschießen. Der erste Buchstabe wählt das Ziel.</p>
              <p>Bist du zu langsam, schießen sie zurück. Mit 25 % Glück kommt die Zeitlupe: dann LEERTASTE hämmern, um auszuweichen.</p>
              <p>Jeder Treffer zerfrisst die Simulation, bis alles rot ist und zerbricht.</p>
            </div>
            <div className="flex flex-col items-center gap-2 text-xs text-[#9dffc0]/80 [animation:fade-in_1s_ease-out_1.2s_both]">
              <span>{track ? `♪ ${track.name}` : 'Keine Musik geladen. Die MP3 bleibt nur in diesem Browser.'}</span>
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
              className="border border-[#00ff66] bg-[#00ff66]/10 px-10 py-3 text-lg font-bold tracking-[0.5em] shadow-[0_0_30px_-6px_#00ff66] transition hover:bg-[#00ff66] hover:text-black [animation:fade-in_1s_ease-out_1.5s_both]">
              EINTRETEN
            </button>
          </div>
        )}

        {(phase === 'play' || phase === 'dying') && (
          <>
            <div className="num pointer-events-none absolute left-0 top-0 z-10 flex flex-col gap-2 p-4 pt-16 text-xs tracking-[0.2em] sm:pt-4 sm:text-sm">
              <span>WELLE {String(hud.wave + 1).padStart(2, '0')}</span>
              <span className="flex items-center gap-2">
                INTEGRITÄT
                <span className="flex gap-1">
                  {Array.from({ length: MAX_HP }, (_, i) => (
                    <span key={i} className={`h-3 w-5 ${i < hud.hp ? 'bg-[#00ff66] shadow-[0_0_8px_#00ff66]' : 'bg-[#00ff66]/15'}`} />
                  ))}
                </span>
              </span>
            </div>
            <div className="num pointer-events-none absolute bottom-0 left-0 z-10 flex gap-6 p-4 text-xs tracking-[0.2em] sm:text-sm">
              <span>
                <span className="text-2xl font-bold text-white [text-shadow:0_0_12px_#00ff66] sm:text-3xl">{hud.kills}</span> AGENTEN
              </span>
              <span>
                <span className="text-2xl font-bold text-white sm:text-3xl">{String(hud.wpm).padStart(3, '0')}</span> WPM
              </span>
              <span>
                <span className="text-2xl font-bold text-white sm:text-3xl">{hud.combo}</span> COMBO
              </span>
            </div>
          </>
        )}

        {banner && phase === 'play' && (
          <div
            key={banner.n}
            className="pointer-events-none absolute inset-x-0 top-[14%] z-10 text-center text-2xl font-bold text-white [animation:mx-banner_1400ms_ease-out_both] [text-shadow:0_0_20px_#00ff66,0_0_50px_#00ff66] sm:text-5xl">
            {banner.text}
          </div>
        )}

        {hud.dodge && phase === 'play' && (
          <div className="pointer-events-none absolute inset-x-0 top-[58%] z-10 flex flex-col items-center gap-3 text-center">
            <span className="text-xs tracking-[0.5em] text-[#dcffe8]">ZEITLUPE · GLÜCK GEHABT</span>
            <span className="text-4xl font-black tracking-[0.3em] text-white [animation:mx-pulse_180ms_ease-in-out_infinite_alternate] [text-shadow:0_0_24px_#00ff66,0_0_60px_#00ff66] sm:text-6xl">
              LEERTASTE!
            </span>
            <span className="h-3 w-64 overflow-hidden bg-white/15">
              <span
                className="block h-full bg-white shadow-[0_0_12px_#fff] transition-[width] duration-100"
                style={{ width: `${(hud.dodge.got / DODGE_PRESSES) * 100}%` }}
              />
            </span>
          </div>
        )}
        {hud.dodgeResult !== null && !hud.dodge && phase === 'play' && (
          <div className="pointer-events-none absolute inset-x-0 top-[58%] z-10 text-center text-3xl font-black tracking-[0.4em] text-white [animation:mx-banner_1200ms_ease-out_both] [text-shadow:0_0_20px_#00ff66] sm:text-5xl">
            {hud.dodgeResult ? 'AUSGEWICHEN' : 'GETROFFEN'}
          </div>
        )}

        {phase === 'dying' && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
            <span className="text-4xl font-black tracking-[0.2em] text-white [animation:mx-glitch-text_120ms_steps(2)_infinite] [text-shadow:4px_0_#ff0040,-4px_0_#00e5ff,0_0_30px_#ff2040] sm:text-8xl">
              SYSTEMFEHLER
            </span>
          </div>
        )}

        {phase === 'end' && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-6 bg-black/60 px-6 text-center">
            <h2 className="text-2xl font-bold tracking-[0.2em] [text-shadow:0_0_18px_#00ff66] sm:text-5xl">DU WURDEST GELÖSCHT</h2>
            <p className="text-xl tracking-[0.3em] text-white [text-shadow:0_0_14px_#00ff66] sm:text-3xl">{rank(final.kills).toUpperCase()}</p>
            <div className="num grid grid-cols-2 gap-x-10 gap-y-4 text-left text-sm tracking-[0.2em] sm:grid-cols-3">
              {[
                ['AGENTEN', String(final.kills)],
                ['WELLE', String(final.wave)],
                ['WPM', String(final.wpm)],
                ['GENAUIGKEIT', `${final.acc} %`],
                ['BESTE COMBO', String(final.best)],
                ['ÜBERLEBT', `${final.secs} s`],
              ].map(([k, val]) => (
                <div key={k}>
                  <div className="text-[10px] text-[#9dffc0]/70">{k}</div>
                  <div className="text-3xl font-bold text-white [text-shadow:0_0_12px_#00ff66]">{val}</div>
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={begin} className="border border-[#00ff66] bg-[#00ff66]/10 px-6 py-2 font-bold tracking-[0.3em] hover:bg-[#00ff66] hover:text-black">
                NOCHMAL
              </button>
              <button type="button" onClick={onExit} className="border border-[#00ff66]/40 px-6 py-2 tracking-[0.3em] hover:border-[#00ff66]">
                VERLASSEN
              </button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}

interface Tower {
  x: number
  hw: number
  h: number
  d: number
  z: number
  face: number
}
/** Towers keep a free street in the middle for the agents. */
function tower(z: number): Tower {
  const side = Math.random() < 0.5 ? -1 : 1
  const hw = 0.5 + Math.random() * 1.1
  return { x: side * (3.4 + hw + Math.random() * 8), hw, h: 3 + Math.random() * 11, d: 1 + Math.random() * 3, z, face: Math.floor(Math.random() * 6) }
}

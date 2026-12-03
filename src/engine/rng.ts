/** Seeded PRNG (mulberry32): same seed, same round. */
export function rng(seed: number) {
  let a = seed >>> 0
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const pick = <T>(xs: readonly T[]): T => {
    if (xs.length === 0) throw new Error('pick from empty list')
    return xs[Math.floor(next() * xs.length)] as T
  }
  /** Pick with weights; weights[i] belongs to xs[i]. */
  const weighted = <T>(xs: readonly T[], weights: readonly number[]): T => {
    const total = weights.reduce((s, w) => s + w, 0)
    let r = next() * total
    for (let i = 0; i < xs.length; i++) {
      r -= weights[i] ?? 0
      if (r < 0) return xs[i] as T
    }
    return pick(xs)
  }
  return { next, pick, weighted }
}
export type Rng = ReturnType<typeof rng>

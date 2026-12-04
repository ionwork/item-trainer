/** Susi's entry gauntlet: AO3 detour, then three sliders that must hit exact values. */
export type SusiStep = 'funny' | 'man' | 'alex'

export const AO3 = 'https://archiveofourown.org/tags/Aphelios%20(League%20of%20Legends)/works'
const KEY = 'item-trainer-susi'
const STEPS: SusiStep[] = ['funny', 'man', 'alex']

/** Session storage, so the step survives the AO3 detour and the back button, but not a closed tab. */
export function loadSusiStep(): SusiStep | null {
  try {
    const s = sessionStorage.getItem(KEY)
    return STEPS.find((x) => x === s) ?? null
  } catch {
    return null
  }
}

export function saveSusiStep(s: SusiStep | null) {
  try {
    if (s) sessionStorage.setItem(KEY, s)
    else sessionStorage.removeItem(KEY)
  } catch {
    // Storage blocked: the gauntlet starts over.
  }
}

/** -1 below, 0 exact, 1 above. Compared in hundredths, so float noise from the range input never matters. */
export const compare = (value: number, target: number) => Math.sign(Math.round(value * 100) - Math.round(target * 100))

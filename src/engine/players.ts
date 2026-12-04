import type { Me } from './knowledge'

export interface Player {
  id: string
  name: string
  champions: Me[]
}

export const PLAYERS: Player[] = [
  { id: 'robert', name: 'Robert', champions: ['annie', 'amumu'] },
  { id: 'justin', name: 'Justin', champions: ['ezreal', 'yunara', 'ahri', 'kaisa'] },
  { id: 'fadi', name: 'Fadi', champions: ['qiyana', 'caitlyn', 'ahri', 'kaisa'] },
  { id: 'susi', name: 'Susi', champions: ['caitlyn', 'ezreal'] },
]

const KEY = 'item-trainer-player'

export function loadPlayer(): Player | null {
  try {
    return PLAYERS.find((p) => p.id === localStorage.getItem(KEY)) ?? null
  } catch {
    return null
  }
}

export function savePlayer(p: Player | null) {
  try {
    if (p) localStorage.setItem(KEY, p.id)
    else localStorage.removeItem(KEY)
  } catch {
    // Storage blocked: the menu asks again next visit.
  }
}

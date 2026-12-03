import { createContext, useContext, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { championIcon, itemIcon, type DDData } from '../data/ddragon'
import type { Tier } from '../engine/evaluate'
import type { Confidence } from '../engine/knowledge'

export const DDContext = createContext<DDData | null>(null)

export function useDD(): DDData {
  const dd = useContext(DDContext)
  if (!dd) throw new Error('Data Dragon nicht geladen')
  return dd
}

/** Item name as the German client shows it, English name as hint. */
export function useItemName() {
  const dd = useDD()
  return (id: string) => dd.items[id]?.name_de ?? id
}

export function ItemIcon({
  id,
  size = 40,
  onClick,
  selected,
  dim,
  title,
}: {
  id: string | null
  size?: number
  onClick?: () => void
  selected?: boolean
  dim?: boolean
  title?: string
}) {
  const dd = useDD()
  const style = { width: size, height: size }
  if (!id) return <span style={style} className="inline-block rounded-[var(--radius-icon)] bg-surface-2" aria-hidden />
  const it = dd.items[id]
  const img = (
    <img
      src={itemIcon(dd.version, id)}
      alt={it?.name_de ?? id}
      width={size}
      height={size}
      loading="lazy"
      className={`block rounded-[var(--radius-icon)] ${dim ? 'opacity-40' : ''}`}
    />
  )
  const ring = selected ? 'ring-2 ring-accent' : 'ring-1 ring-line'
  if (!onClick)
    return (
      <span title={title ?? it?.name_de} className={`inline-block rounded-[var(--radius-icon)] ${ring}`} style={style}>
        {img}
      </span>
    )
  return (
    <button
      type="button"
      title={title ?? it?.name_de}
      onClick={onClick}
      className={`inline-block rounded-[var(--radius-icon)] ${ring} transition hover:ring-accent`}
      style={style}
    >
      {img}
    </button>
  )
}

export function ChampIcon({ id, size = 40, round }: { id: string; size?: number; round?: boolean }) {
  const dd = useDD()
  return (
    <img
      src={championIcon(dd.version, id)}
      alt={dd.champions[id]?.name_de ?? id}
      width={size}
      height={size}
      className={`block ${round ? 'rounded-full' : 'rounded-[var(--radius-inner)]'}`}
    />
  )
}

type Variant = 'primary' | 'secondary'
export function Button({ variant = 'secondary', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  const styles =
    variant === 'primary'
      ? 'bg-accent text-accent-ink font-semibold hover:brightness-110 px-6 py-3 text-base'
      : 'bg-surface-2 text-text hover:bg-line px-4 py-2 text-sm'
  return (
    <button
      type="button"
      {...props}
      className={`rounded-[var(--radius-inner)] transition disabled:cursor-not-allowed disabled:opacity-40 ${styles} ${className}`}
    />
  )
}

export const TIER_LABEL: Record<Tier, string> = { optimal: 'Optimal', vertretbar: 'Vertretbar', falsch: 'Falsch' }
const TIER_STYLE: Record<Tier, string> = { optimal: 'bg-good/15 text-good', vertretbar: 'bg-ok/15 text-ok', falsch: 'bg-bad/15 text-bad' }

export function TierBadge({ tier }: { tier: Tier }) {
  return <span className={`rounded-full px-3 py-1 text-sm font-semibold ${TIER_STYLE[tier]}`}>{TIER_LABEL[tier]}</span>
}

/** Rules without a verifiable source are marked, as the brief requires. */
export function ConfidenceNote({ confidence }: { confidence: Confidence }) {
  if (confidence !== 'unverified') return null
  return (
    <span className="rounded-full bg-surface-2 px-2 py-0.5 text-xs text-muted" title="Diese Regel beruht auf Kit-Wissen und ist nicht durch eine Quelle belegt.">
      ungeprüft
    </span>
  )
}

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-[var(--radius-outer)] bg-surface p-4 ${className}`}>{children}</section>
}

export const ROLE_LABEL: Record<string, string> = { top: 'Top', jungle: 'Jungle', middle: 'Mid', bottom: 'Bot', support: 'Support' }
export const ARCHETYPE_LABEL: Record<string, string> = {
  assassin: 'Assassine',
  tank: 'Tank',
  bruiser: 'Bruiser',
  mage: 'Mage',
  crit_adc: 'Crit-ADC',
  marksman: 'Marksman',
  enchanter: 'Enchanter',
}
export const DAMAGE_LABEL: Record<string, string> = { AD: 'AD', AP: 'AP', mixed: 'AD + AP' }

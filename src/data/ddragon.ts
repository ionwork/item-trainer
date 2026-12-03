// Loads the latest Data Dragon version, items and champions at runtime. No API key, no backend.
const DD = 'https://ddragon.leagueoflegends.com'

export interface DDItem {
  id: string
  name_de: string
  name_en: string
  /** German item text, HTML stripped, line breaks kept. */
  text_de: string
  gold: number
  tags: string[]
  image: string
}

export interface DDChampion {
  id: string
  name_de: string
  title_de: string
  image: string
}

export interface DDData {
  version: string
  items: Record<string, DDItem>
  champions: Record<string, DDChampion>
}

interface RawItem {
  name: string
  description: string
  gold: { total: number; purchasable?: boolean }
  tags?: string[]
  maps?: Record<string, boolean>
  hideFromAll?: boolean
  inStore?: boolean
  requiredChampion?: string
  requiredAlly?: string
  image: { full: string }
}

/** Summoner's Rift store items. Same filter as scripts/gen-item-tags.mjs. */
export const isShopItem = (id: string, v: RawItem) =>
  id.length <= 4 &&
  v.maps?.['11'] === true &&
  !v.name.includes('Placeholder') &&
  !v.hideFromAll &&
  v.inStore !== false &&
  !v.requiredChampion &&
  !v.requiredAlly &&
  v.gold.purchasable !== false

export const stripHtml = (html: string) =>
  html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

export function buildItems(de: Record<string, RawItem>, en: Record<string, RawItem>): Record<string, DDItem> {
  const out: Record<string, DDItem> = {}
  for (const [id, v] of Object.entries(de)) {
    const e = en[id]
    if (!e || !isShopItem(id, e)) continue
    out[id] = {
      id,
      name_de: v.name,
      name_en: e.name,
      text_de: stripHtml(v.description),
      gold: e.gold.total,
      tags: e.tags ?? [],
      image: v.image.full,
    }
  }
  return out
}

export const itemIcon = (version: string, id: string) => `${DD}/cdn/${version}/img/item/${id}.png`
export const championIcon = (version: string, id: string) => `${DD}/cdn/${version}/img/champion/${id}.png`
export const championSplash = (id: string) => `${DD}/cdn/img/champion/loading/${id}_0.jpg`

const CACHE_KEY = 'ddragon-cache-v1'

function readCache(): DDData | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    return raw ? (JSON.parse(raw) as DDData) : null
  } catch {
    return null
  }
}

function writeCache(data: DDData) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data))
  } catch {
    // Quota or private mode: the in-memory cache still works.
  }
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Data Dragon nicht erreichbar (${res.status}): ${url}`)
  return (await res.json()) as T
}

let pending: Promise<DDData> | null = null

/** Latest version, cached per version in memory and localStorage. Throws if Data Dragon is unreachable. */
export function loadDDragon(): Promise<DDData> {
  pending ??= (async () => {
    const [version] = await getJson<string[]>(`${DD}/api/versions.json`)
    if (!version) throw new Error('Data Dragon liefert keine Version')
    const cached = readCache()
    if (cached?.version === version) return cached
    type ItemFile = { data: Record<string, RawItem> }
    type ChampFile = { data: Record<string, { id: string; name: string; title: string; image: { full: string } }> }
    const [de, en, champs] = await Promise.all([
      getJson<ItemFile>(`${DD}/cdn/${version}/data/de_DE/item.json`),
      getJson<ItemFile>(`${DD}/cdn/${version}/data/en_US/item.json`),
      getJson<ChampFile>(`${DD}/cdn/${version}/data/de_DE/champion.json`),
    ])
    const champions: Record<string, DDChampion> = {}
    for (const c of Object.values(champs.data))
      champions[c.id] = { id: c.id, name_de: c.name, title_de: c.title, image: c.image.full }
    const data = { version, items: buildItems(de.data, en.data), champions }
    writeCache(data)
    return data
  })().catch((e: unknown) => {
    pending = null
    throw e
  })
  return pending
}

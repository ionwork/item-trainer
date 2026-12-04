/** Typing shooter in the code city: agents carry a German word or sentence; typing it shoots them. */

export const TEXTS: string[][] = [
  // wave 1-2: single words
  [
    'code', 'kabel', 'signal', 'daten', 'licht', 'schatten', 'flucht', 'system', 'fehler', 'spiegel', 'bunker', 'telefon',
    'regen', 'beton', 'dach', 'strom', 'puls', 'echo', 'netz', 'zeile', 'ziffer', 'sprung', 'wolke', 'stille', 'tunnel',
    'raster', 'funke', 'kugel', 'gasse', 'jagd', 'ausgang', 'virus', 'quelle', 'nebel', 'hacker', 'impuls', 'ozean', 'uhr',
  ],
  // wave 3-4: two words
  [
    'grüner regen', 'kein ausweg', 'schneller laufen', 'flucht nach vorn', 'leere straße', 'kalter beton', 'weißes rauschen',
    'falsche welt', 'letzter anruf', 'offene leitung', 'zerbrochener spiegel', 'dunkle brille', 'zu spät', 'dreh dich um',
    'bleib in bewegung', 'alles ist code', 'nie stehen bleiben', 'hinter dir', 'tiefer fallen', 'ruhig atmen', 'volle deckung',
    'mehr tempo', 'jetzt springen', 'unter strom', 'polizei kommt', 'verbindung steht',
  ],
  // wave 5+: sentences
  [
    'Du bist nicht allein.', 'Das System sieht alles.', 'Lauf, solange du kannst.', 'Der Code lügt nie.',
    'Niemand entkommt dem Netz.', 'Wach endlich auf.', 'Sie sind überall.', 'Vertraue keinem Spiegel.',
    'Die Stadt ist ein Programm.', 'Jede Kugel kennt deinen Namen.', 'Kein Ausgang in Sicht.', 'Freiheit ist nur ein Gedanke.',
    'Glaub nicht, was du siehst.', 'Hör auf zu zögern.', 'Er weiß, wo du bist.', 'Unter der Haut ist nur Code.',
    'Mach dich bereit.', 'Ohne Angst nach vorne.', 'Taste für Taste zurück ins Licht.', 'Bleib schneller als die Kugeln.',
  ],
]

/** Chance that a bullet which would hit you opens the dodge window instead. */
export const DODGE_CHANCE = 0.25
/** Space presses needed in the dodge window. */
export const DODGE_PRESSES = 9
/** Kills per wave. */
export const WAVE_KILLS = 6
export const MAX_HP = 5

export const tierFor = (wave: number) => (wave < 2 ? 0 : wave < 4 ? 1 : 2)

/**
 * Text for a new agent. Every living agent needs a different first letter, because the first
 * letter you type picks the target. Later waves still mix in easier texts now and then.
 */
export function pickText(wave: number, takenFirst: ReadonlySet<string>, rand = Math.random) {
  const t = tierFor(wave)
  const tier = t > 0 && rand() < 0.25 ? t - 1 : t
  const free = (s: string) => !takenFirst.has(s[0]!)
  const pool = TEXTS[tier]!.filter(free)
  const any = pool.length ? pool : TEXTS.flat().filter(free)
  const list = any.length ? any : TEXTS[tier]!
  return list[Math.floor(rand() * list.length)]!
}

/** The nearest living agent whose text starts with ch, or -1. */
export function findTarget(agents: readonly { text: string; z: number; alive: boolean }[], ch: string) {
  let best = -1
  agents.forEach((a, i) => {
    if (a.alive && a.text[0] === ch && (best < 0 || a.z < agents[best]!.z)) best = i
  })
  return best
}

export const wpm = (chars: number, ms: number) => (ms <= 0 ? 0 : Math.round(chars / 5 / (ms / 60000)))

export function rank(kills: number) {
  if (kills < 5) return 'Gelöscht'
  if (kills < 15) return 'Glitch'
  if (kills < 30) return 'Läufer'
  if (kills < 50) return 'Operator'
  return 'Du bist der Code'
}

/** World units per zone: street, building, sky, wall. Faster typing reaches the boss sooner. */
export const ZONE_LEN = 240

/** Run speed: typing speed drives it, waves and kill boosts add on top. */
export const runSpeed = (wpm: number, wave: number, boost: number) => Math.min(30, 5 + wpm * 0.11 + wave * 0.35 + boost)

/** A guardian at the end of every zone: each sentence typed is one hit. */
export const BOSS_TEXTS = [
  'Du kannst nicht gewinnen.',
  'Ich bin überall gleichzeitig.',
  'Diese Stadt gehört dem System.',
  'Jeder Ausgang ist eine Falle.',
  'Du bist nur eine Zeile Code.',
  'Ich lösche dich Zeichen für Zeichen.',
  'Niemand tippt schneller als ich.',
  'Hinter jedem Spiegel warte ich.',
  'Kein Fehler bleibt unbemerkt.',
  'Alles hier wurde für dich geschrieben.',
  'Gib auf und schlaf weiter.',
  'Vor mir gibt es kein Versteck.',
  'Mein Name ist Programm.',
  'Zurück in die Zelle mit dir.',
]

export function bossLines(count: number, rand = Math.random) {
  const pool = [...BOSS_TEXTS]
  const out: string[] = []
  while (out.length < count && pool.length) out.push(pool.splice(Math.floor(rand() * pool.length), 1)[0]!)
  return out
}

/** The row of letters between zones: one letter is missing and must be typed to pass. Never the first one, that is the letter you dived into. */
export function pickRow(rand = Math.random) {
  const words = TEXTS[0]!.filter((w) => w.length >= 5)
  const word = words[Math.floor(rand() * words.length)]!
  return { word, missing: 1 + Math.floor(rand() * (word.length - 1)) }
}

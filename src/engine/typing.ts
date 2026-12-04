/** Typing race through the code city: German phrases, chained so each next phrase starts with a letter of the current one. */

export const PHRASES: string[] = [
  // short
  'Der Code fließt.',
  'Alles ist Licht.',
  'Folge dem Signal.',
  'Neon im Regen.',
  'Kein Weg zurück.',
  'Spring jetzt.',
  'Tief durchatmen.',
  'Glaube dem Code.',
  'Halt dich fest.',
  'Echo im Kabel.',
  'Mehr Tempo.',
  'Rot oder grün?',
  'Leise Signale.',
  'Bits wie Schnee.',
  'Ohne Pause weiter.',
  'Unter der Stadt.',
  'Zeit ist relativ.',
  'Inmitten der Daten.',
  'Prüfe jeden Schatten.',
  'Wach auf.',
  // medium
  'Die Stadt besteht nur aus Zeichen und Licht.',
  'Jeder Buchstabe ist eine Tür in die nächste Welt.',
  'Grüne Zeichen regnen leise von den Dächern.',
  'Nichts hier ist echt, außer deinem Tempo.',
  'Schneller tippen heißt tiefer fallen.',
  'Hinter jedem Wort wartet ein neuer Raum.',
  'Über den Türmen summt der Code wie Strom.',
  'Wenn du zögerst, friert die Simulation ein.',
  'Kabel ziehen sich wie Adern durch den Beton.',
  'Ein falscher Buchstabe und alles flackert.',
  'Rauschen füllt die Straßen bis zum Horizont.',
  'Mit jedem Treffer wird das Licht heller.',
  'Lauf durch die Wörter, nicht um sie herum.',
  'Oben und unten tauschen gerade die Plätze.',
  'Fenster blinken im Takt deiner Finger.',
  'Pixel zerfallen, sobald du sie berührst.',
  'Vertraue deinen Händen, nicht den Augen.',
  'Alles beginnt mit einem einzigen Zeichen.',
  'Tausend Türme leuchten nur für dich.',
  'Zwischen zwei Sätzen liegt eine ganze Welt.',
  // long
  'Die Häuser sind aus Zahlen gebaut, und jede Zahl erinnert sich an dich.',
  'Wer schnell genug schreibt, sieht die Stadt hinter der Stadt.',
  'Graue Wolken aus Daten ziehen über die Dächer, doch du bleibst im Fluss.',
  'Spring von Satz zu Satz, bis die Welt um dich herum nur noch grün ist.',
  'Kein Fehler hält dich auf, solange dein Rhythmus stärker ist als das Rauschen.',
  'Nur wer den Takt der Maschine fühlt, findet den Ausgang aus der Simulation.',
  'Am Ende des Tunnels wartet ein einzelnes Zeichen, das alles verändert.',
  'Mitten im Lärm der Leitungen hörst du plötzlich deine eigene Stimme.',
  'Unter deinen Fingern verwandeln sich Buchstaben in Brücken aus Licht.',
  'Ebenen falten sich ineinander, und du tippst einfach weiter, immer weiter.',
  'Jede Sekunde wird schneller, jede Zeile heller, jeder Gedanke klarer.',
  'Hier oben zwischen den Türmen ist der Code so laut wie ein Gewitter.',
  'Licht und Schatten tauschen ihre Rollen, sobald du schneller wirst.',
  'Ohne Angst springst du in den nächsten Satz, als wäre er immer schon da gewesen.',
  'Bald erkennst du, dass die Buchstaben die ganze Zeit auf dich gewartet haben.',
  'Fünf Finger, zehn Finger, tausend Zeichen, ein einziger Fluss aus Licht.',
  'Rasend schnell zerfällt die Stadt in grüne Funken und baut sich neu.',
  'Wer zweifelt, fällt zurück in die graue Welt aus Stille und Staub.',
]

/** Phrases in one run; length grows with the level. */
export const ROUNDS = 10

export const tier = (p: string) => (p.length < 30 ? 0 : p.length < 58 ? 1 : 2)
export const tierFor = (level: number) => (level < 3 ? 0 : level < 6 ? 1 : 2)

export interface TypeState {
  pos: number
  errors: number
  combo: number
}
export const startState = (): TypeState => ({ pos: 0, errors: 0, combo: 0 })

/** One keystroke. A wrong key holds you on the current letter and breaks the combo. */
export function press(target: string, s: TypeState, ch: string): { state: TypeState; hit: boolean; done: boolean } {
  if (ch === target[s.pos]) {
    const pos = s.pos + 1
    return { state: { ...s, pos, combo: s.combo + 1 }, hit: true, done: pos >= target.length }
  }
  return { state: { ...s, errors: s.errors + 1, combo: 0 }, hit: false, done: false }
}

export function pickFirst(rand = Math.random) {
  const pool = PHRASES.filter((p) => tier(p) === 0)
  return pool[Math.floor(rand() * pool.length)]!
}

/**
 * Next phrase for the dive: it starts with a letter that occurs in the current phrase,
 * so the camera can fly into that letter and come out as the first letter of the next text.
 */
export function nextPhrase(current: string, used: ReadonlySet<string>, level: number, rand = Math.random) {
  const lower = current.toLowerCase()
  const head = (p: string) => p[0]!.toLowerCase()
  const fits = (p: string) => !used.has(p) && p !== current && lower.includes(head(p))
  const want = tierFor(level)
  let pool = PHRASES.filter((p) => fits(p) && tier(p) === want)
  if (!pool.length) pool = PHRASES.filter(fits)
  if (!pool.length) pool = PHRASES.filter((p) => !used.has(p) && p !== current)
  const phrase = pool[Math.floor(rand() * pool.length)]!
  const pivot = lower.lastIndexOf(head(phrase))
  return { phrase, pivot: pivot < 0 ? current.length - 1 : pivot }
}

export const wpm = (chars: number, ms: number) => (ms <= 0 ? 0 : Math.round(chars / 5 / (ms / 60000)))

export function rank(w: number) {
  if (w < 25) return 'Schläfer'
  if (w < 40) return 'Wanderer'
  if (w < 55) return 'Läufer'
  if (w < 75) return 'Operator'
  return 'Du bist der Code'
}

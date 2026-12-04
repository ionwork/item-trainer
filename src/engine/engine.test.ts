import { describe, expect, it } from 'vitest'
import { fixedDraft, generateDraft } from './draft'
import { enemiesAt, enemyItemsAt, type EnemyState } from './simulate'
import { evaluate, recommendations, type Context } from './evaluate'
import { CHAMPIONS, ITEMS, RULES, PROFILES } from './knowledge'
import { rng } from './rng'
import type { Me, Role } from './knowledge'

const ID = {
  oblivionOrb: '3916', morello: '3165', bramble: '3076', thornmail: '3075',
  voidStaff: '3135', rabadon: '3089', zhonya: '3157', randuin: '3143',
  forceOfNature: '4401', malignance: '3118', sorcerer: '3020', liandry: '6653',
  mercury: '3111', kaenic: '2504', infinityEdge: '3031',
}

/** Enemies with explicit items; [championId, role, items]. */
function enemies(me: Me, list: [string, Role, string[]][]): EnemyState[] {
  const draft = fixedDraft(me, list.map(([id, role]) => [id, role]))
  return draft.enemies.map((slot, i) => ({ slot, items: list[i]?.[2] ?? [] }))
}

describe('Pflichtfälle', () => {
  it('Darius + Soraka im Gegnerteam → Antiheal wird empfohlen (Annie und Amumu)', () => {
    const team: [string, Role, string[]][] = [
      ['Darius', 'top', []], ['Sejuani', 'jungle', []], ['Orianna', 'middle', []],
      ['Caitlyn', 'bottom', []], ['Soraka', 'support', []],
    ]
    const annie: Context = { me: 'annie', enemies: enemies('annie', team), myItems: [ID.malignance] }
    expect([ID.oblivionOrb, ID.morello]).toContain(recommendations(annie)[0])
    const v = evaluate(ID.oblivionOrb, annie)
    expect(v.tier).toBe('optimal')
    expect(v.reason).toMatch(/Darius/)
    expect(v.reason).toMatch(/Soraka/)

    const amumu: Context = { me: 'amumu', enemies: enemies('amumu', team), myItems: [ID.liandry] }
    expect([ID.bramble, ID.thornmail]).toContain(recommendations(amumu)[0])
    expect(evaluate(ID.thornmail, amumu).tier).toBe('optimal')
  })

  it('3 MR-Items beim Gegner → Void Staff für Annie', () => {
    const ctx: Context = {
      me: 'annie',
      enemies: enemies('annie', [
        ['Malphite', 'top', ['3047', ID.kaenic]], ['Sejuani', 'jungle', [ID.mercury]],
        ['Galio', 'middle', [ID.forceOfNature]], ['Caitlyn', 'bottom', []], ['Nautilus', 'support', []],
      ]),
      myItems: [ID.malignance, ID.sorcerer],
    }
    expect(recommendations(ctx)[0]).toBe(ID.voidStaff)
    expect(evaluate(ID.voidStaff, ctx).tier).toBe('optimal')
    const wrong = evaluate(ID.rabadon, ctx)
    expect(wrong.tier).toBe('falsch')
    expect(wrong.betterItem).toBe(ID.voidStaff)
    expect(wrong.reason).toMatch(/Kaenic Rookern/)
    expect(wrong.trigger.some((h) => h.championId === 'Galio' && h.itemId === ID.forceOfNature)).toBe(true)
  })

  it("Zed/Akali/Kha'Zix → Zhonya's für Annie", () => {
    const draft = fixedDraft('annie', [['Akali', 'top'], ['Khazix', 'jungle'], ['Zed', 'middle'], ['Jinx', 'bottom'], ['Lulu', 'support']])
    const ctx: Context = { me: 'annie', enemies: enemiesAt(draft, 1), myItems: [ID.malignance] }
    expect(recommendations(ctx)[0]).toBe(ID.zhonya)
    expect(evaluate(ID.zhonya, ctx).tier).toBe('optimal')
    const wrong = evaluate(ID.rabadon, ctx)
    expect(wrong.tier).toBe('falsch')
    expect(wrong.betterItem).toBe(ID.zhonya)
    expect(wrong.reason).toMatch(/Zed/)
  })

  it('4 AD-Gegner mit Crit-ADC → Anti-Crit-Armor für Amumu', () => {
    const draft = fixedDraft('amumu', [['Darius', 'top'], ['Khazix', 'jungle'], ['Zed', 'middle'], ['Jinx', 'bottom'], ['Soraka', 'support']])
    const ctx: Context = { me: 'amumu', enemies: enemiesAt(draft, 1), myItems: [ID.liandry] }
    expect(recommendations(ctx)[0]).toBe(ID.randuin)
    expect(evaluate(ID.randuin, ctx).tier).toBe('optimal')
    const wrong = evaluate(ID.forceOfNature, ctx)
    expect(wrong.tier).toBe('falsch')
    expect(wrong.betterItem).toBe(ID.randuin)
    expect(wrong.reason).toMatch(/Jinx/)
  })
})

describe('Bewerter', () => {
  const quiet: [string, Role, string[]][] = [
    ['Garen', 'top', []], ['Viego', 'jungle', []], ['Orianna', 'middle', []], ['Caitlyn', 'bottom', []], ['Lulu', 'support', []],
  ]

  it('ohne Auslöser folgt der Standard-Core', () => {
    const ctx: Context = { me: 'annie', enemies: enemies('annie', quiet), myItems: [] }
    expect(evaluate(ID.malignance, ctx).tier).toBe('optimal')
    expect(evaluate(ID.rabadon, ctx).tier).toBe('vertretbar')
  })

  it('AD-Item auf Annie ist falsch', () => {
    const ctx: Context = { me: 'annie', enemies: enemies('annie', quiet), myItems: [] }
    const v = evaluate(ID.infinityEdge, ctx)
    expect(v.tier).toBe('falsch')
    expect(v.concept).toBe('fit')
    expect(v.betterItem).toBeDefined()
  })

  it('ein legendäres Item doppelt ist falsch', () => {
    const ctx: Context = { me: 'annie', enemies: enemies('annie', quiet), myItems: [ID.malignance] }
    expect(evaluate(ID.malignance, ctx).tier).toBe('falsch')
  })

  it('Komponente des empfohlenen Items ist vertretbar', () => {
    const ctx: Context = { me: 'annie', enemies: enemies('annie', quiet), myItems: [] }
    const component = ITEMS[ID.malignance]?.from[0] as string
    expect(evaluate(component, ctx).tier).toBe('vertretbar')
  })
})

describe('Wissensbasis', () => {
  it('jede Regel hat Quelle, Patch, Konfidenz und nur existierende Items', () => {
    for (const r of RULES) {
      expect(r.source, r.id).not.toBe('')
      expect(r.patch, r.id).toBe('26.23')
      expect(['verified', 'derived', 'unverified'], r.id).toContain(r.confidence)
      for (const id of [...r.recommend, ...r.acceptable, ...r.wrong]) expect(ITEMS[id], `${r.id}: ${id}`).toBeDefined()
    }
  })

  it('Profil-Builds existieren im aktuellen Item-Set', () => {
    for (const p of Object.values(PROFILES))
      for (const id of [...p.start, ...p.core, ...p.options]) expect(ITEMS[id], id).toBeDefined()
  })

  it('jeder Rollen-Build hat eine Standard-Variante mit 6 Items', () => {
    for (const c of Object.values(CHAMPIONS))
      for (const b of Object.values(c.roles)) {
        expect(b.variants[0]?.name).toBe('standard')
        expect(b.variants[0]?.items.length, c.id).toBe(6)
      }
  })
})

describe('Draft und Simulation', () => {
  it('RNG ist reproduzierbar', () => {
    const a = rng(42), b = rng(42)
    expect([a.next(), a.next()]).toEqual([b.next(), b.next()])
  })

  it('Draft: gleicher Seed gleicher Draft, 5 Gegner, 4 Mitspieler, kein Champion doppelt', () => {
    for (const me of Object.keys(PROFILES) as Me[]) {
      const d1 = generateDraft(me, 7), d2 = generateDraft(me, 7)
      expect(d1.enemies.map((s) => s.champ.id)).toEqual(d2.enemies.map((s) => s.champ.id))
      expect(d1.enemies).toHaveLength(5)
      expect(d1.allies).toHaveLength(4)
      const ids = [...d1.allies, ...d1.enemies].map((s) => s.champ.id)
      expect(new Set(ids).size).toBe(9)
      expect(ids).not.toContain(PROFILES[me].championId)
      expect(d1.allies.map((s) => s.role)).not.toContain(PROFILES[me].role)
      for (const s of d1.enemies) expect(['standard', 'tank', PROFILES[me].enemyVariant]).toContain(s.variant)
    }
  })

  it('Gegner bekommen mehr Items pro Checkpoint, Mid-Boots werden ab Min. 20 T3', () => {
    const [slot] = fixedDraft('amumu', [['Akali', 'middle']]).enemies
    if (!slot) throw new Error('kein Slot')
    expect(enemyItemsAt(slot, 0)).toHaveLength(1)
    expect(enemyItemsAt(slot, 4)).toHaveLength(5)
    expect(enemyItemsAt(slot, 1)).toContain(ID.sorcerer)
    expect(enemyItemsAt(slot, 2)).toContain('3175')
  })
})

describe('Strategie-Phase', () => {
  it('erkennt fehlenden und unnötigen Fokus, prüft Start und Core', async () => {
    const { evaluateStrategy } = await import('./strategy')
    const draft = fixedDraft('annie', [['Akali', 'top'], ['Khazix', 'jungle'], ['Zed', 'middle'], ['Jinx', 'bottom'], ['Soraka', 'support']])
    const f = evaluateStrategy(draft, ['armor'], ['1056', '2003'], [ID.malignance, ID.rabadon, '3020'])
    const byConcept = Object.fromEntries(f.concepts.map((c) => [c.concept, c.status]))
    expect(byConcept.anti_burst).toBe('missed')
    expect(byConcept.armor).toBe('extra')
    expect(f.start.tier).toBe('optimal')
    expect(f.core[0]?.tier).toBe('optimal')
    expect(f.core[1]?.tier).toBe('falsch')
    expect(f.core[1]?.betterItem).toBe(ID.zhonya)
  })

  it('Amumu ohne Jungle-Pet startet falsch, anderes Pet ist vertretbar', async () => {
    const { evaluateStrategy } = await import('./strategy')
    const draft = fixedDraft('amumu', [['Garen', 'top'], ['Viego', 'jungle'], ['Orianna', 'middle'], ['Caitlyn', 'bottom'], ['Lulu', 'support']])
    expect(evaluateStrategy(draft, [], ['2003'], []).start.tier).toBe('falsch')
    expect(evaluateStrategy(draft, [], ['1101', '2003'], []).start.tier).toBe('vertretbar')
  })
})

describe('Fehler-Wiederholung', () => {
  it('gewichtet Gegner höher, die schwache Konzepte auslösen', async () => {
    const { weightFor, topConcepts } = await import('./progress')
    const w = weightFor('annie', { anti_burst: 3 })
    expect(w(CHAMPIONS.Zed!, 'middle')).toBeGreaterThan(1)
    expect(w(CHAMPIONS.Soraka!, 'support')).toBe(1)
    expect(topConcepts(['a', 'b', 'a', 'c', 'a', 'b'])).toEqual([['a', 3], ['b', 2], ['c', 1]])
  })
})

describe('Justin und Fadi: neue Champions', () => {
  const quietTeam: [string, Role, string[]][] = [
    ['Garen', 'top', []], ['Viego', 'jungle', []], ['Orianna', 'middle', []], ['Jinx', 'bottom', []], ['Lulu', 'support', []],
  ]

  it("Caitlyn gegen 3 Armor-Items → Lord Dominik's optimal, Bloodthirster falsch", () => {
    const ctx: Context = {
      me: 'caitlyn',
      enemies: enemies('caitlyn', [
        ['Malphite', 'top', ['3075']], ['Sejuani', 'jungle', ['3143']], ['Orianna', 'middle', []], ['Jinx', 'bottom', []], ['Braum', 'support', ['3110']],
      ]),
      myItems: ['6676', '3031'],
    }
    expect(evaluate('3036', ctx).tier).toBe('optimal')
    const bt = evaluate('3072', ctx)
    expect(bt.tier).toBe('falsch')
    expect(bt.betterItem).toBe('3036')
    expect(bt.reason).toMatch(/Malphite \(Thornmail\)/)
  })

  it("Kai'Sa gegen 2 Assassinen → Zhonya's", () => {
    const ctx: Context = {
      me: 'kaisa',
      enemies: enemies('kaisa', [['Garen', 'top', []], ['Khazix', 'jungle', []], ['Zed', 'middle', []], ['Jinx', 'bottom', []], ['Lulu', 'support', []]]),
      myItems: ['6672', '3124'],
    }
    expect(recommendations(ctx)[0]).toBe(ID.zhonya)
    expect(evaluate(ID.zhonya, ctx).tier).toBe('optimal')
  })

  it('Ahri gegen Darius + Soraka → Antiheal', () => {
    const team: [string, Role, string[]][] = [
      ['Darius', 'top', []], ['Sejuani', 'jungle', []], ['Orianna', 'middle', []], ['Caitlyn', 'bottom', []], ['Soraka', 'support', []],
    ]
    const ctx: Context = { me: 'ahri', enemies: enemies('ahri', team), myItems: ['2503'] }
    expect([ID.oblivionOrb, ID.morello]).toContain(recommendations(ctx)[0])
  })

  it("Qiyana gegen einen Enchanter → Serpent's Fang", () => {
    const ctx: Context = { me: 'qiyana', enemies: enemies('qiyana', quietTeam), myItems: ['6699', '3158'] }
    expect(evaluate('6695', ctx).ruleId).toBe('qiyana-anti-shield')
  })

  it('Fit: Caitlyn mit Rabadon ist falsch, Ezreal mit Frozen Heart (Build-Option) nicht', () => {
    const cait: Context = { me: 'caitlyn', enemies: enemies('caitlyn', quietTeam), myItems: [] }
    expect(evaluate(ID.rabadon, cait).concept).toBe('fit')
    const ez: Context = { me: 'ezreal', enemies: enemies('ezreal', quietTeam), myItems: ['3078', '3004', '3008'] }
    expect(evaluate('3110', ez).concept).not.toBe('fit')
  })

  it('jede Runde läuft für alle Champions: jede Bewertung hat Begründung und gültiges Ersatz-Item', () => {
    for (const me of Object.keys(PROFILES) as Me[]) {
      const p = PROFILES[me]
      for (let seed = 1; seed <= 15; seed++) {
        const draft = generateDraft(me, seed)
        const mine: string[] = []
        for (let cp = 0; cp < 5; cp++) {
          const ctx: Context = { me, enemies: enemiesAt(draft, cp), myItems: mine }
          for (const id of [...p.core, ...p.options]) {
            const v = evaluate(id, ctx)
            expect(v.reason.length, `${me} ${id}`).toBeGreaterThan(20)
            if (v.tier !== 'optimal') expect(ITEMS[v.betterItem ?? ''], `${me} ${seed} ${id}`).toBeDefined()
          }
          mine.push(recommendations(ctx)[0] ?? '')
        }
      }
    }
  })

  it('Matchups und Item-Bedeutung gibt es für jeden Champion', async () => {
    const { MATCHUPS, THREAT, itemMeaning } = await import('./knowledge')
    for (const me of Object.keys(PROFILES) as Me[]) {
      expect(MATCHUPS[me]?.hard.length, me).toBeGreaterThan(0)
      expect(THREAT[me]?.assassin, me).toBeDefined()
      expect(itemMeaning(me, '3075').text, me).not.toMatch(/Kein direkter/)
    }
  })
})

import { compare } from './susi'

describe('Susi-Regler', () => {
  it('trifft nur den exakten Wert, trotz Float-Rauschen vom Slider', () => {
    expect(compare(6.7, 6.7)).toBe(0)
    expect(compare(6.6000000000000005, 6.7)).toBe(-1)
    expect(compare(1.8000000000000003, 1.8)).toBe(0)
    expect(compare(1.79, 1.8)).toBe(-1)
    expect(compare(1.76, 1.75)).toBe(1)
  })
})

import { bossLines, findTarget, pickRow, pickText, runSpeed, TEXTS, wpm } from './typing'

describe('Code-Simulation (Agenten-Shooter)', () => {
  it('lebende Agenten haben nie denselben Anfangsbuchstaben', () => {
    for (let wave = 0; wave < 8; wave++) {
      const taken = new Set<string>()
      for (let i = 0; i < 6; i++) {
        const t = pickText(wave, taken)
        expect(taken.has(t[0]!)).toBe(false)
        taken.add(t[0]!)
      }
    }
  })

  it('jede Stufe hat genug verschiedene Anfangsbuchstaben', () => {
    for (const tier of TEXTS) expect(new Set(tier.map((t) => t[0])).size).toBeGreaterThanOrEqual(8)
  })

  it('Zielwahl: nächster lebender Agent mit passendem Buchstaben', () => {
    const agents = [
      { text: 'kabel', z: 12, alive: true },
      { text: 'kugel', z: 6, alive: false },
      { text: 'daten', z: 4, alive: true },
    ]
    expect(findTarget(agents, 'k')).toBe(0)
    expect(findTarget(agents, 'd')).toBe(2)
    expect(findTarget(agents, 'x')).toBe(-1)
  })

  it('WPM: 5 Zeichen = 1 Wort', () => {
    expect(wpm(250, 60000)).toBe(50)
    expect(wpm(10, 0)).toBe(0)
  })

  it('schneller tippen = schneller laufen, mit Obergrenze', () => {
    expect(runSpeed(80, 0, 0)).toBeGreaterThan(runSpeed(30, 0, 0))
    expect(runSpeed(1000, 20, 10)).toBe(30)
  })

  it('Boss bekommt verschiedene Sätze', () => {
    const lines = bossLines(5)
    expect(new Set(lines).size).toBe(5)
  })

  it('Buchstabenreihe: fehlender Buchstabe nie der erste und immer im Wort', () => {
    for (let i = 0; i < 200; i++) {
      const { word, missing } = pickRow()
      expect(word.length).toBeGreaterThanOrEqual(5)
      expect(missing).toBeGreaterThanOrEqual(1)
      expect(missing).toBeLessThan(word.length)
    }
  })
})

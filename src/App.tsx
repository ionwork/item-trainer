import { useCallback, useEffect, useState } from 'react'
import { loadDDragon, type DDData } from './data/ddragon'
import { DATA_PATCH, type Me } from './engine/knowledge'
import { generateDraft, type Draft } from './engine/draft'
import { loadStats, weightFor } from './engine/progress'
import { loadPlayer, PLAYERS, savePlayer, type Player } from './engine/players'
import type { StrategyFeedback } from './engine/strategy'
import type { Verdict } from './engine/evaluate'
import { Button, DDContext } from './ui/common'
import { AO3, loadSusiStep, saveSusiStep, type SusiStep } from './engine/susi'
import { SusiScreen } from './ui/Susi'
import { Cafe } from './ui/Cafe'
import { Simulation } from './ui/Simulation'
import { ChampionScreen, Intro, PlayerScreen, wantsIntro } from './ui/Start'
import { DraftScreen } from './ui/Draft'
import { StrategyScreen } from './ui/Strategy'
import { SimScreen } from './ui/Sim'
import { EndScreen } from './ui/End'

export interface Pick {
  checkpoint: number
  item: string
  verdict: Verdict
}

export interface Run {
  player: string
  draft: Draft
  strategy?: StrategyFeedback
  picks: Pick[]
}

type Phase = 'menu' | 'draft' | 'strategy' | 'sim' | 'end'

/** Data Dragon 16.23.1 → in-game patch 26.23. */
const gamePatch = (v: string) => {
  const [major, minor] = v.split('.')
  return `${Number(major) + 10}.${minor}`
}

export default function App() {
  const [dd, setDD] = useState<DDData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [phase, setPhase] = useState<Phase>('menu')
  const [player, setPlayer] = useState<Player | null>(loadPlayer)
  const [susi, setSusiState] = useState<SusiStep | null>(loadSusiStep)
  const [intro, setIntro] = useState(() => !loadSusiStep() && wantsIntro())
  const endIntro = useCallback(() => setIntro(false), [])
  const [run, setRun] = useState<Run | null>(null)
  const [cafe, setCafe] = useState(false)
  const [secret, setSecret] = useState(false)
  const closeSecret = useCallback(() => setSecret(false), [])

  const load = () => {
    setError(null)
    loadDDragon().then(setDD, (e: unknown) => setError(e instanceof Error ? e.message : String(e)))
  }
  useEffect(load, [])
  // Back from AO3 may restore this page from the bfcache with stale state: reload to read the stored step.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => e.persisted && location.reload()
    window.addEventListener('pageshow', onShow)
    return () => window.removeEventListener('pageshow', onShow)
  }, [])

  const setSusi = (s: SusiStep | null) => {
    saveSusiStep(s)
    setSusiState(s)
  }

  const pickPlayer = (p: Player | null) => {
    if (p?.id === 'susi' && !susi) {
      saveSusiStep('funny')
      location.href = AO3
      return
    }
    savePlayer(p)
    setPlayer(p)
  }

  const backToSelect = () => {
    setCafe(false)
    setRun(null)
    setPhase('menu')
    pickPlayer(null)
  }

  const startRun = (p: Player, me: Me) => {
    const seed = Math.floor(Math.random() * 2 ** 31)
    setRun({ player: p.id, draft: generateDraft(me, seed, weightFor(me, loadStats(p.id))), picks: [] })
    setPhase('draft')
  }

  if (intro) return <Intro onDone={endIntro} />

  let body
  if (error)
    body = (
      <div className="mx-auto max-w-lg py-24 text-center">
        <h1 className="text-2xl font-semibold">Data Dragon ist nicht erreichbar</h1>
        <p className="mt-3 text-muted">Ohne aktuelle Item-Daten startet der Trainer nicht. Es werden keine Ersatzdaten erfunden.</p>
        <p className="mt-2 text-sm text-muted">{error}</p>
        <Button variant="primary" className="mt-6" onClick={load}>
          Erneut laden
        </Button>
      </div>
    )
  else if (!dd)
    body = (
      <div className="mx-auto max-w-lg py-24 text-center" aria-busy>
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-line border-t-accent" />
        <p className="mt-4 text-muted">Lade Items und Champions von Data Dragon …</p>
      </div>
    )
  else if (susi)
    body = (
      <SusiScreen
        key={susi}
        step={susi}
        onStep={setSusi}
        onFail={() => setSusi(null)}
        onDone={() => {
          setSusi(null)
          const p = PLAYERS.find((x) => x.id === 'susi')
          if (p) {
            savePlayer(p)
            setPlayer(p)
          }
        }}
      />
    )
  else if (cafe) body = <Cafe />
  else if (!player) body = <PlayerScreen onPick={pickPlayer} onCafe={() => setCafe(true)} onSecret={() => setSecret(true)} />
  else if (phase === 'menu' || !run)
    body = <ChampionScreen player={player} onPick={(me) => startRun(player, me)} />
  else if (phase === 'draft') body = <DraftScreen draft={run.draft} onNext={() => setPhase('strategy')} />
  else if (phase === 'strategy')
    body = (
      <StrategyScreen
        draft={run.draft}
        onDone={(strategy) => {
          setRun({ ...run, strategy })
          setPhase('sim')
        }}
      />
    )
  else if (phase === 'sim')
    body = (
      <SimScreen
        draft={run.draft}
        onDone={(picks) => {
          setRun({ ...run, picks })
          setPhase('end')
        }}
      />
    )
  else body = <EndScreen run={run} onAgain={() => setPhase('menu')} />

  return (
    <DDContext.Provider value={dd}>
      <div className="flex min-h-dvh flex-col overflow-x-clip">
        <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-4 sm:px-6">
          <span className="flex items-center gap-3">
            <button type="button" className="font-semibold" onClick={() => setPhase('menu')}>
              Item-Trainer
            </button>
            {/* Every page but Susi's gauntlet and the select itself gets a way back to "Wer bist du?". */}
            {dd && !susi && (player || cafe) && (
              <button
                type="button"
                onClick={backToSelect}
                className="rounded-full bg-surface-2 px-3 py-1 text-sm text-muted ring-1 ring-line transition hover:text-text hover:ring-accent">
                ← Zurück zur Auswahl
              </button>
            )}
          </span>
          {dd && (
            <span className="text-sm text-muted">
              Patch <span className="num">{gamePatch(dd.version)}</span> · Data Dragon <span className="num">{dd.version}</span>
              {dd.version !== DATA_PATCH && (
                <span className="ml-2 text-ok" title="Regeln und Gegner-Builds stammen aus einem älteren Patch.">
                  Wissensbasis: <span className="num">{DATA_PATCH}</span>
                </span>
              )}
            </span>
          )}
        </header>
        {secret && <Simulation onExit={closeSecret} />}
        <main className="flex-1 px-4 pb-10 sm:px-6">{body}</main>
        <footer className="px-4 py-6 sm:px-6 text-xs leading-relaxed text-muted">
          Item-Trainer is not endorsed by Riot Games and does not reflect the views or opinions of Riot Games or anyone officially involved in
          producing or managing Riot Games properties. Riot Games and all associated properties are trademarks or registered trademarks of Riot
          Games, Inc. Nicht-kommerzielles Fanprojekt. Daten: Riot Data Dragon, Builds: lolalytics.com.
        </footer>
      </div>
    </DDContext.Provider>
  )
}

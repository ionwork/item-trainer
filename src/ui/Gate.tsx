import { useState, type FormEvent, type ReactNode } from 'react'
import { Button } from './common'

// ponytail: client-side gate only. The hash is public in the bundle, so this keeps casual visitors out, not attackers.
const HASH = '005859a3d7e57b18e3d1382785d0e0346217cc1c4bb457c0112880020b227084'
const KEY = 'item-trainer-unlocked'

async function sha256(text: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

const unlockedBefore = () => {
  try {
    return localStorage.getItem(KEY) === HASH
  } catch {
    return false
  }
}

export function Gate({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(unlockedBefore)
  const [value, setValue] = useState('')
  const [wrong, setWrong] = useState(false)

  if (open) return <>{children}</>

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if ((await sha256(value)) !== HASH) {
      setWrong(true)
      return
    }
    try {
      localStorage.setItem(KEY, HASH)
    } catch {
      // Storage blocked: asks again next visit.
    }
    setOpen(true)
  }

  return (
    <div className="flex min-h-dvh items-center justify-center px-6">
      <form onSubmit={submit} className={`flex w-full max-w-sm flex-col gap-4 rounded-[var(--radius-outer)] bg-surface p-6 ${wrong ? 'animate-shake' : ''}`}>
        <h1 className="text-xl font-semibold">Item-Trainer entsperren</h1>
        <label className="flex flex-col gap-2 text-sm text-muted">
          Passwort
          <input
            type="password"
            autoFocus
            value={value}
            onChange={(e) => {
              setValue(e.target.value)
              setWrong(false)
            }}
            className="rounded-[var(--radius-inner)] bg-surface-2 px-3 py-2 text-base text-text outline-none focus:ring-2 focus:ring-accent"
          />
        </label>
        {wrong && <p className="text-sm text-bad">Falsches Passwort.</p>}
        <Button variant="primary" type="submit" disabled={!value}>
          Entsperren
        </Button>
      </form>
    </div>
  )
}

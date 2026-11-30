import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { STORAGE_KEY } from '@/config/app'
import { createSeed } from './seed'
import type { DemoState, User } from './types'

interface StoreValue {
  state: DemoState
  /** Jalankan perubahan pada salinan state, lalu simpan ke localStorage. */
  act: <T>(fn: (draft: DemoState) => T) => T
  reset: () => void
  me: User | null
}

const StoreContext = createContext<StoreValue | null>(null)

function load(): DemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState
      if (parsed && parsed.version === 1 && Array.isArray(parsed.users)) return parsed
    }
  } catch {
    /* data rusak → pakai seed */
  }
  return createSeed()
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(load)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      /* storage penuh atau diblokir: tetap jalan di memori */
    }
  }, [state])

  const ref = useRef(state)
  ref.current = state

  const act = useCallback(<T,>(fn: (draft: DemoState) => T): T => {
    const draft = structuredClone(ref.current)
    const result = fn(draft)
    ref.current = draft
    setState(draft)
    return result
  }, [])

  const reset = useCallback(() => {
    const keepSession = ref.current.session.userId
    const seed = createSeed()
    if (keepSession && seed.users.some((u) => u.id === keepSession)) seed.session.userId = keepSession
    ref.current = seed
    setState(seed)
  }, [])

  const me = useMemo(() => state.users.find((u) => u.id === state.session.userId) ?? null, [state])

  return <StoreContext.Provider value={{ state, act, reset, me }}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore harus di dalam StoreProvider')
  return ctx
}

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { STORAGE_KEY } from '@/config/app'
import { LEGACY_CLAIM_KEY, VOUCHERS } from '@/config/promos'
import { createSeed } from './seed'
import { buildProperties } from './seedProperties'
import type { DemoState, User } from './types'

interface StoreValue {
  state: DemoState
  /** Jalankan perubahan pada salinan state, lalu simpan ke localStorage. */
  act: <T>(fn: (draft: DemoState) => T) => T
  reset: () => void
  me: User | null
}

const StoreContext = createContext<StoreValue | null>(null)

/**
 * Data lama di localStorage: tambahkan kos baru dari seed dan perbarui alamat/lokasi kos lama,
 * tanpa menghapus akun, sewa, atau transaksi pengguna.
 */
function syncProperties(s: DemoState): DemoState {
  for (const fresh of buildProperties()) {
    const cur = s.properties.find((p) => p.id === fresh.id)
    if (!cur) {
      s.properties.push(fresh)
    } else if (!cur.location) {
      cur.address = fresh.address
      cur.city = fresh.city
      cur.location = fresh.location
      for (const r of s.rentals) if (r.propertyId === cur.id) r.address = `${cur.address}, ${cur.city}`
    }
  }
  return s
}

/** Data lama di localStorage: tambahkan akun contoh baru dari seed tanpa mengubah akun yang ada. */
function syncUsers(s: DemoState): DemoState {
  for (const u of createSeed().users) if (!s.users.some((x) => x.id === u.id)) s.users.push(u)
  // Promo kini dikelola Tim Perusahaan di state; data lama belum punya daftarnya
  if (!s.vouchers) s.vouchers = createSeed().vouchers
  // Voucher bawaan baru (mis. SEMESTERBARU, KOSPERTAMA) ikut muncul di data lama; yang pernah dihapus Tim Perusahaan tidak dikembalikan.
  const known = s.seededVouchers ?? ['MABA2026', 'GRATISPROTEKSI', 'TEMANKOS', 'AKHIRTAHUN']
  const list = (s.vouchers ??= [])
  for (const v of VOUCHERS) if (!known.includes(v.code) && !list.some((x) => x.code === v.code)) list.push({ ...v, rule: { ...v.rule } })
  s.seededVouchers = VOUCHERS.map((v) => v.code)
  // Petugas contoh dulu bernama "Dimas", bentrok dengan mahasiswa Dimas Pratama: ganti di data lama.
  for (const c of s.complaints ?? []) for (const m of c.messages) if (m.name === 'Petugas Layanan (Dimas)') m.name = 'Petugas Layanan (Bayu)'
  return s
}

function load(): DemoState {
  // Klaim voucher lama tersimpan per browser (ikut terlihat di semua akun). Sekarang per akun: hapus yang lama.
  try {
    localStorage.removeItem(LEGACY_CLAIM_KEY)
  } catch {
    /* abaikan */
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState
      if (parsed && parsed.version === 1 && Array.isArray(parsed.users)) return syncUsers(syncProperties(parsed))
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
    if (keepSession && seed.users.some((u) => u.id === keepSession)) {
      seed.session.userId = keepSession
      seed.session.demoMode = ref.current.session.demoMode
      seed.session.viewAs = ref.current.session.viewAs
    }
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

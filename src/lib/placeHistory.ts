import { PLACES, type LocType, type Place } from '@/config/locations'
import type { Property, User } from '@/store/types'

/**
 * Riwayat pencarian lokasi (id tempat -> berapa kali dipilih).
 * Akun yang masuk: disimpan di akun (User.placeHistory). Tamu: di browser.
 */
const GUEST_KEY = 'sr:place-history'

export function readGuestHistory(): Record<string, number> {
  try {
    const v = JSON.parse(localStorage.getItem(GUEST_KEY) ?? '{}')
    return v && typeof v === 'object' ? v : {}
  } catch {
    return {}
  }
}

export function bumpGuestHistory(id: string) {
  const h = readGuestHistory()
  h[id] = (h[id] ?? 0) + 1
  try {
    localStorage.setItem(GUEST_KEY, JSON.stringify(h))
  } catch {
    /* abaikan */
  }
  return h
}

/**
 * Urutan tempat untuk baris cepat:
 * 1) yang paling sering dicari, 2) tempat lain di kota yang sama dengan tempat teratas,
 * 3) sisanya (jumlah kos terbanyak). Hanya tempat yang punya kos.
 * Kampus dari "Kenali kamu" dihitung sebagai riwayat ringan.
 */
export function rankPlaces(
  type: LocType,
  opts: { history: Record<string, number>; me?: User | null; anchorCity?: string; properties: Property[]; countNear: (props: Property[], p: Place) => number },
) {
  const history = { ...opts.history }
  const prefCampus = opts.me?.role === 'mahasiswa' ? opts.me.preferences?.answers.kampus?.[0] : undefined
  if (prefCampus && !history[prefCampus]) history[prefCampus] = 0.5

  const pool = PLACES.filter((p) => p.type === type)
    .map((p) => ({ p, n: opts.countNear(opts.properties, p), h: history[p.id] ?? 0 }))
    .filter((x) => x.n > 0)
  const often = pool.filter((x) => x.h > 0).sort((a, b) => b.h - a.h || b.n - a.n)
  const city = often[0]?.p.city ?? opts.anchorCity
  const sameCity = pool.filter((x) => !often.includes(x) && city && x.p.city === city).sort((a, b) => b.n - a.n)
  const rest = pool.filter((x) => !often.includes(x) && !sameCity.includes(x)).sort((a, b) => b.n - a.n || a.p.short.localeCompare(b.p.short))
  return [...often, ...sameCity, ...rest]
}

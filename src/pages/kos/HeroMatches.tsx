import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles, Zap } from 'lucide-react'
import { Photo } from '@/components/common'
import { activeFlashSale } from '@/config/promos'
import { formatKm, placeById } from '@/config/locations'
import { isRoomTaken } from '@/store/derive'
import { PHOTOS } from '@/lib/images'
import { rupiah } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { DemoState, Property, Room, User } from '@/store/types'

/** Rentang budget per jawaban "Kenali kamu" (A/B/C/D). */
const BUDGET: Record<string, [number, number]> = { A: [0, 1_000_000], B: [1_000_000, 1_500_000], C: [1_500_000, 2_000_000], D: [2_000_000, Infinity] }
/** Batas jarak ke kampus per jawaban (km). */
const DISTANCE: Record<string, number> = { A: 1, B: 3, C: 5, D: Infinity }
/** Fasilitas wajib -> kata yang dicari di fasilitas kamar. */
const FACILITY: Record<string, string> = { A: 'AC', B: 'KM dalam', C: 'WiFi', D: 'Dapur', E: 'Parkir', F: 'Laundry' }

export interface KosMatch {
  prop: Property
  room: Room
  /** Alasan singkat, mis. "1,2 km dari UGM" */
  reasons: string[]
  score: number
  /** Jarak ke kampus yang dicari (km), untuk urutan */
  km?: number
}

/**
 * Kos yang paling cocok dengan preferensi pengguna. `placeId` (lokasi yang sedang dicari)
 * didahulukan dari kampus di preferensi. Hanya kamar yang masih tersedia.
 */
export function matchKos(state: DemoState, me: User | null, placeId?: string): { matches: KosMatch[]; personal: boolean } {
  const a = me?.role === 'mahasiswa' ? me.preferences?.answers ?? {} : {}
  const campusId = placeId ?? a.kampus?.[0]
  const campus = campusId ? placeById(campusId) : undefined
  const budget = a.budget?.[0] ? BUDGET[a.budget[0]] : undefined
  const maxKm = a.jarak?.[0] ? DISTANCE[a.jarak[0]] : undefined
  const wants = (a.fasilitas ?? []).map((k) => FACILITY[k]).filter(Boolean)
  const personal = !!(campus || budget || wants.length)

  const matches: KosMatch[] = []
  for (const prop of state.properties.filter((p) => p.verified)) {
    const free = prop.rooms.filter((r) => !isRoomTaken(state, prop.id, r.name))
    if (free.length === 0) continue
    let best: KosMatch | undefined
    for (const room of free) {
      let score = 0
      const reasons: string[] = []
      const near = campus && prop.location?.near.find((n) => n.id === campus.id)
      if (near) {
        score += 3
        if (maxKm === undefined || near.km <= maxKm) score += 2
        reasons.push(`${formatKm(near.km)} dari ${campus!.short}`)
      }
      if (budget && room.price >= budget[0] && room.price < budget[1]) {
        score += 3
        reasons.push('sesuai budget')
      }
      const has = wants.filter((w) => room.facilities.some((f) => f.toLowerCase().includes(w.toLowerCase())))
      score += has.length
      if (has.length) reasons.push(`ada ${has.join(', ')}`)
      if (!best || score > best.score || (score === best.score && room.price < best.room.price)) best = { prop, room, reasons, score, km: near ? near.km : undefined }
    }
    if (best) matches.push(best)
  }

  if (personal) {
    // Skor tertinggi dulu; skor sama -> lebih dekat ke kampus, lalu lebih murah
    const hits = matches.filter((m) => m.score > 0).sort((x, y) => y.score - x.score || (x.km ?? Infinity) - (y.km ?? Infinity) || x.room.price - y.room.price)
    if (hits.length) return { matches: hits.slice(0, 4), personal: true }
  }
  // Tanpa preferensi (atau tidak ada yang cocok): kos flash sale sebagai pilihan
  const sale = activeFlashSale()
  const flash = sale.map((f) => matches.find((m) => m.prop.id === f.propertyId)).filter((m): m is KosMatch => !!m)
  const uniq = [...new Map([...flash, ...matches].map((m) => [m.prop.id, m])).values()].slice(0, 4)
  return { matches: uniq.map((m) => ({ ...m, reasons: sale.some((f) => f.propertyId === m.prop.id) ? ['sedang flash sale'] : m.reasons })), personal: false }
}

const SLIDE_MS = 6000

/** Indeks slide bersama untuk latar & kartu (berganti tiap 6 detik, mulai ulang saat daftar berubah). */
export function useRotation(items: { prop: Property }[]) {
  const [idx, setIdx] = useState(0)
  const key = items.map((m) => m.prop.id).join('|')
  useEffect(() => setIdx(0), [key])
  useEffect(() => {
    if (items.length < 2) return
    const t = window.setTimeout(() => setIdx((i) => (i + 1) % items.length), SLIDE_MS)
    return () => window.clearTimeout(t)
  }, [idx, items.length])
  return items.length ? idx % items.length : 0
}

/** Latar hero Cari Kos: foto kos yang cocok, berganti dengan crossfade + zoom pelan (Ken Burns). */
export function HeroBackdrop({ matches, idx }: { matches: KosMatch[]; idx: number }) {
  if (matches.length === 0) return <Photo src={PHOTOS.hero} alt="" className="absolute inset-0 h-full w-full" />
  return (
    // motion-ok: animasi tetap jalan walau "kurangi gerakan" aktif di perangkat (lihat index.css)
    <div className="motion-ok absolute inset-0" aria-hidden>
      {matches.map((m, i) => (
        <div key={m.prop.id} className={cn('absolute inset-0 overflow-hidden transition-opacity duration-[1400ms] ease-out', i === idx ? 'opacity-100' : 'opacity-0')}>
          {/* key berganti tiap tampil supaya efek zoom mulai ulang */}
          <Photo key={i === idx ? `on-${idx}` : 'off'} src={m.prop.photo} alt="" className={cn('h-full w-full', i === idx && 'animate-ken-burns')} />
        </div>
      ))}
    </div>
  )
}

/** Kartu kecil di pojok hero: kos yang sedang tampil di latar, bisa diklik. */
export function HeroMatchCard({ matches, idx, personal }: { matches: KosMatch[]; idx: number; personal: boolean }) {
  if (matches.length === 0) return null
  const m = matches[idx]
  return (
    <div className="motion-ok absolute bottom-4 right-4 z-10 hidden w-72 md:block">
      <Link
        key={m.prop.id}
        to={`/kos/${m.prop.id}?kamar=${m.room.id}`}
        className="group block animate-card-in rounded-2xl border border-white/15 bg-black/45 p-3.5 text-white backdrop-blur-md transition-colors hover:bg-black/60"
      >
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-[#ffd8a8]">
          {personal ? <Sparkles className="h-3.5 w-3.5" aria-hidden /> : <Zap className="h-3.5 w-3.5 fill-current" aria-hidden />}
          {personal ? 'Cocok untukmu' : 'Kos pilihan'}
        </span>
        <span className="mt-1 flex items-center justify-between gap-2">
          <span className="truncate font-semibold">{m.prop.name}</span>
          <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden />
        </span>
        <span className="block text-sm text-white/80">
          {m.room.name} · <span className="font-semibold text-white">{rupiah(m.room.price)}</span>/bln
        </span>
        {m.reasons.length > 0 && <span className="mt-1 block truncate text-xs text-white/70">{m.reasons.join(' · ')}</span>}
        {matches.length > 1 && (
          <span className="mt-2.5 flex gap-1" aria-hidden>
            {matches.map((x, i) => (
              <span key={x.prop.id} className={cn('h-1 rounded-full transition-all duration-500', i === idx ? 'w-6 bg-white' : 'w-2 bg-white/40')} />
            ))}
          </span>
        )}
      </Link>
    </div>
  )
}

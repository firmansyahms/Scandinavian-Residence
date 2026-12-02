import { Link } from 'react-router-dom'
import { ArrowRight, BadgeCheck, BedDouble, MapPin, Navigation, Zap } from 'lucide-react'
import { formatKm, placeById } from '@/config/locations'
import { Badge, Card } from '@/components/ui'
import { Photo } from '@/components/common'
import { useStore } from '@/store/store'
import { isRoomTaken } from '@/store/derive'
import type { DemoState, Property } from '@/store/types'
import { activeFlashSale, discounted } from '@/config/promos'
import { rupiah } from '@/lib/format'
import { cn } from '@/lib/utils'

/** Filter fasilitas di daftar kos */
export const FILTERS = ['AC', 'KM dalam', 'WiFi', 'Parkir motor', 'Laundry', 'Dapur kecil']

/** Diskon flash sale terbesar per kos (untuk lencana di kartu). */
export function bestFlash(state: DemoState, p: Property) {
  const items = activeFlashSale().filter((f) => f.propertyId === p.id)
    .map((f) => ({ ...f, room: p.rooms.find((r) => r.id === f.roomId) }))
    .filter((f) => f.room && !isRoomTaken(state, p.id, f.room.name))
  if (!items.length) return null
  const top = items.reduce((a, b) => (b.pct > a.pct ? b : a))
  const cheapest = Math.min(...items.map((f) => discounted(f.room!.price, f.pct)))
  return { pct: top.pct, cheapest }
}

/** Jarak kos ke tempat terpilih (atau tempat terdekat bila tidak ada pilihan). */
export function nearInfo(p: Property, placeId?: string) {
  const near = p.location?.near ?? []
  const hit = placeId ? near.find((n) => n.id === placeId) : [...near].sort((a, b) => a.km - b.km)[0]
  const place = hit && placeById(hit.id)
  return hit && place ? { km: hit.km, place } : null
}


// =====================================================================
// Kartu kos (daftar semua)
// =====================================================================
export function PriceTag({ normal, promo }: { normal: number; promo?: number }) {
  const showPromo = promo !== undefined && promo < normal
  return (
    <div>
      <p className="text-xs text-muted">Mulai dari {showPromo && <span className="line-through tabular-nums">{rupiah(normal)}</span>}</p>
      <p className={cn('text-lg font-bold tabular-nums', showPromo && 'text-danger')}>
        {rupiah(showPromo ? promo! : normal)}
        <span className="text-sm font-normal text-muted">/bulan</span>
      </p>
    </div>
  )
}

export function KosCard({ p, placeId }: { p: Property; placeId?: string }) {
  const { state } = useStore()
  const near = nearInfo(p, placeId)
  const minPrice = Math.min(...p.rooms.map((r) => r.price))
  const free = p.rooms.filter((r) => !isRoomTaken(state, p.id, r.name)).length
  const facilities = [...new Set(p.rooms.flatMap((r) => r.facilities))]
  const flash = bestFlash(state, p)
  return (
    <Link to={`/kos/${p.id}`} className="group block h-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fjord">
      <Card lift className="flex h-full flex-col overflow-hidden">
        <div className="relative overflow-hidden">
          <Photo src={p.photo} alt={`Foto ${p.name}`} className="aspect-[4/3] w-full transition-transform duration-700 group-hover:scale-[1.04]" />
          <Badge tone={free ? 'success' : 'neutral'} className="absolute left-3 top-3 shadow-soft">
            {free ? `${free} kamar tersedia` : 'Penuh'}
          </Badge>
          {flash && (
            <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-danger px-2.5 py-1 text-xs font-bold text-white shadow-soft">
              <Zap className="h-3.5 w-3.5 fill-current" aria-hidden /> Diskon s.d. {flash.pct}%
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-5">
          <h3 className="flex items-center gap-1.5 text-lg font-semibold">
            {p.name} <BadgeCheck className="h-4 w-4 text-success" aria-label="Terverifikasi" />
          </h3>
          <p className="mt-1 flex items-start gap-1 text-sm text-muted">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden /> {p.address}, {p.city}
          </p>
          {near && (
            <p className="mt-2 inline-flex w-fit items-center gap-1.5 rounded-full bg-fjord-light/60 px-2.5 py-1 text-xs font-semibold text-fjord">
              <Navigation className="h-3 w-3" aria-hidden /> {formatKm(near.km)} dari {near.place.short}
            </p>
          )}
          <p className="mt-3 flex flex-wrap gap-1.5">
            {facilities.slice(0, 5).map((f) => (
              <span key={f} className="rounded-md bg-bg px-2 py-0.5 text-xs text-muted">{f}</span>
            ))}
          </p>
          <div className="mt-auto flex items-end justify-between pt-5">
            <PriceTag normal={minPrice} promo={flash?.cheapest} />
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-fjord">
              <BedDouble className="h-4 w-4" aria-hidden /> {p.rooms.length} kamar
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </span>
          </div>
        </div>
      </Card>
    </Link>
  )
}

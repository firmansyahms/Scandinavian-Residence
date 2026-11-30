import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BadgeCheck, BedDouble, Eye, MapPin, Search } from 'lucide-react'
import { Badge, Card, Input } from '@/components/ui'
import { Photo, Reveal } from '@/components/common'
import { SiteFooter, SiteHeader } from '../Landing'
import { useStore } from '@/store/store'
import { isRoomTaken } from '@/store/derive'
import { rupiah } from '@/lib/format'
import { cn } from '@/lib/utils'

const FILTERS = ['AC', 'KM dalam', 'Meja', 'Dapur kecil']

export default function KosList() {
  const { state, me } = useStore()
  const [q, setQ] = useState('')
  const [facility, setFacility] = useState<string>()

  const list = useMemo(
    () =>
      state.properties
        .filter((p) => p.verified)
        .filter((p) => (p.name + p.address + p.city).toLowerCase().includes(q.trim().toLowerCase()))
        .filter((p) => !facility || p.rooms.some((r) => r.facilities.includes(facility))),
    [state.properties, q, facility],
  )

  return (
    <div className="bg-bg">
      <SiteHeader />
      <main id="konten" className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14">
        <div className="stagger max-w-2xl">
          <p className="text-sm font-semibold text-wood">Cari kos</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-[40px]">Kos terverifikasi, siap dilihat</h1>
          <p className="mt-3 text-muted">Lihat kamar, fasilitas, dan perkiraan biaya tanpa perlu akun. Untuk mengajukan sewa dan membayar ke escrow, kamu perlu masuk terlebih dahulu.</p>
        </div>

        {!me && (
          <p className="mt-6 flex items-start gap-2 rounded-xl border border-line bg-card p-3 text-sm text-muted">
            <Eye className="mt-0.5 h-4 w-4 shrink-0 text-fjord" aria-hidden />
            <span>
              Kamu sedang melihat sebagai tamu.{' '}
              <Link to="/masuk" className="font-semibold text-fjord underline">Masuk</Link> atau{' '}
              <Link to="/daftar" className="font-semibold text-fjord underline">daftar</Link> untuk mengajukan sewa.
            </span>
          </p>
        )}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative sm:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
            <Input aria-label="Cari kos" placeholder="Cari nama kos atau alamat" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter fasilitas">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={facility === f}
                onClick={() => setFacility(facility === f ? undefined : f)}
                className={cn('h-9 rounded-full border px-3.5 text-sm font-medium transition-colors', facility === f ? 'border-fjord bg-fjord-light text-fjord' : 'border-line bg-card text-muted hover:text-ink')}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {list.length === 0 ? (
          <p className="py-16 text-center text-muted">Kos tidak ditemukan. Coba kata kunci atau filter lain.</p>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((p, i) => {
              const minPrice = Math.min(...p.rooms.map((r) => r.price))
              const free = p.rooms.filter((r) => !isRoomTaken(state, p.id, r.name)).length
              const facilities = [...new Set(p.rooms.flatMap((r) => r.facilities))]
              return (
                <Reveal key={p.id} delay={(i % 3) * 90}>
                  <Link to={`/kos/${p.id}`} className="group block h-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fjord">
                    <Card lift className="flex h-full flex-col overflow-hidden">
                      <div className="relative overflow-hidden">
                        <Photo src={p.photo} alt={`Foto ${p.name}`} className="aspect-[4/3] w-full transition-transform duration-700 group-hover:scale-[1.04]" />
                        <Badge tone={free ? 'success' : 'neutral'} className="absolute left-3 top-3 shadow-soft">
                          {free ? `${free} kamar tersedia` : 'Penuh'}
                        </Badge>
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <h2 className="flex items-center gap-1.5 text-lg font-semibold">
                          {p.name} <BadgeCheck className="h-4 w-4 text-success" aria-label="Terverifikasi" />
                        </h2>
                        <p className="mt-1 flex items-start gap-1 text-sm text-muted">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden /> {p.address}, {p.city}
                        </p>
                        <p className="mt-3 flex flex-wrap gap-1.5">
                          {facilities.slice(0, 5).map((f) => (
                            <span key={f} className="rounded-md bg-bg px-2 py-0.5 text-xs text-muted">{f}</span>
                          ))}
                        </p>
                        <div className="mt-auto flex items-end justify-between pt-5">
                          <div>
                            <p className="text-xs text-muted">Mulai dari</p>
                            <p className="text-lg font-bold tabular-nums">
                              {rupiah(minPrice)}
                              <span className="text-sm font-normal text-muted">/bulan</span>
                            </p>
                          </div>
                          <span className="inline-flex items-center gap-1 text-sm font-semibold text-fjord">
                            <BedDouble className="h-4 w-4" aria-hidden /> {p.rooms.length} kamar
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                          </span>
                        </div>
                      </div>
                    </Card>
                  </Link>
                </Reveal>
              )
            })}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  )
}

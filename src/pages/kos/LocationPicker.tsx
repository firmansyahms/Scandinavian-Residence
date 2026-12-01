import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Building, ChevronDown, GraduationCap, Home, LoaderCircle, LocateFixed, MapPin, TrainFront, X } from 'lucide-react'
import { useToast } from '@/components/common'
import { CITIES, LOC_TYPE_LABEL, PLACES, POPULAR, placeById, type LocType, type Place } from '@/config/locations'
import type { Property } from '@/store/types'
import { cn } from '@/lib/utils'

export type LocSelection = { kind: 'place'; id: string } | { kind: 'kota'; name: string }

const TYPE_ICON: Record<LocType, typeof MapPin> = { kampus: GraduationCap, area: MapPin, stasiun: TrainFront }
const TABS: LocType[] = ['kampus', 'area', 'stasiun']

/** Jumlah kos yang terhubung ke sebuah tempat. */
export function kosNear(properties: Property[], place: Place) {
  return properties.filter((p) => (place.type === 'area' ? p.location?.area === place.id : p.location?.near.some((n) => n.id === place.id)))
}

export default function LocationPicker({ open, onClose, onSelect, properties, initialTab }: { open: boolean; onClose: () => void; onSelect: (s: LocSelection) => void; properties: Property[]; initialTab?: LocType }) {
  const [tab, setTab] = useState<LocType>('kampus')
  const [q, setQ] = useState('')
  const [expanded, setExpanded] = useState<string | null>(null)
  const [locating, setLocating] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const nav = useNavigate()
  const toast = useToast()

  useEffect(() => {
    if (!open) return
    if (initialTab) setTab(initialTab)
    setQ('')
    setExpanded(null)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const t = window.setTimeout(() => inputRef.current?.focus(), 50)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.clearTimeout(t)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  const pick = (s: LocSelection) => {
    onSelect(s)
    onClose()
  }

  // Kota yang punya tempat untuk tab aktif
  const cities = useMemo(() => [...new Set(PLACES.filter((p) => p.type === tab).map((p) => p.city))].sort(), [tab])

  // Hasil pencarian teks
  const term = q.trim().toLowerCase()
  const results = useMemo(() => {
    if (!term) return null
    const places = PLACES.filter((p) => `${p.short} ${p.name} ${p.city}`.toLowerCase().includes(term)).slice(0, 8)
    const cityHits = CITIES.filter((c) => c.name.toLowerCase().includes(term))
    const kos = properties.filter((p) => p.name.toLowerCase().includes(term)).slice(0, 5)
    return { places, cityHits, kos }
  }, [term, properties])

  const nearMe = () => {
    if (!navigator.geolocation) return toast('Browser kamu tidak mendukung deteksi lokasi.', 'error')
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false)
        const nearest = CITIES.reduce((best, c) => {
          const d = (c.lat - coords.latitude) ** 2 + (c.lng - coords.longitude) ** 2
          return d < best.d ? { c, d } : best
        }, { c: CITIES[0], d: Infinity }).c
        toast(`Menampilkan kos di sekitar ${nearest.name}.`)
        pick({ kind: 'kota', name: nearest.name })
      },
      () => {
        setLocating(false)
        toast('Tidak bisa membaca lokasimu. Izinkan akses lokasi atau pilih dari daftar.', 'error')
      },
      { timeout: 10000 },
    )
  }

  if (!open) return null

  return (
    <div role="dialog" aria-modal="true" aria-label="Pilih lokasi kos" className="fixed inset-0 z-[70] animate-fade-in overflow-y-auto bg-bg">
      <div className="mx-auto max-w-3xl px-4 pb-16 pt-4 sm:px-6 sm:pt-6">
        {/* Baris pencarian */}
        <div className="sticky top-0 z-10 -mx-4 flex items-center gap-3 bg-bg px-4 py-2 sm:-mx-6 sm:px-6">
          <button onClick={onClose} aria-label="Tutup" className="rounded-xl p-2 text-ink transition-colors hover:bg-subtle">
            <ArrowLeft className="h-6 w-6" />
          </button>
          <div className="relative flex-1">
            <label htmlFor="loc-search" className="sr-only">Cari kampus, area, stasiun, atau nama kos</label>
            <input
              ref={inputRef}
              id="loc-search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Coba UGM atau Margonda Depok"
              className="h-12 w-full rounded-xl border border-line bg-card px-4 pr-10 text-[15px] text-ink placeholder:text-placeholder focus:border-fjord focus:outline-none focus:ring-2 focus:ring-fjord/30"
            />
            {q && (
              <button onClick={() => setQ('')} aria-label="Hapus teks" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted hover:text-ink">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {results ? (
          <SearchResults results={results} properties={properties} onPick={pick} onKos={(id) => { onClose(); nav(`/kos/${id}`) }} />
        ) : (
          <>
            {/* Lokasi sekitar */}
            <button onClick={nearMe} disabled={locating} className="mt-4 flex w-full items-center gap-4 rounded-xl px-1 py-2 text-left transition-colors hover:bg-subtle/60">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-card text-ink">
                {locating ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <LocateFixed className="h-5 w-5" />}
              </span>
              <span className="text-[15px] text-ink">{locating ? 'Mencari lokasimu...' : 'Cari di lokasi sekitar saya'}</span>
            </button>

            {/* Tab */}
            <div role="tablist" aria-label="Jenis lokasi" className="mt-4 flex gap-1 border-b border-line">
              {TABS.map((t) => (
                <button
                  key={t}
                  role="tab"
                  aria-selected={tab === t}
                  onClick={() => {
                    setTab(t)
                    setExpanded(null)
                  }}
                  className={cn('relative px-4 py-3 text-sm font-semibold transition-colors', tab === t ? 'text-ink' : 'text-muted hover:text-ink')}
                >
                  {LOC_TYPE_LABEL[t]}
                  <span className={cn('absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-fjord transition-transform duration-300', tab === t ? 'scale-x-100' : 'scale-x-0')} />
                </button>
              ))}
            </div>

            <div key={tab} className="animate-fade-up">
              <p className="mt-6 text-sm font-semibold text-ink">Pencarian Populer</p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {POPULAR[tab].map((id) => {
                  const p = placeById(id)
                  if (!p) return null
                  return (
                    <button key={id} onClick={() => pick({ kind: 'place', id })} className="rounded-full border border-line bg-card px-4 py-2 text-sm text-ink transition-all hover:-translate-y-px hover:border-fjord/50 hover:text-fjord active:scale-95">
                      {p.short}
                    </button>
                  )
                })}
              </div>

              <p className="mt-8 text-sm font-semibold text-ink">{LOC_TYPE_LABEL[tab]} berdasarkan kota</p>
              <ul className="mt-2">
                {cities.map((city) => {
                  const isOpen = expanded === city
                  const places = PLACES.filter((p) => p.type === tab && p.city === city)
                  return (
                    <li key={city} className="border-b border-line">
                      <button onClick={() => setExpanded(isOpen ? null : city)} aria-expanded={isOpen} className="flex w-full items-center justify-between py-4 text-left text-lg font-bold text-ink">
                        {city}
                        <ChevronDown className={cn('h-5 w-5 text-muted transition-transform duration-300', isOpen && 'rotate-180 text-fjord')} />
                      </button>
                      <div className={cn('grid transition-[grid-template-rows] duration-300', isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
                        <div className="overflow-hidden" {...(isOpen ? {} : { inert: '' })}>
                          <ul className="space-y-1 pb-4">
                            {places.map((p) => {
                              const Icon = TYPE_ICON[p.type]
                              const n = kosNear(properties, p).length
                              return (
                                <li key={p.id}>
                                  <button onClick={() => pick({ kind: 'place', id: p.id })} className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left hover:bg-subtle/60">
                                    <Icon className="h-4 w-4 shrink-0 text-fjord" aria-hidden />
                                    <span className="flex-1 text-[15px] text-body">{p.name}</span>
                                    <span className="text-xs text-muted">{n ? `${n} kos` : 'Belum ada kos'}</span>
                                  </button>
                                </li>
                              )
                            })}
                            <li>
                              <button onClick={() => pick({ kind: 'kota', name: city })} className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left text-sm font-semibold text-fjord hover:bg-subtle/60">
                                <Building className="h-4 w-4 shrink-0" aria-hidden /> Semua kos di {city}
                              </button>
                            </li>
                          </ul>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function SearchResults({ results, properties, onPick, onKos }: { results: { places: Place[]; cityHits: typeof CITIES; kos: Property[] }; properties: Property[]; onPick: (s: LocSelection) => void; onKos: (id: string) => void }) {
  const empty = !results.places.length && !results.cityHits.length && !results.kos.length
  if (empty) return <p className="py-16 text-center text-sm text-muted">Lokasi tidak ditemukan. Coba nama kampus, daerah, atau kota lain.</p>
  const row = 'flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left hover:bg-subtle/60'
  return (
    <ul className="mt-4 animate-fade-up divide-y divide-line">
      {results.cityHits.map((c) => (
        <li key={c.name}>
          <button onClick={() => onPick({ kind: 'kota', name: c.name })} className={row}>
            <Building className="h-5 w-5 shrink-0 text-fjord" aria-hidden />
            <span className="flex-1">
              <span className="block text-[15px] font-semibold text-ink">{c.name}</span>
              <span className="block text-xs text-muted">Kota · {properties.filter((p) => p.city === c.name).length} kos</span>
            </span>
          </button>
        </li>
      ))}
      {results.places.map((p) => {
        const Icon = TYPE_ICON[p.type]
        return (
          <li key={p.id}>
            <button onClick={() => onPick({ kind: 'place', id: p.id })} className={row}>
              <Icon className="h-5 w-5 shrink-0 text-fjord" aria-hidden />
              <span className="flex-1">
                <span className="block text-[15px] font-semibold text-ink">{p.name}</span>
                <span className="block text-xs text-muted">{LOC_TYPE_LABEL[p.type]} · {p.city} · {kosNear(properties, p).length} kos</span>
              </span>
            </button>
          </li>
        )
      })}
      {results.kos.map((p) => (
        <li key={p.id}>
          <button onClick={() => onKos(p.id)} className={row}>
            <Home className="h-5 w-5 shrink-0 text-wood" aria-hidden />
            <span className="flex-1">
              <span className="block text-[15px] font-semibold text-ink">{p.name}</span>
              <span className="block text-xs text-muted">Kos · {p.city}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

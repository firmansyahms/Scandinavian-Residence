import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ChevronDown, GraduationCap, History, MapPin, SlidersHorizontal, X } from 'lucide-react'
import { Select } from '@/components/ui'
import { Reveal } from '@/components/common'
import { LOC_TYPE_LABEL, PLACES, placeById, type LocType } from '@/config/locations'
import { recordPlaceSearch } from '@/store/actions'
import { bumpGuestHistory, rankPlaces, readGuestHistory } from '@/lib/placeHistory'
import { useStore } from '@/store/store'
import { isRoomTaken } from '@/store/derive'
import type { Property } from '@/store/types'
import { cn } from '@/lib/utils'
import { SiteFooter, SiteHeader } from '../Landing'
import LocationPicker, { kosNear, type LocSelection } from './LocationPicker'
import { FILTERS, KosCard, nearInfo } from './kosCards'

type Sort = 'rekomendasi' | 'termurah' | 'termahal' | 'terdekat'

const minPrice = (p: Property) => Math.min(...p.rooms.map((r) => r.price))

/**
 * Halaman "Lihat semua" kos terverifikasi: /kos/semua
 * Filter lewat URL: ?kota=Bandung, ?lokasi=ugm, ?fasilitas=AC, ?urut=termurah, ?tampil=kampus (daftar kampus).
 */
export default function KosAll() {
  const { state, me, act } = useStore()
  const [params, setParams] = useSearchParams()
  const [pickerOpen, setPickerOpen] = useState(false)
  const closePicker = useCallback(() => setPickerOpen(false), [])

  const city = params.get('kota') ?? ''
  const place = placeById(params.get('lokasi') ?? '')
  const facility = params.get('fasilitas') ?? ''
  // Daftar kampus tetap tampil setelah memilih kampus (yang dipilih disorot)
  const showCampuses = params.get('tampil') === 'kampus'
  // Panel di bawah bar filter: lokasi cepat atau fasilitas (satu terbuka sekaligus)
  const [panel, setPanel] = useState<'lokasi' | 'fasilitas' | null>(params.get('fasilitas') ? 'fasilitas' : null)
  const facOpen = panel === 'fasilitas'
  const setFacOpen = (fn: (o: boolean) => boolean) => setPanel(fn(facOpen) ? 'fasilitas' : null)
  const [quickType, setQuickType] = useState<LocType | null>(null)
  const [pickerTab, setPickerTab] = useState<LocType>()
  const [guestHist, setGuestHist] = useState(readGuestHistory)
  const canNearest = !!place && place.type !== 'area'
  const sort = (params.get('urut') as Sort) || (canNearest ? 'terdekat' : 'rekomendasi')

  /** Ubah satu/lebih parameter URL; nilai kosong = hapus. */
  const update = (patch: Record<string, string | undefined>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) (v ? next.set(k, v) : next.delete(k))
    setParams(next, { replace: true })
  }

  const verified = useMemo(() => state.properties.filter((p) => p.verified), [state.properties])
  const cityCounts = useMemo(() => {
    const m = new Map<string, number>()
    for (const p of verified) m.set(p.city, (m.get(p.city) ?? 0) + 1)
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  }, [verified])
  const free = (p: Property) => p.rooms.filter((r) => !isRoomTaken(state, p.id, r.name)).length

  const list = useMemo(() => {
    let out = place ? kosNear(verified, place) : verified
    if (city && !place) out = out.filter((p) => p.city === city)
    if (facility) out = out.filter((p) => p.rooms.some((r) => r.facilities.includes(facility)))
    const sorted = [...out]
    if (sort === 'termurah') sorted.sort((a, b) => minPrice(a) - minPrice(b))
    else if (sort === 'termahal') sorted.sort((a, b) => minPrice(b) - minPrice(a))
    else if (sort === 'terdekat' && place) sorted.sort((a, b) => (nearInfo(a, place.id)?.km ?? 99) - (nearInfo(b, place.id)?.km ?? 99))
    else sorted.sort((a, b) => Number(free(b) > 0) - Number(free(a) > 0) || minPrice(a) - minPrice(b))
    return sorted
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [verified, place, city, facility, sort, state])

  const title = place ? (place.type === 'area' ? `Kos di area ${place.name}` : `Kos dekat ${place.name}`) : city ? `Kos di ${city}` : 'Semua kos terverifikasi'
  const campuses = useMemo(
    () =>
      PLACES.filter((p) => p.type === 'kampus')
        .map((p) => ({ p, n: kosNear(verified, p).length }))
        .sort((a, b) => a.p.city.localeCompare(b.p.city) || a.p.short.localeCompare(b.p.short)),
    [verified],
  )

  const remember = (id: string) => {
    if (me) act((s) => recordPlaceSearch(s, me.id, id))
    else setGuestHist(bumpGuestHistory(id))
  }
  const select = (s: LocSelection) => {
    if (s.kind === 'place') {
      remember(s.id)
      update({ lokasi: s.id, kota: undefined, urut: undefined })
    } else update({ kota: s.name, lokasi: undefined })
  }
  // Tempat untuk baris cepat: sering dicari -> sekota -> lainnya
  const history = me ? me.placeHistory ?? {} : guestHist
  // Kota yang sedang dipilih (atau kota dari tempat terpilih): baris cepat hanya berisi tempat di kota itu
  const focusCity = place?.city ?? (city || undefined)
  const quickPlaces = quickType
    ? rankPlaces(quickType, { history, me, anchorCity: focusCity, properties: verified, countNear: (ps, p) => kosNear(ps, p).length }).filter((x) => !focusCity || x.p.city === focusCity)
    : []

  return (
    <div className="bg-bg">
      <SiteHeader />
      <main id="konten" className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6">
        <Link to="/kos" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-fjord">
          <ArrowLeft className="h-4 w-4" /> Cari Kos
        </Link>
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">{title}</h1>
        <p className="mt-1 text-muted">
          {list.length} kos ditemukan{place ? ` · ${place.city}` : ''} · semua pemilik & properti sudah diverifikasi
        </p>

        {/* ---------- Filter ---------- */}
        <div className="sticky top-[57px] z-20 -mx-4 mt-6 border-y border-line/70 bg-bg/90 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:p-4">
          {/* Baris 1: lokasi (kiri) + urutan (kanan) */}
          <div className="flex flex-wrap items-center gap-2">
            <Select aria-label="Kota" value={place ? '' : city} onChange={(e) => update({ kota: e.target.value || undefined, lokasi: undefined, urut: undefined })} className="h-10 w-full sm:w-44">
              <option value="">Semua kota</option>
              {cityCounts.map(([c, n]) => (
                <option key={c} value={c}>
                  {c} ({n})
                </option>
              ))}
            </Select>
            <button
              type="button"
              onClick={() => {
                const open = panel !== 'lokasi'
                setPanel(open ? 'lokasi' : null)
                if (open && !quickType) setQuickType(place?.type ?? null)
              }}
              aria-expanded={panel === 'lokasi'}
              aria-controls="panel-lokasi"
              className={cn(
                'inline-flex h-10 min-w-0 flex-1 items-center gap-2 rounded-xl border px-3.5 text-sm transition-colors sm:w-60 sm:flex-none',
                place ? 'border-fjord bg-fjord-light' : 'border-line bg-card hover:border-fjord/50',
              )}
            >
              <MapPin className="h-4 w-4 shrink-0 text-fjord" aria-hidden />
              <span className={cn('flex-1 truncate text-left', place ? 'font-semibold text-fjord' : 'text-muted')}>{place ? place.short : 'Kampus / area / stasiun'}</span>
              <ChevronDown className={cn('h-4 w-4 shrink-0 text-muted transition-transform duration-300', panel === 'lokasi' && 'rotate-180')} aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setFacOpen((o) => !o)}
              aria-expanded={facOpen}
              aria-controls="panel-fasilitas"
              className={cn(
                'inline-flex h-10 items-center gap-2 rounded-xl border px-3.5 text-sm font-medium transition-colors',
                facility ? 'border-fjord bg-fjord-light text-fjord' : 'border-line bg-card text-ink hover:border-fjord/50',
              )}
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden />
              {facility ? `Fasilitas: ${facility}` : 'Fasilitas'}
              <ChevronDown className={cn('h-4 w-4 transition-transform duration-300', facOpen && 'rotate-180')} aria-hidden />
            </button>
            {(place || city || facility) && (
              <button type="button" onClick={() => setParams(showCampuses ? { tampil: 'kampus' } : {}, { replace: true })} className="inline-flex h-10 items-center gap-1 rounded-xl px-3 text-sm font-semibold text-muted transition-colors hover:bg-subtle hover:text-ink">
                <X className="h-4 w-4" /> Reset
              </button>
            )}
            <div className="ml-auto flex w-full items-center gap-2 sm:w-auto">
              <span className="hidden text-sm text-muted md:inline">Urutkan</span>
              <Select aria-label="Urutkan" value={sort} onChange={(e) => update({ urut: e.target.value })} className="h-10 w-full sm:w-52">
                <option value="rekomendasi">Rekomendasi</option>
                <option value="termurah">Harga termurah</option>
                <option value="termahal">Harga termahal</option>
                {canNearest && <option value="terdekat">Terdekat dari {place!.short}</option>}
              </Select>
            </div>
          </div>

          {/* Baris lokasi cepat: Kampus / Area / Stasiun -> tempat-tempatnya (satu baris, tanpa geser) + "Lainnya" */}
          {panel === 'lokasi' && (
            <div id="panel-lokasi" className="motion-ok mt-3 flex origin-top animate-slide-down items-center gap-2 border-t border-line/70 pt-3">
              <TypeTabs value={quickType} onChange={setQuickType} />
              {quickType ? (
                <>
                  <span className="h-6 w-px shrink-0 bg-line" aria-hidden />
                  {/* flex-wrap + tinggi 1 baris + overflow-hidden: tempat yang tidak muat otomatis tersembunyi utuh */}
                  <div key={`${quickType}-${focusCity ?? ''}`} className="flex h-8 min-w-0 flex-1 flex-wrap items-center gap-2 overflow-hidden">
                    {quickPlaces.length === 0 && (
                      <span className="truncate text-sm text-muted">
                        Belum ada {LOC_TYPE_LABEL[quickType].toLowerCase()} dengan kos di {focusCity}.
                      </span>
                    )}
                    {quickPlaces.map(({ p, h }, i) => (
                      <button
                        key={p.id}
                        type="button"
                        aria-pressed={place?.id === p.id}
                        title={h >= 1 ? `Sering kamu cari · ${p.name}` : p.name}
                        onClick={() => (place?.id === p.id ? update({ lokasi: undefined, urut: undefined }) : select({ kind: 'place', id: p.id }))}
                        className={cn(
                          'inline-flex h-8 shrink-0 animate-slide-down items-center gap-1 whitespace-nowrap rounded-full border px-3 text-sm font-medium transition-colors',
                          place?.id === p.id ? 'border-fjord bg-fjord-light text-fjord' : 'border-line bg-card text-body hover:border-fjord/40 hover:text-ink',
                        )}
                        style={{ animationDelay: `${Math.min(i, 8) * 35}ms` }}
                      >
                        {h >= 1 && <History className="h-3.5 w-3.5 text-wood" aria-hidden />}
                        {p.short}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPickerTab(quickType)
                      setPickerOpen(true)
                    }}
                    className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-fjord px-3.5 text-sm font-semibold text-onaccent transition-colors hover:bg-fjord-dark"
                  >
                    Lainnya <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </button>
                </>
              ) : (
                <span className="text-sm text-muted">Pilih jenis lokasi dulu</span>
              )}
            </div>
          )}

          {/* Baris 2: chip fasilitas, muncul dari atas saat tombol "Fasilitas" diklik */}
          {facOpen && (
          <div id="panel-fasilitas" className="motion-ok mt-3 flex origin-top animate-slide-down items-center gap-2 border-t border-line/70 pt-3">
            <div className="-mr-4 flex flex-1 gap-2 overflow-x-auto pr-4 [scrollbar-width:none] sm:mr-0 sm:pr-0" role="group" aria-label="Filter fasilitas">
              {FILTERS.map((f, i) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={facility === f}
                  onClick={() => update({ fasilitas: facility === f ? undefined : f })}
                  className={cn(
                    'h-8 shrink-0 animate-slide-down whitespace-nowrap rounded-full border px-3 text-sm font-medium transition-colors',
                    facility === f ? 'border-fjord bg-fjord-light text-fjord' : 'border-line bg-card text-muted hover:border-fjord/40 hover:text-ink',
                  )}
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  {f}
                </button>
              ))}
            </div>
            {facility && (
              <button type="button" onClick={() => update({ fasilitas: undefined })} className="shrink-0 text-xs font-semibold text-muted hover:text-ink">
                Hapus
              </button>
            )}
          </div>
          )}
        </div>

        {/* ---------- Daftar kampus (dari "Kos sekitar kampus" → Lihat semua) ---------- */}
        {showCampuses && (
          <section className="mt-8" aria-labelledby="pilih-kampus">
            <h2 id="pilih-kampus" className="flex items-center gap-2 text-lg font-bold text-ink">
              <GraduationCap className="h-5 w-5 text-fjord" aria-hidden /> Pilih kampus
              {place?.type === 'kampus' && <span className="text-sm font-normal text-muted">· klik lagi untuk membatalkan</span>}
            </h2>
            <ul className="mt-3 grid gap-2 min-[420px]:grid-cols-2 md:grid-cols-4">
              {campuses.map(({ p, n }) => (
                <li key={p.id}>
                  <button
                    type="button"
                    disabled={n === 0}
                    aria-pressed={place?.id === p.id}
                    onClick={() => (place?.id === p.id ? update({ lokasi: undefined, urut: undefined }) : select({ kind: 'place', id: p.id }))}
                    className={cn(
                      'flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-all disabled:cursor-not-allowed disabled:opacity-50',
                      place?.id === p.id ? 'border-fjord bg-fjord-light ring-1 ring-fjord' : 'border-line bg-card hover:border-fjord/40',
                    )}
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-ink">{p.short}</span>
                      <span className="block truncate text-xs text-muted">{p.city}</span>
                    </span>
                    <span className="shrink-0 text-xs font-semibold text-fjord">{n ? `${n} kos` : 'Belum ada'}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* ---------- Grid ---------- */}
        {list.length === 0 ? (
          <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed border-line bg-card/60 px-6 py-14 text-center">
            <MapPin className="h-8 w-8 animate-float text-fjord" aria-hidden />
            <p className="mt-3 font-semibold text-ink">Belum ada kos yang cocok dengan filter ini</p>
            <p className="mt-1 text-sm text-muted">Coba ganti kota, lokasi, atau hapus filter fasilitas.</p>
            <button type="button" onClick={() => setParams({}, { replace: true })} className="mt-5 h-10 rounded-xl bg-fjord px-4 text-sm font-semibold text-onaccent hover:bg-fjord-dark">
              Lihat semua kos
            </button>
          </div>
        ) : (
          <div key={`${place?.id ?? city}-${facility}-${sort}`} className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((p, i) => (
              <Reveal key={p.id} delay={(i % 3) * 80}>
                <KosCard p={p} placeId={place?.id} />
              </Reveal>
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
      <LocationPicker open={pickerOpen} onClose={closePicker} onSelect={select} properties={verified} initialTab={pickerTab} />
    </div>
  )
}

/**
 * Pilihan Kampus / Area / Stasiun dengan indikator yang meluncur:
 * latar biru bergeser & menyesuaikan lebar ke pilihan aktif (bukan langsung berpindah).
 */
function TypeTabs({ value, onChange }: { value: LocType | null; onChange: (v: LocType | null) => void }) {
  const types = ['kampus', 'area', 'stasiun'] as const
  const refs = useRef<Partial<Record<LocType, HTMLButtonElement | null>>>({})
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null)

  useLayoutEffect(() => {
    const el = value ? refs.current[value] : null
    setPill(el ? { left: el.offsetLeft, width: el.offsetWidth } : null)
  }, [value])

  return (
    <div className="motion-ok relative flex shrink-0 rounded-full border border-line bg-card p-0.5" role="tablist" aria-label="Jenis lokasi">
      {/* indikator */}
      <span
        aria-hidden
        className={cn(
          'absolute bottom-0.5 top-0.5 rounded-full bg-fjord shadow-soft transition-[left,width,opacity] duration-300 ease-[cubic-bezier(.2,.7,.2,1)]',
          pill ? 'opacity-100' : 'opacity-0',
        )}
        style={pill ? { left: pill.left, width: pill.width } : { left: 2, width: 0 }}
      />
      {types.map((ty) => (
        <button
          key={ty}
          ref={(el) => {
            refs.current[ty] = el
          }}
          type="button"
          role="tab"
          aria-selected={value === ty}
          onClick={() => onChange(value === ty ? null : ty)}
          className={cn('relative z-10 h-7 rounded-full px-3 text-sm font-medium transition-colors duration-300', value === ty ? 'text-onaccent' : 'text-muted hover:text-ink')}
        >
          {LOC_TYPE_LABEL[ty]}
        </button>
      ))}
    </div>
  )
}

import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BedDouble, ChevronLeft, ChevronRight, GraduationCap, MapPinned } from 'lucide-react'
import { Select } from '@/components/ui'
import { Photo, Reveal } from '@/components/common'
import { PLACES } from '@/config/locations'
import { useStore } from '@/store/store'
import { isRoomTaken } from '@/store/derive'
import type { Property } from '@/store/types'
import { rupiah } from '@/lib/format'
import { cn } from '@/lib/utils'
import { slideBy, useInViewMarks } from '@/lib/scroll'
import { kosNear } from './LocationPicker'
import { KosCard } from './kosCards'

function SectionHead({ icon: Icon, eyebrow, title, sub, action }: { icon: typeof BedDouble; eyebrow: string; title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <Reveal className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="flex items-center gap-1.5 text-sm font-semibold text-wood">
          <Icon className="h-4 w-4" aria-hidden /> {eyebrow}
        </p>
        <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-ink sm:text-[30px]">{title}</h2>
        {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
      </div>
      {action}
    </Reveal>
  )
}

function SeeAll({ to, label = 'Lihat semua' }: { to: string; label?: string }) {
  return (
    <Link to={to} className="group inline-flex items-center gap-1 text-sm font-semibold text-fjord underline-offset-4 hover:underline">
      {label} <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  )
}

const freeCount = (state: ReturnType<typeof useStore>['state'], p: Property) => p.rooms.filter((r) => !isRoomTaken(state, p.id, r.name)).length

// ---------------------------------------------------------------------
// Semua kos terverifikasi: satu baris yang bisa digeser + filter kota
// ---------------------------------------------------------------------
export function AllKosRow({ properties }: { properties: Property[] }) {
  const { state } = useStore()
  const [city, setCity] = useState('')
  const scroller = useRef<HTMLUListElement>(null)
  const cities = useMemo(() => [...new Set(properties.map((p) => p.city))].sort(), [properties])
  // Kos dengan kamar tersedia lebih dulu
  const list = properties
    .filter((p) => !city || p.city === city)
    .sort((a, b) => Number(freeCount(state, b) > 0) - Number(freeCount(state, a) > 0))
    .slice(0, 10)
  // Geser beranimasi (tetap halus walau smooth-scroll browser dimatikan) + efek kartu masuk/keluar
  const scroll = (dir: number) => slideBy(scroller.current, dir)
  useInViewMarks(scroller, [city, list.length])

  return (
    <section aria-labelledby="semua-title" className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
      <SectionHead
        icon={BedDouble}
        eyebrow="Jelajahi"
        title="Semua kos terverifikasi"
        sub="Pemilik & properti sudah dicek. Sewa pertama dan deposit aman di escrow."
        action={
          <div className="flex items-center gap-3">
            <Select aria-label="Filter kota" value={city} onChange={(e) => setCity(e.target.value)} className="h-10 w-44">
              <option value="">Semua Kota</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
            <span className="h-8 w-px bg-line" aria-hidden />
            <SeeAll to={`/kos/semua${city ? `?kota=${encodeURIComponent(city)}` : ''}`} />
          </div>
        }
      />
      <div className="relative mt-6">
        <ul ref={scroller} key={city} className="motion-ok -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {list.map((p, i) => (
            <li key={p.id} className="w-[270px] shrink-0 snap-start sm:w-[290px] transition-[transform,opacity] duration-500 ease-out data-[inview=false]:scale-[0.94] data-[inview=false]:opacity-60">
              {/* animasi masuk di elemen dalam, supaya tidak mengunci transform efek kartu di <li> */}
              <div className="h-full animate-fade-up" style={{ animationDelay: `${Math.min(i, 5) * 60}ms` }}>
                <KosCard p={p} />
              </div>
            </li>
          ))}
          <li className="w-[200px] shrink-0 snap-start">
            <Link
              to={`/kos/semua${city ? `?kota=${encodeURIComponent(city)}` : ''}`}
              className="flex h-full min-h-[200px] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-card text-center font-semibold text-fjord transition-colors hover:border-fjord/50 hover:bg-fjord-light/40"
            >
              <span className="grid h-12 w-12 place-items-center rounded-full bg-fjord-light">
                <ArrowRight className="h-5 w-5" aria-hidden />
              </span>
              Lihat semua
              <span className="text-xs font-normal text-muted">{city ? `kos di ${city}` : `${properties.length} kos`}</span>
            </Link>
          </li>
        </ul>
        {/* Panah geser (desktop) */}
        <button type="button" onClick={() => scroll(-1)} aria-label="Geser ke kiri" className="absolute -left-5 top-[40%] hidden h-10 w-10 place-items-center rounded-full border border-line bg-card text-ink shadow-lift transition-transform hover:scale-105 lg:grid">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button type="button" onClick={() => scroll(1)} aria-label="Geser ke kanan" className="absolute -right-5 top-[40%] hidden h-10 w-10 place-items-center rounded-full border border-line bg-card text-ink shadow-lift transition-transform hover:scale-105 lg:grid">
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </section>
  )
}

// ---------------------------------------------------------------------
// Area kos terpopuler: ubin kota (foto dari kos di kota itu)
// ---------------------------------------------------------------------
export function PopularAreas({ properties }: { properties: Property[] }) {
  const cities = useMemo(() => {
    const by = new Map<string, Property[]>()
    for (const p of properties) by.set(p.city, [...(by.get(p.city) ?? []), p])
    return [...by.entries()]
      .map(([name, list]) => ({ name, list, min: Math.min(...list.flatMap((p) => p.rooms.map((r) => r.price))) }))
      .sort((a, b) => b.list.length - a.list.length || a.name.localeCompare(b.name))
  }, [properties])
  const top = cities.slice(0, 7)

  return (
    <section aria-labelledby="area-title" className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
      <SectionHead icon={MapPinned} eyebrow="Kota" title="Area kos terpopuler" action={<SeeAll to="/kos/semua" />} />
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        {top.map((c, i) => (
          <Reveal as="li" key={c.name} delay={(i % 4) * 70}>
            <Link to={`/kos/semua?kota=${encodeURIComponent(c.name)}`} className="group relative block aspect-[4/3] overflow-hidden rounded-2xl shadow-soft">
              <Photo src={c.list[0].photo} alt="" className="absolute inset-0 h-full w-full transition-transform duration-700 group-hover:scale-110" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/10 transition-colors group-hover:from-black/80" aria-hidden />
              <span className="absolute inset-0 flex flex-col items-center justify-center p-3 text-center text-white">
                <span className="text-lg font-bold drop-shadow sm:text-xl">Kos {c.name}</span>
                <span className="mt-1 text-xs text-white/85">
                  {c.list.length} kos · mulai {rupiah(c.min)}
                </span>
              </span>
            </Link>
          </Reveal>
        ))}
        <Reveal as="li" delay={210}>
          <Link to="/kos/semua" className="group flex aspect-[4/3] flex-col items-center justify-center gap-1 rounded-2xl border border-line bg-card text-center shadow-soft transition-colors hover:border-fjord/50">
            <span className="flex items-center gap-1.5 text-lg font-bold text-ink">
              Lihat semua <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden />
            </span>
            <span className="text-xs text-muted">{cities.length} kota</span>
          </Link>
        </Reveal>
      </ul>
    </section>
  )
}

// ---------------------------------------------------------------------
// Kos sekitar kampus: ubin kampus (monogram, bukan logo resmi)
// ---------------------------------------------------------------------
const MONO = ['bg-fjord-light text-fjord', 'bg-wood-light text-wood-ink', 'bg-sage-light text-success', 'bg-danger-bg text-danger']

export function CampusKos({ properties }: { properties: Property[] }) {
  const campuses = useMemo(
    () =>
      PLACES.filter((p) => p.type === 'kampus')
        .map((place) => ({ place, count: kosNear(properties, place).length }))
        .filter((c) => c.count > 0)
        .sort((a, b) => b.count - a.count || a.place.short.localeCompare(b.place.short)),
    [properties],
  )
  const top = campuses.slice(0, 7)

  return (
    <section aria-labelledby="kampus-title" className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
      <SectionHead icon={GraduationCap} eyebrow="Kampus" title="Kos sekitar kampus" action={<SeeAll to="/kos/semua?tampil=kampus" />} />
      <ul className="mt-6 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 md:grid-cols-4">
        {top.map(({ place, count }, i) => (
          <Reveal as="li" key={place.id} delay={(i % 4) * 70}>
            <Link to={`/kos/semua?lokasi=${place.id}`} className="group flex items-center gap-3 rounded-2xl border border-line bg-card p-4 shadow-soft transition-all hover:-translate-y-0.5 hover:border-fjord/40 hover:shadow-lift">
              <span className={cn('grid h-12 w-12 shrink-0 place-items-center rounded-full text-xs font-extrabold tracking-tight', MONO[i % MONO.length])} aria-hidden>
                {place.short.replace(/\s.*$/, '').slice(0, 5)}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-semibold text-ink">{place.short}</span>
                <span className="block truncate text-xs text-muted">
                  {place.city} · {count} kos
                </span>
              </span>
            </Link>
          </Reveal>
        ))}
        <Reveal as="li" delay={210}>
          <Link to="/kos/semua?tampil=kampus" className="group flex h-full min-h-[80px] items-center justify-center gap-1.5 rounded-2xl border border-line bg-card p-4 text-sm font-bold text-ink shadow-soft transition-colors hover:border-fjord/50">
            Lihat semua <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </Reveal>
      </ul>
    </section>
  )
}


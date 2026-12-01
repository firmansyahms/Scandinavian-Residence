import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowRight, BadgeCheck, BedDouble, Check, ChevronLeft, ChevronRight, Copy, Eye, Flame, Gift, KeyRound, Lock, MapPin, PiggyBank, Search, ShieldCheck,
  Sparkles, Star, Ticket, X, Zap,
} from 'lucide-react'
import LocationPicker, { kosNear, type LocSelection } from './LocationPicker'
import { HeroBackdrop, HeroMatchCard, matchKos, useRotation } from './HeroMatches'
import { FILTERS, KosCard, PriceTag, bestFlash, nearInfo } from './kosCards'
import { AllKosRow, CampusKos, PopularAreas } from './KosSections'
import { POPULAR, placeById } from '@/config/locations'
import { Photo, Reveal, useToast } from '@/components/common'
import { SiteFooter, SiteHeader } from '../Landing'
import { useStore } from '@/store/store'
import { claimVoucher, recordPlaceSearch } from '@/store/actions'
import { bumpGuestHistory } from '@/lib/placeHistory'
import { isRoomTaken } from '@/store/derive'
import type { Property } from '@/store/types'
import { FLASH_SALE, VOUCHERS, discounted, flashSaleEnd, voucherStatus, type Voucher } from '@/config/promos'
import { rupiah } from '@/lib/format'
import { cn } from '@/lib/utils'
import { slideBy, useInViewMarks } from '@/lib/scroll'

export default function KosList() {
  const { state, me, act } = useStore()
  const [params, setParams] = useSearchParams()
  const [facility, setFacility] = useState<string>()
  const [pickerOpen, setPickerOpen] = useState(false)
  const listRef = useRef<HTMLElement>(null)

  // Lokasi terpilih disimpan di URL (?lokasi=ugm atau ?kota=Bandung) agar bisa dibagikan & tombol Back berfungsi.
  const place = placeById(params.get('lokasi') ?? '')
  // Kos untuk latar hero: dicocokkan dengan preferensi "Kenali kamu" dan lokasi yang sedang dicari
  const hero = useMemo(() => matchKos(state, me, place?.id), [state, me, place?.id])
  const heroIdx = useRotation(hero.matches)
  const city = params.get('kota') ?? undefined
  const locLabel = place ? place.short : city

  const verified = useMemo(() => state.properties.filter((p) => p.verified), [state.properties])
  const list = useMemo(() => {
    let out = verified
    if (place) out = kosNear(out, place)
    else if (city) out = out.filter((p) => p.city === city)
    out = out.filter((p) => !facility || p.rooms.some((r) => r.facilities.includes(facility)))
    if (place && place.type !== 'area') out = [...out].sort((a, b) => (nearInfo(a, place.id)?.km ?? 99) - (nearInfo(b, place.id)?.km ?? 99))
    return out
  }, [verified, place, city, facility])

  const freeRooms = verified.reduce((n, p) => n + p.rooms.filter((r) => !isRoomTaken(state, p.id, r.name)).length, 0)
  const minPrice = Math.min(...verified.flatMap((p) => p.rooms.map((r) => r.price)))
  const cityCount = new Set(verified.map((p) => p.city)).size
  const goToList = () => window.setTimeout(() => listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80)

  const select = (s: LocSelection) => {
    if (s.kind === 'place') {
      if (me) act((st) => recordPlaceSearch(st, me.id, s.id))
      else bumpGuestHistory(s.id)
    }
    setParams(s.kind === 'place' ? { lokasi: s.id } : { kota: s.name })
    goToList()
  }
  const clearLoc = () => setParams({})
  const closePicker = useCallback(() => setPickerOpen(false), [])

  return (
    <div className="bg-bg">
      <SiteHeader />
      <main id="konten">
        {/* ---------- Hero ---------- */}
        <section className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-10">
          <div className="relative overflow-hidden rounded-3xl">
            {/* Latar: foto kos yang cocok dengan preferensi pengguna (atau kos pilihan), berganti otomatis */}
            <HeroBackdrop matches={hero.matches} idx={heroIdx} />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0f1c24]/90 via-[#0f1c24]/70 to-[#0f1c24]/20" aria-hidden />
            <HeroMatchCard matches={hero.matches} idx={heroIdx} personal={hero.personal} />
            <div className="relative px-6 py-12 text-white sm:px-10 sm:py-16 lg:py-20">
              <div className="stagger max-w-xl">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
                  <Flame className="h-3.5 w-3.5 text-[#ffb27a]" aria-hidden /> Flash sale hari ini — diskon s.d. {Math.max(...FLASH_SALE.map((f) => f.pct))}%
                </span>
                <h1 className="mt-4 text-[34px] font-bold leading-[1.1] tracking-tight sm:text-[48px]">Temukan kos impianmu, bayar tanpa was-was</h1>
                <p className="mt-4 text-base text-white/80 sm:text-lg">Kos terverifikasi dengan pembayaran escrow. Deposit kembali utuh, sewa baru diteruskan setelah kamar sesuai.</p>
              </div>
              <div className="mt-8 flex max-w-xl animate-fade-up flex-col gap-2 rounded-2xl bg-card p-2 shadow-lift [animation-delay:300ms] sm:flex-row">
                <button type="button" onClick={() => setPickerOpen(true)} className="flex h-12 flex-1 items-center gap-3 rounded-xl px-4 text-left text-sm hover:bg-bg">
                  <MapPin className="h-5 w-5 shrink-0 text-fjord" aria-hidden />
                  <span className={cn('truncate', locLabel ? 'font-semibold text-ink' : 'text-placeholder')}>{locLabel ? (place ? place.name : `Kota ${city}`) : 'Mau ngekos di dekat mana? Kampus, area, stasiun'}</span>
                </button>
                <button type="button" onClick={() => setPickerOpen(true)} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-fjord px-6 font-semibold text-onaccent transition-all hover:bg-fjord-dark active:scale-[0.97]">
                  <Search className="h-4 w-4" aria-hidden /> Cari Kos
                </button>
              </div>
              <div className="mt-4 flex animate-fade-up flex-wrap items-center gap-2 [animation-delay:400ms]">
                <span className="text-xs text-white/70">Populer:</span>
                {POPULAR.kampus.slice(0, 6).map((id) => (
                  <button key={id} onClick={() => select({ kind: 'place', id })} className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur transition-colors hover:bg-white/25">
                    {placeById(id)?.short}
                  </button>
                ))}
              </div>
              <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4 text-white">
                {[
                  { k: 'Kos terverifikasi', v: verified.length },
                  { k: 'Kota', v: cityCount },
                  { k: 'Kamar tersedia', v: freeRooms },
                  { k: 'Harga mulai', v: rupiah(minPrice) },
                ].map((s) => (
                  <div key={s.k}>
                    <dt className="text-xs text-white/70">{s.k}</dt>
                    <dd className="text-xl font-bold tabular-nums">{s.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <FlashSale />
        <Vouchers />
        <Recommendations firstName={me?.name.replace(/^(Ibu|Pak|Bu)\s/, '').split(' ')[0]} />

        {/* ---------- Semua kos ---------- */}
        {locLabel ? (
          // Sedang mencari lokasi tertentu: tampilkan hasilnya langsung di halaman ini
        <section ref={listRef} id="semua-kos" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6">
          <SectionTitle
            icon={BedDouble}
            eyebrow={locLabel ? `${list.length} kos ditemukan` : 'Jelajahi'}
            title={place ? (place.type === 'area' ? `Kos di area ${place.name}, ${place.city}` : `Kos dekat ${place.name}`) : city ? `Kos di ${city}` : 'Semua kos terverifikasi'}
          />

          {!me && (
            <p className="mt-4 flex items-start gap-2 rounded-xl border border-line bg-card p-3 text-sm text-muted">
              <Eye className="mt-0.5 h-4 w-4 shrink-0 text-fjord" aria-hidden />
              <span>
                Kamu sedang melihat sebagai tamu.{' '}
                <Link to="/masuk" className="font-semibold text-fjord underline">Masuk</Link> atau{' '}
                <Link to="/daftar" className="font-semibold text-fjord underline">daftar</Link> untuk mengajukan sewa dan memakai voucher.
              </span>
            </p>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setPickerOpen(true)} className="inline-flex h-11 max-w-[18rem] items-center gap-2 rounded-xl border border-line bg-card px-4 text-sm transition-colors hover:border-fjord/50">
                <MapPin className="h-4 w-4 shrink-0 text-fjord" aria-hidden />
                <span className={cn('truncate', locLabel ? 'font-semibold text-ink' : 'text-muted')}>{locLabel ?? 'Pilih kampus / area / stasiun'}</span>
                <span className="ml-1 shrink-0 text-xs font-semibold text-fjord">{locLabel ? 'Ubah' : 'Pilih'}</span>
              </button>
              {locLabel && (
                <button type="button" onClick={clearLoc} aria-label="Hapus filter lokasi" className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-card text-muted hover:text-ink">
                  <X className="h-4 w-4" />
                </button>
              )}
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
            <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-line bg-card/60 px-6 py-12 text-center">
              <MapPin className="h-8 w-8 animate-float text-fjord" aria-hidden />
              <p className="mt-3 font-semibold text-ink">{locLabel ? `Belum ada kos terverifikasi di sekitar ${locLabel}` : 'Kos tidak ditemukan'}</p>
              <p className="mt-1 text-sm text-muted">Coba lokasi lain atau hapus filter fasilitas.</p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <button onClick={() => setPickerOpen(true)} className="h-10 rounded-xl border border-line bg-card px-4 text-sm font-semibold text-ink hover:bg-bg">Pilih lokasi lain</button>
                <button onClick={() => { clearLoc(); setFacility(undefined) }} className="h-10 rounded-xl bg-fjord px-4 text-sm font-semibold text-onaccent hover:bg-fjord-dark">Lihat semua kos</button>
              </div>
            </div>
          ) : (
            <div key={`${place?.id ?? city ?? 'semua'}-${facility ?? ''}`} className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((p, i) => (
                <Reveal key={p.id} delay={(i % 3) * 90}>
                  <KosCard p={p} placeId={place?.id} />
                </Reveal>
              ))}
            </div>
          )}
        </section>

        ) : (
          // Tanpa lokasi: baris kos terverifikasi + area populer + kampus ("Lihat semua" ke /kos/semua)
          <>
            <AllKosRow properties={verified} />
            <PopularAreas properties={verified} />
            <CampusKos properties={verified} />
            <div className="pb-14" />
          </>
        )}

        {/* ---------- Kenapa lewat kami ---------- */}
        <section className="border-t border-line/70 bg-sand/60">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 py-12 sm:grid-cols-3 sm:px-6">
            {[
              { icon: Lock, t: 'Dana aman di escrow', d: 'Sewa pertama & deposit ditahan di rekening mitra, bukan di pemilik.' },
              { icon: ShieldCheck, t: 'Kos terverifikasi', d: 'Pemilik dan properti dicek sebelum tayang.' },
              { icon: KeyRound, t: 'Deposit kembali utuh', d: 'Potongan hanya dengan bukti foto & persetujuan.' },
            ].map((x, i) => (
              <Reveal key={x.t} delay={i * 90} className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-card text-fjord shadow-soft">
                  <x.icon className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <p className="font-semibold text-ink">{x.t}</p>
                  <p className="mt-0.5 text-sm text-muted">{x.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
      <LocationPicker open={pickerOpen} onClose={closePicker} onSelect={select} properties={verified} />
    </div>
  )
}

function SectionTitle({ icon: Icon, eyebrow, title, action, className }: { icon: typeof Star; eyebrow: string; title: string; action?: React.ReactNode; className?: string }) {
  return (
    <Reveal className={cn('flex flex-wrap items-end justify-between gap-4', className)}>
      <div>
        <p className="flex items-center gap-1.5 text-sm font-semibold text-wood">
          <Icon className="h-4 w-4" aria-hidden /> {eyebrow}
        </p>
        <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-ink sm:text-[30px]">{title}</h2>
      </div>
      {action}
    </Reveal>
  )
}

// =====================================================================
// Flash sale
// =====================================================================
function useCountdown() {
  const [end, setEnd] = useState(() => flashSaleEnd())
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [])
  useEffect(() => {
    if (now >= end.getTime()) setEnd(flashSaleEnd())
  }, [now, end])
  const left = Math.max(0, end.getTime() - now)
  const pad = (n: number) => String(n).padStart(2, '0')
  return [Math.floor(left / 3_600_000), Math.floor(left / 60_000) % 60, Math.floor(left / 1000) % 60].map(pad)
}

function FlashSale() {
  const { state } = useStore()
  const [h, m, s] = useCountdown()
  const scroller = useRef<HTMLUListElement>(null)
  const items = FLASH_SALE.map((f) => {
    const p = state.properties.find((x) => x.id === f.propertyId && x.verified)
    const room = p?.rooms.find((r) => r.id === f.roomId)
    return p && room ? { ...f, p, room, taken: isRoomTaken(state, p.id, room.name) } : null
  }).filter((x): x is NonNullable<typeof x> => !!x)

  useInViewMarks(scroller, [items.length])
  if (!items.length) return null
  // Geser beranimasi (tetap halus walau smooth-scroll browser dimatikan) + efek kartu masuk/keluar
  const scroll = (dir: number) => slideBy(scroller.current, dir)

  return (
    <section aria-labelledby="flash-title" className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
      <Reveal className="overflow-hidden rounded-3xl bg-gradient-to-br from-danger via-[#c2502f] to-wood p-5 text-white shadow-lift sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/20">
              <Zap className="h-6 w-6 animate-pulse fill-[#ffe08a] text-[#ffe08a]" aria-hidden />
            </span>
            <div>
              <h2 id="flash-title" className="text-2xl font-extrabold italic tracking-tight">FLASH SALE</h2>
              <p className="text-sm text-white/85">Diskon sewa bulan pertama, kamar terbatas!</p>
            </div>
          </div>
          <div className="flex items-center gap-2" aria-label={`Berakhir dalam ${h} jam ${m} menit ${s} detik`}>
            <span className="text-sm font-medium text-white/85">Berakhir dalam</span>
            {[h, m, s].map((v, i) => (
              <span key={i} className="flex items-center gap-2">
                <span className="min-w-[2.5rem] rounded-lg bg-[#1d1d1d]/85 px-2 py-1.5 text-center text-lg font-bold tabular-nums">{v}</span>
                {i < 2 && <span className="font-bold">:</span>}
              </span>
            ))}
          </div>
        </div>

        <div className="relative mt-6">
          <ul ref={scroller} className="motion-ok -mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-2 [scrollbar-width:none]">
            {items.map((f) => {
              const price = discounted(f.room.price, f.pct)
              return (
                <li key={`${f.propertyId}-${f.roomId}`} className="w-[240px] shrink-0 snap-start transition-[transform,opacity] duration-500 ease-out data-[inview=false]:scale-[0.94] data-[inview=false]:opacity-60">
                  <Link to={`/kos/${f.p.id}?kamar=${f.room.id}`} className={cn('group block h-full overflow-hidden rounded-2xl bg-card text-ink transition-transform duration-300 hover:-translate-y-1', f.taken && 'pointer-events-none')}>
                    <div className="relative overflow-hidden">
                      <Photo src={f.p.photo} alt={`Foto ${f.p.name}`} className={cn('aspect-[4/3] w-full transition-transform duration-700 group-hover:scale-105', f.taken && 'grayscale')} />
                      <span className="absolute left-0 top-3 rounded-r-full bg-danger px-3 py-1 text-sm font-extrabold text-white shadow">-{f.pct}%</span>
                      {f.taken && <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-lg font-bold text-white">HABIS</span>}
                    </div>
                    <div className="p-4">
                      <p className="truncate text-sm font-semibold">{f.p.name} · {f.room.name}</p>
                      <p className="mt-2 text-xs text-muted line-through tabular-nums">{rupiah(f.room.price)}</p>
                      <p className="text-lg font-extrabold text-danger tabular-nums">
                        {rupiah(price)}
                        <span className="text-xs font-medium text-muted">/bln pertama</span>
                      </p>
                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-danger-bg">
                        <div className="h-full rounded-full bg-gradient-to-r from-danger to-wood" style={{ width: `${f.taken ? 100 : f.claimed}%` }} />
                      </div>
                      <p className="mt-1.5 text-[11px] font-semibold text-danger">{f.taken ? 'Sudah habis' : f.claimed >= 70 ? '🔥 Hampir habis!' : `${f.claimed}% sudah diklaim`}</p>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
          <button onClick={() => scroll(-1)} aria-label="Geser ke kiri" className="absolute -left-3 top-1/3 hidden h-10 w-10 items-center justify-center rounded-full bg-card text-ink shadow-lift transition-transform hover:scale-105 lg:flex">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button onClick={() => scroll(1)} aria-label="Geser ke kanan" className="absolute -right-3 top-1/3 hidden h-10 w-10 items-center justify-center rounded-full bg-card text-ink shadow-lift transition-transform hover:scale-105 lg:flex">
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </Reveal>
    </section>
  )
}

// =====================================================================
// Voucher / tiket promo
// =====================================================================

const TICKET_TONE: Record<Voucher['tone'], string> = {
  fjord: 'bg-fjord text-onaccent',
  wood: 'bg-wood text-white',
  sage: 'bg-success text-white',
  danger: 'bg-danger text-white',
}

function Vouchers() {
  const toast = useToast()
  const { me, act, state } = useStore()
  // Promo dikelola Tim Perusahaan: tampilkan yang aktif & belum berakhir
  const vouchers = (state.vouchers ?? VOUCHERS).filter((v) => voucherStatus(v) === 'aktif')
  // Maks. 4 voucher per slide
  const PER_PAGE = 4
  const pages = Array.from({ length: Math.ceil(vouchers.length / PER_PAGE) }, (_, i) => vouchers.slice(i * PER_PAGE, i * PER_PAGE + PER_PAGE))
  const [pageRaw, setPage] = useState(0)
  const page = Math.min(pageRaw, Math.max(0, pages.length - 1))
  const go = (n: number) => setPage(Math.max(0, Math.min(pages.length - 1, n)))
  const touchX = useRef<number | null>(null)
  // Tinggi area = tinggi slide aktif (slide dengan 2 tiket tidak ikut setinggi slide 4 tiket)
  const pageRefs = useRef<(HTMLUListElement | null)[]>([])
  const [trackH, setTrackH] = useState<number>()
  useLayoutEffect(() => {
    const el = pageRefs.current[page]
    if (!el) return
    const measure = () => setTrackH(el.offsetHeight)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [page, pages.length])
  // Klaim disimpan per akun: tiap akun punya daftar voucher sendiri
  const claimed = me?.claimedVouchers ?? []

  const claim = async (v: Voucher) => {
    try {
      await navigator.clipboard?.writeText(v.code)
    } catch {
      /* clipboard diblokir: abaikan */
    }
    if (!me) return toast(`Kode ${v.code} disalin. Masuk supaya voucher tersimpan di akunmu.`)
    if (!claimed.includes(v.code)) {
      act((s) => claimVoucher(s, me.id, v.code))
      toast(`Voucher ${v.code} diklaim & kodenya disalin.`)
    } else {
      toast(`Kode ${v.code} disalin.`)
    }
  }

  return (
    <section aria-labelledby="voucher-title" className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
      <SectionTitle icon={Ticket} eyebrow="Tiket promo" title="Klaim voucher, hemat lebih banyak" />

      {/* Maks. 4 voucher per slide; slide bergeser ke samping (motion-ok: tetap beranimasi walau "kurangi gerakan" aktif) */}
      <div className="relative mt-5">
      <div
        className="motion-ok -my-1 overflow-hidden py-1 transition-[height] duration-500 ease-[cubic-bezier(.2,.7,.2,1)]"
        style={{ height: trackH ? trackH + 8 : undefined }}
        role="region"
        aria-roledescription="carousel"
        aria-label="Daftar voucher"
        tabIndex={pages.length > 1 ? 0 : undefined}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') go(page - 1)
          if (e.key === 'ArrowRight') go(page + 1)
        }}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return
          const dx = e.changedTouches[0].clientX - touchX.current
          if (Math.abs(dx) > 40) go(page + (dx < 0 ? 1 : -1))
          touchX.current = null
        }}
      >
        <div className="flex items-start transition-transform duration-500 ease-[cubic-bezier(.2,.7,.2,1)]" style={{ transform: `translateX(-${page * 100}%)` }}>
          {pages.map((list, pi) => (
            <ul
              key={pi}
              ref={(el) => {
                pageRefs.current[pi] = el
              }}
              aria-hidden={pi !== page}
              className="grid w-full shrink-0 gap-4 sm:grid-cols-2"
            >
              {list.map((v, i) => {
                const done = claimed.includes(v.code)
                return (
                  // key berisi halaman aktif: tiket di slide baru muncul berurutan
                  <li key={`${v.code}-${pi === page ? page : 'off'}`} className={cn('h-full', pi === page && 'animate-fade-up')} style={{ animationDelay: `${i * 80}ms` }}>
                    <div className="group relative flex h-full overflow-hidden rounded-2xl border border-line bg-card shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
                      {/* Sobekan tiket */}
                      <div className={cn('relative flex w-28 shrink-0 flex-col items-center justify-center px-3 py-5 text-center sm:w-32', TICKET_TONE[v.tone])}>
                        <Gift className="h-5 w-5 opacity-90 transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" aria-hidden />
                        <span className="mt-1 text-[11px] font-semibold uppercase tracking-wide opacity-90">Diskon</span>
                        <span className="text-2xl font-extrabold leading-tight">{v.value}</span>
                        {/* takik */}
                        <span className="absolute -right-2.5 -top-2.5 h-5 w-5 rounded-full bg-bg" aria-hidden />
                        <span className="absolute -bottom-2.5 -right-2.5 h-5 w-5 rounded-full bg-bg" aria-hidden />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col border-l-2 border-dashed border-line p-4">
                        <p className="truncate font-semibold text-ink">{v.title}</p>
                        <p className="mt-0.5 line-clamp-2 text-sm text-body">{v.desc}</p>
                        {v.minSpend && <p className="mt-1 line-clamp-2 text-xs text-muted">{v.minSpend}</p>}
                        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
                          <span className="rounded-md border border-dashed border-fjord/40 bg-fjord-light/40 px-2 py-1 font-mono text-xs font-bold tracking-wider text-fjord">{v.code}</span>
                          <button
                            onClick={() => claim(v)}
                            tabIndex={pi === page ? 0 : -1}
                            className={cn('inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-sm font-semibold transition-all active:scale-95', done ? 'bg-success-bg text-success' : 'bg-fjord text-onaccent hover:bg-fjord-dark')}
                          >
                            {done ? <><Check className="h-4 w-4" /> Diklaim</> : <><Copy className="h-4 w-4" /> Klaim</>}
                          </button>
                        </div>
                        <p className="mt-2 text-[11px] text-muted">Berlaku s.d. {v.validUntil}</p>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          ))}
        </div>
      </div>
      {/* Panah di samping kiri & kanan (desktop) */}
      {pages.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(page - 1)}
            disabled={page === 0}
            aria-label="Voucher sebelumnya"
            className="absolute -left-5 top-1/2 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-line bg-card text-ink shadow-lift transition-all hover:scale-105 hover:border-fjord/50 disabled:pointer-events-none disabled:opacity-0 lg:grid"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => go(page + 1)}
            disabled={page === pages.length - 1}
            aria-label="Voucher berikutnya"
            className="absolute -right-5 top-1/2 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-line bg-card text-ink shadow-lift transition-all hover:scale-105 hover:border-fjord/50 disabled:pointer-events-none disabled:opacity-0 lg:grid"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}
      </div>

      {pages.length > 1 && (
        <div className="mt-4 flex justify-center gap-1.5" role="tablist" aria-label="Halaman voucher">
          {pages.map((_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === page}
              aria-label={`Halaman voucher ${i + 1}`}
              onClick={() => go(i)}
              className={cn('h-2 rounded-full transition-all duration-300', i === page ? 'w-7 bg-fjord' : 'w-2 bg-line hover:bg-muted')}
            />
          ))}
        </div>
      )}
      <p className="mt-3 text-xs text-muted">Promo simulasi untuk prototype. Syarat dan ketentuan promo berlaku.</p>
    </section>
  )
}

// =====================================================================
// Rekomendasi
// =====================================================================
function Recommendations({ firstName }: { firstName?: string }) {
  const { state } = useStore()

  const picks = useMemo(() => {
    const avail = state.properties.filter((p) => p.verified && p.rooms.some((r) => !isRoomTaken(state, p.id, r.name)))
    const minP = (p: Property) => Math.min(...p.rooms.map((r) => r.price))
    const facCount = (p: Property) => new Set(p.rooms.flatMap((r) => r.facilities)).size
    const free = (p: Property) => p.rooms.filter((r) => !isRoomTaken(state, p.id, r.name)).length
    const reasons: { label: string; icon: typeof Star; why: (p: Property) => string; sort: (a: Property, b: Property) => number }[] = [
      { label: 'Paling hemat', icon: PiggyBank, why: (p) => `Sewa mulai ${rupiah(minP(p))}/bulan, cocok untuk budget mahasiswa.`, sort: (a, b) => minP(a) - minP(b) },
      { label: 'Fasilitas terlengkap', icon: Sparkles, why: (p) => `${facCount(p)} fasilitas, termasuk ${[...new Set(p.rooms.flatMap((r) => r.facilities))].slice(-2).join(' & ')}.`, sort: (a, b) => facCount(b) - facCount(a) },
      { label: 'Banyak kamar kosong', icon: BedDouble, why: (p) => `${free(p)} kamar siap ditempati, bisa pilih sesuai selera.`, sort: (a, b) => free(b) - free(a) },
    ]
    const used = new Set<string>()
    return reasons
      .map((r) => {
        const p = [...avail].sort(r.sort).find((x) => !used.has(x.id))
        if (!p) return null
        used.add(p.id)
        return { ...r, p }
      })
      .filter((x): x is NonNullable<typeof x> => !!x)
  }, [state])

  if (!picks.length) return null
  const [first, ...rest] = picks

  return (
    <section aria-labelledby="rekomendasi-title" className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
      <SectionTitle icon={Star} eyebrow="Pilihan Scandinavian Residence" title={firstName ? `Rekomendasi untuk ${firstName}` : 'Rekomendasi dari kami'} />
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <Reveal>
          <RecoCard item={first} big />
        </Reveal>
        <div className="grid gap-5">
          {rest.map((r, i) => (
            <Reveal key={r.p.id} delay={(i + 1) * 90}>
              <RecoCard item={r} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function RecoCard({ item, big }: { item: { label: string; icon: typeof Star; why: (p: Property) => string; p: Property }; big?: boolean }) {
  const { state } = useStore()
  const { p } = item
  const flash = bestFlash(state, p)
  const min = Math.min(...p.rooms.map((r) => r.price))
  return (
    <Link to={`/kos/${p.id}`} className={cn('group relative flex h-full overflow-hidden rounded-2xl border border-line bg-card shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift', big ? 'flex-col' : 'flex-col sm:flex-row')}>
      <div className={cn('relative overflow-hidden', big ? 'aspect-[16/10]' : 'aspect-[16/10] sm:aspect-auto sm:w-48 sm:shrink-0')}>
        <Photo src={p.photo} alt={`Foto ${p.name}`} className="h-full w-full transition-transform duration-700 group-hover:scale-105" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-ink/85 px-2.5 py-1 text-xs font-semibold text-bg backdrop-blur">
          <item.icon className="h-3.5 w-3.5" aria-hidden /> {item.label}
        </span>
        {flash && <span className="absolute right-3 top-3 rounded-full bg-danger px-2.5 py-1 text-xs font-bold text-white">-{flash.pct}%</span>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-1.5 text-lg font-semibold text-ink">
          {p.name} <BadgeCheck className="h-4 w-4 text-success" aria-label="Terverifikasi" />
        </p>
        <p className="mt-1 flex items-start gap-1 text-sm text-muted">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden /> {p.address}
        </p>
        <p className="mt-3 rounded-xl bg-fjord-light/50 px-3 py-2 text-sm text-body">
          <span className="font-semibold text-fjord">Kenapa kami rekomendasikan: </span>
          {item.why(p)}
        </p>
        <div className="mt-auto flex items-end justify-between pt-4">
          <PriceTag normal={min} promo={flash?.cheapest} />
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-fjord">
            Lihat <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </span>
        </div>
      </div>
    </Link>
  )
}


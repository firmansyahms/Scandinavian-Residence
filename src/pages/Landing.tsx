import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Building2, CheckCircle2, GraduationCap, Headset, Lock, Mail, Menu,
  Ghost, Scissors, Send, X, Clock, UserPlus, UserCheck, Scale, LayoutDashboard, ShieldCheck, BadgeCheck, KeyRound, ArrowRight, ChevronDown, ChevronLeft, Search, ChevronRight, LogOut, UserRound, Home, MessageSquareWarning, MessagesSquare,
} from 'lucide-react'
import { useStore } from '@/store/store'
import { logout } from '@/store/actions'
import { ROLE_LABEL } from '@/store/types'
import { cn } from '@/lib/utils'
import { Accordion, Badge, ButtonLink, Card } from '@/components/ui'
import { Logo, Photo, Reveal, useToast } from '@/components/common'
import { setReturnTo } from '@/lib/returnTo'
import { ThemeToggle } from '@/lib/theme'
import { FundFlowDiagram } from '@/components/escrow'
import { FEES, initialPaymentBreakdown, ownerNet } from '@/config/fees'
import { CONTACT_EMAIL, PARTNER_PJP } from '@/config/app'
import { PHOTOS } from '@/lib/images'
import { rupiah } from '@/lib/format'

const NAV: { label: string; to?: string; hash?: string }[] = [
  { to: '/kos', label: 'Cari Kos' },
  { to: '/bantuan', label: 'Pusat Bantuan' },
  { hash: 'faq', label: 'FAQ' },
]

/** Datang lewat tautan berhash (mis. "/bantuan#biaya"): gulir ke bagiannya. */
export function useHashScroll() {
  const { hash } = useLocation()
  useEffect(() => {
    if (!hash) return
    const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 60)
    return () => clearTimeout(t)
  }, [hash])
}

/** Navbar publik: dipakai di landing dan halaman Cari Kos. */
export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const { me } = useStore()
  const onLanding = pathname === '/'

  const navLink = (n: (typeof NAV)[number], cls: string) => {
    const close = () => setOpen(false)
    if (n.to) {
      const active = pathname.startsWith(n.to)
      return (
        <Link key={n.label} to={n.to} onClick={close} aria-current={active ? 'page' : undefined} className={cn(cls, active && 'text-ink')}>
          {n.label}
        </Link>
      )
    }
    return onLanding ? (
      <a key={n.label} href={`#${n.hash}`} onClick={close} className={cls}>
        {n.label}
      </a>
    ) : (
      <Link key={n.label} to={`/#${n.hash}`} onClick={close} className={cls}>
        {n.label}
      </Link>
    )
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" aria-label="Scandinavian Residence, beranda">
          <Logo />
        </Link>
        {/* Menu, tema, dan akun dikelompokkan di kanan */}
        <div className="hidden items-center gap-1.5 md:flex">
          <nav aria-label="Navigasi utama" className="mr-3 flex items-center gap-7">
            {NAV.map((n) => navLink(n, 'text-sm font-medium text-muted hover:text-ink'))}
          </nav>
          <span className="mr-1 h-6 w-px bg-line" aria-hidden />
          <ThemeToggle />
          {me ? (
            <ProfileMenu />
          ) : (
            <>
              <ButtonLink to="/masuk" variant="ghost" size="sm">
                Masuk
              </ButtonLink>
              <ButtonLink to="/daftar" size="sm">
                Daftar
              </ButtonLink>
            </>
          )}
        </div>
        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggle />
          <button className="rounded-xl p-2" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'Tutup menu' : 'Buka menu'}>
            {open ? <X className="h-6 w-6 animate-spin-once" /> : <Menu className="h-6 w-6 animate-spin-once" />}
          </button>
        </div>
      </div>
      {open && (
        <nav aria-label="Navigasi utama (HP)" className="animate-slide-down border-t border-line bg-bg px-4 pb-4 md:hidden">
          {NAV.map((n) => navLink(n, 'block border-b border-line py-3 text-sm font-medium'))}
          {me ? (
            <div className="mt-4 space-y-3">
              <div className="flex items-center gap-3 rounded-xl border border-line bg-card p-3">
                <Avatar name={me.name} />
                <div className="min-w-0 leading-tight">
                  <p className="truncate text-sm font-semibold text-ink">{me.name}</p>
                  <p className="text-xs text-muted">Masuk sebagai {ROLE_LABEL[me.role]}</p>
                </div>
              </div>
              <ButtonLink to="/app" className="w-full">
                <LayoutDashboard className="h-4 w-4" /> Buka Dasbor
              </ButtonLink>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-2">
              <ButtonLink to="/masuk" variant="outline">Masuk</ButtonLink>
              <ButtonLink to="/daftar">Daftar</ButtonLink>
            </div>
          )}
        </nav>
      )}
    </header>
  )
}

function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-wood-light text-sm font-bold text-wood-ink', className)} aria-hidden>
      {name.replace(/^(Ibu|Pak|Bu)\s/, '').charAt(0)}
    </span>
  )
}

/** Tombol profil di navbar publik: menandakan sudah login, berisi pintasan dasbor, profil, dan keluar. */
function ProfileMenu() {
  const { me, act } = useStore()
  const nav = useNavigate()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!me) return null
  const item = 'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-body hover:bg-subtle hover:text-ink'
  return (
    <div ref={ref} className="relative ml-1">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Akun: ${me.name}`}
        className="flex items-center gap-2 rounded-full border border-line py-1 pl-1 pr-2.5 transition-colors hover:bg-subtle"
      >
        <span className="relative">
          <Avatar name={me.name} className="h-8 w-8" />
          {/* titik hijau: sedang login */}
          <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-bg bg-success" aria-hidden />
        </span>
        <span className="hidden max-w-[9rem] truncate text-sm font-semibold text-ink lg:block">{me.name}</span>
        <ChevronDown className={cn('h-4 w-4 text-muted transition-transform', open && 'rotate-180')} aria-hidden />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-50 mt-2 w-64 animate-scale-in rounded-xl border border-line bg-card p-1.5 shadow-xl">
          <div className="flex items-center gap-3 border-b border-line px-3 pb-3 pt-2">
            <Avatar name={me.name} />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-semibold text-ink">{me.name}</p>
              {me.email && <p className="truncate text-xs text-muted">{me.email}</p>}
              <p className="mt-0.5 text-xs font-medium text-success">Masuk sebagai {ROLE_LABEL[me.role]}</p>
            </div>
          </div>
          <div className="pt-1.5">
            <Link role="menuitem" to="/app" className={item} onClick={() => setOpen(false)}>
              <LayoutDashboard className="h-4 w-4" /> Buka Dasbor
            </Link>
            {/* Tim Perusahaan tidak punya sewa/pengaduan/chat pribadi */}
            {me.role !== 'perusahaan' && (
              <>
                <Link role="menuitem" to="/app/sewa" className={item} onClick={() => setOpen(false)}>
                  <Home className="h-4 w-4" /> Sewa Saya
                </Link>
                <Link role="menuitem" to="/app/pengaduan" className={item} onClick={() => setOpen(false)}>
                  <MessageSquareWarning className="h-4 w-4" /> Pengaduan
                </Link>
                <Link role="menuitem" to="/app/chat-cs" className={item} onClick={() => setOpen(false)}>
                  <MessagesSquare className="h-4 w-4" /> {me.role === 'mediasi' ? 'Inbox CS' : 'Chat CS'}
                </Link>
              </>
            )}
            <div className="my-1.5 h-px bg-line" aria-hidden />
            <Link role="menuitem" to="/app/profil" className={item} onClick={() => setOpen(false)}>
              <UserRound className="h-4 w-4" /> Profil & Privasi
            </Link>
            <button
              role="menuitem"
              type="button"
              className={cn(item, 'text-danger hover:bg-danger-bg hover:text-danger')}
              onClick={() => {
                setOpen(false)
                act(logout)
                toast('Kamu sudah keluar.')
                nav('/')
              }}
            >
              <LogOut className="h-4 w-4" /> Keluar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------
// Hero carousel: 3 contoh tahap escrow, berganti otomatis / bisa digeser
// ---------------------------------------------------------------------
type StepState = 'done' | 'active' | 'todo'
interface HeroSlide {
  photo: string
  alt: string
  place: string
  badge: { tone: 'info' | 'success' | 'wood'; text: string }
  caption: string
  amount: number
  steps: { text: string; state: StepState }[]
}

const SLIDE_MS = 5000

function heroSlides(total: number): HeroSlide[] {
  return [
    {
      photo: PHOTOS.hero,
      alt: 'Kamar bergaya Skandinavia dengan kasur putih dan dinding terang',
      place: 'Kos Melati · Kamar 2',
      badge: { tone: 'info', text: 'Dana ditahan di escrow' },
      caption: 'Pembayaran awal',
      amount: total,
      steps: [
        { text: 'Dibayar ke rekening escrow', state: 'done' },
        { text: 'Menunggu check-in & cek kamar', state: 'active' },
        { text: 'Diteruskan ke pemilik', state: 'todo' },
      ],
    },
    {
      photo: PHOTOS.room1,
      alt: 'Kamar kos terang dengan kasur, meja belajar, dan jendela besar',
      place: 'Kos Cemara Asri · Kamar A1',
      badge: { tone: 'success', text: 'Sewa diteruskan' },
      caption: 'Diterima pemilik',
      amount: ownerNet(950_000),
      steps: [
        { text: 'Dibayar ke rekening escrow', state: 'done' },
        { text: 'Check-in & kondisi kamar dikonfirmasi', state: 'done' },
        { text: 'Sewa diteruskan, deposit tetap ditahan', state: 'active' },
      ],
    },
    {
      photo: PHOTOS.room3,
      alt: 'Sudut kamar minimalis dengan sofa dan tanaman hias',
      place: 'Rumah Teduh · Kamar T1',
      badge: { tone: 'wood', text: 'Deposit dikembalikan' },
      caption: 'Deposit kembali utuh',
      amount: 1_500_000,
      steps: [
        { text: 'Check-out diajukan', state: 'done' },
        { text: 'Foto masuk vs keluar dibandingkan', state: 'done' },
        { text: 'Deposit dikembalikan ke mahasiswa', state: 'active' },
      ],
    },
  ]
}

function StepIcon({ state }: { state: StepState }) {
  if (state === 'done') return <CheckCircle2 className="h-4 w-4 shrink-0 text-fjord" aria-hidden />
  if (state === 'active')
    return (
      <span className="flex h-4 w-4 shrink-0 animate-pulse-ring items-center justify-center rounded-full border-2 border-fjord" aria-hidden>
        <span className="h-1.5 w-1.5 rounded-full bg-fjord" />
      </span>
    )
  return <span className="h-4 w-4 shrink-0 rounded-full border border-line" aria-hidden />
}

function HeroCarousel({ total }: { total: number }) {
  const slides = heroSlides(total)
  const [idx, setIdx] = useState(0)
  const [paused, setPaused] = useState(false)
  const touchX = useRef<number | null>(null)
  const go = (n: number) => setIdx((n + slides.length) % slides.length)

  // Ganti otomatis; jeda saat kursor/fokus di carousel. Bergantung pada idx supaya timer mulai ulang setelah digeser manual.
  useEffect(() => {
    if (paused) return
    const t = window.setTimeout(() => go(idx + 1), SLIDE_MS)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, paused])

  const s = slides[idx]
  return (
    <div
      className="motion-ok relative animate-scale-in [animation-delay:150ms]"
      role="region"
      aria-roledescription="carousel"
      aria-label="Contoh alur dana escrow"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') go(idx - 1)
        if (e.key === 'ArrowRight') go(idx + 1)
      }}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return
        const dx = e.changedTouches[0].clientX - touchX.current
        if (Math.abs(dx) > 40) go(idx + (dx < 0 ? 1 : -1))
        touchX.current = null
      }}
    >
      <div className="absolute -inset-4 -z-10 rounded-[28px] bg-gradient-to-br from-fjord-light via-transparent to-wood-light opacity-80 blur-2xl" aria-hidden />

      {/* Foto: crossfade + zoom halus */}
      <div className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-line">
        {slides.map((sl, i) => (
          <div
            key={sl.place}
            aria-hidden={i !== idx}
            className={cn(
              'absolute inset-0 transition-[opacity,transform] duration-[1100ms] ease-out',
              i === idx ? 'scale-100 opacity-100' : 'pointer-events-none scale-110 opacity-0',
            )}
          >
            <Photo src={sl.photo} alt={sl.alt} className="h-full w-full" />
          </div>
        ))}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/30 to-transparent" aria-hidden />

        {/* Panah kiri/kanan */}
        {[
          { dir: -1, label: 'Contoh sebelumnya', Icon: ChevronLeft, cls: 'left-3' },
          { dir: 1, label: 'Contoh berikutnya', Icon: ChevronRight, cls: 'right-3' },
        ].map(({ dir, label, Icon, cls }) => (
          <button
            key={dir}
            type="button"
            onClick={() => go(idx + dir)}
            aria-label={label}
            className={cn(
              'absolute top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/35 text-white backdrop-blur transition-all hover:scale-110 hover:bg-black/55 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100',
              cls,
            )}
          >
            <Icon className="h-5 w-5" />
          </button>
        ))}

        {/* Indikator + bar progres */}
        <div className="absolute left-4 top-4 flex gap-1.5" role="tablist" aria-label="Pilih contoh">
          {slides.map((sl, i) => (
            <button
              key={sl.place}
              type="button"
              role="tab"
              aria-selected={i === idx}
              aria-label={`Contoh ${i + 1}: ${sl.badge.text}`}
              onClick={() => go(i)}
              className={cn('relative h-1.5 overflow-hidden rounded-full bg-white/40 transition-all duration-300', i === idx ? 'w-10' : 'w-4 hover:bg-white/70')}
            >
              {i === idx && (
                <span
                  key={idx}
                  className="absolute inset-0 origin-left rounded-full bg-white"
                  style={{ animation: `progress-fill ${SLIDE_MS}ms linear forwards`, animationPlayState: paused ? 'paused' : 'running' }}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Kartu status: masuk dari samping tiap ganti slide, tetap melayang */}
      <div className="absolute -bottom-6 left-4 right-4 animate-float sm:left-auto sm:right-6 sm:w-80">
        <Card key={idx} className="animate-card-in p-4 shadow-lift" aria-live="polite">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-xs font-medium text-muted">{s.place}</p>
            <Badge tone={s.badge.tone}>{s.badge.text}</Badge>
          </div>
          <p className="mt-2 text-[11px] font-semibold uppercase tracking-wide text-muted">{s.caption}</p>
          <p className="text-2xl font-bold tabular-nums">{rupiah(s.amount)}</p>
          <div className="mt-3 space-y-2 text-xs">
            {s.steps.map((st, i) => (
              <div
                key={st.text}
                className={cn('flex animate-fade-up items-center gap-2', st.state === 'active' ? 'font-semibold text-fjord' : st.state === 'done' ? 'text-body' : 'text-muted')}
                style={{ animationDelay: `${150 + i * 110}ms` }}
              >
                <StepIcon state={st.state} /> {st.text}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}

/**
 * Ajakan utama di hero: escrow untuk kos yang sudah ditemukan sendiri (Instagram/WhatsApp/datang langsung),
 * bukan sekadar mencari kos. "Cari kos terverifikasi" jadi pilihan kedua.
 */
const INVITE_PATH = '/app/sewa/baru?mode=undang'

function InviteOwnerBox({ loggedIn }: { loggedIn: boolean }) {
  return (
    <div className="mt-7 max-w-xl rounded-2xl border border-fjord/30 bg-card p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-fjord-light text-fjord">
          <Send className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="font-semibold text-ink">Sudah nemu kos? Undang pemiliknya</p>
          <p className="mt-0.5 text-sm leading-relaxed text-muted">
            Kos dari Instagram, WhatsApp, atau teman? Masukkan nomor HP pemiliknya. Pemilik diverifikasi dulu, lalu sewa dan deposit kamu dibayar lewat escrow.
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        {loggedIn ? (
          <ButtonLink to={INVITE_PATH} size="lg">
            <UserPlus className="h-5 w-5" /> Undang pemilik kos
          </ButtonLink>
        ) : (
          <ButtonLink to="/daftar" size="lg" onClick={() => setReturnTo(INVITE_PATH)}>
            <UserPlus className="h-5 w-5" /> Daftar & undang pemilik
          </ButtonLink>
        )}
        <Link to="/kos" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-line bg-card px-5 font-semibold text-ink transition-all duration-200 hover:-translate-y-px hover:bg-bg active:scale-[0.97]">
          <Search className="h-4 w-4" aria-hidden /> Belum punya? Cari kos terverifikasi
        </Link>
      </div>
      <Link to="/bantuan/cara-kerja" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-fjord hover:underline">
        Lihat cara kerja escrow <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
    </div>
  )
}

export default function Landing() {
  const sample = initialPaymentBreakdown(FEES.sampleRent, FEES.sampleDeposit)
  // Sudah login: ajakan "Daftar" diganti tombol yang relevan (Cari Kos / Dasbor).
  const { me } = useStore()
  useHashScroll()

  return (
    <div className="bg-bg">
      <SiteHeader />

      <main id="konten">
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-14 pt-10 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pb-16 lg:pt-14">
          <div className="stagger">
            <Badge tone="info" className="mb-4">
              <Lock className="h-3.5 w-3.5" /> Escrow untuk kos mahasiswa perantau
            </Badge>
            <h1 className="text-[38px] font-bold leading-[1.08] tracking-tight text-ink [text-wrap:balance] sm:text-[52px]">
              Bayar kos <span className="whitespace-nowrap">tanpa was-was</span>
            </h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted">
              Sewa pertama dan deposit kamu ditahan di rekening escrow {PARTNER_PJP}, bukan di rekening pribadi pemilik. Dana baru diteruskan setelah kamu check-in dan kamar sesuai.
            </p>
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-body">
              {[
                { icon: ShieldCheck, t: 'Dana di escrow' },
                { icon: BadgeCheck, t: 'Kos terverifikasi' },
                { icon: KeyRound, t: 'Deposit kembali utuh' },
              ].map((x) => (
                <li key={x.t} className="flex items-center gap-1.5">
                  <x.icon className="h-4 w-4 text-fjord" aria-hidden /> {x.t}
                </li>
              ))}
            </ul>
            {me && me.role !== 'mahasiswa' ? (
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <ButtonLink to="/app" size="lg">
                  <LayoutDashboard className="h-5 w-5" /> Buka Dasbor
                </ButtonLink>
                <Link to="/bantuan/cara-kerja" className="inline-flex h-12 items-center justify-center rounded-xl border border-line bg-card px-6 font-semibold text-ink transition-all duration-200 hover:-translate-y-px hover:bg-bg active:scale-[0.97]">
                  Lihat Cara Kerja
                </Link>
              </div>
            ) : (
              <InviteOwnerBox loggedIn={!!me} />
            )}
          </div>
          <HeroCarousel total={sample.total} />
        </section>

        {/* Masalah */}
        <Section id="masalah" eyebrow="Masalahnya" title="Cari kos dari jauh itu penuh risiko">
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { icon: Ghost, t: 'DP ke kos fiktif', d: 'Foto kamar cantik di media sosial, tapi setelah transfer DP, pemiliknya menghilang.', fix: 'Dana ditahan di escrow sampai kamu check-in.' },
              { icon: Scissors, t: 'Deposit dipotong sepihak', d: 'Saat pindah, deposit dipotong tanpa bukti kerusakan yang jelas.', fix: 'Potongan wajib pakai bukti foto & persetujuan.' },
              { icon: Send, t: 'Transfer tanpa bukti', d: 'Uang dikirim ke rekening pribadi, tanpa perjanjian dan kuitansi resmi.', fix: 'Perjanjian & kuitansi digital untuk tiap bayar.' },
            ].map((x, i) => (
              <Reveal key={x.t} delay={i * 100}>
                <Card lift className="flex h-full flex-col p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-wood-light text-wood-ink">
                    <x.icon className="h-5 w-5" aria-hidden />
                  </div>
                  <h3 className="mt-4 font-semibold">{x.t}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{x.d}</p>
                  <div className="mt-auto pt-4">
                    <p className="flex items-start gap-2 border-t border-line pt-4 text-sm font-medium text-fjord">
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> {x.fix}
                    </p>
                  </div>
                </Card>
              </Reveal>
            ))}
          </div>
        </Section>

        {/* Alur dana */}
        <Section id="alur-dana" eyebrow="Alur dana" title="Ke mana uangmu pergi, dan kapan">
          <p className="-mt-3 mb-7 max-w-2xl text-muted">Scandinavian Residence tidak pernah memegang dana pengguna. Kami hanya mengirim instruksi “teruskan” atau “kembalikan” ke Bank/PJP mitra berizin Bank Indonesia.</p>
          <Reveal>
            <FundFlowDiagram />
          </Reveal>
        </Section>

        {/* Manfaat */}
        <Section id="manfaat" eyebrow="Manfaat" title="Adil untuk dua pihak" muted>
          <div className="grid gap-5 md:grid-cols-2">
            {[
              {
                icon: GraduationCap, t: 'Untuk Mahasiswa', sub: 'Sewa kos dari jauh tanpa takut tertipu.', tone: 'fjord' as const, cta: 'Daftar sebagai mahasiswa',
                items: ['Tidak perlu transfer ke rekening pribadi sebelum melihat kamar', 'Dana kembali jika kamar fiktif atau tidak sesuai', 'Deposit dikembalikan berdasarkan bukti foto, bukan sepihak', 'Kuitansi digital untuk setiap pembayaran', 'Ada tim mediasi netral jika terjadi sengketa'],
              },
              {
                icon: Building2, t: 'Untuk Pemilik Kos', sub: 'Kamar cepat terisi, pembayaran tertib.', tone: 'wood' as const, cta: 'Daftar sebagai pemilik kos',
                items: ['Penyewa lebih percaya, kamar lebih cepat terisi', 'Penyewa sudah terverifikasi identitas dan status mahasiswa', 'Sewa pertama dijamin sudah dibayar sebelum check-in', 'Tagihan bulanan dan kuitansi tercatat rapi', 'Klaim kerusakan punya bukti foto yang jelas'],
              },
            ].map((col, ci) => (
              <Reveal key={col.t} delay={ci * 120}>
                <Card lift className="flex h-full flex-col overflow-hidden">
                  <div className={cn('flex items-center gap-4 px-6 py-5', col.tone === 'fjord' ? 'bg-fjord-light/70' : 'bg-wood-light')}>
                    <div className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-xl', col.tone === 'fjord' ? 'bg-fjord text-onaccent' : 'bg-wood text-white')}>
                      <col.icon className="h-6 w-6" aria-hidden />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-ink">{col.t}</h3>
                      <p className="text-sm text-muted">{col.sub}</p>
                    </div>
                  </div>
                  <ul className="space-y-3 px-6 py-5">
                    {col.items.map((i) => (
                      <li key={i} className="flex gap-3 text-[15px] text-body">
                        <CheckCircle2 className={cn('mt-0.5 h-[18px] w-[18px] shrink-0', col.tone === 'fjord' ? 'text-fjord' : 'text-wood-ink')} aria-hidden /> {i}
                      </li>
                    ))}
                  </ul>
                  {!me && (
                  <Link to="/daftar" className={cn('group mt-auto flex items-center justify-between border-t border-line px-6 py-4 text-sm font-semibold transition-colors hover:bg-bg', col.tone === 'fjord' ? 'text-fjord' : 'text-wood-ink')}>
                    {col.cta}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
                  </Link>
                  )}
                </Card>
              </Reveal>
            ))}
          </div>
        </Section>

        {/* Stat strip */}
        <section aria-label="Komitmen layanan" className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 sm:pt-14">
          <Reveal className="grid divide-y divide-line rounded-2xl border border-line bg-card sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {[
              { icon: Clock, t: 'Respons pengaduan', d: 'Target maks. 1×24 jam (simulasi)' },
              { icon: Scale, t: 'Mediasi deposit', d: 'Target keputusan maks. 7 hari (simulasi)' },
              { icon: UserCheck, t: 'Pengguna terverifikasi', d: 'Mahasiswa dan pemilik lewat e-KYC' },
            ].map((x) => (
              <div key={x.t} className="flex items-center gap-4 p-5 sm:p-6">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-fjord-light text-fjord">
                  <x.icon className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <p className="font-semibold text-ink">{x.t}</p>
                  <p className="text-sm text-muted">{x.d}</p>
                </div>
              </div>
            ))}
          </Reveal>
        </section>

        {/* FAQ */}
        <Section id="faq" eyebrow="FAQ" title="Pertanyaan yang sering ditanyakan">
          <Reveal className="mx-auto max-w-3xl">
            <Accordion
              items={[
                { q: 'Apakah Scandinavian Residence memegang uang saya?', a: `Tidak. Dana ditahan di rekening escrow milik ${PARTNER_PJP}. Kami hanya mengirim instruksi “teruskan” atau “kembalikan” sesuai status sewa.` },
                { q: 'Kapan sewa bulan pertama diteruskan ke pemilik kos?', a: 'Setelah kamu check-in, mengisi checklist kondisi kamar, dan pemilik mengonfirmasi checklist tersebut.' },
                { q: 'Bagaimana jika kamar ternyata fiktif atau tidak sesuai?', a: 'Tekan “Laporkan kamar tidak sesuai” saat check-in. Status berubah menjadi “Dana dikembalikan ke mahasiswa” dan seluruh dana dikembalikan dari escrow.' },
                { q: 'Bagaimana deposit dikembalikan?', a: 'Saat pindah, kamu mengisi checklist kondisi keluar. Pemilik bisa mengajukan potongan dengan bukti foto. Kamu bisa menyetujui atau mengajukan keberatan. Sisa deposit dikembalikan ke rekeningmu.' },
                { q: 'Bagaimana jika saya tidak setuju dengan potongan deposit?', a: 'Ajukan keberatan. Tim Mediasi akan membandingkan foto check-in dan check-out, membaca perjanjian, lalu memutuskan nominal potongan dengan alasan tertulis.' },
                { q: 'Berapa biayanya?', a: `Mahasiswa membayar biaya perlindungan ${rupiah(FEES.protectionFee)} sekali di awal. Pemilik kos membayar biaya layanan ${rupiah(FEES.monthlyServiceFee)} setiap kali sewa diteruskan. Semua biaya ditampilkan sebelum kamu membayar.` },
                { q: 'Pemilik kos saya tidak ada di aplikasi. Bisa?', a: 'Bisa. Undang pemilik yang kamu temukan di Instagram atau WhatsApp lewat nomor HP-nya. Pemilik akan diverifikasi dulu sebelum perjanjian dimulai.' },
                { q: 'Data pribadi saya dipakai untuk apa?', a: <>Untuk verifikasi identitas, menjalankan escrow, dan menyelesaikan sengketa. Kamu bisa melihat, mengunduh, atau menarik persetujuan di menu Profil &amp; Privasi. Baca <Link to="/kebijakan-privasi" className="font-semibold text-fjord underline">Kebijakan Privasi</Link>.</> },
              ]}
            />
          </Reveal>
        </Section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
          <Reveal>
          <Card className="relative flex flex-col items-start justify-between gap-6 overflow-hidden p-8 sm:flex-row sm:items-center sm:p-10">
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 animate-float rounded-full bg-sage-light opacity-70 blur-2xl" aria-hidden />
            <div>
              <h2 className="text-2xl font-bold">{me ? 'Lanjutkan sewa kosmu' : 'Siap sewa kos tanpa was-was?'}</h2>
              <p className="mt-1 text-muted">
                {me
                  ? 'Cari kamar terverifikasi atau pantau sewa, pembayaran, dan deposit kamu di dasbor.'
                  : 'Daftar gratis sebagai mahasiswa atau pemilik kos. Dana sewa dan deposit aman di escrow sampai semuanya sesuai.'}
              </p>
            </div>
            <div className="relative flex flex-col gap-2 sm:flex-row">
              {me ? (
                <>
                  <ButtonLink to="/app" size="lg" variant="outline">
                    <LayoutDashboard className="h-5 w-5" /> Buka Dasbor
                  </ButtonLink>
                  <ButtonLink to="/kos" size="lg">
                    <Search className="h-5 w-5" /> Cari Kos
                  </ButtonLink>
                </>
              ) : (
                <>
                  <ButtonLink to="/masuk" size="lg" variant="outline">
                    Sudah punya akun? Masuk
                  </ButtonLink>
                  <ButtonLink to="/daftar" size="lg">
                    <UserPlus className="h-5 w-5" /> Daftar sekarang
                  </ButtonLink>
                </>
              )}
            </div>
          </Card>
          </Reveal>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}

export function Section({ id, eyebrow, title, children, muted }: { id: string; eyebrow: string; title: string; children: React.ReactNode; muted?: boolean }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={muted ? 'scroll-mt-16 border-y border-line/70 bg-sand/60 py-12 sm:py-14' : 'scroll-mt-16 py-12 sm:py-14'}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <p className="text-sm font-semibold text-wood-ink">{eyebrow}</p>
          <h2 id={`${id}-title`} className="mb-7 mt-1.5 max-w-2xl text-[28px] font-bold leading-tight tracking-tight sm:text-[32px]">
            {title}
          </h2>
        </Reveal>
        {children}
      </div>
    </section>
  )
}

const footLink = 'text-sm text-body hover:text-fjord'

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <nav aria-label={title} className="flex flex-col items-start gap-3">
      <p className="mb-1 text-sm font-bold uppercase tracking-wide text-ink">{title}</p>
      {children}
    </nav>
  )
}

const GMAIL_COMPOSE = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACT_EMAIL)}`
const CS_CHAT_PATH = '/app/chat-cs'

export function SiteFooter() {
  const { me } = useStore()
  const nav = useNavigate()
  const toast = useToast()

  /** Sudah login → langsung ke chat CS. Belum → simpan tujuan, lalu arahkan ke halaman masuk. */
  const openComplaintChat = () => {
    if (me) return nav(CS_CHAT_PATH)
    setReturnTo(CS_CHAT_PATH)
    toast('Masuk dulu untuk chat dengan Customer Service.')
    nav('/masuk')
  }

  return (
    <footer className="border-t border-line bg-card">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-body">Booking kos aman dengan escrow. Deposit kembali utuh, sewa diteruskan setelah kamar sesuai.</p>
        </div>
        <FooterCol title="Scandinavian Residence">
          <Link to="/kos" className={footLink}>Cari Kos</Link>
          <Link to="/bantuan" className={footLink}>Pusat Bantuan</Link>
          <Link to="/#faq" className={footLink}>FAQ</Link>
        </FooterCol>
        <FooterCol title="Kebijakan">
          <Link to="/bantuan/kebijakan-privasi" className={footLink}>Kebijakan Privasi</Link>
          <Link to="/bantuan/syarat-ketentuan" className={footLink}>Syarat dan Ketentuan</Link>
        </FooterCol>
        <FooterCol title="Hubungi Kami">
          <a href={GMAIL_COMPOSE} target="_blank" rel="noopener noreferrer" className={cn(footLink, 'inline-flex items-center gap-2')}>
            <Mail className="h-4 w-4 shrink-0" aria-hidden /> {CONTACT_EMAIL}
            <span className="sr-only">(membuka Gmail di tab baru)</span>
          </a>
          <button type="button" onClick={openComplaintChat} className={cn(footLink, 'inline-flex items-center gap-2')}>
            <Headset className="h-4 w-4 shrink-0" aria-hidden /> Pusat Pengaduan
          </button>
        </FooterCol>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-6xl px-4 py-5 pb-24 text-xs text-muted sm:px-6 lg:pb-5">© {new Date().getFullYear()} Scandinavian Residence (fiktif)</p>
      </div>
    </footer>
  )
}

import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  BadgeCheck, Building2, Camera, CheckCircle2, FileSignature, Fingerprint, GraduationCap, KeyRound, Landmark, Lock, Menu, MessageSquareWarning,
  ReceiptText, ShieldCheck, Ghost, Scissors, Send, Wallet, X, Clock, BarChart3, UserCheck, Scale, LayoutDashboard,
} from 'lucide-react'
import { useStore } from '@/store/store'
import { cn } from '@/lib/utils'
import { Accordion, Badge, ButtonLink, Card } from '@/components/ui'
import { Logo, Photo, Reveal } from '@/components/common'
import { ThemeToggle } from '@/lib/theme'
import { FundFlowDiagram } from '@/components/escrow'
import { FEE_TABLE, FEES, initialPaymentBreakdown } from '@/config/fees'
import { PARTNER_PJP } from '@/config/app'
import { PHOTOS } from '@/lib/images'
import { rupiah } from '@/lib/format'

const NAV: { label: string; to?: string; hash?: string }[] = [
  { to: '/kos', label: 'Cari Kos' },
  { hash: 'cara-kerja', label: 'Cara Kerja' },
  { hash: 'biaya', label: 'Biaya' },
  { hash: 'keamanan', label: 'Keamanan' },
  { hash: 'faq', label: 'FAQ' },
]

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
        <nav aria-label="Navigasi utama" className="hidden items-center gap-8 md:flex">
          {NAV.map((n) => navLink(n, 'text-sm font-medium text-muted hover:text-ink'))}
        </nav>
        <div className="hidden items-center gap-1.5 md:flex">
          <ThemeToggle />
          {me ? (
            <ButtonLink to="/app" size="sm">
              <LayoutDashboard className="h-4 w-4" /> Buka Dasbor
            </ButtonLink>
          ) : (
            <>
              <ButtonLink to="/masuk" variant="ghost" size="sm">
                Masuk
              </ButtonLink>
              <ButtonLink to="/daftar" variant="outline" size="sm">
                Daftar
              </ButtonLink>
              <ButtonLink to="/masuk" size="sm">
                Coba Demo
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
            <ButtonLink to="/app" className="mt-4 w-full">
              Buka Dasbor
            </ButtonLink>
          ) : (
            <>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <ButtonLink to="/masuk" variant="outline">Masuk</ButtonLink>
                <ButtonLink to="/daftar" variant="outline">Daftar</ButtonLink>
              </div>
              <ButtonLink to="/masuk" className="mt-2 w-full">
                Coba Demo
              </ButtonLink>
            </>
          )}
        </nav>
      )}
    </header>
  )
}

export default function Landing() {
  const sample = initialPaymentBreakdown(FEES.sampleRent, FEES.sampleDeposit)
  const { hash } = useLocation()

  // Datang dari halaman lain lewat tautan "/#cara-kerja": gulir ke bagiannya.
  useEffect(() => {
    if (!hash) return
    const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 60)
    return () => clearTimeout(t)
  }, [hash])

  return (
    <div className="bg-bg">
      <SiteHeader />

      <main id="konten">
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pb-24 lg:pt-20">
          <div className="stagger">
            <Badge tone="info" className="mb-5">
              <Lock className="h-3.5 w-3.5" /> Escrow untuk kos mahasiswa perantau
            </Badge>
            <h1 className="text-[40px] font-bold leading-[1.08] tracking-tight text-ink sm:text-[52px]">Bayar kos tanpa was-was</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
              Sewa pertama dan deposit kamu ditahan di rekening escrow {PARTNER_PJP}, bukan di rekening pribadi pemilik. Dana baru diteruskan setelah kamu check-in dan kamar sesuai.
            </p>
            <p className="mt-3 text-sm font-semibold text-success">Booking aman, deposit kembali utuh.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink to="/masuk" size="lg">
                Coba Demo
              </ButtonLink>
              <a href="#cara-kerja" className="inline-flex h-12 items-center justify-center rounded-xl border border-line bg-card px-6 font-semibold text-ink transition-all duration-200 hover:-translate-y-px hover:bg-bg active:scale-[0.97]">
                Lihat Cara Kerja
              </a>
            </div>
          </div>
          <div className="relative animate-scale-in [animation-delay:150ms]">
            <div className="absolute -inset-4 -z-10 rounded-[28px] bg-gradient-to-br from-sage-light via-transparent to-wood-light opacity-80 blur-2xl" aria-hidden />
            <div className="overflow-hidden rounded-2xl border border-line">
              <Photo src={PHOTOS.hero} alt="Kamar bergaya Skandinavia dengan kasur putih dan dinding terang" className="aspect-[4/3] w-full transition-transform duration-[1.2s] ease-out hover:scale-[1.03]" />
            </div>
            <Card className="absolute -bottom-8 left-4 right-4 animate-float p-4 shadow-lift sm:left-auto sm:right-6 sm:w-80">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-muted">Kos Melati · Kamar 2</p>
                <Badge tone="info">Dana ditahan di escrow</Badge>
              </div>
              <p className="mt-2 text-2xl font-bold tabular-nums">{rupiah(sample.total)}</p>
              <div className="mt-3 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-success">
                  <CheckCircle2 className="h-4 w-4" /> Dibayar ke rekening escrow
                </div>
                <div className="flex items-center gap-2 font-semibold text-fjord">
                  <span className="flex h-4 w-4 animate-pulse-ring items-center justify-center rounded-full border-2 border-fjord">
                    <span className="h-1.5 w-1.5 rounded-full bg-fjord" />
                  </span>
                  Menunggu check-in &amp; cek kamar
                </div>
                <div className="flex items-center gap-2 text-muted">
                  <span className="h-4 w-4 rounded-full border border-line" /> Diteruskan ke pemilik
                </div>
              </div>
            </Card>
          </div>
        </section>

        {/* Masalah */}
        <Section id="masalah" eyebrow="Masalahnya" title="Cari kos dari jauh itu penuh risiko">
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { icon: Ghost, t: 'DP ke kos fiktif', d: 'Foto kamar cantik di media sosial, tapi setelah transfer DP, pemiliknya menghilang.' },
              { icon: Scissors, t: 'Deposit dipotong sepihak', d: 'Saat pindah, deposit dipotong tanpa bukti kerusakan yang jelas.' },
              { icon: Send, t: 'Transfer tanpa bukti', d: 'Uang dikirim ke rekening pribadi, tanpa perjanjian dan kuitansi resmi.' },
            ].map((x, i) => (
              <Reveal key={x.t} delay={i * 100}>
                <Card lift className="h-full p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-danger-bg text-danger">
                    <x.icon className="h-5 w-5" aria-hidden />
                  </div>
                  <h3 className="mt-4 font-semibold">{x.t}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{x.d}</p>
                </Card>
              </Reveal>
            ))}
          </div>
        </Section>

        {/* Cara kerja */}
        <Section id="cara-kerja" eyebrow="Cara kerja" title="Lima langkah, dana tetap terlindungi" muted>
          <ol className="grid gap-4 md:grid-cols-5">
            {[
              { icon: FileSignature, t: 'Sepakati perjanjian', d: 'Isi kamar, harga, deposit, dan aturan potongan. Pemilik menyetujui.' },
              { icon: Wallet, t: 'Bayar ke escrow', d: 'Bayar via VA atau QRIS. Dana ditahan di rekening escrow mitra.' },
              { icon: Camera, t: 'Check-in & cek kamar', d: 'Isi checklist kondisi kamar dengan foto. Pemilik mengonfirmasi.' },
              { icon: Building2, t: 'Sewa diteruskan', d: 'Sewa bulan pertama diteruskan ke pemilik. Deposit tetap ditahan.' },
              { icon: KeyRound, t: 'Deposit kembali', d: 'Saat pindah, deposit dikembalikan berdasarkan foto masuk vs keluar.' },
            ].map((x, i) => (
              <Reveal as="li" key={x.t} delay={i * 90} className="hover-lift group relative rounded-xl border border-line bg-card p-5">
                <span className="text-xs font-bold text-wood">Langkah {i + 1}</span>
                <x.icon className="mt-3 h-6 w-6 text-fjord transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110" aria-hidden />
                <h3 className="mt-3 font-semibold">{x.t}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{x.d}</p>
              </Reveal>
            ))}
          </ol>
        </Section>

        {/* Alur dana */}
        <Section id="alur-dana" eyebrow="Alur dana" title="Ke mana uangmu pergi, dan kapan">
          <p className="-mt-4 mb-8 max-w-2xl text-muted">Scandinavian Residence tidak pernah memegang dana pengguna. Kami hanya mengirim instruksi “teruskan” atau “kembalikan” ke Bank/PJP mitra berizin Bank Indonesia.</p>
          <Reveal>
            <FundFlowDiagram />
          </Reveal>
        </Section>

        {/* Manfaat */}
        <Section id="manfaat" eyebrow="Manfaat" title="Adil untuk dua pihak" muted>
          <div className="grid gap-6 md:grid-cols-2">
            {[
              {
                icon: GraduationCap, t: 'Untuk Mahasiswa', items: ['Tidak perlu transfer ke rekening pribadi sebelum melihat kamar', 'Dana kembali jika kamar fiktif atau tidak sesuai', 'Deposit dikembalikan berdasarkan bukti foto, bukan sepihak', 'Kuitansi digital untuk setiap pembayaran', 'Ada tim mediasi netral jika terjadi sengketa'],
              },
              {
                icon: Building2, t: 'Untuk Pemilik Kos', items: ['Penyewa lebih percaya, kamar lebih cepat terisi', 'Penyewa sudah terverifikasi identitas dan status mahasiswa', 'Sewa pertama dijamin sudah dibayar sebelum check-in', 'Tagihan bulanan dan kuitansi tercatat rapi', 'Klaim kerusakan punya bukti foto yang jelas'],
              },
            ].map((col, ci) => (
              <Reveal key={col.t} delay={ci * 120}>
              <Card lift className="h-full p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sage-light text-success">
                    <col.icon className="h-5 w-5" aria-hidden />
                  </div>
                  <h3 className="text-lg font-semibold">{col.t}</h3>
                </div>
                <ul className="mt-5 space-y-3">
                  {col.items.map((i) => (
                    <li key={i} className="flex gap-3 text-sm text-muted">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden /> {i}
                    </li>
                  ))}
                </ul>
              </Card>
              </Reveal>
            ))}
          </div>
        </Section>

        {/* Biaya */}
        <Section id="biaya" eyebrow="Biaya transparan" title="Semua biaya terlihat sebelum kamu membayar">
          <Reveal className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-sm">
                  <caption className="sr-only">Tabel biaya layanan</caption>
                  <thead className="bg-bg/70 text-left text-xs uppercase tracking-wide text-muted">
                    <tr>
                      <th scope="col" className="px-5 py-3 font-semibold">Nama biaya</th>
                      <th scope="col" className="px-5 py-3 font-semibold">Nominal</th>
                      <th scope="col" className="px-5 py-3 font-semibold">Siapa yang membayar</th>
                      <th scope="col" className="px-5 py-3 font-semibold">Kapan dibayar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {FEE_TABLE.map((f) => (
                      <tr key={f.name} className="transition-colors hover:bg-bg/60">
                        <th scope="row" className="px-5 py-3.5 text-left font-semibold text-ink">{f.name}</th>
                        <td className="px-5 py-3.5 tabular-nums">{f.amount === null ? f.amountLabel : rupiah(f.amount)}</td>
                        <td className="px-5 py-3.5">{f.payer}</td>
                        <td className="px-5 py-3.5 text-muted">{f.when}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
            <Card className="p-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Contoh pembayaran awal</p>
              <dl className="mt-4 divide-y divide-line text-sm">
                {sample.items.map((i) => (
                  <div key={i.label} className="flex justify-between py-2.5">
                    <dt className="text-muted">{i.label}</dt>
                    <dd className="font-medium tabular-nums">{rupiah(i.amount)}</dd>
                  </div>
                ))}
                <div className="flex justify-between pt-3">
                  <dt className="font-semibold">Total dibayar mahasiswa</dt>
                  <dd className="text-lg font-bold tabular-nums">{rupiah(sample.total)}</dd>
                </div>
              </dl>
              <p className="mt-4 rounded-xl bg-sage-light p-3 text-xs leading-relaxed text-body">
                Pemilik menerima {rupiah(FEES.sampleRent - FEES.monthlyServiceFee)} per bulan setelah biaya layanan {rupiah(FEES.monthlyServiceFee)}. Deposit {rupiah(FEES.sampleDeposit)} tetap di escrow sampai kamu pindah.
              </p>
            </Card>
          </Reveal>
        </Section>

        {/* Keamanan */}
        <Section id="keamanan" eyebrow="Keamanan & pelindungan konsumen" title="Dirancang untuk melindungi kamu" muted>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: Fingerprint, t: 'e-KYC', d: 'Identitas mahasiswa dan pemilik diverifikasi lewat mitra e-KYC (simulasi) sebelum bertransaksi.' },
              { icon: KeyRound, t: 'PIN & OTP', d: 'Masuk dengan OTP ke nomor HP, setiap pembayaran dikonfirmasi dengan PIN 6 digit.' },
              { icon: ShieldCheck, t: 'Persetujuan data (UU PDP)', d: 'Persetujuan data pribadi yang jelas sesuai UU No. 27 Tahun 2022, dan bisa ditarik kapan saja.' },
              { icon: Landmark, t: 'Dana di rekening escrow mitra', d: 'Dana disimpan di Bank/PJP mitra berizin BI (simulasi), bukan di rekening kami.' },
              { icon: MessageSquareWarning, t: 'Saluran pengaduan', d: 'Pusat pengaduan dengan nomor tiket, target waktu respons, dan jalur eskalasi.' },
              { icon: ReceiptText, t: 'Jejak yang tidak bisa diubah', d: 'Setiap kejadian tercatat di log aktivitas lengkap dengan siapa, kapan, dan apa.' },
            ].map((x, i) => (
              <Reveal key={x.t} delay={(i % 3) * 90} className="hover-lift group rounded-xl border border-line bg-card p-5">
                <x.icon className="h-6 w-6 text-fjord transition-transform duration-300 group-hover:scale-110" aria-hidden />
                <h3 className="mt-3 font-semibold">{x.t}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{x.d}</p>
              </Reveal>
            ))}
          </div>
          <p className="mt-6 flex items-start gap-2 rounded-xl border border-line bg-card p-4 text-sm text-muted">
            <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden />
            Dirancang mengacu pada PBI No. 10/2025 dan PBI No. 6/2026. Prototype ini belum memiliki izin dan tidak memproses dana sungguhan.
          </p>
        </Section>

        {/* Stat strip */}
        <section aria-label="Komitmen layanan" className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal className="grid gap-4 rounded-2xl bg-fjord p-6 text-onaccent sm:grid-cols-3 sm:p-8">
            {[
              { icon: Clock, t: 'Respons pengaduan', d: 'Target maks. 1×24 jam (simulasi)' },
              { icon: Scale, t: 'Mediasi deposit', d: 'Target keputusan maks. 7 hari (simulasi)' },
              { icon: UserCheck, t: 'Pengguna terverifikasi', d: 'Mahasiswa dan pemilik lewat e-KYC' },
            ].map((x) => (
              <div key={x.t} className="flex gap-3">
                <x.icon className="h-6 w-6 shrink-0 text-wood" aria-hidden />
                <div>
                  <p className="font-semibold">{x.t}</p>
                  <p className="text-sm text-onaccent/80">{x.d}</p>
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
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <Reveal>
          <Card className="relative flex flex-col items-start justify-between gap-6 overflow-hidden p-8 sm:flex-row sm:items-center sm:p-10">
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 animate-float rounded-full bg-sage-light opacity-70 blur-2xl" aria-hidden />
            <div>
              <h2 className="text-2xl font-bold">Coba alurnya dari awal sampai deposit kembali</h2>
              <p className="mt-1 text-muted">Masuk sebagai Rina (mahasiswa), Ibu Sari (pemilik), atau Tim Mediasi.</p>
            </div>
            <div className="relative flex flex-col gap-2 sm:flex-row">
              <ButtonLink to="/daftar" size="lg" variant="outline">
                Daftar akun
              </ButtonLink>
              <ButtonLink to="/masuk" size="lg">
                <BarChart3 className="h-5 w-5" /> Coba Demo
              </ButtonLink>
            </div>
          </Card>
          </Reveal>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}

function Section({ id, eyebrow, title, children, muted }: { id: string; eyebrow: string; title: string; children: React.ReactNode; muted?: boolean }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={muted ? 'scroll-mt-16 border-y border-line/70 bg-sand/60 py-16 sm:py-20' : 'scroll-mt-16 py-16 sm:py-20'}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <p className="text-sm font-semibold text-wood">{eyebrow}</p>
          <h2 id={`${id}-title`} className="mb-10 mt-2 max-w-2xl text-3xl font-bold tracking-tight sm:text-[34px]">
            {title}
          </h2>
        </Reveal>
        {children}
      </div>
    </section>
  )
}

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-card">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 pb-24 sm:px-6 md:grid-cols-[1.5fr_1fr] lg:pb-10">
        <div>
          <Logo />
          <p className="mt-3 max-w-md text-sm text-muted">Booking aman, deposit kembali utuh.</p>
          <p className="mt-4 max-w-lg rounded-xl bg-bg p-3 text-xs leading-relaxed text-muted">
            Disclaimer: Ini adalah prototype tugas kuliah Teknologi Keuangan. Semua data, nama orang, nama kos, bank, dan transaksi adalah simulasi. Tidak ada dana sungguhan yang diproses, dan layanan ini tidak berizin.
          </p>
        </div>
        <nav aria-label="Tautan footer" className="grid content-start gap-2 text-sm">
          <Link to="/kos" className="font-medium text-ink hover:text-fjord">Cari Kos</Link>
          <Link to="/kebijakan-privasi" className="font-medium text-ink hover:text-fjord">Kebijakan Privasi</Link>
          <Link to="/syarat-ketentuan" className="font-medium text-ink hover:text-fjord">Syarat &amp; Ketentuan</Link>
          <Link to="/app/pengaduan" className="font-medium text-ink hover:text-fjord">Pusat Pengaduan</Link>
          <p className="mt-4 text-xs text-muted">© {new Date().getFullYear()} Scandinavian Residence (fiktif)</p>
        </nav>
      </div>
    </footer>
  )
}

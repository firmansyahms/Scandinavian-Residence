import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import {
  ArrowRight, BadgeCheck, Building2, Camera, ChevronDown, ChevronRight, FileSignature, FileText, Fingerprint, Headset, KeyRound, Landmark, LayoutGrid,
  Mail, MessageSquareWarning, MessagesSquare, ReceiptText, Lock, Search, ShieldCheck, Wallet, Workflow,
} from 'lucide-react'
import { Card } from '@/components/ui'
import { Reveal } from '@/components/common'
import { FEE_TABLE, FEES, initialPaymentBreakdown } from '@/config/fees'
import { CONTACT_EMAIL, SLA } from '@/config/app'
import { rupiah } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useOpenCsChat } from '@/lib/useOpenCsChat'
import { SiteFooter, SiteHeader } from './Landing'
import { PrivacyGeneral, PrivacyOwner, PrivacyStudent, TermsGeneral, TermsOwner, TermsStudent } from './Legal'

// =====================================================================
// Struktur topik & artikel
// =====================================================================
interface Article {
  slug: string
  title: string
  Content: () => JSX.Element
}
interface Topic {
  slug: string
  label: string
  icon: typeof Workflow
  /** Pertanyaan yang ditampilkan di kartu "Paling Sering Dicari". */
  question?: string
  /** Topik tunggal: langsung berisi konten. */
  Content?: () => JSX.Element
  /** Topik bertingkat: berisi kelompok artikel (seperti Pemilik / Penyewa). */
  groups?: { heading: string; articles: Article[] }[]
}

const TOPICS: Topic[] = [
  { slug: 'cara-kerja', label: 'Cara Kerja', icon: Workflow, question: 'Bagaimana alur sewa kos dengan escrow?', Content: HowItWorks },
  { slug: 'biaya', label: 'Biaya', icon: Wallet, question: 'Berapa biaya yang harus saya bayar?', Content: Fees },
  { slug: 'keamanan', label: 'Keamanan', icon: ShieldCheck, question: 'Bagaimana dana dan data saya dilindungi?', Content: Security },
  {
    slug: 'kebijakan-privasi',
    label: 'Kebijakan dan Panduan',
    icon: Lock,
    question: 'Kebijakan Privasi Scandinavian Residence',
    groups: [
      { heading: 'Mahasiswa dan Pemilik Kos', articles: [{ slug: 'umum', title: 'Kebijakan Privasi Umum', Content: PrivacyGeneral }] },
      { heading: 'Mahasiswa', articles: [{ slug: 'mahasiswa', title: 'Kebijakan Privasi untuk Mahasiswa', Content: PrivacyStudent }] },
      { heading: 'Pemilik Kos', articles: [{ slug: 'pemilik', title: 'Kebijakan Privasi untuk Pemilik Kos', Content: PrivacyOwner }] },
    ],
  },
  {
    slug: 'syarat-ketentuan',
    label: 'Syarat dan Ketentuan',
    icon: FileText,
    question: 'Syarat dan Ketentuan Umum',
    groups: [
      { heading: 'Mahasiswa dan Pemilik Kos', articles: [{ slug: 'umum', title: 'Syarat dan Ketentuan Umum', Content: TermsGeneral }] },
      { heading: 'Mahasiswa', articles: [{ slug: 'mahasiswa', title: 'Syarat dan Ketentuan Layanan untuk Mahasiswa', Content: TermsStudent }] },
      { heading: 'Pemilik Kos', articles: [{ slug: 'pemilik', title: 'Syarat dan Ketentuan Layanan untuk Pemilik Kos', Content: TermsOwner }] },
    ],
  },
  { slug: 'pengaduan', label: 'Pengaduan', icon: MessageSquareWarning, question: 'Bagaimana cara mengajukan pengaduan?', Content: Complaint },
  { slug: 'hubungi-kami', label: 'Hubungi Kami', icon: Headset, Content: Contact },
]

const allArticles = (t: Topic) => t.groups?.flatMap((g) => g.articles) ?? []
const prose = 'space-y-6 text-[15px] leading-relaxed text-body [&_h3]:mb-2 [&_h3]:font-semibold [&_h3]:text-ink [&_section_li]:ml-5 [&_section_li]:list-disc [&_section_ul]:space-y-1.5'

// =====================================================================
// Halaman
// =====================================================================
export default function Help() {
  const { topic: topicSlug, article: articleSlug } = useParams()
  const topic = TOPICS.find((t) => t.slug === topicSlug)
  const article = topic ? allArticles(topic).find((a) => a.slug === articleSlug) : undefined

  if (topicSlug && !topic) return <Navigate to="/bantuan" replace />
  if (topic && articleSlug && !article) return <Navigate to={`/bantuan/${topic.slug}`} replace />

  return (
    <div className="bg-bg">
      <SiteHeader />

      {/* Kepala: judul + pencarian */}
      <div className="border-b border-line bg-card">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 sm:px-6 md:flex-row md:items-center md:justify-between">
          <Link to="/bantuan" className="text-2xl font-bold tracking-tight text-fjord">Pusat Bantuan</Link>
          <HelpSearch />
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[270px_1fr] lg:gap-14 lg:py-12">
        <Sidebar activeTopic={topic?.slug} activeArticle={article?.slug} />
        <main id="konten" className="min-w-0">
          <div key={`${topicSlug ?? ''}/${articleSlug ?? ''}`} className="animate-fade-up">
            {!topic && <HelpHome />}
            {topic && article && <ArticleView topic={topic} article={article} />}
            {topic && !article && <TopicView topic={topic} />}
          </div>
        </main>
      </div>

      <SiteFooter />
    </div>
  )
}

// ---------- Sidebar kiri ----------
function Sidebar({ activeTopic, activeArticle }: { activeTopic?: string; activeArticle?: string }) {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])

  return (
    <aside className="lg:sticky lg:top-24 lg:self-start">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center justify-between rounded-xl border border-line bg-card px-4 py-3 text-sm font-semibold lg:hidden">
        <span className="flex items-center gap-2"><LayoutGrid className="h-4 w-4 text-fjord" /> Semua topik bantuan</span>
        <ChevronDown className={cn('h-4 w-4 transition-transform', open && 'rotate-180')} />
      </button>
      <nav aria-label="Topik bantuan" className={cn('mt-2 space-y-1 lg:mt-0 lg:block', open ? 'block' : 'hidden')}>
        {TOPICS.map((t) => {
          const active = t.slug === activeTopic
          const articles = allArticles(t)
          return (
            <div key={t.slug}>
              <Link
                to={`/bantuan/${t.slug}`}
                aria-current={active && !activeArticle ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-4 rounded-r-full rounded-l-xl px-4 py-3.5 font-semibold transition-colors',
                  active ? 'bg-ink text-bg' : 'text-ink hover:bg-subtle',
                )}
              >
                <t.icon className="h-5 w-5 shrink-0" aria-hidden />
                <span className="flex-1 truncate">{t.label}</span>
                {articles.length > 0 && active ? <ChevronDown className="h-4 w-4 shrink-0" /> : <ChevronRight className="h-4 w-4 shrink-0 opacity-70" />}
              </Link>
              {active && articles.length > 0 && (
                <ul className="animate-fade-in space-y-1 py-2 pl-[52px]">
                  {articles.map((a) => (
                    <li key={a.slug}>
                      <Link
                        to={`/bantuan/${t.slug}/${a.slug}`}
                        aria-current={a.slug === activeArticle ? 'page' : undefined}
                        className={cn('block rounded-lg px-2 py-2 text-sm leading-snug transition-colors hover:text-fjord', a.slug === activeArticle ? 'font-semibold text-fjord' : 'text-body')}
                      >
                        {a.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )
        })}
      </nav>
    </aside>
  )
}

// ---------- Pencarian ----------
function HelpSearch() {
  const [q, setQ] = useState('')
  const [focus, setFocus] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()
  useEffect(() => setQ(''), [pathname])

  const entries = useMemo(
    () =>
      TOPICS.flatMap((t) =>
        t.groups
          ? allArticles(t).map((a) => ({ to: `/bantuan/${t.slug}/${a.slug}`, title: a.title, sub: t.label }))
          : [{ to: `/bantuan/${t.slug}`, title: t.question ?? t.label, sub: t.label }],
      ),
    [],
  )
  const term = q.trim().toLowerCase()
  const results = term ? entries.filter((e) => `${e.title} ${e.sub}`.toLowerCase().includes(term)).slice(0, 6) : []

  return (
    <div ref={ref} className="relative w-full md:max-w-md" onBlur={(e) => !ref.current?.contains(e.relatedTarget as Node) && setFocus(false)}>
      <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden />
      <label htmlFor="help-search" className="sr-only">Cari topik bantuan</label>
      <input
        id="help-search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => setFocus(true)}
        placeholder="Masukkan topik yang kamu cari"
        className="h-12 w-full rounded-xl border border-line bg-bg pl-12 pr-4 text-sm text-ink placeholder:text-placeholder focus:border-fjord focus:outline-none focus:ring-2 focus:ring-fjord/30"
      />
      {focus && term && (
        <div className="absolute inset-x-0 top-14 z-30 animate-scale-in overflow-hidden rounded-xl border border-line bg-card shadow-lift">
          {results.length === 0 ? (
            <p className="px-4 py-4 text-sm text-muted">Tidak ada topik yang cocok dengan “{q}”.</p>
          ) : (
            <ul>
              {results.map((r) => (
                <li key={r.to}>
                  <Link to={r.to} className="block px-4 py-3 hover:bg-bg">
                    <span className="block text-sm font-semibold text-ink">{r.title}</span>
                    <span className="block text-xs text-muted">{r.sub}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}

// ---------- Konten kanan ----------
function HelpHome() {
  return (
    <>
      <p className="text-sm font-semibold text-wood">Pusat Bantuan</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-[36px]">Paling Sering Dicari</h1>
      <ul className="mt-8 grid gap-x-8 gap-y-9 sm:grid-cols-2 xl:grid-cols-3">
        {TOPICS.filter((t) => t.question).map((t, i) => (
          <Reveal as="li" key={t.slug} delay={(i % 3) * 80} className="flex gap-4">
            <t.icon className="mt-0.5 h-7 w-7 shrink-0 text-fjord" aria-hidden />
            <Link to={`/bantuan/${t.slug}`} className="group block">
              <p className="font-semibold text-ink">{t.label}</p>
              <p className="mt-1.5 text-lg leading-snug text-body">{t.question}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-fjord">
                Selengkapnya <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </span>
            </Link>
          </Reveal>
        ))}
      </ul>
      <StillNeedHelp />
    </>
  )
}

function BackLink({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to} className="text-sm font-semibold text-ink underline underline-offset-4 hover:text-fjord">
      {label}
    </Link>
  )
}

function TopicView({ topic }: { topic: Topic }) {
  return (
    <>
      <BackLink to="/bantuan" label="Ke Pusat Bantuan" />
      <h1 className="mt-5 text-3xl font-bold tracking-tight text-ink sm:text-[36px]">{topic.label}</h1>
      {topic.groups ? (
        <div className="mt-8 space-y-10">
          {topic.groups.map((g) => (
            <section key={g.heading}>
              <h2 className="text-2xl font-bold text-ink">{g.heading}</h2>
              <ul className="mt-4 space-y-3">
                {g.articles.map((a) => (
                  <li key={a.slug}>
                    <Link to={`/bantuan/${topic.slug}/${a.slug}`} className="group inline-flex items-center gap-2 text-lg text-body transition-colors hover:text-fjord">
                      {a.title}
                      <ArrowRight className="h-4 w-4 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        topic.Content && (
          <div className={cn('mt-8', prose)}>
            <topic.Content />
          </div>
        )
      )}
      <StillNeedHelp />
    </>
  )
}

function ArticleView({ topic, article }: { topic: Topic; article: Article }) {
  const others = allArticles(topic).filter((a) => a.slug !== article.slug)
  return (
    <>
      <BackLink to={`/bantuan/${topic.slug}`} label={`Ke ${topic.label}`} />
      <h1 className="mt-5 text-3xl font-bold tracking-tight text-ink sm:text-[36px]">{article.title}</h1>
      <p className="mt-2 text-sm text-muted">Terakhir diperbarui: 30 November 2026 · Contoh dokumen untuk prototype</p>
      <article className={cn('mt-8', prose)}>
        <article.Content />
      </article>
      {others.length > 0 && (
        <div className="mt-12 border-t border-line pt-8">
          <h2 className="font-semibold text-ink">Artikel lain di {topic.label}</h2>
          <ul className="mt-3 space-y-2">
            {others.map((a) => (
              <li key={a.slug}>
                <Link to={`/bantuan/${topic.slug}/${a.slug}`} className="text-fjord hover:underline">{a.title}</Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}

function StillNeedHelp() {
  const openChat = useOpenCsChat()
  return (
    <Card className="mt-14 flex flex-col items-start justify-between gap-5 p-6 sm:flex-row sm:items-center">
      <div>
        <h2 className="text-lg font-bold">Belum menemukan jawabannya?</h2>
        <p className="mt-1 text-sm text-muted">Chat langsung dengan Customer Service kami.</p>
      </div>
      <button onClick={openChat} className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-fjord px-5 font-semibold text-onaccent hover:opacity-90">
        <MessagesSquare className="h-4 w-4" aria-hidden /> Chat CS
      </button>
    </Card>
  )
}

// =====================================================================
// Isi topik tunggal
// =====================================================================
function HowItWorks() {
  const steps = [
    { icon: FileSignature, t: 'Sepakati perjanjian', d: 'Isi kamar, harga, deposit, dan aturan potongan. Pemilik menyetujui.' },
    { icon: Wallet, t: 'Bayar ke escrow', d: 'Bayar via VA atau QRIS. Dana ditahan di rekening escrow mitra.' },
    { icon: Camera, t: 'Check-in & cek kamar', d: 'Isi checklist kondisi kamar dengan foto. Pemilik mengonfirmasi.' },
    { icon: Building2, t: 'Sewa diteruskan', d: 'Sewa bulan pertama diteruskan ke pemilik. Deposit tetap ditahan.' },
    { icon: KeyRound, t: 'Deposit kembali', d: 'Saat pindah, deposit dikembalikan berdasarkan foto masuk vs keluar.' },
  ]
  return (
    <>
      <p>Lima langkah, dan dana kamu tetap terlindungi di setiap tahapnya.</p>
      <ol className="relative space-y-4">
        {steps.map((x, i) => (
          <li key={x.t} className="hover-lift flex gap-4 rounded-xl border border-line bg-card p-5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-fjord-light text-fjord">
              <x.icon className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <span className="text-xs font-bold text-wood">Langkah {i + 1}</span>
              <h3 className="!mb-0.5">{x.t}</h3>
              <p className="text-sm text-muted">{x.d}</p>
            </div>
          </li>
        ))}
      </ol>
    </>
  )
}

function Fees() {
  const sample = initialPaymentBreakdown(FEES.sampleRent, FEES.sampleDeposit)
  return (
    <>
      <p>Semua biaya terlihat sebelum kamu membayar.</p>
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
      <Card className="max-w-md p-6">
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
    </>
  )
}

function Security() {
  const items = [
    { icon: Fingerprint, t: 'e-KYC', d: 'Identitas mahasiswa dan pemilik diverifikasi lewat mitra e-KYC (simulasi) sebelum bertransaksi.' },
    { icon: KeyRound, t: 'PIN & OTP', d: 'Masuk dengan OTP ke nomor HP, setiap pembayaran dikonfirmasi dengan PIN 6 digit.' },
    { icon: ShieldCheck, t: 'Persetujuan data (UU PDP)', d: 'Persetujuan data pribadi yang jelas sesuai UU No. 27 Tahun 2022, dan bisa ditarik kapan saja.' },
    { icon: Landmark, t: 'Dana di rekening escrow mitra', d: 'Dana disimpan di Bank/PJP mitra berizin BI (simulasi), bukan di rekening kami.' },
    { icon: MessageSquareWarning, t: 'Saluran pengaduan', d: 'Pusat pengaduan dengan nomor tiket, target waktu respons, dan jalur eskalasi.' },
    { icon: ReceiptText, t: 'Jejak yang tidak bisa diubah', d: 'Setiap kejadian tercatat di log aktivitas lengkap dengan siapa, kapan, dan apa.' },
  ]
  return (
    <>
      <p>Dirancang untuk melindungi dana dan data kamu.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((x) => (
          <div key={x.t} className="hover-lift group rounded-xl border border-line bg-card p-5">
            <x.icon className="h-6 w-6 text-fjord transition-transform duration-300 group-hover:scale-110" aria-hidden />
            <h3 className="!mb-1 mt-3">{x.t}</h3>
            <p className="text-sm text-muted">{x.d}</p>
          </div>
        ))}
      </div>
      <p className="flex items-start gap-2 rounded-xl border border-line bg-card p-4 text-sm text-muted">
        <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden />
        Dirancang mengacu pada PBI No. 10/2025 dan PBI No. 6/2026. Prototype ini belum memiliki izin dan tidak memproses dana sungguhan.
      </p>
    </>
  )
}

function Complaint() {
  const openComplaints = useOpenCsChat('/app/pengaduan')
  const openChat = useOpenCsChat()
  return (
    <>
      <p>Ada masalah dengan pembayaran, deposit, kamar, atau akun? Kamu bisa mengajukan pengaduan resmi dengan nomor tiket.</p>
      <section>
        <h3>Langkah mengajukan pengaduan</h3>
        <ul>
          <li>Masuk ke akunmu, lalu buka menu <strong>Pengaduan</strong>.</li>
          <li>Klik <strong>Buat pengaduan</strong>, pilih kategori, dan pilih sewa yang terkait (jika ada).</li>
          <li>Ceritakan masalahmu minimal 20 huruf dan lampirkan foto bukti bila ada.</li>
          <li>Kirim. Kamu akan mendapat nomor tiket dan bisa memantau statusnya: Diterima → Diproses → Selesai.</li>
        </ul>
      </section>
      <section>
        <h3>Target waktu</h3>
        <ul>
          <li>Respons pertama maks. {SLA.complaintResponseHours} jam.</li>
          <li>Target penyelesaian {SLA.complaintResolveDays} hari kerja.</li>
          <li>Jika tidak puas, kamu bisa mengeskalasi ke PJP Mitra dan Bank Indonesia.</li>
        </ul>
      </section>
      <div className="flex flex-col gap-2 sm:flex-row">
        <button onClick={openComplaints} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-fjord px-5 font-semibold text-onaccent hover:opacity-90">
          <MessageSquareWarning className="h-4 w-4" aria-hidden /> Buat pengaduan
        </button>
        <button onClick={openChat} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-card px-5 font-semibold text-ink hover:bg-bg">
          <MessagesSquare className="h-4 w-4" aria-hidden /> Tanya dulu lewat Chat CS
        </button>
      </div>
    </>
  )
}

function Contact() {
  const openChat = useOpenCsChat()
  const cards: { icon: typeof Mail; title: string; desc: string; action: ReactNode }[] = [
    {
      icon: Mail,
      title: 'Email',
      desc: `Kirim email ke ${CONTACT_EMAIL}. Kami membalas maks. 1×24 jam (simulasi).`,
      action: (
        <a href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACT_EMAIL)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-fjord hover:underline">
          Tulis di Gmail <ArrowRight className="h-4 w-4" aria-hidden />
        </a>
      ),
    },
    {
      icon: MessagesSquare,
      title: 'Chat Customer Service',
      desc: 'Ngobrol langsung dengan CS kami. Perlu masuk ke akun terlebih dulu.',
      action: (
        <button onClick={openChat} className="inline-flex items-center gap-1 text-sm font-semibold text-fjord hover:underline">
          Mulai chat <ArrowRight className="h-4 w-4" aria-hidden />
        </button>
      ),
    },
  ]
  return (
    <>
      <p>Pilih cara yang paling nyaman untuk menghubungi kami.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map((c) => (
          <div key={c.title} className="hover-lift rounded-xl border border-line bg-card p-5">
            <c.icon className="h-6 w-6 text-fjord" aria-hidden />
            <h3 className="!mb-1 mt-3">{c.title}</h3>
            <p className="text-sm text-muted">{c.desc}</p>
            <div className="mt-3">{c.action}</div>
          </div>
        ))}
      </div>
    </>
  )
}

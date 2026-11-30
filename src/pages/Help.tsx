import { Link } from 'react-router-dom'
import {
  ArrowRight, BadgeCheck, Building2, Camera, FileSignature, FileText, Fingerprint, KeyRound, Landmark, Mail, MessageSquareWarning,
  ReceiptText, Lock, ShieldCheck, Wallet, Workflow,
} from 'lucide-react'
import { Card } from '@/components/ui'
import { Reveal } from '@/components/common'
import { FEE_TABLE, FEES, initialPaymentBreakdown } from '@/config/fees'
import { CONTACT_EMAIL } from '@/config/app'
import { rupiah } from '@/lib/format'
import { Section, SiteFooter, SiteHeader, useHashScroll } from './Landing'

const POPULAR: { icon: typeof Workflow; cat: string; q: string; to: string }[] = [
  { icon: Workflow, cat: 'Cara Kerja', q: 'Bagaimana alur sewa kos dengan escrow?', to: '#cara-kerja' },
  { icon: Wallet, cat: 'Biaya', q: 'Berapa biaya yang harus saya bayar?', to: '#biaya' },
  { icon: ShieldCheck, cat: 'Keamanan', q: 'Bagaimana dana dan data saya dilindungi?', to: '#keamanan' },
  { icon: Lock, cat: 'Kebijakan dan Panduan', q: 'Kebijakan Privasi Scandinavian Residence', to: '/kebijakan-privasi' },
  { icon: FileText, cat: 'Syarat dan Ketentuan', q: 'Syarat dan Ketentuan Umum', to: '/syarat-ketentuan' },
  { icon: MessageSquareWarning, cat: 'Pengaduan', q: 'Bagaimana cara mengajukan pengaduan?', to: '/app/pengaduan' },
]

export default function Help() {
  const sample = initialPaymentBreakdown(FEES.sampleRent, FEES.sampleDeposit)
  useHashScroll()

  return (
    <div className="bg-bg">
      <SiteHeader />

      <main id="konten">
        {/* Paling sering dicari */}
        <section aria-labelledby="populer-title" className="mx-auto max-w-6xl px-4 pb-12 pt-12 sm:px-6 lg:pt-16">
          <Reveal>
            <p className="text-sm font-semibold text-wood">Pusat Bantuan</p>
            <h1 id="populer-title" className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-[40px]">Paling Sering Dicari</h1>
          </Reveal>
          <ul className="mt-10 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {POPULAR.map((p, i) => {
              const inner = (
                <>
                  <p className="font-semibold text-ink">{p.cat}</p>
                  <p className="mt-1.5 text-lg leading-snug text-body">{p.q}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-fjord">
                    Selengkapnya <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </span>
                </>
              )
              return (
                <Reveal as="li" key={p.cat} delay={(i % 3) * 80} className="flex gap-4">
                  <p.icon className="mt-0.5 h-7 w-7 shrink-0 text-fjord" aria-hidden />
                  {p.to.startsWith('#') ? (
                    <a href={p.to} className="group block">{inner}</a>
                  ) : (
                    <Link to={p.to} className="group block">{inner}</Link>
                  )}
                </Reveal>
              )
            })}
          </ul>
        </section>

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

        {/* Masih butuh bantuan */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <Reveal>
            <Card className="flex flex-col items-start justify-between gap-5 p-8 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-bold">Belum menemukan jawabannya?</h2>
                <p className="mt-1 text-muted">Kirim pengaduan atau hubungi tim kami lewat email.</p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-card px-5 font-semibold text-ink hover:bg-bg">
                  <Mail className="h-4 w-4" aria-hidden /> {CONTACT_EMAIL}
                </a>
                <Link to="/app/pengaduan" className="inline-flex h-11 items-center justify-center rounded-xl bg-fjord px-5 font-semibold text-onaccent hover:opacity-90">
                  Buka Pusat Pengaduan
                </Link>
              </div>
            </Card>
          </Reveal>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}

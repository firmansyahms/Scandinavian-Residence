import { useMemo, useState } from 'react'
import { Calculator, CheckCircle2, Info, RotateCcw, Scale, TrendingUp, TriangleAlert } from 'lucide-react'
import { Alert, Button, Card, CardBody, CardHeader, PageHeader } from '@/components/ui'
import { useStore } from '@/store/store'
import { FEES } from '@/config/fees'
import { rupiah } from '@/lib/format'
import { cn } from '@/lib/utils'

/**
 * Simulasi bisnis (asumsi, bukan data nyata): unit economics, CAC, LTV, BEP,
 * proyeksi bulanan, dan neraca akhir tahun yang selalu seimbang.
 *
 * Pendapatan Scandinavian Residence:
 * - Biaya perlindungan per sewa (dibayar mahasiswa, sekali di awal)
 * - Biaya layanan per bulan sewa yang diteruskan ke pemilik (dibayar pemilik)
 * Promo (flash sale & voucher) ditanggung perusahaan: pemilik tetap menerima sewa penuh,
 * jadi potongannya adalah biaya perusahaan per sewa baru yang memakai promo.
 * Dana escrow mahasiswa dipegang PJP mitra, bukan aset/kewajiban perusahaan.
 */
export const DEFAULTS = {
  newRentals: 300, // sewa baru per bulan (bulan 1)
  growth: 10, // pertumbuhan sewa baru per bulan (%)
  months: 6, // rata-rata lama sewa (bulan)
  rentalsPerCustomer: 3, // sewa per mahasiswa selama kuliah (untuk LTV)
  protectionFee: FEES.protectionFee,
  serviceFee: FEES.monthlyServiceFee,
  promoShare: 10, // % sewa baru yang memakai promo
  promoAvg: 100_000, // rata-rata potongan per sewa yang memakai promo (lihat config/promos.ts)
  kycCost: 5_000, // biaya e-KYC per penyewa baru
  paymentCost: 1_500, // biaya VA/QRIS per transaksi yang ditanggung perusahaan
  marketing: 6_000_000, // biaya pemasaran per bulan
  fixed: 8_000_000, // biaya tetap per bulan (tim inti paruh waktu, server, kemitraan PJP, kepatuhan)
  capital: 150_000_000, // modal disetor
  capex: 60_000_000, // pengembangan platform (aset tak berwujud)
  amortMonths: 36, // masa amortisasi platform
}
type Inputs = typeof DEFAULTS

const FIELDS: { key: keyof Inputs; label: string; unit: 'rp' | 'n' | '%' | 'bln'; hint?: string }[] = [
  { key: 'newRentals', label: 'Sewa baru per bulan (bulan 1)', unit: 'n' },
  { key: 'growth', label: 'Pertumbuhan sewa baru per bulan', unit: '%' },
  { key: 'months', label: 'Rata-rata lama sewa', unit: 'bln' },
  { key: 'rentalsPerCustomer', label: 'Sewa per mahasiswa (selama kuliah)', unit: 'n', hint: 'Dipakai untuk LTV' },
  { key: 'protectionFee', label: 'Biaya perlindungan per sewa', unit: 'rp', hint: 'Dibayar mahasiswa' },
  { key: 'serviceFee', label: 'Biaya layanan per bulan sewa', unit: 'rp', hint: 'Dibayar pemilik' },
  { key: 'promoShare', label: 'Sewa baru yang memakai promo', unit: '%', hint: 'Flash sale atau voucher' },
  { key: 'promoAvg', label: 'Rata-rata potongan promo', unit: 'rp', hint: 'Ditanggung perusahaan; pemilik tetap menerima sewa penuh' },
  { key: 'kycCost', label: 'Biaya e-KYC per penyewa baru', unit: 'rp' },
  { key: 'paymentCost', label: 'Biaya VA/QRIS per transaksi', unit: 'rp' },
  { key: 'marketing', label: 'Biaya pemasaran per bulan', unit: 'rp' },
  { key: 'fixed', label: 'Biaya tetap per bulan', unit: 'rp', hint: 'Tim, server, kemitraan PJP, kepatuhan' },
  { key: 'capital', label: 'Modal disetor', unit: 'rp' },
  { key: 'capex', label: 'Pengembangan platform', unit: 'rp', hint: 'Aset tak berwujud' },
  { key: 'amortMonths', label: 'Masa amortisasi platform', unit: 'bln' },
]

const HORIZON = 12

export function simulate(x: Inputs) {
  const amort = x.amortMonths > 0 ? x.capex / x.amortMonths : 0
  // Per sewa (seumur sewa)
  const revenuePerRental = x.protectionFee + x.serviceFee * x.months
  const variablePerRental = x.kycCost + x.paymentCost * x.months
  // Biaya promo rata-rata per sewa baru (hanya sebagian sewa yang memakai promo)
  const promoPerRental = (x.promoShare / 100) * x.promoAvg
  const marginPerRental = revenuePerRental - variablePerRental - promoPerRental
  const cac = x.newRentals > 0 ? x.marketing / x.newRentals : 0
  const ltv = marginPerRental * x.rentalsPerCustomer
  const fixedTotal = x.fixed + x.marketing + amort
  // BEP: sewa baru per bulan agar margin menutup seluruh biaya tetap + pemasaran + amortisasi
  const bepRentals = marginPerRental > 0 ? Math.ceil(fixedTotal / marginPerRental) : Infinity

  // Proyeksi bulanan dengan kohort (biaya layanan diterima tiap bulan selama masa sewa)
  const rows: { m: number; newR: number; active: number; revenue: number; promo: number; cost: number; profit: number; cumProfit: number; cash: number }[] = []
  const cohorts: number[] = []
  let cumProfit = 0
  let cash = x.capital - x.capex
  for (let m = 1; m <= HORIZON; m++) {
    const newR = Math.round(x.newRentals * Math.pow(1 + x.growth / 100, m - 1))
    cohorts.push(newR)
    const active = cohorts.slice(Math.max(0, cohorts.length - x.months)).reduce((a, b) => a + b, 0)
    const revenue = newR * x.protectionFee + active * x.serviceFee
    const variable = newR * x.kycCost + active * x.paymentCost
    const promo = newR * promoPerRental
    const cost = variable + promo + x.fixed + x.marketing + amort
    const profit = revenue - cost
    cumProfit += profit
    cash += profit + amort // amortisasi bukan kas keluar
    rows.push({ m, newR, active, revenue, promo, cost, profit, cumProfit, cash })
  }
  const bepMonth = rows.find((r) => r.profit >= 0)?.m
  const paybackMonth = rows.find((r) => r.cash >= x.capital)?.m

  // Neraca akhir bulan ke-12 (selalu seimbang: kas = sisi pasiva - aset non-kas)
  const last = rows[rows.length - 1]
  const payables = Math.round(last.newR * x.kycCost + last.active * x.paymentCost) // tagihan mitra bulan terakhir belum dibayar
  const intangible = Math.max(0, x.capex - amort * HORIZON)
  const retained = last.cumProfit
  const equity = x.capital + retained
  const cashBal = equity + payables - intangible
  const assets = cashBal + intangible
  const liabEq = payables + equity

  const promoTotal = rows.reduce((a, b) => a + b.promo, 0)
  return { amort, revenuePerRental, variablePerRental, promoPerRental, promoTotal, marginPerRental, cac, ltv, ratio: cac > 0 ? ltv / cac : 0, bepRentals, bepMonth, paybackMonth, rows, payables, intangible, retained, equity, cashBal, assets, liabEq }
}

export default function BusinessSim() {
  const { me } = useStore()
  const [x, setX] = useState<Inputs>(DEFAULTS)
  const r = useMemo(() => simulate(x), [x])
  if (me?.role !== 'perusahaan') return <Alert tone="warning" title="Khusus Tim Perusahaan">Ganti peran ke Tim Perusahaan lewat akun demo.</Alert>

  const set = (k: keyof Inputs, raw: string) => setX({ ...x, [k]: Number(raw.replace(/[^\d]/g, '')) || 0 })
  const balanced = Math.round(r.assets) === Math.round(r.liabEq)
  const kpis = [
    { label: 'Pendapatan per sewa', value: rupiah(r.revenuePerRental), sub: `${rupiah(x.protectionFee)} + ${x.months} × ${rupiah(x.serviceFee)}` },
    { label: 'Margin kontribusi per sewa', value: rupiah(r.marginPerRental), sub: `setelah e-KYC & pembayaran ${rupiah(r.variablePerRental)} dan promo ${rupiah(Math.round(r.promoPerRental))}` },
    { label: 'CAC', value: rupiah(Math.round(r.cac)), sub: 'biaya pemasaran ÷ sewa baru' },
    { label: 'LTV', value: rupiah(Math.round(r.ltv)), sub: `margin × ${x.rentalsPerCustomer} sewa per mahasiswa` },
    { label: 'LTV : CAC', value: `${r.ratio.toFixed(1)} : 1`, sub: r.ratio >= 3 ? 'Sehat (≥ 3 : 1)' : r.ratio >= 1 ? 'Perlu ditingkatkan (< 3 : 1)' : 'Rugi per pelanggan', tone: r.ratio >= 3 ? 'good' : r.ratio >= 1 ? 'warn' : 'bad' },
    { label: 'BEP', value: Number.isFinite(r.bepRentals) ? `${r.bepRentals.toLocaleString('id-ID')} sewa/bln` : 'Tidak tercapai', sub: r.bepMonth ? `Laba bulanan positif mulai bulan ke-${r.bepMonth}` : `Belum tercapai dalam ${HORIZON} bulan`, tone: r.bepMonth ? 'good' : 'warn' },
  ] as const

  return (
    <div>
      <PageHeader
        title="Simulasi Bisnis"
        description="Unit economics, CAC, LTV, BEP, proyeksi 12 bulan, dan neraca, termasuk biaya promo yang ditanggung perusahaan. Semua angka adalah asumsi simulasi dan bisa diubah."
        action={
          <Button variant="outline" onClick={() => setX(DEFAULTS)}>
            <RotateCcw className="h-4 w-4" /> Kembalikan asumsi awal
          </Button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[340px_1fr]">
        {/* ---------- Asumsi ---------- */}
        <Card className="self-start">
          <CardHeader icon={<Calculator className="h-5 w-5" />} title="Asumsi" description="Ubah angka untuk melihat dampaknya." />
          <CardBody className="space-y-3">
            {FIELDS.map((f) => (
              <label key={f.key} className="block">
                <span className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="font-medium text-ink">{f.label}</span>
                  <span className="text-xs text-muted">{f.unit === 'rp' ? 'Rp' : f.unit === '%' ? '%' : f.unit === 'bln' ? 'bulan' : ''}</span>
                </span>
                <input
                  inputMode="numeric"
                  value={x[f.key].toLocaleString('id-ID')}
                  onChange={(e) => set(f.key, e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-line bg-card px-3 text-sm tabular-nums text-ink focus:border-fjord"
                />
                {f.hint && <span className="mt-0.5 block text-[11px] text-muted">{f.hint}</span>}
              </label>
            ))}
          </CardBody>
        </Card>

        <div className="min-w-0 space-y-6">
          {/* ---------- KPI ---------- */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {kpis.map((k) => (
              <Card key={k.label}>
                <CardBody>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">{k.label}</p>
                  <p className={cn('mt-1 text-2xl font-bold tabular-nums', 'tone' in k && k.tone === 'good' ? 'text-success' : 'tone' in k && k.tone === 'bad' ? 'text-danger' : 'tone' in k && k.tone === 'warn' ? 'text-warning' : 'text-ink')}>{k.value}</p>
                  <p className="mt-0.5 text-xs text-muted">{k.sub}</p>
                </CardBody>
              </Card>
            ))}
          </div>

          {/* ---------- Proyeksi ---------- */}
          <Card>
            <CardHeader icon={<TrendingUp className="h-5 w-5" />} title={`Proyeksi ${HORIZON} bulan`} description={`${r.paybackMonth ? `Modal kembali (kas ≥ modal disetor) di bulan ke-${r.paybackMonth}.` : `Modal belum kembali dalam ${HORIZON} bulan.`} Biaya promo ${HORIZON} bulan: ${rupiah(Math.round(r.promoTotal))} (sudah termasuk di kolom Biaya).`} />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm tabular-nums">
                <thead>
                  <tr className="border-y border-line bg-bg/60 text-left text-xs uppercase tracking-wide text-muted">
                    {['Bulan', 'Sewa baru', 'Sewa aktif', 'Pendapatan', 'Promo', 'Biaya', 'Laba/rugi', 'Laba kumulatif', 'Kas'].map((h) => (
                      <th key={h} className={cn('px-4 py-2.5 font-semibold', h !== 'Bulan' && 'text-right')}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {r.rows.map((row) => (
                    <tr key={row.m} className={cn(row.m === r.bepMonth && 'bg-success-bg/50')}>
                      <td className="px-4 py-2">
                        {row.m}
                        {row.m === r.bepMonth && <span className="ml-1.5 rounded bg-success px-1.5 py-0.5 text-[10px] font-bold text-white">BEP</span>}
                      </td>
                      <td className="px-4 py-2 text-right">{row.newR.toLocaleString('id-ID')}</td>
                      <td className="px-4 py-2 text-right">{row.active.toLocaleString('id-ID')}</td>
                      <td className="px-4 py-2 text-right">{rupiah(Math.round(row.revenue))}</td>
                      <td className="px-4 py-2 text-right text-muted">{rupiah(Math.round(row.promo))}</td>
                      <td className="px-4 py-2 text-right">{rupiah(Math.round(row.cost))}</td>
                      <td className={cn('px-4 py-2 text-right font-medium', row.profit < 0 ? 'text-danger' : 'text-success')}>{rupiah(Math.round(row.profit))}</td>
                      <td className={cn('px-4 py-2 text-right', row.cumProfit < 0 ? 'text-danger' : 'text-ink')}>{rupiah(Math.round(row.cumProfit))}</td>
                      <td className={cn('px-4 py-2 text-right', row.cash < 0 ? 'text-danger' : 'text-ink')}>{rupiah(Math.round(row.cash))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* ---------- Neraca ---------- */}
          <Card>
            <CardHeader icon={<Scale className="h-5 w-5" />} title={`Neraca akhir bulan ke-${HORIZON}`} description="Disusun dari proyeksi di atas." />
            <CardBody className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <BalanceSide
                  title="Aset"
                  rows={[
                    ['Kas & setara kas', r.cashBal],
                    ['Aset tak berwujud (platform, setelah amortisasi)', r.intangible],
                  ]}
                  total={r.assets}
                />
                <BalanceSide
                  title="Liabilitas & ekuitas"
                  rows={[
                    ['Utang usaha (tagihan mitra e-KYC & pembayaran)', r.payables],
                    ['Modal disetor', x.capital],
                    ['Laba (rugi) ditahan', r.retained],
                  ]}
                  total={r.liabEq}
                />
              </div>
              <div className={cn('flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold', balanced ? 'bg-success-bg text-success' : 'bg-danger-bg text-danger')}>
                {balanced ? <CheckCircle2 className="h-4 w-4" /> : <TriangleAlert className="h-4 w-4" />}
                {balanced ? `Seimbang: total aset = total liabilitas & ekuitas = ${rupiah(Math.round(r.assets))}` : 'Neraca tidak seimbang'}
              </div>
              {r.cashBal < 0 && <Alert tone="danger">Kas negatif: modal disetor tidak cukup menutup rugi awal. Tambah modal, turunkan biaya, atau naikkan volume sewa.</Alert>}
              <p className="flex items-start gap-2 text-xs text-muted">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                Dana escrow mahasiswa (sewa pertama & deposit) disimpan di rekening PJP mitra atas nama penyewa, sehingga tidak dicatat sebagai aset maupun kewajiban perusahaan.
              </p>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  )
}

function BalanceSide({ title, rows, total }: { title: string; rows: [string, number][]; total: number }) {
  return (
    <div className="overflow-hidden rounded-xl border border-line">
      <p className="border-b border-line bg-bg/60 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-muted">{title}</p>
      <dl className="divide-y divide-line text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3 px-4 py-2.5">
            <dt className="text-body">{k}</dt>
            <dd className={cn('shrink-0 tabular-nums', v < 0 ? 'text-danger' : 'text-ink')}>{rupiah(Math.round(v))}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-3 bg-bg/40 px-4 py-2.5 font-bold">
          <dt className="text-ink">Total</dt>
          <dd className="tabular-nums text-ink">{rupiah(Math.round(total))}</dd>
        </div>
      </dl>
    </div>
  )
}

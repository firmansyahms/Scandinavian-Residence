/**
 * Satu-satunya sumber angka biaya di prototype.
 * Ubah angka di sini, semua halaman (landing, pembayaran, kuitansi) ikut berubah.
 */
export const FEES = {
  /** Contoh harga sewa per bulan */
  sampleRent: 1_200_000,
  /** Contoh deposit (ditahan di escrow sampai pindah) */
  sampleDeposit: 1_200_000,
  /** Biaya perlindungan, sekali di awal, dibayar mahasiswa */
  protectionFee: 25_000,
  /** Biaya layanan per transaksi sewa bulanan, dibayar pemilik kos (dipotong dari dana yang diteruskan) */
  monthlyServiceFee: 3_000,
} as const

export interface FeeRow {
  name: string
  amount: number | null
  amountLabel?: string
  payer: string
  when: string
}

export const FEE_TABLE: FeeRow[] = [
  {
    name: 'Biaya perlindungan',
    amount: FEES.protectionFee,
    payer: 'Mahasiswa',
    when: 'Sekali, saat pembayaran awal ke escrow',
  },
  {
    name: 'Biaya layanan sewa bulanan',
    amount: FEES.monthlyServiceFee,
    payer: 'Pemilik kos',
    when: 'Setiap kali dana sewa diteruskan ke pemilik (dipotong otomatis)',
  },
  {
    name: 'Deposit',
    amount: null,
    amountLabel: 'Sesuai perjanjian',
    payer: 'Mahasiswa',
    when: 'Saat pembayaran awal; ditahan dan dikembalikan saat pindah',
  },
  {
    name: 'Biaya top-up, VA, atau QRIS',
    amount: 0,
    payer: '—',
    when: 'Gratis selama masa prototype',
  },
]

/** Potongan promo pada pembayaran awal. `amount` positif = besar potongan. */
export interface Discount {
  label: string
  amount: number
}

export function initialPaymentBreakdown(rent: number, deposit: number, discounts: Discount[] = []) {
  const items = [
    { label: 'Sewa bulan pertama', amount: rent },
    { label: 'Deposit (ditahan di escrow)', amount: deposit },
    { label: 'Biaya perlindungan', amount: FEES.protectionFee },
    ...discounts.map((d) => ({ label: d.label, amount: -d.amount })),
  ]
  const discount = discounts.reduce((s, d) => s + d.amount, 0)
  return { items, discount, total: items.reduce((s, i) => s + i.amount, 0) }
}

export function monthlyPaymentBreakdown(rent: number) {
  const items = [{ label: 'Sewa bulanan', amount: rent }]
  return { items, total: rent }
}

/** Nominal bersih yang diterima pemilik untuk satu kali penerusan sewa */
export function ownerNet(rent: number) {
  return rent - FEES.monthlyServiceFee
}

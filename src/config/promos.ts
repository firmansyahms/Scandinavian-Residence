/**
 * Promo (simulasi): flash sale per kamar dan voucher.
 * Ubah daftar di bawah untuk mengganti kamar flash sale atau voucher.
 * Potongan berlaku untuk pembayaran awal (sewa bulan pertama / biaya perlindungan)
 * dan ditanggung Scandinavian Residence: pemilik tetap menerima sewa penuh.
 */
import { FEES, type Discount } from './fees'

export interface FlashSaleItem {
  propertyId: string
  roomId: string
  /** Persentase diskon sewa bulan pertama */
  pct: number
}

/**
 * Periode flash sale (YYYY-MM-DD, inklusif). Ditampilkan apa adanya ke pengguna:
 * tanpa bar "terjual" atau hitung mundur berulang, agar tidak ada klaim urgensi yang menyesatkan.
 */
export const FLASH_SALE_PERIOD = { start: '2026-12-01', end: '2027-01-31' }

export const FLASH_SALE: FlashSaleItem[] = [
  { propertyId: 'p-cemara', roomId: 'c1', pct: 25 },
  { propertyId: 'p-cemara', roomId: 'c2', pct: 20 },
  { propertyId: 'p-teduh', roomId: 't1', pct: 15 },
  { propertyId: 'p-melati', roomId: 'k1', pct: 10 },
  { propertyId: 'p-melati', roomId: 'k3', pct: 10 },
]

/** Flash sale sedang berlaku pada tanggal ini. */
export function flashSaleActive(now = new Date()) {
  return now >= new Date(`${FLASH_SALE_PERIOD.start}T00:00:00`) && now <= new Date(`${FLASH_SALE_PERIOD.end}T23:59:59`)
}

/** Daftar kamar flash sale yang berlaku sekarang (kosong di luar periode). */
export function activeFlashSale(now = new Date()) {
  return flashSaleActive(now) ? FLASH_SALE : []
}

export type VoucherRule =
  | { kind: 'pct'; pct: number; max: number } // persen dari sewa bulan pertama, dengan batas maksimum
  | { kind: 'flat'; amount: number } // potongan nominal dari sewa bulan pertama
  | { kind: 'protection' } // biaya perlindungan jadi Rp0

export interface Voucher {
  code: string
  title: string
  value: string
  desc: string
  minSpend?: string
  validUntil: string
  /** Tanggal terakhir berlaku (YYYY-MM-DD, inklusif) */
  expires: string
  rule: VoucherRule
  minMonths?: number
  minRent?: number
  verifiedOnly?: boolean
  tone: 'fjord' | 'wood' | 'sage' | 'danger'
  /** false = dinonaktifkan Tim Perusahaan (tidak tampil & tidak bisa dipakai) */
  active?: boolean
  createdAt?: string
}

export type VoucherStatus = 'aktif' | 'nonaktif' | 'berakhir'

/** Status voucher saat ini. */
export function voucherStatus(v: Voucher, now = new Date()): VoucherStatus {
  if (v.active === false) return 'nonaktif'
  if (now > new Date(`${v.expires}T23:59:59`)) return 'berakhir'
  return 'aktif'
}

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
/** "2026-12-31" -> "31 Des 2026" */
export function shortDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return `${d} ${BULAN[m - 1]} ${y}`
}

/** Label nilai di tiket: "10%", "Rp50rb", "Rp25rb". */
export function voucherValueLabel(rule: VoucherRule, protectionFee: number) {
  const rb = (n: number) => (n >= 1_000_000 ? `Rp${(n / 1_000_000).toLocaleString('id-ID')}jt` : `Rp${Math.round(n / 1000)}rb`)
  if (rule.kind === 'pct') return `${rule.pct}%`
  if (rule.kind === 'flat') return rb(rule.amount)
  return rb(protectionFee)
}

export const VOUCHERS: Voucher[] = [
  { code: 'MABA2026', title: 'Mahasiswa Baru', value: '10%', desc: 'Diskon sewa bulan pertama, maks. Rp150.000', minSpend: 'Sewa min. 6 bulan', validUntil: '31 Des 2026', expires: '2026-12-31', rule: { kind: 'pct', pct: 10, max: 150_000 }, minMonths: 6, tone: 'fjord' },
  { code: 'GRATISPROTEKSI', title: 'Bebas Biaya Perlindungan', value: 'Rp25rb', desc: 'Biaya perlindungan escrow jadi Rp0', minSpend: 'Semua kos terverifikasi', validUntil: '15 Des 2026', expires: '2026-12-15', rule: { kind: 'protection' }, verifiedOnly: true, tone: 'sage' },
  { code: 'TEMANKOS', title: 'Ajak Teman', value: 'Rp50rb', desc: 'Potongan untuk kamu dan temanmu', minSpend: 'Sewa min. 3 bulan', validUntil: '31 Jan 2027', expires: '2027-01-31', rule: { kind: 'flat', amount: 50_000 }, minMonths: 3, tone: 'wood' },
  { code: 'AKHIRTAHUN', title: 'Promo Akhir Tahun', value: 'Rp100rb', desc: 'Potongan langsung sewa bulan pertama', minSpend: 'Sewa min. Rp1.000.000/bulan', validUntil: '31 Des 2026', expires: '2026-12-31', rule: { kind: 'flat', amount: 100_000 }, minRent: 1_000_000, tone: 'danger' },
  { code: 'SEMESTERBARU', title: 'Awal Semester', value: '15%', desc: 'Diskon sewa bulan pertama, maks. Rp200.000', minSpend: 'Sewa min. 6 bulan', validUntil: '28 Feb 2027', expires: '2027-02-28', rule: { kind: 'pct', pct: 15, max: 200_000 }, minMonths: 6, tone: 'wood' },
  { code: 'KOSPERTAMA', title: 'Kos Pertama', value: 'Rp75rb', desc: 'Potongan untuk sewa kos pertamamu lewat aplikasi', minSpend: 'Sewa min. Rp800.000/bulan · Kos terverifikasi', validUntil: '31 Jan 2027', expires: '2027-01-31', rule: { kind: 'flat', amount: 75_000 }, minRent: 800_000, verifiedOnly: true, tone: 'sage' },
]

/** Harga setelah diskon, dibulatkan ke ribuan terdekat. */
export function discounted(price: number, pct: number) {
  return Math.round((price * (1 - pct / 100)) / 1000) * 1000
}

/** Flash sale yang berlaku untuk kamar ini (jika ada dan periodenya masih berjalan). */
export function flashFor(propertyId?: string, roomId?: string) {
  if (!propertyId || !roomId || !flashSaleActive()) return undefined
  return FLASH_SALE.find((f) => f.propertyId === propertyId && f.roomId === roomId)
}

/** Potongan flash sale untuk sewa bulan pertama. */
export function flashDiscount(propertyId: string | undefined, roomId: string | undefined, rent: number): Discount | undefined {
  const f = flashFor(propertyId, roomId)
  if (!f || rent <= 0) return undefined
  return { label: `Flash sale −${f.pct}%`, amount: rent - discounted(rent, f.pct) }
}

export function findVoucher(code: string, list: Voucher[] = VOUCHERS) {
  const c = code.trim().toUpperCase()
  return list.find((v) => v.code === c)
}

export interface PromoContext {
  rent: number
  months: number
  /** Kos terverifikasi di aplikasi (bukan undangan pemilik di luar aplikasi) */
  verified: boolean
  propertyId?: string
  roomId?: string
  now?: Date
}

/** Alasan voucher tidak bisa dipakai, atau undefined jika memenuhi syarat. */
export function voucherError(v: Voucher, ctx: PromoContext): string | undefined {
  const today = ctx.now ?? new Date()
  if (v.active === false) return `Voucher ${v.code} sedang tidak aktif.`
  if (today > new Date(`${v.expires}T23:59:59`)) return `Voucher ${v.code} sudah berakhir (${v.validUntil}).`
  if (v.verifiedOnly && !ctx.verified) return `Voucher ${v.code} hanya untuk kos terverifikasi.`
  if (v.minMonths && ctx.months < v.minMonths) return `Voucher ${v.code} butuh lama sewa minimal ${v.minMonths} bulan.`
  if (v.minRent && ctx.rent < v.minRent) return `Voucher ${v.code} butuh harga sewa minimal Rp${v.minRent.toLocaleString('id-ID')}/bulan.`
  return undefined
}

/**
 * Semua potongan untuk pembayaran awal: flash sale (otomatis) + satu voucher.
 * Total potongan tidak pernah melebihi sewa bulan pertama + biaya perlindungan.
 */
/** `list` = daftar voucher yang dikelola Tim Perusahaan (state.vouchers). */
export function computeDiscounts(ctx: PromoContext, voucherCode?: string, list: Voucher[] = VOUCHERS): { discounts: Discount[]; voucherError?: string } {
  const discounts: Discount[] = []
  const flash = flashDiscount(ctx.propertyId, ctx.roomId, ctx.rent)
  if (flash) discounts.push(flash)
  const rentLeft = ctx.rent - (flash?.amount ?? 0)

  let error: string | undefined
  if (voucherCode) {
    const v = findVoucher(voucherCode, list)
    error = v ? voucherError(v, ctx) : `Kode voucher "${voucherCode}" tidak ditemukan.`
    if (v && !error) {
      const amount =
        v.rule.kind === 'protection' ? FEES.protectionFee
        : v.rule.kind === 'pct' ? Math.min(Math.round((rentLeft * v.rule.pct) / 100 / 1000) * 1000, v.rule.max)
        : Math.min(v.rule.amount, rentLeft)
      if (amount > 0) discounts.push({ label: `Voucher ${v.code}`, amount })
    }
  }
  return { discounts, voucherError: error }
}

/** Kunci lama: klaim voucher dulu disimpan per browser. Sekarang per akun (User.claimedVouchers). */
export const LEGACY_CLAIM_KEY = 'sr:voucher-claimed'

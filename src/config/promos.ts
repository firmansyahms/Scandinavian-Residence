/**
 * Promo halaman Cari Kos (simulasi). Ubah daftar di bawah untuk mengganti kamar flash sale atau voucher.
 * Catatan: potongan ini hanya untuk tampilan promosi, belum diterapkan pada perhitungan pembayaran demo.
 */

export interface FlashSaleItem {
  propertyId: string
  roomId: string
  /** Persentase diskon sewa bulan pertama */
  pct: number
  /** Persentase "terjual" untuk bar stok (kesan urgensi) */
  claimed: number
}

export const FLASH_SALE: FlashSaleItem[] = [
  { propertyId: 'p-cemara', roomId: 'c1', pct: 25, claimed: 86 },
  { propertyId: 'p-cemara', roomId: 'c2', pct: 20, claimed: 72 },
  { propertyId: 'p-teduh', roomId: 't1', pct: 15, claimed: 64 },
  { propertyId: 'p-melati', roomId: 'k1', pct: 10, claimed: 48 },
  { propertyId: 'p-melati', roomId: 'k3', pct: 10, claimed: 35 },
]

export interface Voucher {
  code: string
  title: string
  value: string
  desc: string
  minSpend?: string
  validUntil: string
  tone: 'fjord' | 'wood' | 'sage' | 'danger'
}

export const VOUCHERS: Voucher[] = [
  { code: 'MABA2026', title: 'Mahasiswa Baru', value: '10%', desc: 'Diskon sewa bulan pertama, maks. Rp150.000', minSpend: 'Sewa min. 6 bulan', validUntil: '31 Des 2026', tone: 'fjord' },
  { code: 'GRATISPROTEKSI', title: 'Bebas Biaya Perlindungan', value: 'Rp25rb', desc: 'Biaya perlindungan escrow jadi Rp0', minSpend: 'Semua kos terverifikasi', validUntil: '15 Des 2026', tone: 'sage' },
  { code: 'TEMANKOS', title: 'Ajak Teman', value: 'Rp50rb', desc: 'Potongan untuk kamu dan temanmu', minSpend: 'Teman wajib sewa min. 3 bulan', validUntil: '31 Jan 2027', tone: 'wood' },
  { code: 'AKHIRTAHUN', title: 'Promo Akhir Tahun', value: 'Rp100rb', desc: 'Potongan langsung sewa bulan pertama', minSpend: 'Sewa min. Rp1.000.000/bulan', validUntil: '31 Des 2026', tone: 'danger' },
]

/** Harga setelah diskon, dibulatkan ke ribuan terdekat. */
export function discounted(price: number, pct: number) {
  return Math.round((price * (1 - pct / 100)) / 1000) * 1000
}

/** Flash sale berakhir setiap tengah malam (waktu lokal), lalu berulang. */
export function flashSaleEnd(now = new Date()) {
  const end = new Date(now)
  end.setHours(24, 0, 0, 0)
  return end
}

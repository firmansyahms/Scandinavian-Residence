/**
 * Risiko & kepatuhan (APU-PPT, fraud, kredit, operasional, siber) — SIMULASI.
 * Peringatan dibuat otomatis dari data aplikasi + beberapa contoh kasus fiktif
 * supaya alur peninjauan bisa didemokan. Tidak ada data atau laporan sungguhan.
 */
import { SLA } from './app'
import { billStatus } from '@/store/derive'
import type { DemoState } from '@/store/types'

export type RiskCategory = 'apu' | 'fraud' | 'kredit' | 'operasional' | 'siber'
export type RiskSeverity = 'tinggi' | 'sedang' | 'rendah'
export type RiskStatus = 'terbuka' | 'aman' | 'dilaporkan' | 'ditindaklanjuti'

export const RISK_LABEL: Record<RiskCategory, string> = {
  apu: 'APU-PPT',
  fraud: 'Fraud',
  kredit: 'Kredit',
  operasional: 'Operasional',
  siber: 'Siber',
}

/** Ambang transaksi tunai/transfer yang ditinjau manual (simulasi). */
export const AML_THRESHOLD = 10_000_000
/** Pengajuan sewa dari satu akun dalam 24 jam yang dianggap tidak wajar. */
export const BURST_LIMIT = 3

export interface RiskAlert {
  id: string
  category: RiskCategory
  severity: RiskSeverity
  title: string
  detail: string
  subject: string
  at: string
  /** 'otomatis' = dari aturan atas data aplikasi; 'contoh' = kasus fiktif untuk demo */
  source: 'otomatis' | 'contoh'
  link?: string
}

export interface RiskReview {
  status: Exclude<RiskStatus, 'terbuka'>
  note?: string
  at: string
  by: string
}

const daysAgo = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString()

/** Contoh kasus fiktif (nama & data karangan) untuk mendemokan peninjauan. */
const SAMPLE_ALERTS: RiskAlert[] = [
  {
    id: 'contoh-dttot',
    category: 'apu',
    severity: 'tinggi',
    title: 'Nama mirip daftar terduga teroris (DTTOT) — perlu verifikasi',
    detail: 'Hasil screening e-KYC: kemiripan nama 87% dengan entri daftar pantau (simulasi). Transaksi ditahan sampai ditinjau.',
    subject: 'Pendaftar baru “A. Santoso” (fiktif)',
    at: daysAgo(0.3),
    source: 'contoh',
  },
  {
    id: 'contoh-nominal',
    category: 'apu',
    severity: 'sedang',
    title: `Pembayaran di atas ambang Rp${AML_THRESHOLD.toLocaleString('id-ID')}`,
    detail: 'Pembayaran sewa 12 bulan sekaligus Rp18.600.000 dari rekening atas nama pihak ketiga. Perlu uji tuntas lanjutan (EDD).',
    subject: 'Mahasiswa “R. Pratama” (fiktif)',
    at: daysAgo(1.2),
    source: 'contoh',
  },
  {
    id: 'contoh-perangkat',
    category: 'fraud',
    severity: 'sedang',
    title: 'Satu perangkat dipakai 4 akun dalam 24 jam',
    detail: 'Pola pembuatan akun beruntun dari perangkat yang sama, kemungkinan akun palsu untuk klaim voucher.',
    subject: 'Perangkat Android #A93F (fiktif)',
    at: daysAgo(2),
    source: 'contoh',
  },
  {
    id: 'contoh-foto',
    category: 'fraud',
    severity: 'sedang',
    title: 'Foto kamar sama dengan listing kos lain',
    detail: 'Pemilik baru mengunggah foto yang identik dengan kos terverifikasi di kota berbeda. Verifikasi lapangan diperlukan sebelum tayang.',
    subject: 'Calon pemilik “Kos Mawar Indah” (fiktif)',
    at: daysAgo(3.5),
    source: 'contoh',
  },
]

/** Semua peringatan: aturan otomatis atas data aplikasi + contoh kasus. */
export function riskAlerts(s: DemoState): RiskAlert[] {
  const out: RiskAlert[] = []
  const name = (id: string) => s.users.find((u) => u.id === id)?.name ?? 'Pengguna'

  for (const r of s.rentals) {
    // Kamar dilaporkan fiktif / tidak sesuai saat check-in
    if (r.status === 'dibatalkan_dana_kembali')
      out.push({
        id: `fiktif-${r.id}`,
        category: 'fraud',
        severity: 'tinggi',
        title: 'Kamar dilaporkan fiktif / tidak sesuai',
        detail: `${r.propertyName} · ${r.roomName}. Dana sudah dikembalikan ke mahasiswa. Tinjau status verifikasi pemilik.`,
        subject: `Pemilik: ${name(r.ownerId)}`,
        at: r.log[r.log.length - 1]?.at ?? r.createdAt,
        source: 'otomatis',
        link: `/app/sewa/${r.id}`,
      })
    // Klaim potongan deposit lebih dari separuh deposit
    if (r.claim && r.claim.amount > r.deposit * 0.5)
      out.push({
        id: `klaim-${r.id}`,
        category: 'fraud',
        severity: 'sedang',
        title: 'Klaim potongan deposit > 50%',
        detail: `Klaim Rp${r.claim.amount.toLocaleString('id-ID')} dari deposit Rp${r.deposit.toLocaleString('id-ID')} di ${r.propertyName}.`,
        subject: `Pemilik: ${name(r.ownerId)}`,
        at: r.claim.at,
        source: 'otomatis',
        link: `/app/sewa/${r.id}`,
      })
    // Tagihan terlambat (risiko kredit/pembayaran)
    const late = r.bills.filter((b) => billStatus(b) === 'terlambat')
    if (late.length)
      out.push({
        id: `telat-${r.id}-${late.length}`,
        category: 'kredit',
        severity: late.length > 1 ? 'tinggi' : 'sedang',
        title: `${late.length} tagihan sewa terlambat`,
        detail: `${r.propertyName} · ${r.roomName}. Pengingat dikirim sesuai kebijakan penagihan beretika.`,
        subject: `Mahasiswa: ${name(r.studentId)}`,
        at: late[0].dueDate,
        source: 'otomatis',
        link: `/app/sewa/${r.id}`,
      })
  }

  // Banyak pengajuan sewa dalam 24 jam dari satu akun
  const byStudent = new Map<string, string[]>()
  for (const r of s.rentals) byStudent.set(r.studentId, [...(byStudent.get(r.studentId) ?? []), r.createdAt])
  for (const [sid, times] of byStudent) {
    const sorted = times.map((t) => new Date(t).getTime()).sort((a, b) => a - b)
    for (let i = 0; i + BURST_LIMIT - 1 < sorted.length; i++) {
      if (sorted[i + BURST_LIMIT - 1] - sorted[i] <= 86_400_000) {
        out.push({
          id: `beruntun-${sid}`,
          category: 'fraud',
          severity: 'sedang',
          title: `${BURST_LIMIT}+ pengajuan sewa dalam 24 jam`,
          detail: 'Pola pengajuan beruntun dari satu akun. Pastikan bukan penyalahgunaan voucher atau akun bersama.',
          subject: `Mahasiswa: ${name(sid)}`,
          at: new Date(sorted[i + BURST_LIMIT - 1]).toISOString(),
          source: 'otomatis',
        })
        break
      }
    }
  }

  // Transaksi di atas ambang APU-PPT
  for (const t of s.transactions)
    if (t.amount >= AML_THRESHOLD)
      out.push({
        id: `nominal-${t.id}`,
        category: 'apu',
        severity: 'sedang',
        title: `Transaksi ≥ Rp${AML_THRESHOLD.toLocaleString('id-ID')}`,
        detail: `${t.fromName} → ${t.toName}, Rp${t.amount.toLocaleString('id-ID')}.`,
        subject: t.fromName,
        at: t.date,
        source: 'otomatis',
        link: `/app/kuitansi/${t.id}`,
      })

  // Identitas dipakai lebih dari satu akun (NIK / nomor HP)
  const seen = new Map<string, string[]>()
  for (const u of s.users) {
    if (u.deletedAt) continue
    for (const key of [u.nik && `nik:${u.nik}`, u.phone && `hp:${u.phone.replace(/\D/g, '')}`].filter(Boolean) as string[]) seen.set(key, [...(seen.get(key) ?? []), u.name])
  }
  for (const [key, names] of seen)
    if (names.length > 1)
      out.push({
        id: `identitas-${key}`,
        category: 'fraud',
        severity: 'tinggi',
        title: `${key.startsWith('nik') ? 'NIK' : 'Nomor HP'} yang sama dipakai ${names.length} akun`,
        detail: 'Kemungkinan akun ganda atau pemakaian identitas orang lain. Bekukan sementara sampai e-KYC ulang.',
        subject: names.join(', '),
        at: new Date().toISOString(),
        source: 'otomatis',
      })

  // Pengaduan melewati target waktu penyelesaian (risiko operasional)
  for (const c of s.complaints)
    if (c.status !== 'selesai' && Date.now() - new Date(c.createdAt).getTime() > SLA.complaintResolveDays * 86_400_000)
      out.push({
        id: `sla-${c.id}`,
        category: 'operasional',
        severity: 'sedang',
        title: `Pengaduan melewati target ${SLA.complaintResolveDays} hari`,
        detail: `Tiket ${c.ticket} · kategori ${c.category}`,
        subject: name(c.userId),
        at: c.createdAt,
        source: 'otomatis',
        link: `/app/pengaduan/${c.id}`,
      })

  return [...out, ...SAMPLE_ALERTS].sort((a, b) => b.at.localeCompare(a.at))
}

export function alertStatus(s: DemoState, id: string): RiskStatus {
  return s.riskReviews?.[id]?.status ?? 'terbuka'
}

export function openAlertCount(s: DemoState) {
  return riskAlerts(s).filter((a) => alertStatus(s, a.id) === 'terbuka').length
}

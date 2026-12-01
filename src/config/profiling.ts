/**
 * "Kenali kamu": profil konsumen setelah pendaftaran (opsional, bisa dilewati).
 * Mahasiswa: kriteria kos yang dicari. Pemilik kos: profil kos & penyewa yang dicari.
 * Ubah daftar di bawah untuk mengganti pertanyaan atau pilihannya.
 */
import type { Role } from '@/store/types'
import { placeById } from './locations'

export interface ProfileOption {
  key: string // 'A', 'B', ...
  label: string
  desc?: string
}

export interface ProfileQuestion {
  id: string
  title: string
  help?: string
  /** Boleh pilih lebih dari satu */
  multi?: boolean
  /** Pertanyaan khusus: pilih kampus dari daftar lokasi */
  kind?: 'campus'
  options: ProfileOption[]
}

const opts = (...labels: (string | [string, string])[]): ProfileOption[] =>
  labels.map((l, i) => ({ key: String.fromCharCode(65 + i), ...(Array.isArray(l) ? { label: l[0], desc: l[1] } : { label: l }) }))

export const STUDENT_QUESTIONS: ProfileQuestion[] = [
  { id: 'budget', title: 'Berapa budget sewa kamu per bulan?', options: opts('< Rp1 juta', 'Rp1–1,5 juta', 'Rp1,5–2 juta', '> Rp2 juta') },
  { id: 'tipe', title: 'Kos seperti apa yang kamu cari?', options: opts('Kos putra', 'Kos putri', 'Kos campur', ['Bebas', 'Yang penting nyaman']) },
  { id: 'kampus', title: 'Kamu kuliah di mana?', help: 'Kami pakai untuk menghitung jarak kos ke kampusmu.', kind: 'campus', options: [] },
  {
    id: 'jarak',
    title: 'Seberapa dekat kos dari kampus?',
    options: opts(['Bisa jalan kaki', '< 1 km'], ['Naik motor sebentar', '< 3 km'], ['Masih oke', '< 5 km'], ['Tidak masalah', 'Yang penting harga cocok']),
  },
  { id: 'fasilitas', title: 'Fasilitas apa yang wajib ada?', help: 'Boleh pilih lebih dari satu.', multi: true, options: opts('AC', 'Kamar mandi dalam', 'WiFi', 'Dapur bersama', 'Parkir motor', 'Laundry') },
  {
    id: 'suasana',
    title: 'Suasana kos yang kamu suka?',
    options: opts(['Tenang', 'Cocok untuk belajar'], ['Ramai', 'Banyak teman & kegiatan'], ['Bebas jam malam', 'Akses 24 jam'], ['Strategis', 'Dekat tempat makan & minimarket']),
  },
  { id: 'lama', title: 'Rencana sewa berapa lama?', options: opts('1–3 bulan', '6 bulan', '12 bulan atau lebih', 'Belum tahu') },
]

export const OWNER_QUESTIONS: ProfileQuestion[] = [
  { id: 'kamar', title: 'Berapa kamar yang kamu kelola?', options: opts('1–5 kamar', '6–15 kamar', '16–30 kamar', '> 30 kamar') },
  { id: 'tipe', title: 'Jenis kos milikmu?', options: opts('Kos putra', 'Kos putri', 'Kos campur', 'Pasutri / keluarga') },
  { id: 'harga', title: 'Kisaran harga kamar per bulan?', options: opts('< Rp1 juta', 'Rp1–1,5 juta', 'Rp1,5–2 juta', '> Rp2 juta') },
  { id: 'penyewa', title: 'Penyewa seperti apa yang kamu cari?', options: opts('Mahasiswa', 'Karyawan', 'Mahasiswa & karyawan', ['Siapa saja', 'Asal identitas terverifikasi']) },
  {
    id: 'kebutuhan',
    title: 'Apa yang paling kamu butuhkan dari kami?',
    help: 'Boleh pilih lebih dari satu.',
    multi: true,
    options: opts('Pembayaran tepat waktu', 'Kamar cepat terisi', 'Bukti kondisi kamar yang jelas', 'Penyewa terverifikasi'),
  },
]

export function questionsFor(role: Role): ProfileQuestion[] {
  if (role === 'mahasiswa') return STUDENT_QUESTIONS
  if (role === 'pemilik') return OWNER_QUESTIONS
  return []
}

/** Jawaban dalam bentuk teks: [{ pertanyaan, jawaban }] (hanya yang dijawab). */
export function describeAnswers(role: Role, answers: Record<string, string[]>) {
  return questionsFor(role)
    .filter((q) => (answers[q.id] ?? []).length > 0)
    .map((q) => ({
      question: q.title,
      answer: (answers[q.id] ?? [])
        .map((k) => (q.kind === 'campus' ? placeById(k)?.name ?? k : q.options.find((o) => o.key === k)?.label ?? k))
        .join(', '),
    }))
}

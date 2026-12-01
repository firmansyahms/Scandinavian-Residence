import type { Voucher } from '@/config/promos'
import type { RiskReview } from '@/config/risk'
export type Role = 'mahasiswa' | 'pemilik' | 'mediasi' | 'perusahaan'

export const ROLE_LABEL: Record<Role, string> = {
  mahasiswa: 'Mahasiswa',
  pemilik: 'Pemilik Kos',
  mediasi: 'Tim Mediasi',
  perusahaan: 'Tim Perusahaan',
}

export interface Consent {
  id: string
  label: string
  required: boolean
  granted: boolean
  at: string
  withdrawnAt?: string
}

export interface KycDocs {
  ktp?: string
  selfie?: string
  ktm?: string
  ownership?: string
  verifiedAt?: string
}

export interface LoginEntry {
  at: string
  device: string
  method: string
}

export interface User {
  id: string
  role: Role
  name: string
  email: string
  phone: string
  nik: string
  campus?: string
  pin?: string
  otpVerified: boolean
  consentDone: boolean
  kycDone: boolean
  pinDone: boolean
  consents: Consent[]
  kyc: KycDocs
  loginHistory: LoginEntry[]
  payoutAccount?: string
  dataRequests: DataRequest[]
  isDemo?: boolean
  /** Data pribadi sudah dihapus/dianonimkan oleh Tim Perusahaan */
  deletedAt?: string
  /** Terakhir online: dicatat saat akun ditinggalkan (keluar, ganti akun, ganti peran) */
  lastSeenAt?: string
  /** Profil konsumen "Kenali kamu" (opsional). answers: id pertanyaan -> kunci pilihan (A/B/...) atau id kampus */
  preferences?: { answers: Record<string, string[]>; savedAt: string; skipped?: boolean }
  /** Kode voucher yang sudah diklaim akun ini */
  claimedVouchers?: string[]
  /** Riwayat pencarian lokasi: id tempat -> berapa kali dipilih */
  placeHistory?: Record<string, number>
}

/** Permintaan hak subjek data (UU PDP). Permintaan hapus diproses Tim Perusahaan. */
export interface DataRequest {
  type: 'unduh' | 'hapus'
  at: string
  /** Teks status untuk pengguna */
  status: string
  /** Tidak ada = data lama, dianggap "menunggu" untuk permintaan hapus */
  state?: 'menunggu' | 'selesai' | 'ditolak'
  reason?: string
  decidedAt?: string
}

export interface Room {
  id: string
  name: string
  price: number
  deposit: number
  facilities: string[]
}

/** Jarak ke tempat penting (id dari katalog src/config/locations.ts). */
export interface NearPlace {
  id: string
  km: number
}

export interface Property {
  id: string
  name: string
  address: string
  city: string
  ownerId: string
  verified: boolean
  photo: string
  rooms: Room[]
  /** Lokasi untuk pencarian berdasarkan kampus / area / stasiun. */
  location?: { area: string; near: NearPlace[] }
}

export type CondStatus = 'baik' | 'catatan'

export interface ChecklistItem {
  /** Id lokal untuk key React saat item ditambah/dihapus di formulir */
  id?: string
  item: string
  status: CondStatus
  note: string
  photo?: string
}

export interface ConditionReport {
  items: ChecklistItem[]
  note: string
  submittedAt: string
  confirmedAt?: string
}

export type RentalStatus =
  | 'menunggu_persetujuan'
  | 'perlu_perubahan'
  | 'menunggu_pembayaran'
  | 'dana_ditahan'
  | 'checkin_menunggu_pemilik'
  | 'sewa_aktif'
  | 'checkout_diajukan'
  | 'klaim_diajukan'
  | 'keberatan'
  | 'selesai'
  | 'dibatalkan_dana_kembali'

export type FundState = 'belum' | 'ditahan' | 'diteruskan' | 'dikembalikan'

export interface Bill {
  id: string
  month: string // ISO date (awal periode)
  dueDate: string
  amount: number
  paidAt?: string
  txId?: string
  initial?: boolean
}

export interface LogEntry {
  at: string
  actor: string
  role: Role | 'sistem'
  action: string
}

export interface Claim {
  items: string[]
  amount: number
  photos: string[]
  reason: string
  at: string
}

export interface Mediation {
  openedAt: string
  deadline: string
  decidedAmount?: number
  reason?: string
  decidedAt?: string
  mediator?: string
}

export interface Rental {
  id: string
  code: string
  studentId: string
  ownerId: string
  propertyId?: string
  propertyName: string
  address: string
  roomName: string
  invitedOwner?: { name: string; phone: string }
  photo: string
  startDate: string
  months: number
  rent: number
  deposit: number
  /** Potongan promo pada pembayaran awal (flash sale / voucher) */
  discounts?: { label: string; amount: number }[]
  voucherCode?: string
  rules: string[]
  status: RentalStatus
  firstRent: FundState
  depositState: FundState
  changeRequest?: string
  checkin?: ConditionReport
  checkout?: ConditionReport & { date: string }
  claim?: Claim
  studentResponse?: { decision: 'setuju' | 'keberatan'; reason?: string; at: string }
  mediation?: Mediation
  refund?: { deposit: number; deduction: number; refunded: number; at: string; txId: string }
  cancelReason?: string
  bills: Bill[]
  log: LogEntry[]
  createdAt: string
}

export type TxType = 'pembayaran_awal' | 'sewa_bulanan' | 'penerusan_sewa' | 'pengembalian_deposit' | 'potongan_deposit' | 'pengembalian_dana'

export const TX_LABEL: Record<TxType, string> = {
  pembayaran_awal: 'Pembayaran awal ke escrow',
  sewa_bulanan: 'Sewa bulanan',
  penerusan_sewa: 'Penerusan sewa ke pemilik',
  pengembalian_deposit: 'Pengembalian deposit',
  potongan_deposit: 'Potongan deposit ke pemilik',
  pengembalian_dana: 'Pengembalian dana (pembatalan)',
}

export type FundPosition = 'escrow' | 'diteruskan' | 'dikembalikan'

export const POSITION_LABEL: Record<FundPosition, string> = {
  escrow: 'Di rekening escrow mitra',
  diteruskan: 'Diteruskan ke pemilik',
  dikembalikan: 'Dikembalikan ke mahasiswa',
}

export interface Transaction {
  id: string
  receiptNo: string
  rentalId: string
  type: TxType
  amount: number
  breakdown: { label: string; amount: number }[]
  position: FundPosition
  method?: string
  date: string
  fromName: string
  toName: string
  studentId: string
  ownerId: string
  note?: string
}

export type ComplaintStatus = 'diterima' | 'diproses' | 'selesai'

export interface Complaint {
  id: string
  ticket: string
  userId: string
  category: string
  description: string
  attachment?: string
  rentalId?: string
  status: ComplaintStatus
  createdAt: string
  targetAt: string
  messages: { from: 'pengguna' | 'petugas'; name: string; text: string; at: string }[]
}

export interface Notification {
  id: string
  userId: string
  text: string
  at: string
  read: boolean
  link?: string
}

export interface CsMessage {
  id: string
  from: 'pengguna' | 'cs'
  name: string
  text: string
  at: string
  /** Balasan otomatis dari asisten CS (bukan petugas). */
  auto?: boolean
}

/** Satu percakapan chat antara pengguna dan Customer Service. */
export interface CsChat {
  userId: string
  messages: CsMessage[]
  updatedAt: string
  unreadByUser: number
  unreadByCs: number
}

export interface DemoState {
  version: number
  users: User[]
  properties: Property[]
  rentals: Rental[]
  transactions: Transaction[]
  complaints: Complaint[]
  notifications: Notification[]
  /** Opsional agar data lama di localStorage tetap terbaca. */
  csChats?: CsChat[]
  /** Kode promo yang dikelola Tim Perusahaan */
  vouchers?: Voucher[]
  /** Kode voucher bawaan yang pernah dimasukkan ke data ini (agar voucher bawaan baru ikut muncul, tapi yang dihapus tidak kembali) */
  seededVouchers?: string[]
  /** Keputusan Tim Perusahaan atas peringatan risiko (id peringatan -> keputusan) */
  riskReviews?: Record<string, RiskReview>
  session: { userId: string | null; activeByRole: Record<Role, string | null>; pendingOtp?: boolean; /** Masuk dengan akun demo: boleh ganti peran */ demoMode?: boolean; /** Akun demo sedang "lihat sebagai pengguna": fitur demo disembunyikan */ viewAs?: boolean }
  counters: { tx: number; ticket: number; rental: number }
}

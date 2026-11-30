import type { Bill, DemoState, FundState, Rental, RentalStatus, User } from './types'

/** Langkah onboarding berikutnya yang belum selesai, atau null jika akun siap. */
export function nextOnboardingPath(u: User): string | null {
  if (!u.otpVerified) return '/masuk/otp'
  if (!u.consentDone) return '/masuk/persetujuan'
  if (!u.kycDone) return '/masuk/verifikasi'
  if (!u.pinDone) return '/masuk/pin'
  return null
}

export type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'wood'

export type BillStatus = 'lunas' | 'belum' | 'terlambat' | 'mendatang'

export function billStatus(b: Bill, ref = new Date()): BillStatus {
  if (b.paidAt) return 'lunas'
  if (new Date(b.dueDate) < ref) return 'terlambat'
  if (new Date(b.month) <= ref || b.initial) return 'belum'
  return 'mendatang'
}

export const BILL_META: Record<BillStatus, { label: string; tone: Tone }> = {
  lunas: { label: 'Lunas', tone: 'success' },
  belum: { label: 'Belum dibayar', tone: 'warning' },
  terlambat: { label: 'Terlambat', tone: 'danger' },
  mendatang: { label: 'Mendatang', tone: 'neutral' },
}

export const STATUS_META: Record<RentalStatus, { label: string; tone: Tone }> = {
  menunggu_persetujuan: { label: 'Menunggu persetujuan pemilik', tone: 'warning' },
  perlu_perubahan: { label: 'Pemilik minta perubahan', tone: 'warning' },
  menunggu_pembayaran: { label: 'Menunggu pembayaran', tone: 'warning' },
  dana_ditahan: { label: 'Dana ditahan di escrow', tone: 'info' },
  checkin_menunggu_pemilik: { label: 'Check-in menunggu konfirmasi pemilik', tone: 'info' },
  sewa_aktif: { label: 'Masa sewa aktif', tone: 'success' },
  checkout_diajukan: { label: 'Check-out diajukan', tone: 'info' },
  klaim_diajukan: { label: 'Klaim potongan diajukan', tone: 'warning' },
  keberatan: { label: 'Dalam mediasi', tone: 'danger' },
  selesai: { label: 'Selesai', tone: 'neutral' },
  dibatalkan_dana_kembali: { label: 'Dana dikembalikan ke mahasiswa', tone: 'danger' },
}

export const FUND_META: Record<FundState, { label: string; tone: Tone }> = {
  belum: { label: 'Belum dibayar', tone: 'neutral' },
  ditahan: { label: 'Ditahan di escrow', tone: 'info' },
  diteruskan: { label: 'Diteruskan ke pemilik', tone: 'success' },
  dikembalikan: { label: 'Dikembalikan ke mahasiswa', tone: 'wood' },
}

export const STEP_LABELS = [
  'Menunggu persetujuan pemilik',
  'Menunggu pembayaran',
  'Dana ditahan di escrow',
  'Check-in dikonfirmasi',
  'Sewa pertama diteruskan ke pemilik',
  'Masa sewa aktif (deposit tetap ditahan)',
  'Check-out diajukan',
  'Klaim potongan (jika ada)',
  'Disetujui atau Keberatan',
  'Keputusan mediasi',
  'Deposit dikembalikan',
  'Selesai',
]

export type StepState = 'done' | 'current' | 'upcoming' | 'skipped'

export interface Step {
  label: string
  state: StepState
  at?: string
  detail?: string
}

/** Index langkah yang sedang berjalan untuk tiap status */
const CURRENT_INDEX: Record<RentalStatus, number> = {
  menunggu_persetujuan: 0,
  perlu_perubahan: 0,
  menunggu_pembayaran: 1,
  dana_ditahan: 3,
  checkin_menunggu_pemilik: 3,
  sewa_aktif: 6, // langkah 0–5 selesai; 6 berikutnya
  checkout_diajukan: 7,
  klaim_diajukan: 8,
  keberatan: 9,
  selesai: 12,
  dibatalkan_dana_kembali: 3,
}

export function rentalSteps(r: Rental): Step[] {
  const cur = CURRENT_INDEX[r.status]
  const at = (needle: string) => r.log.find((l) => l.action.includes(needle))?.at
  const times: (string | undefined)[] = [
    r.createdAt,
    at('Menyetujui perjanjian'),
    at('ke rekening escrow'),
    r.checkin?.confirmedAt,
    r.checkin?.confirmedAt,
    r.checkin?.confirmedAt,
    r.checkout?.submittedAt,
    r.claim?.at,
    r.studentResponse?.at,
    r.mediation?.decidedAt,
    r.refund?.at,
    r.refund?.at,
  ]
  const steps: Step[] = STEP_LABELS.map((label, i) => {
    let state: StepState = i < cur ? 'done' : i === cur ? 'current' : 'upcoming'
    if (r.status === 'sewa_aktif' && i === 5) state = 'current'
    if (r.status === 'sewa_aktif' && i === 6) state = 'upcoming'
    return { label, state, at: state === 'done' || (state === 'current' && i === 5) ? times[i] : undefined }
  })
  // langkah opsional yang dilewati
  if (r.status === 'selesai' || r.status === 'klaim_diajukan' || r.status === 'keberatan') {
    if (!r.claim && r.status === 'selesai') {
      steps[7] = { ...steps[7], state: 'skipped', detail: 'Tidak ada klaim potongan' }
      steps[8] = { ...steps[8], state: 'skipped', detail: 'Tidak diperlukan' }
    }
    if (!r.mediation && r.status === 'selesai') steps[9] = { ...steps[9], state: 'skipped', detail: 'Tidak ada keberatan' }
  }
  if (r.claim) steps[7].detail = `Klaim ${r.claim.amount.toLocaleString('id-ID')} rupiah`
  if (r.studentResponse) steps[8].detail = r.studentResponse.decision === 'setuju' ? 'Mahasiswa menyetujui klaim' : 'Mahasiswa mengajukan keberatan'
  if (r.status === 'perlu_perubahan') steps[0].detail = 'Pemilik meminta perubahan'
  if (r.status === 'dana_ditahan') steps[3].detail = 'Menunggu mahasiswa mengisi checklist check-in'
  if (r.status === 'checkin_menunggu_pemilik') steps[3].detail = 'Menunggu konfirmasi pemilik'
  return steps
}

export function nextDueBill(r: Rental) {
  return r.bills.find((b) => !b.paidAt && billStatus(b) !== 'mendatang') ?? r.bills.find((b) => !b.paidAt)
}

export function isActiveRental(r: Rental) {
  return !['selesai', 'dibatalkan_dana_kembali'].includes(r.status)
}

export function endDate(r: Rental) {
  const d = new Date(r.startDate)
  d.setMonth(d.getMonth() + r.months)
  return d.toISOString()
}

/** Kamar sedang disewa atau sedang diajukan (sewa aktif yang belum selesai/dibatalkan). */
export function isRoomTaken(state: DemoState, propertyId: string, roomName: string, exceptRentalId?: string) {
  return state.rentals.some((r) => r.propertyId === propertyId && r.roomName === roomName && !['selesai', 'dibatalkan_dana_kembali'].includes(r.status) && r.id !== exceptRentalId)
}

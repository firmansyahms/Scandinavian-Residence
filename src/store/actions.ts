import type { Voucher } from '@/config/promos'
import { FEES, initialPaymentBreakdown, ownerNet } from '@/config/fees'
import { PARTNER_BANK, SLA, DEMO_ACCOUNT, DEMO_PIN } from '@/config/app'
import { rupiah } from '@/lib/format'
import { addDays, addMonths, uid } from '@/lib/utils'
import { PHOTOS } from '@/lib/images'
import { consentTemplate } from './seed'
import type { Bill, CsChat, Claim, ConditionReport, Consent, DemoState, LogEntry, Rental, Role, Transaction, User } from './types'

const now = () => new Date().toISOString()
const ESCROW = 'Rekening escrow PJP Mitra (Simulasi)'

export function getUser(s: DemoState, id: string | null | undefined) {
  return s.users.find((u) => u.id === id)
}
export function getRental(s: DemoState, id: string) {
  const r = s.rentals.find((x) => x.id === id)
  if (!r) throw new Error('Sewa tidak ditemukan')
  return r
}

function log(r: Rental, s: DemoState, actorId: string | 'sistem', action: string) {
  const u = actorId === 'sistem' ? undefined : getUser(s, actorId)
  const entry: LogEntry = { at: now(), actor: u?.name ?? 'Sistem', role: u?.role ?? 'sistem', action }
  r.log.push(entry)
}

export function notify(s: DemoState, userId: string, text: string, link?: string) {
  s.notifications.unshift({ id: uid('n'), userId, text, at: now(), read: false, link })
}

function newTx(s: DemoState, t: Omit<Transaction, 'id' | 'receiptNo' | 'date'> & { date?: string }) {
  s.counters.tx++
  const id = `tx-${s.counters.tx}`
  const date = t.date ?? now()
  s.transactions.push({ ...t, id, date, receiptNo: `SR-KW-${new Date(date).getFullYear()}-${String(s.counters.tx).padStart(6, '0')}` })
  return id
}

function ownerDest(s: DemoState, r: Rental) {
  const o = getUser(s, r.ownerId)
  return `${o?.name ?? 'Pemilik'} · ${o?.payoutAccount ?? `${PARTNER_BANK} ****1234`}`
}
function studentDest(s: DemoState, r: Rental) {
  return `${getUser(s, r.studentId)?.name ?? 'Mahasiswa'} · ${PARTNER_BANK} ****7788`
}

// ---------------- Akun & sesi ----------------

export function registerUser(s: DemoState, data: { role: Role; name: string; email: string; phone: string }) {
  const id = uid('u')
  const user: User = {
    id, role: data.role, name: data.name.trim(), email: data.email.trim(), phone: data.phone.trim(), nik: '',
    otpVerified: false, consentDone: false, kycDone: false, pinDone: false, consents: [], kyc: {}, loginHistory: [], dataRequests: [],
    payoutAccount: data.role === 'pemilik' ? `${PARTNER_BANK} ****1234` : undefined,
    campus: data.role === 'mahasiswa' ? 'Universitas Nusantara Raya (fiktif)' : undefined,
  }
  s.users.push(user)
  s.session.userId = id
  s.session.demoMode = false
  s.session.activeByRole[data.role] = id
  return id
}

export function loginAs(s: DemoState, userId: string) {
  const u = getUser(s, userId)
  if (!u) return
  s.session.userId = u.id
  s.session.activeByRole[u.role] = u.id
  s.session.pendingOtp = false
  u.loginHistory.unshift({ at: now(), device: browserLabel(), method: 'Demo cepat' })
}

/** Email/nomor HP akun demo (bisa ganti peran)? */
export function isDemoAccount(identifier: string) {
  const id = identifier.trim().toLowerCase()
  const digits = id.replace(/\D/g, '').replace(/^62/, '0')
  return id === DEMO_ACCOUNT.email || (digits.length >= 10 && digits === DEMO_ACCOUNT.phone)
}

/** Cari akun dari email atau nomor HP. */
export function findAccount(s: DemoState, identifier: string) {
  const id = identifier.trim().toLowerCase()
  const digits = id.replace(/\D/g, '').replace(/^62/, '0')
  // Akun tanpa email/HP (akun internal, akun yang dianonimkan) tidak bisa dipakai masuk.
  if (!id) return undefined
  return s.users.find(
    (u) => !u.deletedAt && ((!!u.email && u.email.toLowerCase() === id) || (digits.length >= 10 && !!u.phone && u.phone.replace(/\D/g, '').replace(/^62/, '0') === digits)),
  )
}

/** Mulai login akun yang sudah ada: wajib verifikasi OTP dulu. */
/** Catat "terakhir online" untuk akun yang sedang dipakai sebelum ditinggalkan. */
function markSeen(s: DemoState) {
  const cur = s.session.userId ? getUser(s, s.session.userId) : undefined
  if (cur) cur.lastSeenAt = now()
}

export function startLogin(s: DemoState, userId: string, demo = false) {
  markSeen(s)
  const u = getUser(s, userId)
  if (!u) return
  s.session.demoMode = demo
  s.session.viewAs = false
  // Akun demo: mulai dari akun contoh bawaan untuk tiap peran.
  if (demo) s.session.activeByRole = { ...DEMO_ACCOUNT.usersByRole }
  s.session.userId = u.id
  s.session.activeByRole[u.role] = u.id
  s.session.pendingOtp = u.otpVerified
}

/** Akun yang sudah selesai onboarding (OTP, persetujuan, e-KYC, PIN) dan bisa langsung dipakai. */
export function isReadyAccount(u: User) {
  return u.otpVerified && u.consentDone && u.kycDone && u.pinDone
}

/** Akun yang bisa dipilih saat ganti akun dengan peran tertentu (akun demo saja). */
export function switchableAccounts(s: DemoState, role: Role) {
  return s.users.filter((u) => u.role === role && isReadyAccount(u) && !u.deletedAt)
}

/** Ganti peran: hanya untuk akun demo. Memakai akun terakhir yang dipilih untuk peran itu. */
export function switchRole(s: DemoState, role: Role) {
  if (!demoTools(s)) return
  markSeen(s)
  const last = getUser(s, s.session.activeByRole[role] ?? '')
  const id = last && last.role === role && isReadyAccount(last) ? last.id : DEMO_ACCOUNT.usersByRole[role]
  if (getUser(s, id)) s.session.userId = id
}

/** Ganti ke akun lain dengan peran yang sama (akun demo saja). */
export function switchAccount(s: DemoState, userId: string) {
  if (!demoTools(s)) return
  const u = getUser(s, userId)
  if (!u || !isReadyAccount(u)) return
  markSeen(s)
  s.session.userId = u.id
  s.session.activeByRole[u.role] = u.id
}

/**
 * Akun demo: buat akun baru dengan peran tertentu yang langsung siap dipakai
 * (OTP, persetujuan, e-KYC, PIN dianggap selesai; PIN = PIN demo), lalu pindah ke akun itu.
 */
export function createDemoAccount(s: DemoState, data: { role: Exclude<Role, 'perusahaan'>; name: string; email: string; phone: string }) {
  if (!s.session.demoMode) return
  const at = now()
  const id = uid('u')
  const user: User = {
    id, role: data.role, name: data.name.trim(), email: data.email.trim().toLowerCase(), phone: data.phone.replace(/[\s-]/g, ''),
    nik: Array.from({ length: 16 }, (_, i) => (i === 0 ? 3 : Math.floor(Math.random() * 10))).join(''),
    pin: DEMO_PIN, otpVerified: true, consentDone: true, kycDone: true, pinDone: true,
    consents: consentTemplate(data.role, at), kyc: { verifiedAt: at }, loginHistory: [], dataRequests: [], isDemo: true,
    campus: data.role === 'mahasiswa' ? 'Universitas Nusantara Raya (fiktif)' : undefined,
    payoutAccount: data.role === 'pemilik' ? `${PARTNER_BANK} ****${String(Math.floor(1000 + Math.random() * 9000))}` : undefined,
  }
  s.users.push(user)
  switchAccount(s, id)
  return id
}

/** Akun demo: tampilkan aplikasi persis seperti pengguna asli (sembunyikan fitur demo), atau kembali. */
export function setViewAs(s: DemoState, on: boolean) {
  if (!s.session.demoMode) return
  s.session.viewAs = on
}

/** Fitur khusus demo (ganti peran/akun, skenario, reset) tampil? */
export function demoTools(s: DemoState) {
  return !!s.session.demoMode && !s.session.viewAs
}

export function logout(s: DemoState) {
  markSeen(s)
  s.session.userId = null
  s.session.demoMode = false
  s.session.viewAs = false
  s.session.pendingOtp = false
}

function browserLabel() {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''
  const b = /Edg/.test(ua) ? 'Edge' : /Chrome/.test(ua) ? 'Chrome' : /Firefox/.test(ua) ? 'Firefox' : /Safari/.test(ua) ? 'Safari' : 'Browser'
  const os = /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Windows/.test(ua) ? 'Windows' : /Mac/.test(ua) ? 'macOS' : 'Perangkat'
  return `${b} · ${os}`
}

export function verifyOtp(s: DemoState, userId: string) {
  const u = getUser(s, userId)!
  u.otpVerified = true
  s.session.pendingOtp = false
  u.loginHistory.unshift({ at: now(), device: browserLabel(), method: 'OTP' })
}

export function saveConsents(s: DemoState, userId: string, optional: Record<string, boolean>) {
  const u = getUser(s, userId)!
  const at = now()
  u.consents = consentTemplate(u.role, at).map((c) => (c.required ? c : { ...c, granted: !!optional[c.id] }))
  u.consentDone = true
}

export function saveKyc(s: DemoState, userId: string, docs: User['kyc'], nik: string) {
  const u = getUser(s, userId)!
  u.kyc = { ...docs, verifiedAt: now() }
  u.nik = nik
  u.kycDone = true
}

export function savePin(s: DemoState, userId: string, pin: string) {
  const u = getUser(s, userId)!
  u.pin = pin
  u.pinDone = true
}

// ---------------- Risiko & kepatuhan (Tim Perusahaan) ----------------

/** Tinjau peringatan risiko: aman (false positive), dilaporkan (LTKM ke PPATK, simulasi), atau ditindaklanjuti. */
export function reviewRiskAlert(s: DemoState, staffId: string, alertId: string, status: 'aman' | 'dilaporkan' | 'ditindaklanjuti', note?: string) {
  if (getUser(s, staffId)?.role !== 'perusahaan') return
  s.riskReviews = { ...(s.riskReviews ?? {}), [alertId]: { status, note: note?.trim() || undefined, at: now(), by: staffId } }
}

/** Buka kembali peringatan yang sudah ditinjau. */
export function reopenRiskAlert(s: DemoState, staffId: string, alertId: string) {
  if (getUser(s, staffId)?.role !== 'perusahaan' || !s.riskReviews) return
  const next = { ...s.riskReviews }
  delete next[alertId]
  s.riskReviews = next
}

// ---------------- Promo (Tim Perusahaan) ----------------

function isCompany(s: DemoState, staffId: string) {
  return getUser(s, staffId)?.role === 'perusahaan'
}

/** Tambah kode promo baru. Mahasiswa mendapat notifikasi. */
export function addVoucher(s: DemoState, staffId: string, v: Voucher) {
  if (!isCompany(s, staffId)) return
  const list = s.vouchers ?? []
  if (list.some((x) => x.code === v.code)) return
  s.vouchers = [{ ...v, active: true, createdAt: now() }, ...list]
  for (const u of s.users.filter((x) => x.role === 'mahasiswa' && !x.deletedAt)) notify(s, u.id, `Promo baru: ${v.title}. Pakai kode ${v.code}.`, '/kos')
}

export function setVoucherActive(s: DemoState, staffId: string, code: string, active: boolean) {
  if (!isCompany(s, staffId)) return
  const v = s.vouchers?.find((x) => x.code === code)
  if (v) v.active = active
}

export function deleteVoucher(s: DemoState, staffId: string, code: string) {
  if (!isCompany(s, staffId)) return
  s.vouchers = (s.vouchers ?? []).filter((x) => x.code !== code)
}

/** Klaim voucher untuk akun ini (disimpan per akun, bukan per browser). */
export function claimVoucher(s: DemoState, userId: string, code: string) {
  const u = getUser(s, userId)
  if (!u) return
  const list = u.claimedVouchers ?? []
  if (!list.includes(code)) u.claimedVouchers = [...list, code]
}

/** Catat lokasi yang dipilih saat mencari kos (untuk urutan "sering dicari"). */
export function recordPlaceSearch(s: DemoState, userId: string, placeId: string) {
  const u = getUser(s, userId)
  if (!u) return
  u.placeHistory = { ...(u.placeHistory ?? {}), [placeId]: (u.placeHistory?.[placeId] ?? 0) + 1 }
}

/** Simpan jawaban "Kenali kamu". null = dilewati. */
export function savePreferences(s: DemoState, userId: string, answers: Record<string, string[]> | null) {
  const u = getUser(s, userId)
  if (!u) return
  u.preferences = answers
    ? { answers: Object.fromEntries(Object.entries(answers).filter(([, v]) => v.length > 0)), savedAt: now() }
    : { answers: u.preferences?.answers ?? {}, savedAt: now(), skipped: true }
}

export function setConsent(s: DemoState, userId: string, consentId: string, granted: boolean) {
  const u = getUser(s, userId)!
  u.consents = u.consents.map((c: Consent) =>
    c.id === consentId ? { ...c, granted, at: granted ? now() : c.at, withdrawnAt: granted ? undefined : now() } : c,
  )
}

export function requestData(s: DemoState, userId: string, type: 'unduh' | 'hapus') {
  const u = getUser(s, userId)!
  u.dataRequests.unshift(
    type === 'unduh'
      ? { type, at: now(), status: 'Siap diunduh', state: 'selesai' }
      : { type, at: now(), status: 'Diajukan · menunggu Tim Perusahaan (maks. 3×24 jam, simulasi)', state: 'menunggu' },
  )
  if (type === 'hapus') {
    for (const staff of s.users.filter((x) => x.role === 'perusahaan')) notify(s, staff.id, `Permintaan hapus data dari ${u.name}.`, '/app/permintaan-data')
  }
}

export interface DataRequestRef {
  userId: string
  at: string
}

/** Permintaan hapus data yang belum diproses (untuk Tim Perusahaan). */
export function pendingDataRequests(s: DemoState) {
  return s.users
    .flatMap((user) => user.dataRequests.map((req) => ({ user, req })))
    .filter(({ req }) => req.type === 'hapus' && (req.state ?? 'menunggu') === 'menunggu')
    .sort((a, b) => b.req.at.localeCompare(a.req.at))
}

/**
 * Tim Perusahaan memproses permintaan hapus data.
 * Setujui = identitas dianonimkan (catatan transaksi & perjanjian tetap ada tanpa identitas).
 */
export function decideDataRequest(s: DemoState, staffId: string, ref: DataRequestRef, decision: 'setujui' | 'tolak', reason = '') {
  const staff = getUser(s, staffId)
  if (staff?.role !== 'perusahaan') return
  const u = getUser(s, ref.userId)
  const req = u?.dataRequests.find((d) => d.at === ref.at && d.type === 'hapus')
  if (!u || !req || (req.state ?? 'menunggu') !== 'menunggu') return
  req.decidedAt = now()
  if (decision === 'tolak') {
    req.state = 'ditolak'
    req.reason = reason
    req.status = `Ditolak: ${reason}`
    notify(s, u.id, `Permintaan hapus data ditolak: ${reason}`, '/app/profil')
    return
  }
  req.state = 'selesai'
  req.status = 'Selesai · data pribadi dihapus dan dianonimkan'
  notify(s, u.id, 'Permintaan hapus data disetujui. Data pribadimu sudah dihapus.', '/app/profil')
  u.name = 'Pengguna dihapus'
  u.email = ''
  u.phone = ''
  u.nik = ''
  u.campus = undefined
  u.kyc = {}
  u.loginHistory = []
  u.consents = u.consents.map((c) => ({ ...c, granted: false }))
  u.deletedAt = now()
}

// ---------------- Perjanjian ----------------

export interface RentalDraft {
  ownerId: string
  propertyId?: string
  propertyName: string
  address: string
  roomName: string
  invitedOwner?: { name: string; phone: string }
  startDate: string
  months: number
  rent: number
  deposit: number
  discounts?: { label: string; amount: number }[]
  voucherCode?: string
  rules: string[]
}

function buildBills(start: string, months: number, rent: number, rid: string): Bill[] {
  return Array.from({ length: months }, (_, i) => ({
    id: `b-${rid}-${i}`,
    month: addMonths(start, i).toISOString(),
    dueDate: addDays(addMonths(start, i), i === 0 ? -1 : 7).toISOString(),
    amount: rent,
    initial: i === 0,
  }))
}

export function createRental(s: DemoState, studentId: string, d: RentalDraft) {
  s.counters.rental++
  const id = uid('r')
  const prop = s.properties.find((p) => p.id === d.propertyId)
  const r: Rental = {
    id, code: `SR-${new Date().getFullYear()}-${String(s.counters.rental).padStart(4, '0')}`,
    studentId, ownerId: d.ownerId, propertyId: d.propertyId, propertyName: d.propertyName, address: d.address, roomName: d.roomName,
    invitedOwner: d.invitedOwner, photo: prop?.photo ?? PHOTOS.room5, startDate: d.startDate, months: d.months, rent: d.rent, deposit: d.deposit,
    discounts: d.discounts, voucherCode: d.voucherCode, rules: d.rules, status: 'menunggu_persetujuan', firstRent: 'belum', depositState: 'belum', bills: buildBills(d.startDate, d.months, d.rent, id),
    log: [], createdAt: now(),
  }
  s.rentals.unshift(r)
  log(r, s, studentId, `Mengajukan perjanjian sewa ${d.roomName} di ${d.propertyName}.`)
  if (d.invitedOwner) log(r, s, 'sistem', `Undangan dikirim ke ${d.invitedOwner.name} (${d.invitedOwner.phone}) via SMS/WhatsApp (simulasi).`)
  notify(s, d.ownerId, `Permintaan sewa baru dari ${getUser(s, studentId)?.name} untuk ${d.roomName}.`, `/app/sewa/${id}`)
  return id
}

export function updateRentalTerms(s: DemoState, rid: string, userId: string, d: Partial<RentalDraft>) {
  const r = getRental(s, rid)
  Object.assign(r, d)
  r.bills = buildBills(r.startDate, r.months, r.rent, r.id)
  r.status = 'menunggu_persetujuan'
  r.changeRequest = undefined
  log(r, s, userId, 'Memperbarui perjanjian dan mengirim ulang ke pemilik.')
  notify(s, r.ownerId, `Perjanjian ${r.roomName} sudah diperbarui oleh mahasiswa.`, `/app/sewa/${rid}`)
}

export function approveRental(s: DemoState, rid: string, ownerId: string) {
  const r = getRental(s, rid)
  r.status = 'menunggu_pembayaran'
  log(r, s, ownerId, 'Menyetujui perjanjian sewa.')
  notify(s, r.studentId, `Perjanjian ${r.roomName} disetujui. Silakan bayar ke rekening escrow.`, `/app/sewa/${rid}/bayar`)
}

export function requestChange(s: DemoState, rid: string, ownerId: string, note: string) {
  const r = getRental(s, rid)
  r.status = 'perlu_perubahan'
  r.changeRequest = note
  log(r, s, ownerId, `Meminta perubahan perjanjian: "${note}"`)
  notify(s, r.studentId, `Pemilik meminta perubahan perjanjian ${r.roomName}.`, `/app/sewa/${rid}`)
}

// ---------------- Pembayaran ----------------

export function payInitial(s: DemoState, rid: string, method: string) {
  const r = getRental(s, rid)
  const b = initialPaymentBreakdown(r.rent, r.deposit, r.discounts)
  const txId = newTx(s, {
    rentalId: rid, type: 'pembayaran_awal', amount: b.total, breakdown: b.items, position: 'escrow', method,
    fromName: getUser(s, r.studentId)?.name ?? 'Mahasiswa', toName: ESCROW, studentId: r.studentId, ownerId: r.ownerId,
  })
  r.bills[0].paidAt = now()
  r.bills[0].txId = txId
  r.status = 'dana_ditahan'
  r.firstRent = 'ditahan'
  r.depositState = 'ditahan'
  log(r, s, r.studentId, `Membayar ${rupiah(b.total)} ke rekening escrow (${method}).`)
  log(r, s, 'sistem', 'Dana ditahan di rekening escrow PJP Mitra (Simulasi). Belum diteruskan ke pemilik.')
  notify(s, r.ownerId, `Pembayaran awal ${r.roomName} sudah masuk escrow. Dana diteruskan setelah check-in dikonfirmasi.`, `/app/sewa/${rid}`)
  return txId
}

export function payBill(s: DemoState, rid: string, billId: string, method: string) {
  const r = getRental(s, rid)
  const bill = r.bills.find((b) => b.id === billId)!
  const idx = r.bills.indexOf(bill)
  const txId = newTx(s, {
    rentalId: rid, type: 'sewa_bulanan', amount: bill.amount, breakdown: [{ label: 'Sewa bulanan', amount: bill.amount }], position: 'diteruskan', method,
    fromName: getUser(s, r.studentId)?.name ?? 'Mahasiswa', toName: ownerDest(s, r), studentId: r.studentId, ownerId: r.ownerId,
    note: `Pemilik menerima ${rupiah(ownerNet(bill.amount))} setelah biaya layanan ${rupiah(FEES.monthlyServiceFee)}.`,
  })
  bill.paidAt = now()
  bill.txId = txId
  log(r, s, r.studentId, `Membayar sewa bulan ke-${idx + 1} (${method}).`)
  notify(s, r.ownerId, `Sewa bulan ke-${idx + 1} ${r.roomName} dibayar. ${rupiah(ownerNet(bill.amount))} diteruskan ke rekeningmu.`, `/app/sewa/${rid}`)
  return txId
}

// ---------------- Check-in ----------------

export function submitCheckin(s: DemoState, rid: string, report: Omit<ConditionReport, 'submittedAt'>) {
  const r = getRental(s, rid)
  r.checkin = { ...report, submittedAt: now() }
  r.status = 'checkin_menunggu_pemilik'
  log(r, s, r.studentId, 'Mengisi checklist kondisi kamar saat check-in.')
  notify(s, r.ownerId, `${getUser(s, r.studentId)?.name} sudah check-in di ${r.roomName}. Konfirmasi checklist kondisi kamar.`, `/app/sewa/${rid}`)
}

export function confirmCheckin(s: DemoState, rid: string, ownerId: string) {
  const r = getRental(s, rid)
  r.checkin!.confirmedAt = now()
  r.status = 'sewa_aktif'
  r.firstRent = 'diteruskan'
  log(r, s, ownerId, 'Mengonfirmasi checklist check-in.')
  newTx(s, {
    rentalId: rid, type: 'penerusan_sewa', amount: ownerNet(r.rent),
    breakdown: [{ label: 'Sewa bulan pertama', amount: r.rent }, { label: 'Biaya layanan (dibayar pemilik)', amount: -FEES.monthlyServiceFee }],
    position: 'diteruskan', fromName: ESCROW, toName: ownerDest(s, r), studentId: r.studentId, ownerId: r.ownerId,
  })
  const init = s.transactions.find((t) => t.rentalId === rid && t.type === 'pembayaran_awal')
  if (init) init.note = 'Sewa pertama sudah diteruskan ke pemilik. Deposit masih ditahan di escrow.'
  log(r, s, 'sistem', 'Sewa bulan pertama diteruskan ke pemilik. Deposit tetap ditahan.')
  notify(s, r.studentId, `Check-in dikonfirmasi. Sewa pertama diteruskan ke pemilik; deposit ${rupiah(r.deposit)} tetap ditahan di escrow.`, `/app/sewa/${rid}`)
}

export function reportMismatch(s: DemoState, rid: string, reason: string) {
  const r = getRental(s, rid)
  const init = s.transactions.find((t) => t.rentalId === rid && t.type === 'pembayaran_awal')
  const total = init?.amount ?? initialPaymentBreakdown(r.rent, r.deposit, r.discounts).total
  r.status = 'dibatalkan_dana_kembali'
  r.firstRent = 'dikembalikan'
  r.depositState = 'dikembalikan'
  r.cancelReason = reason
  newTx(s, {
    rentalId: rid, type: 'pengembalian_dana', amount: total, breakdown: init?.breakdown ?? [], position: 'dikembalikan',
    fromName: ESCROW, toName: studentDest(s, r), studentId: r.studentId, ownerId: r.ownerId, note: 'Pengembalian penuh karena kamar dilaporkan tidak sesuai.',
  })
  if (init) init.note = 'Seluruh dana sudah dikembalikan ke mahasiswa.'
  log(r, s, r.studentId, `Melaporkan kamar tidak sesuai: "${reason}"`)
  log(r, s, 'sistem', `Dana ${rupiah(total)} dikembalikan ke mahasiswa. Tidak ada dana yang diteruskan ke pemilik.`)
  notify(s, r.ownerId, `Mahasiswa melaporkan ${r.roomName} tidak sesuai. Dana dikembalikan ke mahasiswa.`, `/app/sewa/${rid}`)
  notify(s, r.studentId, `Dana ${rupiah(total)} dikembalikan ke rekeningmu.`, `/app/riwayat`)
}

// ---------------- Check-out & deposit ----------------

export function submitCheckout(s: DemoState, rid: string, date: string, report: Omit<ConditionReport, 'submittedAt'>) {
  const r = getRental(s, rid)
  r.checkout = { ...report, date, submittedAt: now() }
  r.status = 'checkout_diajukan'
  log(r, s, r.studentId, `Mengajukan check-out (tanggal keluar ${new Date(date).toLocaleDateString('id-ID')}) dan checklist kondisi keluar.`)
  notify(s, r.ownerId, `${getUser(s, r.studentId)?.name} mengajukan check-out ${r.roomName}. Tinjau kondisi kamar.`, `/app/sewa/${rid}`)
}

function refundDeposit(s: DemoState, r: Rental, deduction: number, reasonNote: string) {
  if (deduction > 0) {
    newTx(s, {
      rentalId: r.id, type: 'potongan_deposit', amount: deduction, breakdown: [{ label: `Potongan deposit (${reasonNote})`, amount: deduction }],
      position: 'diteruskan', fromName: ESCROW, toName: ownerDest(s, r), studentId: r.studentId, ownerId: r.ownerId,
    })
  }
  const refunded = r.deposit - deduction
  const txId = newTx(s, {
    rentalId: r.id, type: 'pengembalian_deposit', amount: refunded,
    breakdown: [{ label: 'Deposit awal', amount: r.deposit }, { label: 'Potongan disetujui', amount: -deduction }],
    position: 'dikembalikan', fromName: ESCROW, toName: studentDest(s, r), studentId: r.studentId, ownerId: r.ownerId,
  })
  r.refund = { deposit: r.deposit, deduction, refunded, at: now(), txId }
  r.depositState = 'dikembalikan'
  r.status = 'selesai'
  log(r, s, 'sistem', `Deposit ${rupiah(refunded)} dikembalikan ke mahasiswa${deduction > 0 ? ` (potongan ${rupiah(deduction)})` : ''}. Sewa selesai.`)
  notify(s, r.studentId, `Deposit ${rupiah(refunded)} sudah dikembalikan ke rekeningmu.`, `/app/kuitansi/${txId}`)
  notify(s, r.ownerId, `Sewa ${r.roomName} selesai. ${deduction > 0 ? `Potongan ${rupiah(deduction)} diteruskan ke rekeningmu.` : 'Deposit dikembalikan penuh.'}`, `/app/sewa/${r.id}`)
}

export function ownerNoClaim(s: DemoState, rid: string, ownerId: string) {
  const r = getRental(s, rid)
  log(r, s, ownerId, 'Menyatakan tidak ada potongan deposit.')
  refundDeposit(s, r, 0, '')
}

export function submitClaim(s: DemoState, rid: string, ownerId: string, claim: Omit<Claim, 'at'>) {
  const r = getRental(s, rid)
  if (claim.amount > r.deposit) throw new Error('Potongan melebihi deposit')
  r.claim = { ...claim, at: now() }
  r.status = 'klaim_diajukan'
  log(r, s, ownerId, `Mengajukan klaim potongan ${rupiah(claim.amount)} (${claim.items.join(', ')}).`)
  notify(s, r.studentId, `Pemilik mengajukan potongan deposit ${rupiah(claim.amount)}. Setujui atau ajukan keberatan.`, `/app/sewa/${rid}`)
}

export function acceptClaim(s: DemoState, rid: string) {
  const r = getRental(s, rid)
  r.studentResponse = { decision: 'setuju', at: now() }
  log(r, s, r.studentId, 'Menyetujui klaim potongan deposit.')
  refundDeposit(s, r, r.claim!.amount, r.claim!.items.join(', '))
}

export function objectClaim(s: DemoState, rid: string, reason: string) {
  const r = getRental(s, rid)
  r.studentResponse = { decision: 'keberatan', reason, at: now() }
  r.status = 'keberatan'
  r.mediation = { openedAt: now(), deadline: addDays(new Date(), SLA.mediationDays).toISOString() }
  log(r, s, r.studentId, `Mengajukan keberatan: "${reason}"`)
  log(r, s, 'sistem', `Kasus diteruskan ke Tim Mediasi. Target keputusan: ${SLA.mediationDays} hari (simulasi).`)
  for (const m of s.users.filter((u) => u.role === 'mediasi')) notify(s, m.id, `Kasus sengketa baru: ${r.roomName}, ${r.propertyName}.`, `/app/sengketa/${rid}`)
  notify(s, r.ownerId, `Mahasiswa mengajukan keberatan atas klaim potongan ${r.roomName}. Kasus masuk mediasi.`, `/app/sewa/${rid}`)
}

export function decideMediation(s: DemoState, rid: string, mediatorId: string, amount: number, reason: string) {
  const r = getRental(s, rid)
  r.mediation = { ...r.mediation!, decidedAmount: amount, reason, decidedAt: now(), mediator: getUser(s, mediatorId)?.name }
  log(r, s, mediatorId, `Memutuskan potongan ${rupiah(amount)}. Alasan: "${reason}"`)
  refundDeposit(s, r, amount, 'keputusan mediasi')
}

// ---------------- Pengaduan ----------------

export function createComplaint(s: DemoState, userId: string, d: { category: string; description: string; attachment?: string; rentalId?: string }) {
  s.counters.ticket++
  const id = uid('cp')
  const u = getUser(s, userId)!
  s.complaints.unshift({
    id, ticket: `SR-ADU-${new Date().getFullYear()}-${String(s.counters.ticket).padStart(4, '0')}`, userId, ...d, status: 'diterima', createdAt: now(),
    targetAt: addDays(new Date(), 1).toISOString(),
    messages: [
      { from: 'pengguna', name: u.name, text: d.description, at: now() },
      { from: 'petugas', name: 'Sistem', text: `Pengaduan diterima. Petugas akan merespons maks. ${SLA.complaintResponseHours} jam (simulasi).`, at: now() },
    ],
  })
  return id
}

export function addComplaintMessage(s: DemoState, cid: string, userId: string, text: string) {
  const c = s.complaints.find((x) => x.id === cid)!
  c.messages.push({ from: 'pengguna', name: getUser(s, userId)?.name ?? 'Pengguna', text, at: now() })
}

export function advanceComplaint(s: DemoState, cid: string) {
  const c = s.complaints.find((x) => x.id === cid)!
  if (c.status === 'diterima') {
    c.status = 'diproses'
    c.messages.push({ from: 'petugas', name: 'Petugas Layanan (Bayu)', text: 'Halo, terima kasih sudah melapor. Kami sedang memeriksa data transaksimu bersama PJP Mitra (simulasi).', at: now() })
  } else if (c.status === 'diproses') {
    c.status = 'selesai'
    c.messages.push({ from: 'petugas', name: 'Petugas Layanan (Bayu)', text: 'Masalah sudah kami tindak lanjuti. Jika belum puas, kamu bisa eskalasi ke PJP Mitra atau Bank Indonesia (lihat info di bawah).', at: now() })
  }
  notify(s, c.userId, `Status pengaduan ${c.ticket}: ${c.status === 'diproses' ? 'Diproses' : 'Selesai'}.`, `/app/pengaduan/${cid}`)
}

export function markAllRead(s: DemoState, userId: string) {
  s.notifications.forEach((n) => {
    if (n.userId === userId) n.read = true
  })
}

// ---------- Chat Customer Service ----------
export function getCsChat(s: DemoState, userId: string): CsChat {
  if (!s.csChats) s.csChats = []
  let c = s.csChats.find((x) => x.userId === userId)
  if (!c) {
    const u = getUser(s, userId)
    c = {
      userId,
      updatedAt: now(),
      unreadByUser: 0,
      unreadByCs: 0,
      messages: [{ id: uid('cs'), from: 'cs', name: 'Asisten CS', text: `Halo${u ? ` ${u.name}` : ''} 👋 Selamat datang di Customer Service Scandinavian Residence. Ada yang bisa kami bantu?`, at: now(), auto: true }],
    }
    s.csChats.push(c)
  }
  return c
}

export function sendCsMessage(s: DemoState, userId: string, text: string) {
  const c = getCsChat(s, userId)
  const u = getUser(s, userId)
  c.messages.push({ id: uid('cs'), from: 'pengguna', name: u?.name ?? 'Pengguna', text, at: now() })
  c.updatedAt = now()
  c.unreadByCs += 1
}

export function csReply(s: DemoState, userId: string, name: string, text: string, auto = false) {
  const c = getCsChat(s, userId)
  c.messages.push({ id: uid('cs'), from: 'cs', name, text, at: now(), auto })
  c.updatedAt = now()
  c.unreadByUser += 1
  if (!auto) {
    c.unreadByCs = 0
    notify(s, userId, `${name} membalas chat kamu.`, '/app/chat-cs')
  }
}

export function markCsRead(s: DemoState, userId: string, side: 'user' | 'cs') {
  const c = s.csChats?.find((x) => x.userId === userId)
  if (!c) return
  if (side === 'user') c.unreadByUser = 0
  else c.unreadByCs = 0
}

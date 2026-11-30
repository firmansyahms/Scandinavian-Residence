import { FEES, initialPaymentBreakdown, ownerNet } from '@/config/fees'
import { PARTNER_BANK, DEMO_PIN, SLA } from '@/config/app'
import { PHOTOS, samplePhoto } from '@/lib/images'
import { addDays, addMonths } from '@/lib/utils'
import type { Bill, ChecklistItem, Consent, DemoState, LogEntry, Rental, Transaction, User } from './types'

export const CHECKLIST_ITEMS = ['Kasur', 'Lemari', 'Meja', 'Kipas/AC', 'Kamar mandi', 'Dinding & lantai', 'Kunci']

export const DEFAULT_RULES = [
  'Kerusakan perabot karena pemakaian tidak wajar dipotong sesuai biaya perbaikan.',
  'Kunci hilang dipotong biaya ganti kunci (maks. Rp150.000).',
  'Kamar ditinggalkan kotor berat dipotong biaya kebersihan (maks. Rp100.000).',
]

export function consentTemplate(role: 'mahasiswa' | 'pemilik' | 'mediasi', at: string, granted = true): Consent[] {
  const base: Consent[] = [
    { id: 'c-identitas', label: role === 'mahasiswa' ? 'Pemrosesan data identitas (KTP, selfie, KTM) untuk e-KYC' : role === 'pemilik' ? 'Pemrosesan data identitas (KTP, selfie) dan bukti kepemilikan kos untuk e-KYC' : 'Pemrosesan data identitas petugas', required: true, granted, at },
    { id: 'c-transaksi', label: 'Pemrosesan data transaksi dan foto kondisi kamar untuk layanan escrow', required: true, granted, at },
    { id: 'c-mitra', label: 'Berbagi data dengan Bank/PJP Mitra dan mitra e-KYC (simulasi) untuk menjalankan layanan', required: true, granted, at },
    { id: 'c-promo', label: 'Menerima info promo dan kabar produk (opsional)', required: false, granted: false, at },
    { id: 'c-riset', label: 'Data anonim dipakai untuk riset peningkatan layanan (opsional)', required: false, granted: false, at },
  ]
  return base
}

function cleanChecklist(variant: 'masuk' | 'keluar'): ChecklistItem[] {
  return CHECKLIST_ITEMS.map((item) => ({ item, status: 'baik', note: '', photo: samplePhoto(item, variant) }))
}

function demoUser(p: Partial<User> & Pick<User, 'id' | 'role' | 'name' | 'email' | 'phone' | 'nik'>, now: Date): User {
  const at = addDays(now, -120).toISOString()
  return {
    otpVerified: true,
    consentDone: true,
    kycDone: true,
    pinDone: true,
    pin: DEMO_PIN,
    consents: consentTemplate(p.role, at),
    kyc: { verifiedAt: at },
    loginHistory: [
      { at: addDays(now, -1).toISOString(), device: 'Chrome · Android', method: 'OTP' },
      { at: addDays(now, -6).toISOString(), device: 'Safari · iPhone', method: 'OTP' },
      { at: addDays(now, -15).toISOString(), device: 'Chrome · Windows', method: 'OTP' },
    ],
    dataRequests: [],
    isDemo: true,
    ...p,
  }
}

export function createSeed(): DemoState {
  const now = new Date()
  const ago = (days: number) => addDays(now, -days).toISOString()

  const users: User[] = [
    demoUser({ id: 'u-rina', role: 'mahasiswa', name: 'Rina Aulia', email: 'rina.aulia@contoh.ac.id', phone: '081234567890', nik: '1234567890125678', campus: 'Universitas Nusantara Raya (fiktif)' }, now),
    demoUser({ id: 'u-sari', role: 'pemilik', name: 'Ibu Sari Wulandari', email: 'sari.wulandari@contoh.id', phone: '081298765432', nik: '3374012345671234', payoutAccount: `${PARTNER_BANK} ****1234` }, now),
    demoUser({ id: 'u-mediasi', role: 'mediasi', name: 'Tim Mediasi', email: 'mediasi@scandinavian-residence.contoh', phone: '081200000001', nik: '3374999988887777' }, now),
    demoUser({ id: 'u-hendra', role: 'pemilik', name: 'Pak Hendra Saputra', email: 'hendra@contoh.id', phone: '081311112222', nik: '3374111122223333', payoutAccount: `${PARTNER_BANK} ****8821`, isDemo: false }, now),
    demoUser({ id: 'u-lestari', role: 'pemilik', name: 'Bu Lestari Ningrum', email: 'lestari@contoh.id', phone: '081322223333', nik: '3374444455556666', payoutAccount: `${PARTNER_BANK} ****4410`, isDemo: false }, now),
  ]

  const R = FEES.sampleRent
  const D = FEES.sampleDeposit

  const properties = [
    {
      id: 'p-melati', name: 'Kos Melati', address: 'Jl. Kenanga Fiktif No. 12, Kel. Sukamaju', city: 'Kota Nusantara', ownerId: 'u-sari', verified: true, photo: PHOTOS.room1,
      rooms: [
        { id: 'k1', name: 'Kamar 1', price: R, deposit: D, facilities: ['Kasur', 'Lemari', 'Meja', 'Kipas', 'KM dalam'] },
        { id: 'k2', name: 'Kamar 2', price: R, deposit: D, facilities: ['Kasur', 'Lemari', 'Meja', 'AC', 'KM dalam'] },
        { id: 'k3', name: 'Kamar 3', price: R, deposit: D, facilities: ['Kasur', 'Lemari', 'Meja', 'Kipas', 'KM dalam'] },
      ],
    },
    {
      id: 'p-cemara', name: 'Kos Cemara Asri', address: 'Jl. Pinus Fiktif No. 5', city: 'Kota Nusantara', ownerId: 'u-hendra', verified: true, photo: PHOTOS.room2,
      rooms: [
        { id: 'c1', name: 'Kamar A1', price: 950_000, deposit: 950_000, facilities: ['Kasur', 'Lemari', 'Kipas', 'KM luar'] },
        { id: 'c2', name: 'Kamar A2', price: 1_050_000, deposit: 1_000_000, facilities: ['Kasur', 'Lemari', 'Meja', 'Kipas', 'KM dalam'] },
      ],
    },
    {
      id: 'p-teduh', name: 'Rumah Teduh Residence', address: 'Jl. Birch Fiktif No. 21', city: 'Kota Nusantara', ownerId: 'u-lestari', verified: true, photo: PHOTOS.room3,
      rooms: [{ id: 't1', name: 'Studio 1', price: 1_500_000, deposit: 1_500_000, facilities: ['Kasur', 'Lemari', 'Meja', 'AC', 'KM dalam', 'Dapur kecil'] }],
    },
  ]

  const transactions: Transaction[] = []
  let txCounter = 100
  const tx = (t: Omit<Transaction, 'id' | 'receiptNo'>) => {
    txCounter++
    const id = `tx-${txCounter}`
    transactions.push({ id, receiptNo: `SR-KW-${new Date(t.date).getFullYear()}-${String(txCounter).padStart(6, '0')}`, ...t })
    return id
  }
  const log = (at: string, actor: string, role: LogEntry['role'], action: string): LogEntry => ({ at, actor, role, action })

  // ---------- Sewa 1: baru (siap didemokan dari awal) ----------
  const newStart = addDays(now, 14)
  const rentalNew: Rental = {
    id: 'r-baru', code: 'SR-2026-0103', studentId: 'u-rina', ownerId: 'u-sari', propertyId: 'p-melati', propertyName: 'Kos Melati', address: 'Jl. Kenanga Fiktif No. 12, Kel. Sukamaju, Kota Nusantara', roomName: 'Kamar 3', photo: PHOTOS.room4,
    startDate: newStart.toISOString(), months: 6, rent: R, deposit: D, rules: DEFAULT_RULES, status: 'menunggu_persetujuan', firstRent: 'belum', depositState: 'belum',
    bills: Array.from({ length: 6 }, (_, i): Bill => ({ id: `b-baru-${i}`, month: addMonths(newStart, i).toISOString(), dueDate: addDays(addMonths(newStart, i), i === 0 ? -1 : 7).toISOString(), amount: R, initial: i === 0 })),
    log: [log(ago(0.2), 'Rina Aulia', 'mahasiswa', 'Mengajukan perjanjian sewa Kamar 3 di Kos Melati.')],
    createdAt: ago(0.2),
  }

  // ---------- Sewa 2: aktif ----------
  const activeStart = addDays(addMonths(now, -3), -2)
  const aStartIso = activeStart.toISOString()
  const activeBills: Bill[] = Array.from({ length: 6 }, (_, i) => ({
    id: `b-aktif-${i}`, month: addMonths(activeStart, i).toISOString(), dueDate: addDays(addMonths(activeStart, i), i === 0 ? -1 : 7).toISOString(), amount: R, initial: i === 0,
  }))
  const initA = initialPaymentBreakdown(R, D)
  const payADate = addDays(activeStart, -5).toISOString()
  activeBills[0].paidAt = payADate
  activeBills[0].txId = tx({ rentalId: 'r-aktif', type: 'pembayaran_awal', amount: initA.total, breakdown: initA.items, position: 'escrow', method: 'Virtual Account', date: payADate, fromName: 'Rina Aulia', toName: 'Rekening escrow PJP Mitra (Simulasi)', studentId: 'u-rina', ownerId: 'u-sari', note: 'Sewa pertama sudah diteruskan ke pemilik. Deposit masih ditahan di escrow.' })
  tx({ rentalId: 'r-aktif', type: 'penerusan_sewa', amount: ownerNet(R), breakdown: [{ label: 'Sewa bulan pertama', amount: R }, { label: 'Biaya layanan (dibayar pemilik)', amount: -FEES.monthlyServiceFee }], position: 'diteruskan', date: aStartIso, fromName: 'Rekening escrow PJP Mitra (Simulasi)', toName: `Ibu Sari Wulandari · ${PARTNER_BANK} ****1234`, studentId: 'u-rina', ownerId: 'u-sari' })
  for (const i of [1, 2]) {
    const paid = addDays(activeBills[i].dueDate, -3).toISOString()
    activeBills[i].paidAt = paid
    activeBills[i].txId = tx({ rentalId: 'r-aktif', type: 'sewa_bulanan', amount: R, breakdown: [{ label: 'Sewa bulanan', amount: R }], position: 'diteruskan', method: i === 1 ? 'QRIS' : 'Virtual Account', date: paid, fromName: 'Rina Aulia', toName: `Ibu Sari Wulandari · ${PARTNER_BANK} ****1234`, studentId: 'u-rina', ownerId: 'u-sari', note: `Pemilik menerima Rp${ownerNet(R).toLocaleString('id-ID')} setelah biaya layanan Rp${FEES.monthlyServiceFee.toLocaleString('id-ID')}.` })
  }
  const rentalActive: Rental = {
    id: 'r-aktif', code: 'SR-2026-0087', studentId: 'u-rina', ownerId: 'u-sari', propertyId: 'p-melati', propertyName: 'Kos Melati', address: 'Jl. Kenanga Fiktif No. 12, Kel. Sukamaju, Kota Nusantara', roomName: 'Kamar 2', photo: PHOTOS.room2,
    startDate: aStartIso, months: 6, rent: R, deposit: D, rules: DEFAULT_RULES, status: 'sewa_aktif', firstRent: 'diteruskan', depositState: 'ditahan',
    checkin: { items: cleanChecklist('masuk'), note: 'Kamar bersih, semua perabot berfungsi.', submittedAt: aStartIso, confirmedAt: aStartIso },
    bills: activeBills,
    log: [
      log(addDays(activeStart, -9).toISOString(), 'Rina Aulia', 'mahasiswa', 'Mengajukan perjanjian sewa Kamar 2.'),
      log(addDays(activeStart, -8).toISOString(), 'Ibu Sari Wulandari', 'pemilik', 'Menyetujui perjanjian sewa.'),
      log(payADate, 'Rina Aulia', 'mahasiswa', `Membayar ${initA.total.toLocaleString('id-ID')} ke rekening escrow (Virtual Account).`),
      log(payADate, 'Sistem', 'sistem', 'Dana ditahan di rekening escrow PJP Mitra (Simulasi).'),
      log(aStartIso, 'Rina Aulia', 'mahasiswa', 'Mengisi checklist kondisi kamar saat check-in.'),
      log(aStartIso, 'Ibu Sari Wulandari', 'pemilik', 'Mengonfirmasi checklist check-in.'),
      log(aStartIso, 'Sistem', 'sistem', 'Sewa bulan pertama diteruskan ke pemilik. Deposit tetap ditahan.'),
      log(activeBills[1].paidAt!, 'Rina Aulia', 'mahasiswa', 'Membayar sewa bulan ke-2.'),
      log(activeBills[2].paidAt!, 'Rina Aulia', 'mahasiswa', 'Membayar sewa bulan ke-3.'),
    ],
    createdAt: addDays(activeStart, -9).toISOString(),
  }

  // ---------- Sewa 3: selesai ----------
  const doneStart = addMonths(now, -13)
  const doneEnd = addMonths(doneStart, 6)
  const dsIso = doneStart.toISOString()
  const deIso = doneEnd.toISOString()
  const doneBills: Bill[] = Array.from({ length: 6 }, (_, i) => ({
    id: `b-done-${i}`, month: addMonths(doneStart, i).toISOString(), dueDate: addDays(addMonths(doneStart, i), i === 0 ? -1 : 7).toISOString(), amount: R, initial: i === 0,
  }))
  const payDDate = addDays(doneStart, -4).toISOString()
  doneBills[0].paidAt = payDDate
  doneBills[0].txId = tx({ rentalId: 'r-selesai', type: 'pembayaran_awal', amount: initA.total, breakdown: initA.items, position: 'escrow', method: 'QRIS', date: payDDate, fromName: 'Rina Aulia', toName: 'Rekening escrow PJP Mitra (Simulasi)', studentId: 'u-rina', ownerId: 'u-sari' })
  tx({ rentalId: 'r-selesai', type: 'penerusan_sewa', amount: ownerNet(R), breakdown: [{ label: 'Sewa bulan pertama', amount: R }, { label: 'Biaya layanan (dibayar pemilik)', amount: -FEES.monthlyServiceFee }], position: 'diteruskan', date: dsIso, fromName: 'Rekening escrow PJP Mitra (Simulasi)', toName: `Ibu Sari Wulandari · ${PARTNER_BANK} ****1234`, studentId: 'u-rina', ownerId: 'u-sari' })
  for (let i = 1; i < 6; i++) {
    const paid = addDays(doneBills[i].dueDate, -2).toISOString()
    doneBills[i].paidAt = paid
    doneBills[i].txId = tx({ rentalId: 'r-selesai', type: 'sewa_bulanan', amount: R, breakdown: [{ label: 'Sewa bulanan', amount: R }], position: 'diteruskan', method: 'Virtual Account', date: paid, fromName: 'Rina Aulia', toName: `Ibu Sari Wulandari · ${PARTNER_BANK} ****1234`, studentId: 'u-rina', ownerId: 'u-sari' })
  }
  const deduction = 100_000
  const refundDate = addDays(doneEnd, 3).toISOString()
  tx({ rentalId: 'r-selesai', type: 'potongan_deposit', amount: deduction, breakdown: [{ label: 'Potongan deposit disetujui (noda permanen di meja)', amount: deduction }], position: 'diteruskan', date: refundDate, fromName: 'Rekening escrow PJP Mitra (Simulasi)', toName: `Ibu Sari Wulandari · ${PARTNER_BANK} ****1234`, studentId: 'u-rina', ownerId: 'u-sari' })
  const refundTx = tx({ rentalId: 'r-selesai', type: 'pengembalian_deposit', amount: D - deduction, breakdown: [{ label: 'Deposit awal', amount: D }, { label: 'Potongan disetujui', amount: -deduction }], position: 'dikembalikan', date: refundDate, fromName: 'Rekening escrow PJP Mitra (Simulasi)', toName: `Rina Aulia · ${PARTNER_BANK} ****7788`, studentId: 'u-rina', ownerId: 'u-sari' })
  const outItems = cleanChecklist('keluar').map((c) => (c.item === 'Meja' ? { ...c, status: 'catatan' as const, note: 'Ada noda bekas cat di permukaan meja.' } : c))
  const rentalDone: Rental = {
    id: 'r-selesai', code: 'SR-2025-0041', studentId: 'u-rina', ownerId: 'u-sari', propertyId: 'p-melati', propertyName: 'Kos Melati', address: 'Jl. Kenanga Fiktif No. 12, Kel. Sukamaju, Kota Nusantara', roomName: 'Kamar 1', photo: PHOTOS.room1,
    startDate: dsIso, months: 6, rent: R, deposit: D, rules: DEFAULT_RULES, status: 'selesai', firstRent: 'diteruskan', depositState: 'dikembalikan',
    checkin: { items: cleanChecklist('masuk'), note: 'Kondisi baik.', submittedAt: dsIso, confirmedAt: dsIso },
    checkout: { date: deIso, items: outItems, note: 'Sudah dibersihkan, kunci dikembalikan.', submittedAt: deIso },
    claim: { items: ['Meja'], amount: deduction, photos: [samplePhoto('Meja', 'bukti')], reason: 'Noda cat permanen di meja, perlu diamplas dan dipelitur ulang.', at: addDays(doneEnd, 1).toISOString() },
    studentResponse: { decision: 'setuju', at: addDays(doneEnd, 2).toISOString() },
    refund: { deposit: D, deduction, refunded: D - deduction, at: refundDate, txId: refundTx },
    bills: doneBills,
    log: [
      log(addDays(doneStart, -7).toISOString(), 'Rina Aulia', 'mahasiswa', 'Mengajukan perjanjian sewa Kamar 1.'),
      log(addDays(doneStart, -6).toISOString(), 'Ibu Sari Wulandari', 'pemilik', 'Menyetujui perjanjian sewa.'),
      log(payDDate, 'Rina Aulia', 'mahasiswa', 'Membayar ke rekening escrow (QRIS).'),
      log(dsIso, 'Ibu Sari Wulandari', 'pemilik', 'Mengonfirmasi checklist check-in.'),
      log(dsIso, 'Sistem', 'sistem', 'Sewa bulan pertama diteruskan ke pemilik. Deposit tetap ditahan.'),
      log(deIso, 'Rina Aulia', 'mahasiswa', 'Mengajukan check-out dan checklist kondisi keluar.'),
      log(addDays(doneEnd, 1).toISOString(), 'Ibu Sari Wulandari', 'pemilik', 'Mengajukan klaim potongan Rp100.000 (Meja).'),
      log(addDays(doneEnd, 2).toISOString(), 'Rina Aulia', 'mahasiswa', 'Menyetujui klaim potongan.'),
      log(refundDate, 'Sistem', 'sistem', 'Deposit Rp1.100.000 dikembalikan ke mahasiswa. Sewa selesai.'),
    ],
    createdAt: addDays(doneStart, -7).toISOString(),
  }

  return {
    version: 1,
    users,
    properties,
    rentals: [rentalNew, rentalActive, rentalDone],
    transactions,
    complaints: [
      {
        id: 'cp-1', ticket: 'SR-ADU-2026-0007', userId: 'u-rina', category: 'Pembayaran', description: 'Pembayaran VA bulan lalu sempat tertunda statusnya, padahal saldo sudah terpotong.', rentalId: 'r-aktif', status: 'selesai',
        createdAt: ago(40), targetAt: addDays(now, -35).toISOString(),
        messages: [
          { from: 'pengguna', name: 'Rina Aulia', text: 'Pembayaran VA bulan lalu sempat tertunda statusnya, padahal saldo sudah terpotong.', at: ago(40) },
          { from: 'petugas', name: 'Petugas Layanan (Dimas)', text: 'Halo Rina, terima kasih laporannya. Kami sedang cek ke PJP Mitra (simulasi).', at: ago(39.8) },
          { from: 'petugas', name: 'Petugas Layanan (Dimas)', text: 'Status sudah terkonfirmasi "Lunas". Keterlambatan terjadi karena sinkronisasi mitra. Maaf ya atas ketidaknyamanannya.', at: ago(39) },
        ],
      },
    ],
    csChats: [
      {
        userId: 'u-sari',
        updatedAt: ago(0.5),
        unreadByUser: 0,
        unreadByCs: 1,
        messages: [
          { id: 'cs-s1', from: 'cs', name: 'Asisten CS', text: 'Halo Ibu Sari Wulandari 👋 Ada yang bisa kami bantu hari ini?', at: ago(0.6), auto: true },
          { id: 'cs-s2', from: 'pengguna', name: 'Ibu Sari Wulandari', text: 'Halo, kapan dana sewa bulan pertama diteruskan ke rekening saya?', at: ago(0.5) },
        ],
      },
    ],
    notifications: [
      { id: 'n-1', userId: 'u-rina', text: `Tagihan sewa bulan ke-4 Kamar 2 menunggu pembayaran.`, at: ago(1), read: false, link: '/app/pembayaran' },
      { id: 'n-2', userId: 'u-rina', text: 'Permintaan sewa Kamar 3 terkirim. Menunggu persetujuan Ibu Sari.', at: ago(0.2), read: false, link: '/app/sewa/r-baru' },
      { id: 'n-3', userId: 'u-sari', text: 'Permintaan sewa baru dari Rina Aulia untuk Kamar 3.', at: ago(0.2), read: false, link: '/app/sewa/r-baru' },
      { id: 'n-4', userId: 'u-mediasi', text: `Belum ada kasus sengketa aktif. Target penyelesaian kasus: maks. ${SLA.mediationDays} hari.`, at: ago(2), read: true },
    ],
    session: { userId: null, activeByRole: { mahasiswa: 'u-rina', pemilik: 'u-sari', mediasi: 'u-mediasi' } },
    counters: { tx: txCounter, ticket: 8, rental: 104 },
  }
}

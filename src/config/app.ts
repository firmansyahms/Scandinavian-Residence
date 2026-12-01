/** Ganti dengan URL Google Form kuesioner kamu. */
export const FEEDBACK_URL = 'https://forms.gle/GANTI-DENGAN-LINK-KUESIONER'

/** Kontak (ganti dengan alamat asli bila ada). */
export const CONTACT_EMAIL = 'cs@scandinavianresidence.id'

export const PARTNER_BANK = 'Bank Mitra (Simulasi)'
export const PARTNER_PJP = 'PJP Mitra Berizin BI (Simulasi)'
export const PARTNER_EKYC = 'Mitra e-KYC (Simulasi)'

/** Target waktu (simulasi) */
export const SLA = {
  complaintResponseHours: 24,
  complaintResolveDays: 5,
  mediationDays: 7,
}

export const STORAGE_KEY = 'sr-demo-v1'
export const DEMO_PIN = '123456'
export const DEMO_OTP = '123456'

/**
 * Akun demo: satu-satunya akun yang bisa berpindah peran (Mahasiswa / Pemilik Kos / Tim Mediasi).
 * Masuk dengan email atau nomor HP ini. Akun lain hanya bisa memakai perannya sendiri.
 * Saat ganti peran, sesi berpindah ke akun contoh Rina (mahasiswa), Ibu Sari (pemilik), dan Tim Mediasi.
 */
export const DEMO_ACCOUNT = {
  email: 'demo@scandinavian-residence.contoh',
  phone: '081200000000',
  /** Peran awal setelah masuk */
  startUserId: 'u-rina',
  usersByRole: { mahasiswa: 'u-rina', pemilik: 'u-sari', mediasi: 'u-mediasi', perusahaan: 'u-perusahaan' },
} as const

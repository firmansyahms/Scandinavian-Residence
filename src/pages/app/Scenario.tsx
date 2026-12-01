import { Link } from 'react-router-dom'
import { ArrowRight, Briefcase, Building2, GraduationCap, Scale, UserPlus } from 'lucide-react'
import { Alert, Card, CardBody, PageHeader } from '@/components/ui'
import { useStore } from '@/store/store'
import { demoTools, switchRole } from '@/store/actions'
import type { Role } from '@/store/types'
import { cn } from '@/lib/utils'
import { DEMO_ACCOUNT } from '@/config/app'

interface Step {
  role: Role | 'tamu'
  text: string
  to: string
  link: string
}

const STEPS: Step[] = [
  { role: 'tamu', text: '(Opsional) Daftar akun baru: OTP → persetujuan data → e-KYC → PIN.', to: '/daftar', link: 'Halaman daftar' },
  { role: 'mahasiswa', text: 'Rina membuka sewa baru Kamar 3 yang menunggu persetujuan, atau mengajukan sewa baru.', to: '/app/sewa/r-baru', link: 'Sewa Kamar 3' },
  { role: 'pemilik', text: 'Ibu Sari meninjau ringkasan perjanjian, lalu menekan “Setujui”.', to: '/app/sewa/r-baru', link: 'Tinjau perjanjian' },
  { role: 'mahasiswa', text: 'Rina melihat rincian biaya, memilih VA/QRIS, dan membayar dengan PIN 123456.', to: '/app/sewa/r-baru/bayar', link: 'Halaman pembayaran' },
  { role: 'mahasiswa', text: 'Rina check-in: isi checklist kondisi kamar + foto contoh. (Atau coba “Laporkan kamar tidak sesuai”.)', to: '/app/sewa/r-baru/checkin', link: 'Check-in' },
  { role: 'pemilik', text: 'Ibu Sari mengonfirmasi checklist. Sewa pertama diteruskan, deposit tetap ditahan.', to: '/app/sewa/r-baru', link: 'Konfirmasi check-in' },
  { role: 'mahasiswa', text: 'Bayar tagihan bulanan sewa aktif Kamar 2, lalu lihat kuitansinya.', to: '/app/pembayaran', link: 'Pembayaran' },
  { role: 'mahasiswa', text: 'Rina mengajukan check-out Kamar 3 dengan checklist keluar (tandai satu item “Ada catatan”).', to: '/app/sewa/r-baru/checkout', link: 'Check-out' },
  { role: 'pemilik', text: 'Ibu Sari mengajukan klaim potongan: pilih item, nominal, foto bukti, alasan.', to: '/app/sewa/r-baru/klaim', link: 'Klaim potongan' },
  { role: 'mahasiswa', text: 'Rina menekan “Ajukan Keberatan” dengan alasan.', to: '/app/sewa/r-baru', link: 'Tanggapi klaim' },
  { role: 'mediasi', text: 'Tim Mediasi membandingkan bukti dan memutuskan nominal potongan dengan alasan tertulis.', to: '/app/sengketa/r-baru', link: 'Kasus sengketa' },
  { role: 'mahasiswa', text: 'Rina melihat rincian akhir deposit, status “Selesai”, kuitansi, dan riwayat transaksi.', to: '/app/riwayat', link: 'Riwayat' },
  { role: 'mahasiswa', text: 'Coba Pusat Pengaduan dan Profil & Privasi (tarik persetujuan, unduh data).', to: '/app/pengaduan', link: 'Pengaduan' },
  { role: 'mahasiswa', text: 'Rina menekan “Minta hapus data” di Profil & Privasi.', to: '/app/profil', link: 'Profil & Privasi' },
  { role: 'perusahaan', text: 'Tim Perusahaan meninjau permintaan, lalu menyetujui (data dianonimkan) atau menolak dengan alasan.', to: '/app/permintaan-data', link: 'Permintaan data' },
]

const ROLE_META = {
  tamu: { label: 'Tamu', icon: UserPlus, cls: 'bg-subtle text-muted' },
  mahasiswa: { label: 'Mahasiswa', icon: GraduationCap, cls: 'bg-fjord-light text-fjord' },
  pemilik: { label: 'Pemilik Kos', icon: Building2, cls: 'bg-sage-light text-success' },
  mediasi: { label: 'Tim Mediasi', icon: Scale, cls: 'bg-wood-light text-wood-ink' },
  perusahaan: { label: 'Tim Perusahaan', icon: Briefcase, cls: 'bg-danger-bg text-danger' },
}

export function ScenarioSteps({ onNavigate }: { onNavigate?: () => void }) {
  const { act, me, state } = useStore()
  const hasNew = state.rentals.some((r) => r.id === 'r-baru')
  return (
    <div className="space-y-3">
      {!hasNew && <Alert tone="warning">Sewa demo Kamar 3 sudah tidak ada. Tekan “Reset data demo” untuk memulai ulang.</Alert>}
      <ol className="space-y-2">
        {STEPS.map((s, i) => {
          const meta = ROLE_META[s.role]
          return (
            <li key={i} className="flex gap-3 rounded-xl border border-line bg-card p-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-onaccent">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <span className={cn('mb-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold', meta.cls)}>
                  <meta.icon className="h-3 w-3" /> {meta.label}
                </span>
                <p className="text-sm text-ink">{s.text}</p>
                <Link
                  to={s.to}
                  onClick={() => {
                    if (s.role !== 'tamu' && me && me.role !== s.role) act((st) => switchRole(st, s.role as Role))
                    onNavigate?.()
                  }}
                  className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-fjord hover:underline"
                >
                  {s.link}
                  {s.role !== 'tamu' && me && me.role !== s.role ? ` (ganti ke ${meta.label})` : ''} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </li>
          )
        })}
      </ol>
      <p className="text-xs text-muted">Tautan otomatis mengganti peran jika perlu. PIN demo: 123456 · OTP demo: 123456.</p>
    </div>
  )
}

export default function Scenario() {
  const { state } = useStore()
  if (!demoTools(state))
    return (
      <div className="mx-auto max-w-3xl">
        <PageHeader title="Skenario Demo" />
        <Alert tone="info" title="Khusus akun demo">
          Skenario berpindah peran hanya tersedia saat masuk dengan akun demo ({DEMO_ACCOUNT.email}).
        </Alert>
      </div>
    )
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Skenario Demo" description="Alur lengkap dari pengajuan sewa sampai deposit kembali, dengan berpindah peran." />
      <Card>
        <CardBody>
          <ScenarioSteps />
        </CardBody>
      </Card>
    </div>
  )
}

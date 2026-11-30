import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Building2, GraduationCap, ScrollText } from 'lucide-react'
import { Logo } from '@/components/common'
import { ThemeToggle } from '@/lib/theme'
import { SiteFooter } from './Landing'
import { PARTNER_EKYC, PARTNER_PJP, SLA } from '@/config/app'
import { FEES } from '@/config/fees'
import { rupiah } from '@/lib/format'
import { cn } from '@/lib/utils'

const JUMPS = [
  { id: 'umum', label: 'Ketentuan Umum', icon: ScrollText },
  { id: 'mahasiswa', label: 'Mahasiswa', icon: GraduationCap },
  { id: 'pemilik', label: 'Pemilik Kos', icon: Building2 },
]

function LegalLayout({ title, intro, updated, children }: { title: string; intro: string; updated: string; children: ReactNode }) {
  const nav = useNavigate()
  return (
    <div className="min-h-screen bg-bg">
      <header className="border-b border-line bg-bg">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4 sm:px-6">
          <Link to="/" aria-label="Kembali ke beranda">
            <Logo compact />
          </Link>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <button className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-semibold text-fjord transition-colors hover:bg-subtle" onClick={() => (window.history.length > 1 ? nav(-1) : nav('/'))}>
              <ArrowLeft className="h-4 w-4" /> Kembali
            </button>
          </div>
        </div>
      </header>
      <main id="konten" className="mx-auto max-w-3xl animate-fade-up px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="mt-2 text-sm text-muted">Terakhir diperbarui: {updated} · Contoh dokumen untuk prototype</p>
        <p className="mt-4 text-[15px] leading-relaxed text-body">{intro}</p>
        <nav aria-label="Lompat ke bagian" className="mt-6 flex flex-wrap gap-2">
          {JUMPS.map((j) => (
            <a key={j.id} href={`#${j.id}`} className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:border-fjord/40 hover:text-fjord">
              <j.icon className="h-4 w-4 text-fjord" aria-hidden /> {j.label}
            </a>
          ))}
        </nav>
        <div className="mt-8 space-y-8 text-[15px] leading-relaxed text-body [&_h3]:mb-2 [&_h3]:font-semibold [&_h3]:text-ink [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1.5 [&_section+section]:mt-6">
          {children}
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}

function Part({ id, title, icon: Icon, tone = 'neutral', children }: { id: string; title: string; icon: typeof ScrollText; tone?: 'neutral' | 'student' | 'owner'; children: ReactNode }) {
  return (
    <div id={id} className="scroll-mt-6 rounded-xl border border-line bg-card p-6 sm:p-8">
      <h2 className="mb-5 flex items-center gap-3 text-xl font-bold text-ink">
        <span className={cn('flex h-10 w-10 items-center justify-center rounded-xl', tone === 'student' ? 'bg-fjord-light text-fjord' : tone === 'owner' ? 'bg-wood-light text-wood-ink' : 'bg-subtle text-ink')}>
          <Icon className="h-5 w-5" aria-hidden />
        </span>
        {title}
      </h2>
      {children}
    </div>
  )
}

// =====================================================================
// Kebijakan Privasi
// =====================================================================
export function PrivacyPolicy() {
  return (
    <LegalLayout
      title="Kebijakan Privasi"
      updated="30 November 2026"
      intro="Kebijakan ini menjelaskan data apa yang kami kumpulkan, untuk apa, dan bagaimana kami melindunginya. Ada bagian yang berlaku untuk semua pengguna, dan bagian khusus untuk Mahasiswa serta Pemilik Kos. Disusun mengacu pada UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi."
    >
      <Part id="umum" title="Ketentuan Umum" icon={ScrollText}>
        <section>
          <h3>1. Ringkasnya</h3>
          <p>Kami hanya mengumpulkan data yang dibutuhkan untuk memverifikasi identitas, menjalankan escrow, dan menyelesaikan sengketa. Kami tidak menjual data pribadimu, dan kamu bisa menarik persetujuan opsional kapan saja.</p>
        </section>
        <section>
          <h3>2. Data yang dikumpulkan dari semua pengguna</h3>
          <ul>
            <li>Data akun: nama, email, nomor HP.</li>
            <li>Data identitas: NIK, foto KTP, dan selfie untuk e-KYC.</li>
            <li>Riwayat transaksi, perjanjian sewa, pengaduan, dan isi chat dengan Customer Service.</li>
            <li>Data perangkat dan riwayat login untuk keamanan akun.</li>
          </ul>
        </section>
        <section>
          <h3>3. Pihak yang menerima data</h3>
          <p>{PARTNER_PJP} dan Bank Mitra (simulasi) untuk memproses dana, {PARTNER_EKYC} untuk verifikasi identitas, dan Tim Mediasi bila terjadi sengketa. Masing-masing hanya menerima data yang relevan dengan tugasnya.</p>
        </section>
        <section>
          <h3>4. Keamanan</h3>
          <ul>
            <li>Data dikirim melalui koneksi terenkripsi dan akses internal dibatasi sesuai peran.</li>
            <li>NIK dan nomor HP ditampilkan tersamar kepada pihak lain.</li>
            <li>Kami tidak pernah meminta PIN atau OTP kamu lewat chat, telepon, atau email.</li>
          </ul>
        </section>
        <section>
          <h3>5. Hak kamu</h3>
          <ul>
            <li>Melihat dan mengunduh data pribadimu.</li>
            <li>Memperbaiki data yang salah.</li>
            <li>Menarik persetujuan opsional kapan saja di menu Profil &amp; Privasi.</li>
            <li>Meminta penghapusan data, kecuali yang wajib disimpan menurut aturan.</li>
            <li>Mengajukan keberatan lewat Pusat Pengaduan atau chat Customer Service.</li>
          </ul>
        </section>
        <section>
          <h3>6. Kontak</h3>
          <p>Petugas Pelindungan Data (fiktif): privasi@scandinavian-residence.contoh</p>
        </section>
      </Part>

      <Part id="mahasiswa" title="Khusus Mahasiswa (Penyewa)" icon={GraduationCap} tone="student">
        <section>
          <h3>Data tambahan yang kami kumpulkan</h3>
          <ul>
            <li>Foto Kartu Tanda Mahasiswa (KTM) dan nama kampus, untuk memastikan kamu benar mahasiswa aktif.</li>
            <li>Foto dan catatan kondisi kamar saat check-in dan check-out.</li>
            <li>Metode pembayaran yang kamu pilih (tanpa menyimpan nomor kartu atau PIN bank).</li>
            <li>Rekening tujuan pengembalian deposit.</li>
          </ul>
        </section>
        <section>
          <h3>Yang bisa dilihat Pemilik Kos</h3>
          <ul>
            <li>Nama, kampus, nomor HP tersamar, status verifikasi, dan laporan kondisi kamar yang kamu kirim.</li>
            <li>Pemilik <strong>tidak</strong> bisa melihat foto KTP, KTM, NIK lengkap, atau riwayat sewamu di kos lain.</li>
          </ul>
        </section>
        <section>
          <h3>Lama penyimpanan</h3>
          <ul>
            <li>Data identitas dan transaksi: selama akun aktif + 5 tahun setelah sewa terakhir selesai.</li>
            <li>Foto KTM: dihapus 1 tahun setelah sewa terakhir selesai.</li>
            <li>Foto kondisi kamar: sampai 1 tahun setelah sewa selesai, atau sampai sengketa tuntas.</li>
          </ul>
        </section>
      </Part>

      <Part id="pemilik" title="Khusus Pemilik Kos" icon={Building2} tone="owner">
        <section>
          <h3>Data tambahan yang kami kumpulkan</h3>
          <ul>
            <li>Bukti kepemilikan atau pengelolaan kos (sertifikat, PBB, atau surat kuasa pengelola).</li>
            <li>Alamat properti, foto kamar, harga, fasilitas, dan aturan kos.</li>
            <li>Nomor rekening pencairan dana sewa (atas nama pemilik atau pengelola yang sah).</li>
            <li>Foto dan rincian klaim potongan deposit yang kamu ajukan.</li>
          </ul>
        </section>
        <section>
          <h3>Yang bisa dilihat Mahasiswa</h3>
          <ul>
            <li>Nama pemilik, nama dan alamat kos, foto kamar, harga, aturan, dan status verifikasi kos.</li>
            <li>Mahasiswa <strong>tidak</strong> bisa melihat bukti kepemilikan, NIK, atau nomor rekeningmu.</li>
          </ul>
        </section>
        <section>
          <h3>Lama penyimpanan</h3>
          <ul>
            <li>Data identitas, rekening, dan transaksi: selama akun aktif + 5 tahun setelah transaksi terakhir.</li>
            <li>Bukti kepemilikan: selama properti terdaftar di platform + 1 tahun.</li>
            <li>Data listing kos yang dihapus: dihapus dari tampilan publik seketika, arsip internal disimpan 1 tahun.</li>
          </ul>
        </section>
      </Part>
    </LegalLayout>
  )
}

// =====================================================================
// Syarat & Ketentuan
// =====================================================================
export function Terms() {
  return (
    <LegalLayout
      title="Syarat & Ketentuan"
      updated="30 November 2026"
      intro="Dengan membuat akun dan menggunakan Scandinavian Residence, kamu menyetujui ketentuan di bawah ini. Ketentuan Umum berlaku untuk semua pengguna; bagian Mahasiswa dan Pemilik Kos berlaku sesuai peranmu."
    >
      <Part id="umum" title="Ketentuan Umum" icon={ScrollText}>
        <section>
          <h3>1. Tentang layanan</h3>
          <p>Scandinavian Residence mempertemukan mahasiswa dan pemilik kos, lalu mengamankan transaksi lewat rekening escrow milik {PARTNER_PJP}. Kami tidak memegang dana pengguna; kami hanya mengirim instruksi “teruskan” atau “kembalikan” sesuai status sewa.</p>
        </section>
        <section>
          <h3>2. Akun dan verifikasi</h3>
          <ul>
            <li>Pengguna minimal berusia 17 tahun dan memiliki KTP yang sah.</li>
            <li>Satu orang hanya boleh memiliki satu akun per peran, dengan data yang benar dan terbaru.</li>
            <li>Wajib menyelesaikan verifikasi OTP, persetujuan data, e-KYC, dan pembuatan PIN sebelum bertransaksi.</li>
            <li>Jaga kerahasiaan PIN dan OTP. Kerugian akibat membagikan PIN/OTP menjadi tanggung jawab pemilik akun.</li>
          </ul>
        </section>
        <section>
          <h3>3. Larangan</h3>
          <ul>
            <li>Bertransaksi di luar platform untuk menghindari escrow atau biaya.</li>
            <li>Mengunggah foto, dokumen, atau informasi palsu.</li>
            <li>Melecehkan, mengancam, atau menipu pengguna lain maupun petugas CS.</li>
          </ul>
          <p className="mt-2">Pelanggaran dapat berujung pada pembekuan atau penutupan akun.</p>
        </section>
        <section>
          <h3>4. Pengaduan dan bantuan</h3>
          <p>Hubungi kami lewat chat Customer Service atau Pusat Pengaduan. Kami merespons maks. {SLA.complaintResponseHours} jam dan menargetkan penyelesaian {SLA.complaintResolveDays} hari kerja. Jika tidak puas, kamu bisa mengeskalasi ke PJP Mitra dan Bank Indonesia.</p>
        </section>
        <section>
          <h3>5. Mediasi sengketa</h3>
          <p>Keberatan atas potongan deposit diputuskan oleh Tim Mediasi maks. {SLA.mediationDays} hari, berdasarkan foto check-in, check-out, perjanjian sewa, dan argumen kedua pihak. Keputusan mediasi dijalankan otomatis oleh sistem escrow.</p>
        </section>
        <section>
          <h3>6. Status prototype</h3>
          <p>Dokumen ini adalah contoh untuk tugas kuliah. Semua data dan transaksi adalah simulasi, dan layanan ini tidak berizin.</p>
        </section>
      </Part>

      <Part id="mahasiswa" title="Khusus Mahasiswa (Penyewa)" icon={GraduationCap} tone="student">
        <section>
          <h3>Syarat menjadi penyewa</h3>
          <ul>
            <li>Berstatus mahasiswa aktif dan mengunggah KTM yang masih berlaku.</li>
            <li>Menggunakan rekening atas nama sendiri untuk pengembalian deposit.</li>
          </ul>
        </section>
        <section>
          <h3>Kewajiban</h3>
          <ul>
            <li>Membayar pembayaran awal (sewa bulan pertama + deposit + biaya perlindungan {rupiah(FEES.protectionFee)}) ke rekening escrow sebelum batas waktu.</li>
            <li>Membayar sewa bulanan berikutnya tepat waktu sesuai tagihan di aplikasi.</li>
            <li>Mengisi checklist kondisi kamar saat check-in dengan jujur dan disertai foto.</li>
            <li>Mematuhi aturan kos yang tercantum di perjanjian sewa dan menjaga fasilitas kamar.</li>
            <li>Mengajukan check-out lewat aplikasi dan mengisi checklist kondisi keluar.</li>
          </ul>
        </section>
        <section>
          <h3>Hak</h3>
          <ul>
            <li>Dana sewa bulan pertama baru diteruskan ke pemilik setelah kamu mengonfirmasi check-in.</li>
            <li>Jika kamar tidak sesuai saat check-in, kamu berhak membatalkan dan menerima kembali sewa serta deposit.</li>
            <li>Deposit dikembalikan setelah check-out, utuh atau dikurangi potongan yang kamu setujui atau yang diputuskan mediasi.</li>
            <li>Menolak klaim potongan yang tidak berdasar dan meminta mediasi.</li>
          </ul>
        </section>
        <section>
          <h3>Biaya dan pembatalan</h3>
          <ul>
            <li>Biaya perlindungan dibayar sekali dan tidak dikembalikan, kecuali pembatalan karena kamar tidak sesuai.</li>
            <li>Pembatalan sebelum check-in tanpa alasan yang sah dapat dikenai potongan sesuai perjanjian sewa.</li>
          </ul>
        </section>
      </Part>

      <Part id="pemilik" title="Khusus Pemilik Kos" icon={Building2} tone="owner">
        <section>
          <h3>Syarat menjadi pemilik/pengelola</h3>
          <ul>
            <li>Pemilik sah atau pengelola yang mendapat kuasa tertulis, dibuktikan dengan dokumen kepemilikan/pengelolaan.</li>
            <li>Rekening pencairan harus atas nama pemilik atau pengelola yang terverifikasi.</li>
          </ul>
        </section>
        <section>
          <h3>Kewajiban</h3>
          <ul>
            <li>Menampilkan foto, harga, deposit, fasilitas, dan aturan kos yang sesuai kenyataan.</li>
            <li>Menanggapi permintaan sewa (setuju atau minta perubahan) dalam waktu wajar.</li>
            <li>Menyerahkan kamar sesuai kondisi di listing dan mengonfirmasi laporan check-in mahasiswa.</li>
            <li>Tidak meminta pembayaran langsung di luar platform, termasuk deposit atau “uang kunci”.</li>
            <li>Mengajukan klaim potongan deposit hanya untuk kerusakan nyata, disertai foto, dan tidak melebihi nilai deposit.</li>
          </ul>
        </section>
        <section>
          <h3>Hak</h3>
          <ul>
            <li>Menerima sewa bulan pertama setelah check-in dikonfirmasi kedua pihak.</li>
            <li>Menerima sewa bulanan setiap kali mahasiswa membayar tagihan.</li>
            <li>Mengajukan klaim potongan deposit setelah check-out bila ada kerusakan atau pelanggaran perjanjian.</li>
            <li>Mendapat keputusan mediasi yang adil berdasarkan bukti.</li>
          </ul>
        </section>
        <section>
          <h3>Biaya dan pencairan</h3>
          <ul>
            <li>Biaya layanan {rupiah(FEES.monthlyServiceFee)} per transaksi sewa bulanan, dipotong otomatis dari dana yang diteruskan.</li>
            <li>Listing dengan informasi menyesatkan dapat diturunkan dan dana yang belum diteruskan dikembalikan ke mahasiswa.</li>
          </ul>
        </section>
      </Part>
    </LegalLayout>
  )
}

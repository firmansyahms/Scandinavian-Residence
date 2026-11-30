import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Logo } from '@/components/common'
import { ThemeToggle } from '@/lib/theme'
import { SiteFooter } from './Landing'
import { PARTNER_EKYC, PARTNER_PJP } from '@/config/app'
import { FEES } from '@/config/fees'
import { rupiah } from '@/lib/format'

function LegalLayout({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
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
        <div className="mt-8 space-y-8 rounded-xl border border-line bg-card p-6 text-[15px] leading-relaxed text-body sm:p-8 [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-ink [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1.5">
          {children}
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}

export function PrivacyPolicy() {
  return (
    <LegalLayout title="Kebijakan Privasi" updated="30 November 2026">
      <section>
        <h2>Ringkasnya</h2>
        <p>Kami hanya mengumpulkan data yang dibutuhkan untuk memverifikasi identitas, menjalankan escrow, dan menyelesaikan sengketa. Kamu bisa menarik persetujuan kapan saja. Kebijakan ini disusun mengacu pada UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi.</p>
      </section>
      <section>
        <h2>Data yang kami kumpulkan</h2>
        <ul>
          <li>Data akun: nama, email, nomor HP.</li>
          <li>Data identitas: foto KTP, selfie, KTM (mahasiswa), atau bukti kepemilikan/pengelolaan kos (pemilik).</li>
          <li>Foto kondisi kamar saat check-in dan check-out.</li>
          <li>Riwayat transaksi, perjanjian sewa, dan pengaduan.</li>
          <li>Data perangkat dan riwayat login untuk keamanan.</li>
        </ul>
      </section>
      <section>
        <h2>Untuk apa data dipakai</h2>
        <ul>
          <li>Verifikasi identitas (e-KYC) dan pencegahan penipuan.</li>
          <li>Menjalankan instruksi escrow ke Bank/PJP mitra.</li>
          <li>Bukti dalam mediasi sengketa deposit.</li>
          <li>Menanggapi pengaduan.</li>
          <li>Info promo dan riset layanan, hanya jika kamu setuju (opsional).</li>
        </ul>
      </section>
      <section>
        <h2>Siapa yang menerima data</h2>
        <p>{PARTNER_PJP} dan Bank Mitra (simulasi) untuk memproses dana, serta {PARTNER_EKYC} untuk verifikasi identitas. Kami tidak menjual data pribadimu.</p>
      </section>
      <section>
        <h2>Berapa lama disimpan</h2>
        <ul>
          <li>Data identitas dan transaksi: selama akun aktif + 5 tahun setelah sewa terakhir selesai (kewajiban pencatatan transaksi).</li>
          <li>Foto kondisi kamar: sampai 1 tahun setelah sewa selesai.</li>
          <li>Data promo: sampai kamu menarik persetujuan.</li>
        </ul>
      </section>
      <section>
        <h2>Hak kamu</h2>
        <ul>
          <li>Melihat dan mengunduh data pribadimu.</li>
          <li>Memperbaiki data yang salah.</li>
          <li>Menarik persetujuan kapan saja di menu Profil &amp; Privasi.</li>
          <li>Meminta penghapusan data, kecuali yang wajib disimpan menurut aturan.</li>
          <li>Mengajukan pengaduan lewat Pusat Pengaduan.</li>
        </ul>
      </section>
      <section>
        <h2>Kontak</h2>
        <p>Petugas Pelindungan Data (fiktif): privasi@scandinavian-residence.contoh</p>
      </section>
    </LegalLayout>
  )
}

export function Terms() {
  return (
    <LegalLayout title="Syarat & Ketentuan" updated="30 November 2026">
      <section>
        <h2>1. Tentang layanan</h2>
        <p>Scandinavian Residence membantu mahasiswa dan pemilik kos bertransaksi lewat rekening escrow milik {PARTNER_PJP}. Kami tidak memegang dana pengguna. Kami hanya mengirim instruksi “teruskan” atau “kembalikan” sesuai status sewa.</p>
      </section>
      <section>
        <h2>2. Akun dan verifikasi</h2>
        <ul>
          <li>Kamu wajib memberikan data yang benar dan menyelesaikan e-KYC.</li>
          <li>Jaga kerahasiaan PIN dan OTP. Kami tidak pernah meminta PIN atau OTP kamu.</li>
        </ul>
      </section>
      <section>
        <h2>3. Alur dana</h2>
        <ul>
          <li>Sewa bulan pertama diteruskan ke pemilik setelah check-in dikonfirmasi kedua pihak.</li>
          <li>Deposit ditahan sampai check-out, lalu dikembalikan setelah dikurangi potongan yang disetujui atau diputuskan mediasi.</li>
          <li>Jika kamar dilaporkan tidak sesuai saat check-in, dana dikembalikan ke mahasiswa.</li>
        </ul>
      </section>
      <section>
        <h2>4. Biaya</h2>
        <ul>
          <li>Biaya perlindungan {rupiah(FEES.protectionFee)}, sekali di awal, dibayar mahasiswa.</li>
          <li>Biaya layanan {rupiah(FEES.monthlyServiceFee)} per transaksi sewa bulanan, dibayar pemilik kos.</li>
          <li>Semua biaya ditampilkan sebelum pembayaran.</li>
        </ul>
      </section>
      <section>
        <h2>5. Potongan deposit dan mediasi</h2>
        <ul>
          <li>Potongan hanya boleh sesuai aturan di perjanjian dan didukung bukti foto.</li>
          <li>Nominal potongan tidak boleh melebihi deposit.</li>
          <li>Keputusan Tim Mediasi didasarkan pada bukti check-in, check-out, perjanjian, dan argumen kedua pihak.</li>
        </ul>
      </section>
      <section>
        <h2>6. Pengaduan</h2>
        <p>Ajukan lewat Pusat Pengaduan. Jika tidak puas, kamu bisa mengeskalasi ke PJP Mitra dan Bank Indonesia.</p>
      </section>
      <section>
        <h2>7. Status prototype</h2>
        <p>Dokumen ini adalah contoh untuk tugas kuliah. Semua data dan transaksi adalah simulasi.</p>
      </section>
    </LegalLayout>
  )
}

/** Isi artikel Kebijakan Privasi dan Syarat & Ketentuan. Ditampilkan di Pusat Bantuan (/bantuan). */
import { PARTNER_EKYC, PARTNER_PJP, SLA } from '@/config/app'
import { FEES } from '@/config/fees'
import { rupiah } from '@/lib/format'

// =====================================================================
// Kebijakan Privasi
// =====================================================================
export function PrivacyGeneral() {
  return (
    <>
      <p>Kebijakan ini menjelaskan data apa yang kami kumpulkan, untuk apa, dan bagaimana kami melindunginya. Disusun mengacu pada UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi.</p>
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
    </>
  )
}

export function PrivacyStudent() {
  return (
    <>
      <p>Bagian ini berlaku tambahan bagi pengguna dengan peran Mahasiswa (penyewa), selain Kebijakan Privasi Umum.</p>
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
    </>
  )
}

export function PrivacyOwner() {
  return (
    <>
      <p>Bagian ini berlaku tambahan bagi pengguna dengan peran Pemilik Kos, selain Kebijakan Privasi Umum.</p>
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
    </>
  )
}

// =====================================================================
// Syarat & Ketentuan
// =====================================================================
export function TermsGeneral() {
  return (
    <>
      <p>Dengan membuat akun dan menggunakan Scandinavian Residence, kamu menyetujui ketentuan di bawah ini. Ketentuan ini berlaku untuk Mahasiswa dan Pemilik Kos.</p>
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
    </>
  )
}

export function TermsStudent() {
  return (
    <>
      <p>Ketentuan ini berlaku bagi pengguna dengan peran Mahasiswa (penyewa), sebagai tambahan dari Syarat dan Ketentuan Umum.</p>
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
    </>
  )
}

export function TermsOwner() {
  return (
    <>
      <p>Ketentuan ini berlaku bagi pengguna dengan peran Pemilik Kos (atau pengelola), sebagai tambahan dari Syarat dan Ketentuan Umum.</p>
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
    </>
  )
}

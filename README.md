# Scandinavian Residence — prototype escrow kos mahasiswa

Prototype tugas kuliah Teknologi Keuangan. **Semua data dan transaksi adalah simulasi**: tidak ada backend, database, atau payment gateway sungguhan. Data disimpan di state React + `localStorage`.

## Menjalankan

```bash
npm install
npm run dev      # buka http://localhost:5173
npm run build    # build produksi ke folder dist/
```

## Akun demo

| Peran | Tombol di /masuk | PIN | OTP |
|---|---|---|---|
| Mahasiswa | Masuk sebagai Rina (demo) | 123456 | 123456 |
| Pemilik Kos | Masuk sebagai Ibu Sari (demo) | 123456 | 123456 |
| Tim Mediasi | Masuk sebagai Tim Mediasi (demo) | 123456 | 123456 |

Di dalam aplikasi, ganti peran lewat pengalih di atas halaman. Ikuti panel **Skenario Demo** untuk alur lengkap dari pengajuan sewa sampai deposit kembali. **Reset data demo** mengembalikan semua data ke kondisi awal.

## Yang perlu kamu ubah

- **Link kuesioner**: `FEEDBACK_URL` di `src/config/app.ts`.
- **Angka biaya**: semua di `src/config/fees.ts`.
- **Target waktu (SLA)** pengaduan dan mediasi: `SLA` di `src/config/app.ts`.

## Struktur

- `src/store/` — tipe data, data awal (`seed.ts`), dan semua perubahan status escrow (`actions.ts`).
- `src/pages/` — landing, legal, onboarding (daftar → OTP → persetujuan data → e-KYC → PIN), dan halaman aplikasi.
- `src/components/` — komponen UI bergaya shadcn, timeline escrow, checklist kondisi kamar, alur pembayaran.

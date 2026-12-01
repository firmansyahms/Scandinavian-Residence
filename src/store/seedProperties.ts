import { FEES } from '@/config/fees'
import { PHOTOS } from '@/lib/images'
import type { Property, Room } from './types'

/** Foto kamar tambahan untuk kos dummy (fallback otomatis jika gagal dimuat). */
const U = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=70`
const EXTRA = [
  U('photo-1502672260266-1c1ef2d93688'),
  U('photo-1554995207-c18c203602cb'),
  U('photo-1598928506311-c55ded91a20c'),
  U('photo-1616594039964-ae9021a400a0'),
  U('photo-1631049307264-da0ec9d70304'),
]

const room = (id: string, name: string, price: number, facilities: string[], deposit = price): Room => ({ id, name, price, deposit, facilities })
const BASIC = ['Kasur', 'Lemari', 'Meja', 'Kipas']
const PLUS = ['Kasur', 'Lemari', 'Meja', 'AC', 'KM dalam']
/** Kumpulan foto (semua sudah dipakai & terbukti termuat) untuk kos tambahan. */
const POOL = [PHOTOS.room1, PHOTOS.room2, PHOTOS.room3, PHOTOS.room4, PHOTOS.room5, ...EXTRA]

/**
 * Semua kos terverifikasi. Kos lama (Melati, Cemara Asri, Rumah Teduh) memakai id yang sama
 * sehingga data sewa demo tetap tersambung.
 */
export function buildProperties(): Property[] {
  const R = FEES.sampleRent
  const D = FEES.sampleDeposit
  return [
    {
      id: 'p-melati', name: 'Kos Melati', address: 'Gg. Melati No. 12, Pogung Baru', city: 'Yogyakarta', ownerId: 'u-sari', verified: true, photo: PHOTOS.room1,
      location: { area: 'pogung', near: [{ id: 'ugm', km: 0.6 }, { id: 'uny', km: 1.8 }, { id: 'st-tugu', km: 4.5 }] },
      rooms: [
        { id: 'k1', name: 'Kamar 1', price: R, deposit: D, facilities: ['Kasur', 'Lemari', 'Meja', 'Kipas', 'KM dalam'] },
        { id: 'k2', name: 'Kamar 2', price: R, deposit: D, facilities: ['Kasur', 'Lemari', 'Meja', 'AC', 'KM dalam'] },
        { id: 'k3', name: 'Kamar 3', price: R, deposit: D, facilities: ['Kasur', 'Lemari', 'Meja', 'Kipas', 'KM dalam'] },
      ],
    },
    {
      id: 'p-cemara', name: 'Kos Cemara Asri', address: 'Jl. Palakali No. 5, Kukusan', city: 'Depok', ownerId: 'u-hendra', verified: true, photo: PHOTOS.room2,
      location: { area: 'kukusan', near: [{ id: 'ui', km: 0.9 }, { id: 'st-ui', km: 1.2 }, { id: 'gunadarma', km: 3.4 }] },
      rooms: [
        room('c1', 'Kamar A1', 950_000, ['Kasur', 'Lemari', 'Kipas', 'KM luar']),
        room('c2', 'Kamar A2', 1_050_000, ['Kasur', 'Lemari', 'Meja', 'Kipas', 'KM dalam'], 1_000_000),
      ],
    },
    {
      id: 'p-teduh', name: 'Rumah Teduh Residence', address: 'Jl. Teuku Umar No. 21, Dipatiukur', city: 'Bandung', ownerId: 'u-lestari', verified: true, photo: PHOTOS.room3,
      location: { area: 'dipatiukur', near: [{ id: 'itb', km: 1.1 }, { id: 'st-bandung', km: 3.6 }] },
      rooms: [room('t1', 'Studio 1', 1_500_000, ['Kasur', 'Lemari', 'Meja', 'AC', 'KM dalam', 'Dapur kecil'])],
    },

    // ---------- Kos dummy tambahan ----------
    {
      id: 'p-seturan', name: 'Kos Seturan Indah', address: 'Jl. Seturan Raya Gg. Kenari No. 8', city: 'Yogyakarta', ownerId: 'u-lestari', verified: true, photo: PHOTOS.room5,
      location: { area: 'seturan', near: [{ id: 'uny', km: 1.1 }, { id: 'ugm', km: 2.6 }, { id: 'st-lempuyangan', km: 4.2 }] },
      rooms: [room('s1', 'Kamar 1', 850_000, BASIC), room('s2', 'Kamar 2', 1_100_000, PLUS)],
    },
    {
      id: 'p-tamantirto', name: 'Kos Hijau Tamantirto', address: 'Jl. Brawijaya Gg. Sawo No. 3', city: 'Yogyakarta', ownerId: 'u-hendra', verified: true, photo: EXTRA[0],
      location: { area: 'tamantirto', near: [{ id: 'umy', km: 0.7 }, { id: 'st-tugu', km: 8.5 }] },
      rooms: [room('h1', 'Kamar Bawah', 750_000, BASIC), room('h2', 'Kamar Atas', 900_000, [...BASIC, 'KM dalam'])],
    },
    {
      id: 'p-margonda', name: 'Wisma Margonda', address: 'Jl. Margonda Raya Gg. Kober No. 17', city: 'Depok', ownerId: 'u-sari', verified: true, photo: EXTRA[1],
      location: { area: 'margonda', near: [{ id: 'gunadarma', km: 0.8 }, { id: 'ui', km: 1.6 }, { id: 'st-pondokcina', km: 0.5 }] },
      rooms: [room('m1', 'Kamar 101', 1_300_000, PLUS), room('m2', 'Kamar 102', 1_300_000, PLUS), room('m3', 'Kamar 201', 1_150_000, [...BASIC, 'KM dalam'])],
    },
    {
      id: 'p-sukapura', name: 'Sukapura Student House', address: 'Jl. Sukabirus No. 40, Sukapura', city: 'Bandung', ownerId: 'u-lestari', verified: true, photo: EXTRA[2],
      location: { area: 'sukapura', near: [{ id: 'telu', km: 0.6 }, { id: 'st-bandung', km: 14 }] },
      rooms: [room('sp1', 'Kamar A', 1_000_000, [...BASIC, 'KM dalam']), room('sp2', 'Kamar B', 1_250_000, PLUS)],
    },
    {
      id: 'p-jatinangor', name: 'Kos Asri Jatinangor', address: 'Jl. Raya Jatinangor Gg. Ciseke No. 9', city: 'Sumedang', ownerId: 'u-hendra', verified: true, photo: EXTRA[3],
      location: { area: 'jatinangor', near: [{ id: 'unpad', km: 0.5 }] },
      rooms: [room('j1', 'Kamar 1', 800_000, BASIC), room('j2', 'Kamar 2', 800_000, BASIC)],
    },
    {
      id: 'p-tembalang', name: 'Kos Tembalang Permai', address: 'Jl. Banjarsari Selatan No. 14', city: 'Semarang', ownerId: 'u-sari', verified: true, photo: EXTRA[4],
      location: { area: 'tembalang', near: [{ id: 'undip', km: 0.8 }, { id: 'st-tawang', km: 12 }] },
      rooms: [room('tb1', 'Kamar 1', 900_000, [...BASIC, 'KM dalam']), room('tb2', 'Kamar 2', 1_200_000, PLUS)],
    },
    {
      id: 'p-mulyorejo', name: 'Kos Airlangga Mulyorejo', address: 'Jl. Mulyorejo Utara No. 22', city: 'Surabaya', ownerId: 'u-lestari', verified: true, photo: PHOTOS.room4,
      location: { area: 'mulyorejo', near: [{ id: 'unair', km: 0.6 }, { id: 'its', km: 2.9 }, { id: 'st-gubeng', km: 5.8 }] },
      rooms: [room('ml1', 'Kamar 1', 1_100_000, PLUS)],
    },
    {
      id: 'p-keputih', name: 'Kos Keputih Nyaman', address: 'Jl. Keputih Tegal No. 31', city: 'Surabaya', ownerId: 'u-hendra', verified: true, photo: EXTRA[0],
      location: { area: 'keputih', near: [{ id: 'its', km: 0.7 }, { id: 'unair', km: 3.8 }, { id: 'st-gubeng', km: 7.2 }] },
      rooms: [room('kp1', 'Kamar 1', 950_000, [...BASIC, 'KM dalam']), room('kp2', 'Kamar 2', 1_350_000, [...PLUS, 'Dapur kecil'])],
    },
    {
      id: 'p-dinoyo', name: 'Kos Dinoyo Sejahtera', address: 'Jl. MT Haryono Gg. 13 No. 6', city: 'Malang', ownerId: 'u-sari', verified: true, photo: EXTRA[2],
      location: { area: 'lowokwaru', near: [{ id: 'ub', km: 0.9 }, { id: 'um', km: 1.3 }, { id: 'st-malang', km: 4.1 }] },
      rooms: [room('d1', 'Kamar 1', 700_000, BASIC), room('d2', 'Kamar 2', 950_000, [...BASIC, 'KM dalam'])],
    },
    {
      id: 'p-dramaga', name: 'Kos Babakan Raya', address: 'Jl. Babakan Raya No. 45', city: 'Bogor', ownerId: 'u-lestari', verified: true, photo: EXTRA[3],
      location: { area: 'dramaga', near: [{ id: 'ipb', km: 0.6 }, { id: 'st-bogor', km: 10.5 }] },
      rooms: [room('br1', 'Kamar 1', 850_000, [...BASIC, 'KM dalam'])],
    },
    {
      id: 'p-rawamangun', name: 'Kos Rawamangun Asri', address: 'Jl. Pemuda Asli No. 11', city: 'Jakarta Timur', ownerId: 'u-hendra', verified: true, photo: EXTRA[1],
      location: { area: 'rawamangun', near: [{ id: 'unj', km: 0.5 }, { id: 'ht-rawamangun', km: 0.4 }] },
      rooms: [room('rw1', 'Kamar 1', 1_400_000, PLUS), room('rw2', 'Kamar 2', 1_250_000, [...BASIC, 'KM dalam'])],
    },
    {
      id: 'p-kemanggisan', name: 'Kemanggisan Hub', address: 'Jl. Kemanggisan Ilir III No. 20', city: 'Jakarta Barat', ownerId: 'u-sari', verified: true, photo: EXTRA[4],
      location: { area: 'kemanggisan', near: [{ id: 'binus', km: 0.4 }, { id: 'st-palmerah', km: 1.9 }, { id: 'trisakti', km: 3.1 }] },
      rooms: [room('kh1', 'Studio A', 1_800_000, [...PLUS, 'Dapur kecil']), room('kh2', 'Studio B', 1_650_000, PLUS)],
    },
    {
      id: 'p-jimbaran', name: 'Jimbaran Breeze Kost', address: 'Jl. Raya Kampus Unud Gg. Merpati No. 2', city: 'Bali', ownerId: 'u-lestari', verified: true, photo: PHOTOS.room5,
      location: { area: 'jimbaran', near: [{ id: 'unud', km: 0.9 }] },
      rooms: [room('jb1', 'Kamar 1', 1_200_000, PLUS)],
    },
    // ---------- 20 kos tambahan ----------
    {
      id: 'p-karangmalang', name: 'Kos Karangmalang Residence', address: 'Jl. Karangmalang Blok C No. 7', city: 'Yogyakarta', ownerId: 'u-lestari', verified: true, photo: POOL[0],
      location: { area: 'seturan', near: [{ id: 'uny', km: 0.4 }, { id: 'ugm', km: 1.9 }, { id: 'st-lempuyangan', km: 3.8 }] },
      rooms: [room('km1', 'Kamar 1', 1_050_000, [...BASIC, 'KM dalam', 'WiFi']), room('km2', 'Kamar 2', 1_350_000, [...PLUS, 'WiFi'])],
    },
    {
      id: 'p-pogunglor', name: 'Pogung Lor Homestay', address: 'Jl. Pogung Lor Gg. Mawar No. 15', city: 'Yogyakarta', ownerId: 'u-sari', verified: true, photo: POOL[1],
      location: { area: 'pogung', near: [{ id: 'ugm', km: 0.9 }, { id: 'st-tugu', km: 4.8 }] },
      rooms: [room('pl1', 'Kamar A', 900_000, [...BASIC, 'WiFi', 'Parkir motor']), room('pl2', 'Kamar B', 1_100_000, [...BASIC, 'KM dalam', 'WiFi', 'Parkir motor'])],
    },
    {
      id: 'p-kober', name: 'Kos Kober Minimalis', address: 'Jl. Kober Raya No. 28, Beji', city: 'Depok', ownerId: 'u-hendra', verified: true, photo: POOL[2],
      location: { area: 'margonda', near: [{ id: 'ui', km: 1.1 }, { id: 'gunadarma', km: 1.4 }, { id: 'st-pondokcina', km: 0.7 }] },
      rooms: [room('kb1', 'Kamar 101', 1_250_000, [...PLUS, 'WiFi']), room('kb2', 'Kamar 102', 1_250_000, [...PLUS, 'WiFi']), room('kb3', 'Kamar 201', 1_100_000, [...BASIC, 'KM dalam', 'WiFi'])],
    },
    {
      id: 'p-kukusanteknik', name: 'Griya Kukusan Teknik', address: 'Jl. Kukusan Teknik Gg. Hj. Amat No. 4', city: 'Depok', ownerId: 'u-lestari', verified: true, photo: POOL[3],
      location: { area: 'kukusan', near: [{ id: 'ui', km: 0.7 }, { id: 'st-ui', km: 1.5 }] },
      rooms: [room('kt1', 'Kamar 1', 1_000_000, [...BASIC, 'KM dalam', 'Laundry']), room('kt2', 'Kamar 2', 1_450_000, [...PLUS, 'WiFi', 'Laundry'])],
    },
    {
      id: 'p-cisitu', name: 'Kos Cisitu Lama', address: 'Jl. Cisitu Lama No. 52, Dago', city: 'Bandung', ownerId: 'u-hendra', verified: true, photo: POOL[4],
      location: { area: 'dipatiukur', near: [{ id: 'itb', km: 0.8 }, { id: 'st-bandung', km: 4.0 }] },
      rooms: [room('cs1', 'Kamar 1', 1_300_000, [...BASIC, 'KM dalam', 'WiFi']), room('cs2', 'Kamar 2', 1_600_000, [...PLUS, 'WiFi'])],
    },
    {
      id: 'p-sukabirus', name: 'Kos Sukabirus Indah', address: 'Jl. Sukabirus Gg. Al-Ikhlas No. 12', city: 'Bandung', ownerId: 'u-sari', verified: true, photo: POOL[5],
      location: { area: 'sukapura', near: [{ id: 'telu', km: 0.4 }, { id: 'st-bandung', km: 13.5 }] },
      rooms: [room('sb1', 'Kamar 1', 850_000, [...BASIC, 'WiFi', 'Parkir motor']), room('sb2', 'Kamar 2', 950_000, [...BASIC, 'KM dalam', 'WiFi', 'Parkir motor'])],
    },
    {
      id: 'p-dago', name: 'Dago Asri Residence', address: 'Jl. Ir. H. Juanda Gg. Tubagus No. 9', city: 'Bandung', ownerId: 'u-lestari', verified: true, photo: POOL[6],
      location: { area: 'dipatiukur', near: [{ id: 'itb', km: 1.5 }, { id: 'st-bandung', km: 4.6 }] },
      rooms: [room('dg1', 'Studio 1', 2_100_000, [...PLUS, 'Dapur kecil', 'WiFi', 'Laundry']), room('dg2', 'Studio 2', 2_200_000, [...PLUS, 'Dapur kecil', 'WiFi', 'Laundry'])],
    },
    {
      id: 'p-ciseke', name: 'Kos Ciseke Hijau', address: 'Jl. Ciseke Besar No. 31, Jatinangor', city: 'Sumedang', ownerId: 'u-hendra', verified: true, photo: POOL[7],
      location: { area: 'jatinangor', near: [{ id: 'unpad', km: 0.7 }] },
      rooms: [room('ck1', 'Kamar 1', 750_000, [...BASIC, 'Parkir motor']), room('ck2', 'Kamar 2', 900_000, [...BASIC, 'KM dalam', 'Parkir motor'])],
    },
    {
      id: 'p-banjarsari', name: 'Kos Banjarsari Indah', address: 'Jl. Banjarsari Raya No. 40, Tembalang', city: 'Semarang', ownerId: 'u-sari', verified: true, photo: POOL[8],
      location: { area: 'tembalang', near: [{ id: 'undip', km: 0.5 }, { id: 'st-tawang', km: 11.5 }] },
      rooms: [room('bs1', 'Kamar 1', 800_000, [...BASIC, 'KM dalam', 'WiFi']), room('bs2', 'Kamar 2', 1_150_000, [...PLUS, 'WiFi'])],
    },
    {
      id: 'p-ngesrep', name: 'Ngesrep Student Kost', address: 'Jl. Ngesrep Timur V No. 18', city: 'Semarang', ownerId: 'u-lestari', verified: true, photo: POOL[9],
      location: { area: 'tembalang', near: [{ id: 'undip', km: 1.8 }, { id: 'st-tawang', km: 10 }] },
      rooms: [room('ng1', 'Kamar 1', 700_000, [...BASIC, 'Parkir motor', 'Laundry'])],
    },
    {
      id: 'p-gebang', name: 'Kos Gebang Lor', address: 'Jl. Gebang Lor No. 66, Sukolilo', city: 'Surabaya', ownerId: 'u-hendra', verified: true, photo: POOL[0],
      location: { area: 'keputih', near: [{ id: 'its', km: 0.9 }, { id: 'unair', km: 3.2 }, { id: 'st-gubeng', km: 6.5 }] },
      rooms: [room('gb1', 'Kamar 1', 1_000_000, [...BASIC, 'KM dalam', 'WiFi']), room('gb2', 'Kamar 2', 1_300_000, [...PLUS, 'WiFi', 'Parkir motor'])],
    },
    {
      id: 'p-karangmenjangan', name: 'Kos Karangmenjangan', address: 'Jl. Karangmenjangan No. 21', city: 'Surabaya', ownerId: 'u-sari', verified: true, photo: POOL[1],
      location: { area: 'mulyorejo', near: [{ id: 'unair', km: 1.2 }, { id: 'st-gubeng', km: 3.5 }] },
      rooms: [room('kj1', 'Kamar 1', 1_200_000, [...PLUS, 'Laundry']), room('kj2', 'Kamar 2', 950_000, [...BASIC, 'KM dalam'])],
    },
    {
      id: 'p-sumbersari', name: 'Kos Sumbersari Damai', address: 'Jl. Sumbersari Gg. 3 No. 10', city: 'Malang', ownerId: 'u-lestari', verified: true, photo: POOL[2],
      location: { area: 'lowokwaru', near: [{ id: 'um', km: 0.6 }, { id: 'ub', km: 1.1 }, { id: 'st-malang', km: 4.5 }] },
      rooms: [room('sm1', 'Kamar 1', 800_000, [...BASIC, 'WiFi']), room('sm2', 'Kamar 2', 1_000_000, [...BASIC, 'KM dalam', 'WiFi', 'Parkir motor'])],
    },
    {
      id: 'p-kertobrawijaya', name: 'Kos Kerto Brawijaya', address: 'Jl. Kertoraharjo No. 47', city: 'Malang', ownerId: 'u-hendra', verified: true, photo: POOL[3],
      location: { area: 'lowokwaru', near: [{ id: 'ub', km: 0.5 }, { id: 'um', km: 1.6 }, { id: 'st-malang', km: 4.0 }] },
      rooms: [room('kb4', 'Kamar 1', 1_150_000, [...PLUS, 'WiFi']), room('kb5', 'Kamar 2', 1_150_000, [...PLUS, 'WiFi'])],
    },
    {
      id: 'p-cibanteng', name: 'Kos Cibanteng Asri', address: 'Jl. Cibanteng Proyek No. 3, Dramaga', city: 'Bogor', ownerId: 'u-sari', verified: true, photo: POOL[4],
      location: { area: 'dramaga', near: [{ id: 'ipb', km: 1.4 }, { id: 'st-bogor', km: 11 }] },
      rooms: [room('cb1', 'Kamar 1', 750_000, [...BASIC, 'Parkir motor']), room('cb2', 'Kamar 2', 950_000, [...BASIC, 'KM dalam', 'WiFi', 'Parkir motor'])],
    },
    {
      id: 'p-pemuda', name: 'Kos Pemuda Rawamangun', address: 'Jl. Pemuda Gg. Bakti No. 5', city: 'Jakarta Timur', ownerId: 'u-lestari', verified: true, photo: POOL[5],
      location: { area: 'rawamangun', near: [{ id: 'unj', km: 0.8 }, { id: 'ht-rawamangun', km: 0.6 }] },
      rooms: [room('pm1', 'Kamar 1', 1_500_000, [...PLUS, 'WiFi', 'Laundry']), room('pm2', 'Kamar 2', 1_300_000, [...BASIC, 'KM dalam', 'WiFi'])],
    },
    {
      id: 'p-anggrek', name: 'Kos Anggrek Binus', address: 'Jl. Anggrek Cakra No. 14, Kemanggisan', city: 'Jakarta Barat', ownerId: 'u-hendra', verified: true, photo: POOL[6],
      location: { area: 'kemanggisan', near: [{ id: 'binus', km: 0.6 }, { id: 'st-palmerah', km: 2.2 }, { id: 'trisakti', km: 2.8 }] },
      rooms: [room('ag1', 'Kamar 1', 1_900_000, [...PLUS, 'WiFi', 'Laundry']), room('ag2', 'Kamar 2', 1_700_000, [...PLUS, 'WiFi']), room('ag3', 'Kamar 3', 1_400_000, [...BASIC, 'KM dalam', 'WiFi'])],
    },
    {
      id: 'p-bukitjimbaran', name: 'Bukit Jimbaran Kost', address: 'Jl. Bukit Jimbaran Gg. Cempaka No. 8', city: 'Bali', ownerId: 'u-sari', verified: true, photo: POOL[7],
      location: { area: 'jimbaran', near: [{ id: 'unud', km: 1.3 }] },
      rooms: [room('bj1', 'Kamar 1', 1_100_000, [...PLUS, 'Parkir motor']), room('bj2', 'Kamar 2', 1_350_000, [...PLUS, 'WiFi', 'Parkir motor'])],
    },
    {
      id: 'p-tamalanrea', name: 'Kos Tamalanrea Indah', address: 'Jl. Perintis Kemerdekaan Km. 10 No. 22', city: 'Makassar', ownerId: 'u-lestari', verified: true, photo: POOL[8],
      location: { area: 'tamalanrea', near: [{ id: 'unhas', km: 0.6 }] },
      rooms: [room('tm1', 'Kamar 1', 850_000, [...BASIC, 'KM dalam', 'WiFi']), room('tm2', 'Kamar 2', 1_100_000, [...PLUS, 'WiFi'])],
    },
    {
      id: 'p-padangbulan', name: 'Padang Bulan Residence', address: 'Jl. Jamin Ginting Gg. Sipirok No. 6', city: 'Medan', ownerId: 'u-hendra', verified: true, photo: POOL[9],
      location: { area: 'padangbulan', near: [{ id: 'usu', km: 0.5 }] },
      rooms: [room('pb1', 'Kamar 1', 900_000, [...BASIC, 'KM dalam', 'WiFi']), room('pb2', 'Kamar 2', 1_250_000, [...PLUS, 'WiFi', 'Laundry'])],
    },
  ]
}

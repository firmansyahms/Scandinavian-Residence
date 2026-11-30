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
  ]
}

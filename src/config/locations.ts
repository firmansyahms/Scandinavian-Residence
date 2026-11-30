/**
 * Katalog lokasi untuk pencarian kos (Kampus / Area / Stasiun & Halte).
 * Nama tempat asli; kos yang terhubung tetap data simulasi.
 */

export type LocType = 'kampus' | 'area' | 'stasiun'

export interface Place {
  id: string
  type: LocType
  /** Nama pendek untuk chip, mis. "UGM" */
  short: string
  /** Nama lengkap */
  name: string
  city: string
}

export const LOC_TYPE_LABEL: Record<LocType, string> = {
  kampus: 'Kampus',
  area: 'Area',
  stasiun: 'Stasiun & Halte',
}

/** Koordinat perkiraan pusat kota, untuk fitur "lokasi sekitar saya". */
export const CITIES: { name: string; lat: number; lng: number }[] = [
  { name: 'Bali', lat: -8.65, lng: 115.22 },
  { name: 'Bandung', lat: -6.9, lng: 107.61 },
  { name: 'Bogor', lat: -6.6, lng: 106.8 },
  { name: 'Depok', lat: -6.4, lng: 106.82 },
  { name: 'Jakarta Barat', lat: -6.17, lng: 106.79 },
  { name: 'Jakarta Timur', lat: -6.23, lng: 106.9 },
  { name: 'Makassar', lat: -5.14, lng: 119.42 },
  { name: 'Malang', lat: -7.97, lng: 112.63 },
  { name: 'Medan', lat: 3.59, lng: 98.67 },
  { name: 'Semarang', lat: -7.0, lng: 110.42 },
  { name: 'Sumedang', lat: -6.93, lng: 107.77 },
  { name: 'Surabaya', lat: -7.26, lng: 112.75 },
  { name: 'Yogyakarta', lat: -7.8, lng: 110.37 },
]

const k = (id: string, short: string, name: string, city: string): Place => ({ id, type: 'kampus', short, name, city })
const a = (id: string, name: string, city: string): Place => ({ id, type: 'area', short: name, name, city })
const s = (id: string, short: string, name: string, city: string): Place => ({ id, type: 'stasiun', short, name, city })

export const PLACES: Place[] = [
  // Kampus
  k('ugm', 'UGM', 'Universitas Gadjah Mada', 'Yogyakarta'),
  k('uny', 'UNY', 'Universitas Negeri Yogyakarta', 'Yogyakarta'),
  k('umy', 'UMY', 'Universitas Muhammadiyah Yogyakarta', 'Yogyakarta'),
  k('ui', 'UI', 'Universitas Indonesia', 'Depok'),
  k('gunadarma', 'Gunadarma', 'Universitas Gunadarma Depok', 'Depok'),
  k('itb', 'ITB', 'Institut Teknologi Bandung', 'Bandung'),
  k('telu', 'Telkom University', 'Telkom University', 'Bandung'),
  k('unpad', 'UNPAD Jatinangor', 'Universitas Padjadjaran Jatinangor', 'Sumedang'),
  k('undip', 'UNDIP', 'Universitas Diponegoro', 'Semarang'),
  k('unair', 'UNAIR', 'Universitas Airlangga', 'Surabaya'),
  k('its', 'ITS', 'Institut Teknologi Sepuluh Nopember', 'Surabaya'),
  k('ub', 'UB', 'Universitas Brawijaya', 'Malang'),
  k('um', 'UM', 'Universitas Negeri Malang', 'Malang'),
  k('ipb', 'IPB', 'IPB University', 'Bogor'),
  k('unj', 'UNJ', 'Universitas Negeri Jakarta', 'Jakarta Timur'),
  k('binus', 'BINUS', 'BINUS University Kemanggisan', 'Jakarta Barat'),
  k('trisakti', 'Trisakti', 'Universitas Trisakti', 'Jakarta Barat'),
  k('unud', 'UNUD', 'Universitas Udayana Jimbaran', 'Bali'),
  k('unhas', 'UNHAS', 'Universitas Hasanuddin', 'Makassar'),
  k('usu', 'USU', 'Universitas Sumatera Utara', 'Medan'),

  // Area
  a('pogung', 'Pogung', 'Yogyakarta'),
  a('seturan', 'Seturan', 'Yogyakarta'),
  a('tamantirto', 'Tamantirto', 'Yogyakarta'),
  a('kukusan', 'Kukusan', 'Depok'),
  a('margonda', 'Margonda', 'Depok'),
  a('dipatiukur', 'Dipatiukur', 'Bandung'),
  a('sukapura', 'Sukapura', 'Bandung'),
  a('jatinangor', 'Jatinangor', 'Sumedang'),
  a('tembalang', 'Tembalang', 'Semarang'),
  a('mulyorejo', 'Mulyorejo', 'Surabaya'),
  a('keputih', 'Keputih', 'Surabaya'),
  a('lowokwaru', 'Lowokwaru', 'Malang'),
  a('dramaga', 'Babakan Dramaga', 'Bogor'),
  a('rawamangun', 'Rawamangun', 'Jakarta Timur'),
  a('kemanggisan', 'Kemanggisan', 'Jakarta Barat'),
  a('jimbaran', 'Jimbaran', 'Bali'),
  a('tamalanrea', 'Tamalanrea', 'Makassar'),
  a('padangbulan', 'Padang Bulan', 'Medan'),

  // Stasiun & halte
  s('st-tugu', 'Stasiun Tugu', 'Stasiun Yogyakarta (Tugu)', 'Yogyakarta'),
  s('st-lempuyangan', 'Stasiun Lempuyangan', 'Stasiun Lempuyangan', 'Yogyakarta'),
  s('st-ui', 'Stasiun UI', 'Stasiun Universitas Indonesia', 'Depok'),
  s('st-pondokcina', 'Stasiun Pondok Cina', 'Stasiun Pondok Cina', 'Depok'),
  s('st-bandung', 'Stasiun Bandung', 'Stasiun Bandung', 'Bandung'),
  s('st-tawang', 'Stasiun Tawang', 'Stasiun Semarang Tawang', 'Semarang'),
  s('st-gubeng', 'Stasiun Gubeng', 'Stasiun Surabaya Gubeng', 'Surabaya'),
  s('st-malang', 'Stasiun Malang', 'Stasiun Malang Kotabaru', 'Malang'),
  s('st-bogor', 'Stasiun Bogor', 'Stasiun Bogor', 'Bogor'),
  s('ht-rawamangun', 'Halte Pemuda Rawamangun', 'Halte TransJakarta Pemuda Rawamangun', 'Jakarta Timur'),
  s('st-palmerah', 'Stasiun Palmerah', 'Stasiun Palmerah', 'Jakarta Barat'),
]

/** Chip "Pencarian Populer" per tab. */
export const POPULAR: Record<LocType, string[]> = {
  kampus: ['ugm', 'ui', 'itb', 'unpad', 'undip', 'unair', 'ub', 'uny', 'ipb', 'binus'],
  area: ['pogung', 'margonda', 'dipatiukur', 'jatinangor', 'tembalang', 'keputih', 'lowokwaru'],
  stasiun: ['st-tugu', 'st-ui', 'st-pondokcina', 'st-bandung', 'st-gubeng', 'ht-rawamangun'],
}

export const placeById = (id: string) => PLACES.find((p) => p.id === id)

export function formatKm(km: number) {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toLocaleString('id-ID', { maximumFractionDigits: 1 })} km`
}

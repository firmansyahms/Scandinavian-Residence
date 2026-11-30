export function rupiah(n: number) {
  const sign = n < 0 ? '-' : ''
  return sign + 'Rp' + Math.abs(Math.round(n)).toLocaleString('id-ID')
}

const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']

export function tanggal(iso?: string | null) {
  if (!iso) return '—'
  const d = new Date(iso)
  if (isNaN(d.getTime())) return '—'
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

export function tanggalWaktu(iso?: string | null) {
  if (!iso) return '—'
  const d = new Date(iso)
  if (isNaN(d.getTime())) return '—'
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${tanggal(iso)}, ${hh}.${mm} WIB`
}

export function bulanTahun(iso: string) {
  const d = new Date(iso)
  return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

export function maskNik(nik: string) {
  if (!nik || nik.length < 8) return '****************'
  return nik.slice(0, 4) + '*'.repeat(nik.length - 8) + nik.slice(-4)
}

export function maskPhone(p: string) {
  if (!p || p.length < 6) return p
  return p.slice(0, 4) + '****' + p.slice(-3)
}

export function daysBetween(a: string | Date, b: string | Date) {
  const ms = new Date(b).getTime() - new Date(a).getTime()
  return Math.ceil(ms / 86400000)
}

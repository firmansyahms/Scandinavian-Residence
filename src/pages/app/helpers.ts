import { useParams } from 'react-router-dom'
import { useStore } from '@/store/store'
import type { Rental, Role } from '@/store/types'

export function useRentalParam() {
  const { id } = useParams()
  const { state, me } = useStore()
  const rental = state.rentals.find((r) => r.id === id)
  const allowed = !!rental && !!me && (me.role === 'mediasi' || rental.studentId === me.id || rental.ownerId === me.id)
  return { rental: allowed ? rental : undefined, me: me!, state }
}

export function visibleRentals(rentals: Rental[], userId: string, role: Role) {
  if (role === 'mediasi') return rentals
  return rentals.filter((r) => (role === 'mahasiswa' ? r.studentId === userId : r.ownerId === userId))
}

export interface NextAction {
  label: string
  to: string
  hint?: string
}

export function nextAction(r: Rental, role: Role): NextAction | null {
  const base = `/app/sewa/${r.id}`
  if (role === 'mahasiswa') {
    switch (r.status) {
      case 'perlu_perubahan':
        return { label: 'Perbarui perjanjian', to: `${base}/ubah`, hint: 'Pemilik meminta perubahan.' }
      case 'menunggu_pembayaran':
        return { label: 'Bayar ke escrow', to: `${base}/bayar`, hint: 'Perjanjian sudah disetujui pemilik.' }
      case 'dana_ditahan':
        return { label: 'Check-in & cek kamar', to: `${base}/checkin`, hint: 'Isi checklist kondisi kamar saat tiba.' }
      case 'sewa_aktif':
        return { label: 'Ajukan check-out', to: `${base}/checkout`, hint: 'Saat kamu akan pindah.' }
      case 'klaim_diajukan':
        return { label: 'Tanggapi klaim potongan', to: base, hint: 'Setujui atau ajukan keberatan.' }
      default:
        return null
    }
  }
  if (role === 'pemilik') {
    switch (r.status) {
      case 'menunggu_persetujuan':
        return { label: 'Tinjau perjanjian', to: base, hint: 'Setujui atau minta perubahan.' }
      case 'checkin_menunggu_pemilik':
        return { label: 'Konfirmasi check-in', to: base, hint: 'Cek checklist dari penyewa.' }
      case 'checkout_diajukan':
        return { label: 'Tinjau check-out', to: base, hint: 'Ajukan klaim atau kembalikan deposit penuh.' }
      default:
        return null
    }
  }
  if (r.status === 'keberatan') return { label: 'Putuskan kasus', to: `/app/sengketa/${r.id}` }
  return null
}

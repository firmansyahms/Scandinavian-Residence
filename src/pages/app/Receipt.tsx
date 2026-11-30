import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Printer } from 'lucide-react'
import { Badge, Button, Card, Money } from '@/components/ui'
import { Logo } from '@/components/common'
import { useStore } from '@/store/store'
import { POSITION_LABEL, TX_LABEL } from '@/store/types'
import { tanggal, tanggalWaktu } from '@/lib/format'
import { PARTNER_PJP } from '@/config/app'
import NotFound from '../NotFound'

export default function Receipt() {
  const { txId } = useParams()
  const { state, me } = useStore()
  const nav = useNavigate()
  const tx = state.transactions.find((t) => t.id === txId)
  if (!tx || !me || (me.role !== 'mediasi' && tx.studentId !== me.id && tx.ownerId !== me.id)) return <NotFound inApp />
  const r = state.rentals.find((x) => x.id === tx.rentalId)
  const student = state.users.find((u) => u.id === tx.studentId)
  const owner = state.users.find((u) => u.id === tx.ownerId)
  const tone = tx.position === 'escrow' ? 'info' : tx.position === 'diteruskan' ? 'success' : 'wood'

  return (
    <div className="mx-auto max-w-2xl">
      <div className="no-print mb-4 flex items-center justify-between">
        <button onClick={() => nav(-1)} className="inline-flex items-center gap-1 text-sm font-semibold text-fjord">
          <ArrowLeft className="h-4 w-4" /> Kembali
        </button>
        <Button variant="outline" size="sm" onClick={() => window.print()}>
          <Printer className="h-4 w-4" /> Cetak / simpan PDF
        </Button>
      </div>
      <Card className="print-card p-6 sm:p-10">
        <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-start">
          <Logo />
          <div className="sm:text-right">
            <p className="text-xs uppercase tracking-wide text-muted">Kuitansi digital</p>
            <p className="font-bold tabular-nums">{tx.receiptNo}</p>
            <p className="text-sm text-muted">{tanggalWaktu(tx.date)}</p>
          </div>
        </div>

        <div className="grid gap-6 border-b border-line py-6 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs uppercase tracking-wide text-muted">Dari</p>
            <p className="mt-1 font-semibold">{tx.fromName}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-muted">Ke</p>
            <p className="mt-1 font-semibold">{tx.toName}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-muted">Para pihak</p>
            <p className="mt-1">Mahasiswa: {student?.name}</p>
            <p>Pemilik: {r?.invitedOwner?.name ?? owner?.name}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-muted">Sewa terkait</p>
            <p className="mt-1">{r ? `${r.propertyName} · ${r.roomName}` : '—'}</p>
            <p className="text-muted">{r?.code} · mulai {tanggal(r?.startDate)}</p>
          </div>
        </div>

        <div className="py-6">
          <p className="mb-3 font-semibold">{TX_LABEL[tx.type]}</p>
          <table className="w-full text-sm">
            <tbody className="divide-y divide-line">
              {tx.breakdown.map((b, i) => (
                <tr key={i}>
                  <td className="py-2 text-muted">{b.label}</td>
                  <td className="py-2 text-right"><Money value={b.amount} /></td>
                </tr>
              ))}
              <tr>
                <td className="pt-3 font-semibold">Total</td>
                <td className="pt-3 text-right text-xl font-bold"><Money value={tx.amount} /></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="space-y-2 rounded-xl bg-bg p-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-muted">Status</span>
            <Badge tone={tone}>{POSITION_LABEL[tx.position]}</Badge>
          </div>
          {tx.method && (
            <div className="flex justify-between">
              <span className="text-muted">Metode</span>
              <span>{tx.method} (simulasi)</span>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <span className="text-muted">Penyedia escrow</span>
            <span className="text-right">{PARTNER_PJP}</span>
          </div>
          {tx.note && <p className="border-t border-line pt-2 text-muted">{tx.note}</p>}
        </div>

        <p className="mt-6 text-center text-xs text-muted">
          Kuitansi ini dibuat otomatis untuk prototype tugas kuliah. Semua transaksi adalah simulasi dan tidak berlaku sebagai bukti pembayaran sungguhan.
        </p>
      </Card>
      <p className="no-print mt-4 text-center text-sm">
        <Link to="/app/riwayat" className="font-semibold text-fjord hover:underline">Lihat semua riwayat transaksi</Link>
      </p>
    </div>
  )
}

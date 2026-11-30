import { Link } from 'react-router-dom'
import { ReceiptText, Wallet } from 'lucide-react'
import { Alert, Badge, ButtonLink, Card, CardHeader, EmptyState, Money, PageHeader } from '@/components/ui'
import { useStore } from '@/store/store'
import { BILL_META, billStatus } from '@/store/derive'
import { bulanTahun, tanggal } from '@/lib/format'
import { FEES, ownerNet } from '@/config/fees'
import { visibleRentals } from './helpers'

export default function Payments() {
  const { me, state } = useStore()
  const role = me!.role
  const rentals = visibleRentals(state.rentals, me!.id, role).filter((r) => r.bills.some((b) => b.paidAt) || r.status === 'menunggu_pembayaran')
  const pendingInitial = rentals.filter((r) => r.status === 'menunggu_pembayaran')

  const all = rentals
    .filter((r) => r.status !== 'menunggu_pembayaran' && r.status !== 'dibatalkan_dana_kembali')
    .flatMap((r) => r.bills.map((b, i) => ({ r, b, i, st: billStatus(b) })))
  const unpaid = all.filter((x) => x.st === 'belum' || x.st === 'terlambat')

  return (
    <div>
      <PageHeader
        title="Pembayaran"
        description={role === 'pemilik' ? `Tagihan sewa dari penyewa. Kamu menerima sewa dikurangi biaya layanan ${FEES.monthlyServiceFee.toLocaleString('id-ID')} rupiah per transaksi.` : role === 'mediasi' ? 'Ringkasan tagihan seluruh sewa (akses baca).' : 'Tagihan sewa bulanan kamu. Semua biaya ditampilkan sebelum membayar.'}
      />

      {role === 'mahasiswa' && pendingInitial.length > 0 && (
        <div className="mb-6 space-y-3">
          {pendingInitial.map((r) => (
            <Alert key={r.id} tone="warning" title={`Pembayaran awal ${r.roomName} menunggu`}>
              Perjanjian sudah disetujui. <Link to={`/app/sewa/${r.id}/bayar`}>Bayar ke escrow sekarang</Link>
            </Alert>
          ))}
        </div>
      )}

      {role === 'mahasiswa' && unpaid.length > 0 && (
        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          {unpaid.map(({ r, b, i, st }) => (
            <Card key={b.id} className={st === 'terlambat' ? 'border-danger/40' : 'border-warning/40'}>
              <div className="flex items-start justify-between gap-3 p-5">
                <div>
                  <p className="text-xs text-muted">{r.propertyName} · {r.roomName} · bulan ke-{i + 1}</p>
                  <p className="font-semibold">Sewa {bulanTahun(b.month)}</p>
                  <p className="mt-2 text-2xl font-bold"><Money value={b.amount} /></p>
                  <p className="text-xs text-muted">Jatuh tempo {tanggal(b.dueDate)}</p>
                </div>
                <Badge tone={BILL_META[st].tone}>{BILL_META[st].label}</Badge>
              </div>
              <div className="border-t border-line px-5 py-3">
                <ButtonLink to={`/app/pembayaran/${r.id}/${b.id}`} className="w-full" size="sm">
                  <Wallet className="h-4 w-4" /> Bayar sekarang
                </ButtonLink>
              </div>
            </Card>
          ))}
        </div>
      )}

      {all.length === 0 ? (
        <EmptyState icon={<ReceiptText className="h-6 w-6" />} title="Belum ada tagihan" description="Tagihan muncul setelah pembayaran awal ke escrow selesai." />
      ) : (
        rentals
          .filter((r) => r.status !== 'menunggu_pembayaran' && r.status !== 'dibatalkan_dana_kembali')
          .map((r) => {
            const student = state.users.find((u) => u.id === r.studentId)
            return (
              <Card key={r.id} className="mb-6 overflow-hidden">
                <CardHeader title={`${r.propertyName} · ${r.roomName}`} description={`${r.code}${role !== 'mahasiswa' ? ` · Penyewa: ${student?.name}` : ''}`} action={<Link to={`/app/sewa/${r.id}`} className="text-sm font-semibold text-fjord hover:underline">Detail</Link>} />
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[560px] text-sm">
                    <thead className="bg-bg/70 text-left text-xs uppercase tracking-wide text-muted">
                      <tr>
                        <th className="px-5 py-2.5 font-semibold">Periode</th>
                        <th className="px-5 py-2.5 font-semibold">Jatuh tempo</th>
                        <th className="px-5 py-2.5 text-right font-semibold">{role === 'pemilik' ? 'Kamu terima' : 'Nominal'}</th>
                        <th className="px-5 py-2.5 font-semibold">Status</th>
                        <th className="px-5 py-2.5"><span className="sr-only">Aksi</span></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {r.bills.map((b, i) => {
                        const st = billStatus(b)
                        return (
                          <tr key={b.id}>
                            <td className="px-5 py-3">
                              <span className="font-medium">{bulanTahun(b.month)}</span>
                              <span className="block text-xs text-muted">Bulan ke-{i + 1}{b.initial ? ' · lewat escrow' : ''}</span>
                            </td>
                            <td className="px-5 py-3 text-muted">{b.initial ? 'Saat pembayaran awal' : tanggal(b.dueDate)}</td>
                            <td className="px-5 py-3 text-right font-medium"><Money value={role === 'pemilik' ? ownerNet(b.amount) : b.amount} /></td>
                            <td className="px-5 py-3"><Badge tone={BILL_META[st].tone}>{BILL_META[st].label}</Badge></td>
                            <td className="px-5 py-3 text-right">
                              {b.txId ? (
                                <Link to={`/app/kuitansi/${b.txId}`} className="text-sm font-semibold text-fjord hover:underline">Kuitansi</Link>
                              ) : role === 'mahasiswa' && (st === 'belum' || st === 'terlambat') ? (
                                <Link to={`/app/pembayaran/${r.id}/${b.id}`} className="text-sm font-semibold text-fjord hover:underline">Bayar</Link>
                              ) : null}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
            )
          })
      )}
    </div>
  )
}

import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Alert, Badge, PageHeader } from '@/components/ui'
import { PaymentFlow } from '@/components/PaymentFlow'
import { useStore } from '@/store/store'
import { payBill } from '@/store/actions'
import { billStatus } from '@/store/derive'
import { monthlyPaymentBreakdown, ownerNet, FEES } from '@/config/fees'
import { bulanTahun, rupiah, tanggal } from '@/lib/format'
import NotFound from '../NotFound'
import { useRentalParam } from './helpers'

export default function BillPayment() {
  const { rental: r, me } = useRentalParam()
  const { billId } = useParams()
  const { act } = useStore()
  const bill = r?.bills.find((b) => b.id === billId)
  const [payable] = useState(() => !!bill && !bill.paidAt)
  if (!r || !bill) return <NotFound inApp />
  const idx = r.bills.indexOf(bill)
  const back = (
    <Link to="/app/pembayaran" className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-fjord">
      <ArrowLeft className="h-4 w-4" /> Pembayaran
    </Link>
  )
  const st = billStatus(bill)
  if (me.role !== 'mahasiswa' || !payable || st === 'mendatang') {
    return (
      <div>
        <PageHeader back={back} title={`Sewa ${bulanTahun(bill.month)}`} />
        {bill.paidAt ? (
          <Alert tone="success" title="Tagihan ini sudah lunas">
            Dibayar {tanggal(bill.paidAt)}. {bill.txId && <Link to={`/app/kuitansi/${bill.txId}`}>Lihat kuitansi</Link>}
          </Alert>
        ) : (
          <Alert tone="warning" title="Tagihan belum bisa dibayar">
            {me.role !== 'mahasiswa' ? 'Hanya mahasiswa yang bisa membayar. Ganti peran ke Mahasiswa.' : 'Tagihan ini belum jatuh periode.'}
          </Alert>
        )}
      </div>
    )
  }
  const b = monthlyPaymentBreakdown(bill.amount)
  return (
    <div>
      <PageHeader back={back} title={`Bayar sewa ${bulanTahun(bill.month)}`} description={`${r.propertyName} · ${r.roomName} · bulan ke-${idx + 1} · jatuh tempo ${tanggal(bill.dueDate)}`} />
      {st === 'terlambat' && <Alert tone="danger" className="mb-6" title="Tagihan terlambat">Segera bayar agar tidak mengganggu hubunganmu dengan pemilik. Tidak ada denda dari Scandinavian Residence.</Alert>}
      <PaymentFlow
        heading="Rincian tagihan bulanan"
        items={b.items}
        total={b.total}
        backTo={`/app/sewa/${r.id}`}
        successTitle="Sewa bulanan lunas"
        successStatus={<Badge tone="success">Diteruskan ke pemilik</Badge>}
        extraNote={<p className="rounded-xl bg-sage-light p-3 text-xs text-body">Kamu tidak dikenai biaya tambahan. Biaya layanan {rupiah(FEES.monthlyServiceFee)} dibayar pemilik kos (dipotong dari dana yang diteruskan).</p>}
        explanation={
          <>
            <p>Untuk sewa bulanan, check-in sudah dikonfirmasi, jadi dana diteruskan dari rekening escrow mitra ke rekening pemilik segera setelah kamu membayar.</p>
            <ul className="space-y-1.5">
              <li>• Pemilik menerima <strong className="text-ink">{rupiah(ownerNet(bill.amount))}</strong> setelah biaya layanan.</li>
              <li>• Deposit {rupiah(r.deposit)} tetap ditahan di escrow sampai kamu pindah.</li>
              <li>• Kuitansi digital langsung tersedia setelah pembayaran.</li>
            </ul>
          </>
        }
        onPay={(method) => act((s) => payBill(s, r.id, bill.id, method))}
      />
    </div>
  )
}

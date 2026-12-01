import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Alert, Badge, PageHeader } from '@/components/ui'
import { PaymentFlow } from '@/components/PaymentFlow'
import { useStore } from '@/store/store'
import { payInitial } from '@/store/actions'
import { initialPaymentBreakdown } from '@/config/fees'
import { PARTNER_PJP } from '@/config/app'
import { rupiah, tanggal } from '@/lib/format'
import NotFound from '../NotFound'
import { useRentalParam } from './helpers'

export default function InitialPayment() {
  const { rental: r, me } = useRentalParam()
  const { act } = useStore()
  const [payable] = useState(() => r?.status === 'menunggu_pembayaran')
  if (!r) return <NotFound inApp />
  const back = (
    <Link to={`/app/sewa/${r.id}`} className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-fjord">
      <ArrowLeft className="h-4 w-4" /> Detail sewa
    </Link>
  )
  if (!payable && r.bills[0].paidAt && me.role === 'mahasiswa') {
    return (
      <div>
        <PageHeader back={back} title="Pembayaran awal" />
        <Alert tone="success" title="Pembayaran awal sudah lunas">
          Dibayar {tanggal(r.bills[0].paidAt)}. {r.bills[0].txId && <Link to={`/app/kuitansi/${r.bills[0].txId}`}>Lihat kuitansi</Link>}
        </Alert>
      </div>
    )
  }
  if (me.role !== 'mahasiswa' || !payable) {
    return (
      <div>
        <PageHeader back={back} title="Pembayaran awal" />
        <Alert tone="warning" title="Pembayaran belum bisa dilakukan">
          {me.role !== 'mahasiswa' ? 'Hanya mahasiswa yang bisa membayar. Ganti peran ke Mahasiswa.' : 'Perjanjian perlu disetujui pemilik terlebih dahulu.'}
        </Alert>
      </div>
    )
  }
  const b = initialPaymentBreakdown(r.rent, r.deposit, r.discounts)
  return (
    <div>
      <PageHeader back={back} title="Pembayaran awal ke escrow" description={`${r.propertyName} · ${r.roomName} · mulai ${tanggal(r.startDate)}`} />
      <PaymentFlow
        heading="Rincian pembayaran awal"
        items={b.items}
        total={b.total}
        backTo={`/app/sewa/${r.id}`}
        successTitle="Pembayaran berhasil"
        successStatus={<Badge tone="info">Dana ditahan di escrow</Badge>}
        explanation={
          <>
            <p>
              Dana kamu masuk ke <strong className="text-ink">rekening escrow {PARTNER_PJP}</strong>, bukan ke rekening pribadi pemilik. Scandinavian Residence tidak memegang dana ini.
            </p>
            <ul className="space-y-2">
              <li>• <strong className="text-ink">Sewa pertama ({rupiah(r.rent)})</strong> diteruskan ke pemilik setelah kamu check-in dan pemilik mengonfirmasi checklist kondisi kamar.</li>
              <li>• <strong className="text-ink">Deposit ({rupiah(r.deposit)})</strong> tetap ditahan sampai kamu pindah, lalu dikembalikan berdasarkan foto kondisi saat masuk dan keluar.</li>
              <li>• <strong className="text-ink">Kamar fiktif atau tidak sesuai?</strong> Laporkan saat check-in dan seluruh dana dikembalikan ke kamu.</li>
              <li>• Biaya perlindungan dipakai untuk layanan escrow, verifikasi, dan mediasi.</li>
              {b.discount > 0 && (
                <li>• <strong className="text-ink">Potongan promo ({rupiah(b.discount)})</strong> ditanggung Scandinavian Residence. Pemilik tetap menerima sewa penuh.</li>
              )}
            </ul>
          </>
        }
        onPay={(method) => act((s) => payInitial(s, r.id, method))}
      />
    </div>
  )
}

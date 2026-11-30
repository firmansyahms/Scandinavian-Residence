import { useMemo, useState, type ReactNode } from 'react'
import { CheckCircle2, Copy, Landmark, Loader2, QrCode, ShieldCheck } from 'lucide-react'
import { Alert, Button, ButtonLink, Card, CardBody, CardHeader, Checkbox, Money, RadioCard } from './ui'
import { PinDialog } from './escrow'
import { useToast } from './common'
import { PARTNER_BANK, PARTNER_PJP } from '@/config/app'
import { randomDigits } from '@/lib/utils'
import { sampleQr } from '@/lib/images'
import { tanggalWaktu } from '@/lib/format'
import { useStore } from '@/store/store'

type Method = 'Virtual Account' | 'QRIS'

export function PaymentFlow({
  heading,
  items,
  total,
  explanation,
  onPay,
  successTitle,
  successStatus,
  backTo,
  extraNote,
}: {
  heading: string
  items: { label: string; amount: number }[]
  total: number
  explanation: ReactNode
  onPay: (method: Method) => string
  successTitle: string
  successStatus: ReactNode
  backTo: string
  extraNote?: ReactNode
}) {
  const { me, state } = useStore()
  const toast = useToast()
  const [agree, setAgree] = useState(false)
  const [method, setMethod] = useState<Method | null>(null)
  const [pinOpen, setPinOpen] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [txId, setTxId] = useState<string>()
  const [touched, setTouched] = useState(false)
  const va = useMemo(() => '8808' + randomDigits(12), [])
  const qr = useMemo(() => sampleQr(va), [va])

  const tx = txId ? state.transactions.find((t) => t.id === txId) : undefined

  if (tx) {
    return (
      <Card className="mx-auto max-w-xl">
        <CardBody className="text-center">
          <div className="mx-auto flex h-14 w-14 animate-pop items-center justify-center rounded-full bg-success-bg text-success">
            <CheckCircle2 className="h-8 w-8" aria-hidden />
          </div>
          <h2 className="mt-4 text-xl font-bold text-ink">{successTitle}</h2>
          <div className="mt-2">{successStatus}</div>
          <div className="mt-6 rounded-xl border border-line bg-bg/60 p-4 text-left text-sm">
            <div className="flex justify-between py-1">
              <span className="text-muted">Nomor transaksi</span>
              <span className="font-semibold tabular-nums">{tx.receiptNo}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-muted">Waktu</span>
              <span className="font-medium">{tanggalWaktu(tx.date)}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-muted">Metode</span>
              <span className="font-medium">{tx.method} (simulasi)</span>
            </div>
            <div className="flex justify-between border-t border-line pt-2 mt-1">
              <span className="font-semibold">Total dibayar</span>
              <Money value={tx.amount} className="font-bold" />
            </div>
          </div>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <ButtonLink to={`/app/kuitansi/${tx.id}`} variant="outline">
              Lihat kuitansi
            </ButtonLink>
            <ButtonLink to={backTo}>Kembali ke detail sewa</ButtonLink>
          </div>
        </CardBody>
      </Card>
    )
  }

  const canPay = agree && method
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        <Card>
          <CardHeader title="1. Rincian biaya" description="Periksa dulu sebelum membayar. Tidak ada biaya tersembunyi." />
          <CardBody>
            <table className="w-full text-sm">
              <caption className="sr-only">{heading}</caption>
              <tbody className="divide-y divide-line">
                {items.map((i) => (
                  <tr key={i.label}>
                    <td className="py-2.5 text-muted">{i.label}</td>
                    <td className="py-2.5 text-right font-medium">
                      <Money value={i.amount} />
                    </td>
                  </tr>
                ))}
                <tr>
                  <td className="pt-3 font-semibold text-ink">Total</td>
                  <td className="pt-3 text-right text-lg font-bold text-ink">
                    <Money value={total} />
                  </td>
                </tr>
              </tbody>
            </table>
            {extraNote && <div className="mt-4">{extraNote}</div>}
          </CardBody>
        </Card>
        <Card>
          <CardHeader icon={<ShieldCheck className="h-5 w-5" />} title="Ke mana dana kamu pergi?" />
          <CardBody className="space-y-3 text-sm text-muted">{explanation}</CardBody>
        </Card>
        <Card>
          <CardHeader title="2. Pilih metode pembayaran" description="Semua metode adalah simulasi, tidak ada uang sungguhan." />
          <CardBody className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <RadioCard name="method" checked={method === 'Virtual Account'} onChange={() => setMethod('Virtual Account')} icon={<Landmark className="h-5 w-5" />} title="Virtual Account" description={PARTNER_BANK} />
              <RadioCard name="method" checked={method === 'QRIS'} onChange={() => setMethod('QRIS')} icon={<QrCode className="h-5 w-5" />} title="QRIS" description="Scan dari aplikasi apa pun (simulasi)" />
            </div>
            {touched && !method && <p className="text-xs font-medium text-danger">Pilih metode pembayaran dulu.</p>}
            {method === 'Virtual Account' && (
              <div className="rounded-xl border border-line bg-bg/60 p-4">
                <p className="text-xs text-muted">Nomor Virtual Account {PARTNER_BANK}</p>
                <div className="mt-1 flex items-center justify-between gap-3">
                  <p className="text-lg font-bold tracking-wider tabular-nums text-ink">{va.replace(/(\d{4})/g, '$1 ').trim()}</p>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      navigator.clipboard?.writeText(va).then(
                        () => toast('Nomor VA disalin.'),
                        () => toast('Gagal menyalin, salin manual ya.', 'error'),
                      )
                    }}
                  >
                    <Copy className="h-4 w-4" /> Salin
                  </Button>
                </div>
                <p className="mt-2 text-xs text-muted">Nomor acak untuk simulasi. Jangan transfer uang sungguhan.</p>
              </div>
            )}
            {method === 'QRIS' && (
              <div className="flex flex-col items-center gap-2 rounded-xl border border-line bg-bg/60 p-4">
                <img src={qr} alt="Gambar QR contoh (tidak bisa dipindai)" className="h-44 w-44 rounded-lg border border-line" />
                <p className="text-xs text-muted">QR contoh, bukan kode pembayaran sungguhan.</p>
              </div>
            )}
          </CardBody>
        </Card>
      </div>
      <div className="lg:sticky lg:top-6 lg:self-start">
        <Card>
          <CardHeader title="3. Konfirmasi" />
          <CardBody className="space-y-4">
            <div className="flex items-end justify-between">
              <span className="text-sm text-muted">Total bayar</span>
              <Money value={total} className="text-2xl font-bold text-ink" />
            </div>
            <Checkbox checked={agree} onChange={setAgree} label="Saya sudah membaca rincian biaya" description="Termasuk kapan dana diteruskan atau dikembalikan." />
            {touched && !agree && <p className="text-xs font-medium text-danger">Centang dulu konfirmasi rincian biaya.</p>}
            <Button
              className="w-full"
              size="lg"
              disabled={processing}
              aria-disabled={!canPay}
              onClick={() => {
                setTouched(true)
                if (canPay) setPinOpen(true)
              }}
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Memproses lewat {PARTNER_PJP}...
                </>
              ) : (
                <>Bayar <Money value={total} /></>
              )}
            </Button>
            <Alert tone="neutral">Pembayaran ini simulasi. Tidak ada dana sungguhan yang berpindah.</Alert>
          </CardBody>
        </Card>
      </div>
      <PinDialog
        open={pinOpen}
        onClose={() => setPinOpen(false)}
        correctPin={me?.pin}
        description={`Bayar ${total.toLocaleString('id-ID')} rupiah via ${method}.`}
        onSuccess={() => {
          setPinOpen(false)
          setProcessing(true)
          setTimeout(() => {
            const id = onPay(method!)
            setProcessing(false)
            setTxId(id)
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }, 1200)
        }}
      />
    </div>
  )
}

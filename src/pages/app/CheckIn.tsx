import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, TriangleAlert } from 'lucide-react'
import { Alert, Button, Card, CardBody, CardHeader, Dialog, Field, PageHeader, Select, Textarea } from '@/components/ui'
import { useToast } from '@/components/common'
import { ChecklistForm } from '@/components/escrow'
import { useStore } from '@/store/store'
import { reportMismatch, submitCheckin } from '@/store/actions'
import { CHECKLIST_ITEMS } from '@/store/seed'
import type { ChecklistItem } from '@/store/types'
import { rupiah } from '@/lib/format'
import NotFound from '../NotFound'
import { useRentalParam } from './helpers'

const REASONS = ['Kos/kamar tidak ada (fiktif)', 'Kamar berbeda dari yang dijanjikan', 'Fasilitas utama tidak tersedia', 'Pemilik tidak bisa dihubungi', 'Lainnya']

export default function CheckIn() {
  const { rental: r, me } = useRentalParam()
  const { act, state } = useStore()
  const nav = useNavigate()
  const toast = useToast()
  const [params] = useSearchParams()
  const [items, setItems] = useState<ChecklistItem[]>(CHECKLIST_ITEMS.map((item) => ({ item, status: 'baik', note: '' })))
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [reportOpen, setReportOpen] = useState(params.get('lapor') === '1')
  const [reason, setReason] = useState(REASONS[0])
  const [detail, setDetail] = useState('')
  const [rErr, setRErr] = useState<string>()
  const [busy, setBusy] = useState(false)

  if (!r) return <NotFound inApp />
  const back = (
    <Link to={`/app/sewa/${r.id}`} className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-fjord">
      <ArrowLeft className="h-4 w-4" /> Detail sewa
    </Link>
  )
  const canCheckin = me.role === 'mahasiswa' && r.status === 'dana_ditahan'
  const canReport = me.role === 'mahasiswa' && ['dana_ditahan', 'checkin_menunggu_pemilik'].includes(r.status)
  const init = state.transactions.find((t) => t.rentalId === r.id && t.type === 'pembayaran_awal')

  if (!canCheckin && !canReport) {
    return (
      <div>
        <PageHeader back={back} title="Check-in" />
        <Alert tone="warning" title="Check-in tidak tersedia">
          {me.role !== 'mahasiswa' ? 'Hanya mahasiswa yang mengisi checklist check-in. Ganti peran ke Mahasiswa.' : 'Check-in hanya bisa dilakukan setelah dana ditahan di escrow dan sebelum dikonfirmasi pemilik.'}
        </Alert>
      </div>
    )
  }

  const submit = () => {
    const er: Record<string, string> = {}
    items.forEach((it) => {
      if (it.status === 'catatan' && it.note.trim().length < 3) er[it.item] = 'Tulis catatan singkat.'
    })
    const noPhoto = items.filter((i) => !i.photo).map((i) => i.item)
    if (noPhoto.length) er._photo = `Lampirkan foto untuk: ${noPhoto.join(', ')}.`
    setErrors(er)
    if (Object.keys(er).length) return toast('Lengkapi checklist dulu ya.', 'error')
    setBusy(true)
    setTimeout(() => {
      act((s) => submitCheckin(s, r.id, { items, note }))
      toast('Checklist terkirim ke pemilik untuk dikonfirmasi.')
      nav(`/app/sewa/${r.id}`)
    }, 600)
  }

  const doReport = () => {
    if (detail.trim().length < 10) return setRErr('Ceritakan singkat apa yang terjadi (min. 10 huruf).')
    act((s) => reportMismatch(s, r.id, `${reason}. ${detail.trim()}`))
    toast('Laporan diterima. Dana dikembalikan ke rekeningmu.')
    nav(`/app/sewa/${r.id}`)
  }

  return (
    <div>
      <PageHeader
        back={back}
        title="Check-in & cek kamar"
        description={`${r.propertyName} · ${r.roomName}. Foto ini jadi bukti saat check-out nanti.`}
        action={
          canReport && (
            <Button variant="outline" className="border-danger/40 text-danger hover:bg-danger-bg" onClick={() => setReportOpen(true)}>
              <TriangleAlert className="h-4 w-4" /> Laporkan kamar tidak sesuai
            </Button>
          )
        }
      />
      {canCheckin ? (
        <div className="space-y-6">
          <Card>
            <CardHeader title="Checklist kondisi kamar" description="Kasur, lemari, meja, kipas/AC, kamar mandi, dinding & lantai, dan kunci." />
            <CardBody>
              <ChecklistForm items={items} onChange={setItems} variant="masuk" errors={errors} />
              {errors._photo && <p className="mt-3 text-sm font-medium text-danger" role="alert">{errors._photo}</p>}
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <Field label="Catatan tambahan (opsional)" htmlFor="note">
                <Textarea id="note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Contoh: Ada bekas paku di dinding dekat jendela." />
              </Field>
            </CardBody>
          </Card>
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            <Button size="lg" onClick={submit} loading={busy}>
              Kirim checklist ke pemilik
            </Button>
          </div>
        </div>
      ) : (
        <Alert tone="info" title="Checklist sudah dikirim">Menunggu konfirmasi pemilik. Kamu masih bisa melaporkan jika kamar tidak sesuai.</Alert>
      )}

      <Dialog
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title="Laporkan kamar tidak sesuai"
        description="Dana tidak akan diteruskan ke pemilik dan dikembalikan ke kamu."
        footer={
          <>
            <Button variant="outline" onClick={() => setReportOpen(false)}>Batal</Button>
            <Button variant="danger" onClick={doReport}>Laporkan & kembalikan dana</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Alasan" htmlFor="reason" required>
            <Select id="reason" value={reason} onChange={(e) => setReason(e.target.value)}>
              {REASONS.map((x) => <option key={x}>{x}</option>)}
            </Select>
          </Field>
          <Field label="Ceritakan singkat" htmlFor="detail" error={rErr} required>
            <Textarea id="detail" value={detail} invalid={!!rErr} onChange={(e) => { setDetail(e.target.value); setRErr(undefined) }} placeholder="Contoh: Alamat yang diberikan ternyata rumah kosong." />
          </Field>
          <Alert tone="wood">Dana {rupiah(init?.amount ?? 0)} (termasuk biaya perlindungan) akan dikembalikan dari rekening escrow.</Alert>
        </div>
      </Dialog>
    </div>
  )
}

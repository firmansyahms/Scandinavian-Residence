import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Plus } from 'lucide-react'
import { Alert, Button, Card, CardBody, CardHeader, Checkbox, Field, Input, PageHeader, Textarea, DL, Money } from '@/components/ui'
import { PhotoPicker, useToast } from '@/components/common'
import { ConditionCompare } from '@/components/escrow'
import { useStore } from '@/store/store'
import { submitClaim } from '@/store/actions'
import { samplePhoto } from '@/lib/images'
import { rupiah } from '@/lib/format'
import NotFound from '../NotFound'
import { useRentalParam } from './helpers'

export default function ClaimPage() {
  const { rental: r, me } = useRentalParam()
  const { act } = useStore()
  const nav = useNavigate()
  const toast = useToast()
  const [items, setItems] = useState<string[]>(() => r?.checkout?.items.filter((i) => i.status === 'catatan').map((i) => i.item) ?? [])
  const [amount, setAmount] = useState('')
  const [photos, setPhotos] = useState<(string | undefined)[]>([undefined])
  const [reason, setReason] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)

  if (!r) return <NotFound inApp />
  const back = (
    <Link to={`/app/sewa/${r.id}`} className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-fjord">
      <ArrowLeft className="h-4 w-4" /> Detail sewa
    </Link>
  )
  if (me.role !== 'pemilik' || r.status !== 'checkout_diajukan') {
    return (
      <div>
        <PageHeader back={back} title="Klaim potongan deposit" />
        <Alert tone="warning" title="Klaim belum tersedia">
          {me.role !== 'pemilik' ? 'Hanya pemilik kos yang bisa mengajukan klaim. Ganti peran ke Pemilik Kos.' : 'Klaim hanya bisa diajukan setelah penyewa mengajukan check-out.'}
        </Alert>
      </div>
    )
  }

  const n = Number(amount.replace(/\D/g, '')) || 0
  const submit = () => {
    const er: Record<string, string> = {}
    if (items.length === 0) er.items = 'Pilih minimal satu item yang rusak.'
    if (!n || n <= 0) er.amount = 'Isi nominal potongan.'
    else if (n > r.deposit) er.amount = `Nominal tidak boleh melebihi deposit (${rupiah(r.deposit)}).`
    if (!photos.some(Boolean)) er.photos = 'Unggah minimal satu foto bukti.'
    if (reason.trim().length < 15) er.reason = 'Jelaskan alasan minimal 15 huruf, sebutkan aturan perjanjian yang relevan.'
    setErrors(er)
    if (Object.keys(er).length) return toast('Ada isian yang perlu diperbaiki.', 'error')
    setBusy(true)
    setTimeout(() => {
      act((s) => submitClaim(s, r.id, me.id, { items, amount: n, photos: photos.filter(Boolean) as string[], reason: reason.trim() }))
      toast('Klaim dikirim ke mahasiswa.')
      nav(`/app/sewa/${r.id}`)
    }, 500)
  }

  return (
    <div>
      <PageHeader back={back} title="Klaim potongan deposit" description={`${r.propertyName} · ${r.roomName}. Potongan harus sesuai aturan perjanjian dan didukung bukti.`} />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="Bandingkan kondisi" description="Item yang berubah ditandai." />
            <CardBody>
              <ConditionCompare rental={r} highlight={items} />
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="1. Item yang rusak" />
            <CardBody className="grid gap-2 sm:grid-cols-2">
              {r.checkout!.items.map((it) => (
                <Checkbox key={it.item} checked={items.includes(it.item)} onChange={(v) => setItems(v ? [...items, it.item] : items.filter((x) => x !== it.item))} label={it.item} description={it.status === 'catatan' ? `Catatan keluar: ${it.note}` : 'Saat keluar: Baik'} />
              ))}
              {errors.items && <p className="text-xs font-medium text-danger sm:col-span-2">{errors.items}</p>}
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="2. Nominal & bukti" />
            <CardBody className="space-y-5">
              <Field label="Nominal potongan (Rp)" htmlFor="amt" error={errors.amount} hint={`Maksimal ${rupiah(r.deposit)} (sebesar deposit).`} required>
                <Input id="amt" inputMode="numeric" value={n ? n.toLocaleString('id-ID') : ''} invalid={!!errors.amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))} placeholder="Contoh: 150.000" />
              </Field>
              <div>
                <p className="mb-2 text-sm font-semibold">Foto bukti <span className="text-danger">*</span></p>
                <div className="grid gap-3 sm:grid-cols-3">
                  {photos.map((p, i) => (
                    <PhotoPicker
                      key={i}
                      label={`bukti ${i + 1}`}
                      value={p}
                      onChange={(v) => setPhotos(photos.map((x, idx) => (idx === i ? v : x)))}
                      sample={() => samplePhoto(items[i] ?? items[0] ?? 'Kerusakan', 'bukti')}
                      sampleLabel="Pakai foto contoh"
                    />
                  ))}
                  {photos.length < 3 && (
                    <button type="button" onClick={() => setPhotos([...photos, undefined])} className="flex aspect-[16/10] items-center justify-center gap-2 rounded-xl border border-dashed border-line text-sm font-semibold text-fjord hover:bg-bg">
                      <Plus className="h-4 w-4" /> Tambah foto
                    </button>
                  )}
                </div>
                {errors.photos && <p className="mt-2 text-xs font-medium text-danger">{errors.photos}</p>}
              </div>
              <Field label="Alasan" htmlFor="why" error={errors.reason} required>
                <Textarea id="why" value={reason} invalid={!!errors.reason} onChange={(e) => setReason(e.target.value)} placeholder="Contoh: Engsel lemari patah, saat check-in kondisinya baik. Sesuai aturan 'kerusakan perabot', biaya perbaikan Rp150.000." />
              </Field>
            </CardBody>
          </Card>
        </div>
        <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card>
            <CardHeader title="Aturan di perjanjian" />
            <CardBody>
              <ul className="space-y-2 text-sm text-muted">
                {r.rules.map((x, i) => (
                  <li key={i}>• {x}</li>
                ))}
              </ul>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <DL rows={[['Deposit', <Money value={r.deposit} />], ['Potongan diajukan', <Money value={-Math.min(n, r.deposit)} />], ['Sisa untuk mahasiswa', <Money value={Math.max(r.deposit - n, 0)} className="font-bold" />]]} />
              <Button size="lg" className="mt-4 w-full" onClick={submit} loading={busy}>
                Kirim klaim
              </Button>
              <p className="mt-2 text-xs text-muted">Mahasiswa bisa menyetujui atau mengajukan keberatan ke Tim Mediasi.</p>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  )
}

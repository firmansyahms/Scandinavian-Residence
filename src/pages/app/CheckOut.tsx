import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Alert, Button, Card, CardBody, CardHeader, Field, Input, PageHeader, Textarea } from '@/components/ui'
import { useToast } from '@/components/common'
import { ChecklistForm, ConditionCompare, validateChecklist } from '@/components/escrow'
import { useStore } from '@/store/store'
import { submitCheckout } from '@/store/actions'
import type { ChecklistItem } from '@/store/types'
import { dateInputValue, addDays, uid } from '@/lib/utils'
import { rupiah } from '@/lib/format'
import NotFound from '../NotFound'
import { useRentalParam } from './helpers'

export default function CheckOut() {
  const { rental: r, me } = useRentalParam()
  const { act } = useStore()
  const nav = useNavigate()
  const toast = useToast()
  const [date, setDate] = useState(dateInputValue(addDays(new Date(), 3)))
  const [items, setItems] = useState<ChecklistItem[]>([])
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)

  if (!r) return <NotFound inApp />
  const back = (
    <Link to={`/app/sewa/${r.id}`} className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-fjord">
      <ArrowLeft className="h-4 w-4" /> Detail sewa
    </Link>
  )
  if (me.role !== 'mahasiswa' || r.status !== 'sewa_aktif') {
    return (
      <div>
        <PageHeader back={back} title="Ajukan check-out" />
        <Alert tone="warning" title="Check-out belum tersedia">
          {me.role !== 'mahasiswa' ? 'Hanya mahasiswa yang mengajukan check-out. Ganti peran ke Mahasiswa.' : 'Check-out hanya bisa diajukan saat masa sewa aktif.'}
        </Alert>
      </div>
    )
  }

  const preview = { ...r, checkout: { date, items, note, submittedAt: '' } }

  const submit = () => {
    const er: Record<string, string> = {}
    if (!date) er.date = 'Pilih tanggal keluar.'
    else if (new Date(date) < addDays(new Date(), -1)) er.date = 'Tanggal keluar tidak boleh di masa lalu.'
    Object.assign(er, validateChecklist(items))
    setErrors(er)
    if (Object.keys(er).length) return toast('Lengkapi isian check-out dulu ya.', 'error')
    setBusy(true)
    setTimeout(() => {
      act((s) => submitCheckout(s, r.id, new Date(date).toISOString(), { items: items.map(({ id: _id, ...it }) => ({ ...it, item: it.item.trim() })), note }))
      toast('Check-out diajukan. Pemilik akan meninjau kondisi kamar.')
      nav(`/app/sewa/${r.id}`)
    }, 600)
  }

  return (
    <div>
      <PageHeader back={back} title="Ajukan check-out" description={`Deposit ${rupiah(r.deposit)} dikembalikan berdasarkan perbandingan kondisi saat masuk dan keluar.`} />
      <div className="space-y-6">
        <Card>
          <CardBody className="max-w-xs">
            <Field label="Tanggal keluar" htmlFor="out" error={errors.date} required>
              <Input id="out" type="date" value={date} invalid={!!errors.date} onChange={(e) => setDate(e.target.value)} />
            </Field>
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Checklist kondisi saat keluar" description="Tambahkan item yang ingin dicatat. Petunjuk nama diambil dari checklist saat check-in." />
          <CardBody>
            <ChecklistForm items={items} onChange={setItems} variant="keluar" errors={errors} suggestions={r.checkin?.items.map((x) => x.item)} />
            {errors._photo && <p className="mt-3 text-sm font-medium text-danger" role="alert">{errors._photo}</p>}
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Perbandingan: saat masuk vs saat keluar" description="Pratinjau yang akan dilihat pemilik dan Tim Mediasi. Hanya item yang sudah kamu tambahkan." />
          <CardBody>
            <ConditionCompare
              rental={preview}
              onlyCheckout
              // Saran sama seperti di checklist keluar: item check-in yang belum ditambahkan.
              suggestions={(r.checkin?.items ?? []).map((x) => x.item).filter((n) => !items.some((it) => it.item.trim().toLowerCase() === n.trim().toLowerCase()))}
              onAdd={(name = '') => {
                // Tambah item ke checklist keluar. Dari tombol kosong: bawa pengguna ke kolom namanya.
                const i = items.length
                setItems([...items, { id: uid('ci'), item: name, status: 'baik', note: '' }])
                if (name) return
                setTimeout(() => {
                  const el = document.getElementById(`ci-name-keluar-${i}`)
                  el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                  el?.focus({ preventScroll: true })
                }, 50)
              }}
            />
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <Field label="Catatan tambahan (opsional)" htmlFor="cnote">
              <Textarea id="cnote" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Contoh: Kamar sudah dibersihkan, kunci diserahkan ke Ibu Sari." />
            </Field>
          </CardBody>
        </Card>
        <div className="flex justify-end">
          <Button size="lg" onClick={submit} loading={busy}>
            Ajukan check-out
          </Button>
        </div>
      </div>
    </div>
  )
}

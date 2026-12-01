import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CheckCircle2, Clock, MessageSquareWarning, Plus } from 'lucide-react'
import { Badge, Button, Card, CardBody, CardHeader, EmptyState, Field, PageHeader, Select, Textarea } from '@/components/ui'
import { PhotoPicker, useToast } from '@/components/common'
import { useStore } from '@/store/store'
import { createComplaint } from '@/store/actions'
import type { ComplaintStatus } from '@/store/types'
import { tanggalWaktu } from '@/lib/format'
import { SLA } from '@/config/app'
import { cn } from '@/lib/utils'
import { visibleRentals } from './helpers'

/** Panjang minimal deskripsi pengaduan */
const DESC_MIN = 20
import { EscalationInfo } from './ComplaintDetail'

export const COMPLAINT_STATUS: Record<ComplaintStatus, { label: string; tone: 'info' | 'warning' | 'success' }> = {
  diterima: { label: 'Diterima', tone: 'info' },
  diproses: { label: 'Diproses', tone: 'warning' },
  selesai: { label: 'Selesai', tone: 'success' },
}

const CATEGORIES = ['Pembayaran', 'Deposit', 'Kamar tidak sesuai', 'Perilaku pemilik/penyewa', 'Akun & keamanan', 'Data pribadi', 'Lainnya']

export default function Complaints() {
  const { me, state, act } = useStore()
  const nav = useNavigate()
  const toast = useToast()
  const [showForm, setShowForm] = useState(false)
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const descLen = description.trim().length
  const descOk = descLen >= DESC_MIN
  const [rentalId, setRentalId] = useState('')
  const [attachment, setAttachment] = useState<string>()
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)

  const mine = state.complaints.filter((c) => c.userId === me!.id)
  const rentals = visibleRentals(state.rentals, me!.id, me!.role)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const er: Record<string, string> = {}
    if (!category) er.category = 'Pilih kategori pengaduan.'
    if (!descOk) er.description = `Ceritakan masalahmu minimal ${DESC_MIN} huruf supaya kami bisa bantu.`
    setErrors(er)
    if (Object.keys(er).length) return
    setBusy(true)
    setTimeout(() => {
      const id = act((s) => createComplaint(s, me!.id, { category, description: description.trim(), attachment, rentalId: rentalId || undefined }))
      toast('Pengaduan terkirim. Nomor tiket sudah dibuat.')
      nav(`/app/pengaduan/${id}`)
    }, 600)
  }

  return (
    <div>
      <PageHeader
        title="Pusat Pengaduan"
        description={`Kami merespons maks. ${SLA.complaintResponseHours} jam dan menargetkan penyelesaian ${SLA.complaintResolveDays} hari kerja (simulasi).`}
        action={!showForm && <Button onClick={() => setShowForm(true)}><Plus className="h-4 w-4" /> Buat pengaduan</Button>}
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          {showForm && (
            <Card>
              <CardHeader title="Pengaduan baru" />
              <CardBody>
                <form onSubmit={submit} noValidate className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Kategori" htmlFor="cat" error={errors.category} required>
                      <Select id="cat" value={category} invalid={!!errors.category} onChange={(e) => setCategory(e.target.value)}>
                        <option value="">Pilih kategori</option>
                        {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                      </Select>
                    </Field>
                    <Field label="Sewa terkait (opsional)" htmlFor="rid">
                      <Select id="rid" value={rentalId} onChange={(e) => setRentalId(e.target.value)}>
                        <option value="">Tidak terkait sewa</option>
                        {rentals.map((r) => <option key={r.id} value={r.id}>{r.propertyName} · {r.roomName} ({r.code})</option>)}
                      </Select>
                    </Field>
                  </div>
                  <Field
                    label="Deskripsi"
                    htmlFor="desc"
                    // Begitu sudah cukup panjang, pesan error lama langsung hilang dan diganti tanda centang.
                    error={descOk ? undefined : errors.description}
                    hint={
                      descOk ? (
                        <span className="inline-flex items-center gap-1 font-medium text-success">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> Deskripsi sudah cukup · {descLen} huruf
                        </span>
                      ) : (
                        <span aria-live="polite">
                          {descLen}/{DESC_MIN} huruf · kurang {DESC_MIN - descLen} huruf lagi
                        </span>
                      )
                    }
                    required
                  >
                    <Textarea
                      id="desc"
                      value={description}
                      invalid={!descOk && !!errors.description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Ceritakan apa yang terjadi, kapan, dan apa yang kamu harapkan."
                      className={cn('transition-colors', descOk && 'border-success/60 focus:border-success')}
                    />
                  </Field>
                  <div className="max-w-xs">
                    <p className="mb-2 text-sm font-semibold">Lampiran (opsional)</p>
                    <PhotoPicker label="lampiran" value={attachment} onChange={setAttachment} />
                  </div>
                  <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <Button variant="outline" onClick={() => setShowForm(false)}>Batal</Button>
                    <Button type="submit" loading={busy}>Kirim pengaduan</Button>
                  </div>
                </form>
              </CardBody>
            </Card>
          )}

          <div>
            <h2 className="mb-3 text-lg font-semibold">Pengaduan saya</h2>
            {mine.length === 0 ? (
              <EmptyState icon={<MessageSquareWarning className="h-6 w-6" />} title="Belum ada pengaduan" description="Semoga semuanya lancar! Kalau ada masalah, kami siap membantu." action={!showForm && <Button variant="outline" onClick={() => setShowForm(true)}>Buat pengaduan</Button>} />
            ) : (
              <Card className="divide-y divide-line">
                {mine.map((c) => (
                  <Link key={c.id} to={`/app/pengaduan/${c.id}`} className="flex flex-col gap-2 p-4 hover:bg-bg/60 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold tabular-nums text-muted">{c.ticket}</p>
                      <p className="font-semibold">{c.category}</p>
                      <p className="line-clamp-1 text-sm text-muted">{c.description}</p>
                    </div>
                    <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:gap-1">
                      <Badge tone={COMPLAINT_STATUS[c.status].tone}>{COMPLAINT_STATUS[c.status].label}</Badge>
                      <span className="text-xs text-muted">{tanggalWaktu(c.createdAt)}</span>
                    </div>
                  </Link>
                ))}
              </Card>
            )}
          </div>
        </div>
        <div className="space-y-4">
          <Card>
            <CardHeader icon={<Clock className="h-5 w-5" />} title="Alur pengaduan" />
            <CardBody>
              <ol className="space-y-3 text-sm">
                <li><Badge tone="info">Diterima</Badge> <span className="ml-1 text-muted">Tiket dibuat otomatis.</span></li>
                <li><Badge tone="warning">Diproses</Badge> <span className="ml-1 text-muted">Respons petugas maks. {SLA.complaintResponseHours} jam.</span></li>
                <li><Badge tone="success">Selesai</Badge> <span className="ml-1 text-muted">Target {SLA.complaintResolveDays} hari kerja.</span></li>
              </ol>
            </CardBody>
          </Card>
          <EscalationInfo />
        </div>
      </div>
    </div>
  )
}

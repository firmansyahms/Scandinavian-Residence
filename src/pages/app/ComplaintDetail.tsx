import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Building, Landmark, Send, Sparkles } from 'lucide-react'
import { Badge, Button, Card, CardBody, CardHeader, DL, Textarea } from '@/components/ui'
import { useToast } from '@/components/common'
import { useStore } from '@/store/store'
import { addComplaintMessage, advanceComplaint } from '@/store/actions'
import { tanggalWaktu } from '@/lib/format'
import { PARTNER_PJP } from '@/config/app'
import { cn } from '@/lib/utils'
import NotFound from '../NotFound'
import { COMPLAINT_STATUS } from './Complaints'

export function EscalationInfo() {
  return (
    <Card>
      <CardHeader title="Belum puas dengan penyelesaian?" />
      <CardBody className="space-y-3 text-sm text-muted">
        <p>Kamu bisa mengeskalasi pengaduan secara bertahap:</p>
        <div className="flex gap-3 rounded-xl bg-bg p-3">
          <Building className="mt-0.5 h-5 w-5 shrink-0 text-fjord" />
          <p><span className="font-semibold text-ink">1. {PARTNER_PJP}</span> sebagai penyelenggara rekening escrow. Sertakan nomor tiket.</p>
        </div>
        <div className="flex gap-3 rounded-xl bg-bg p-3">
          <Landmark className="mt-0.5 h-5 w-5 shrink-0 text-fjord" />
          <p><span className="font-semibold text-ink">2. Bank Indonesia</span> melalui layanan pengaduan konsumen sistem pembayaran, jika tidak selesai di tingkat PJP.</p>
        </div>
        <p className="text-xs">Informasi kontak di prototype ini adalah ilustrasi.</p>
      </CardBody>
    </Card>
  )
}

export default function ComplaintDetail() {
  const { id } = useParams()
  const { state, me, act } = useStore()
  const toast = useToast()
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState<string>()
  const c = state.complaints.find((x) => x.id === id && x.userId === me!.id)
  if (!c) return <NotFound inApp />
  const r = state.rentals.find((x) => x.id === c.rentalId)
  const steps: (keyof typeof COMPLAINT_STATUS)[] = ['diterima', 'diproses', 'selesai']
  const cur = steps.indexOf(c.status)

  const send = (e: React.FormEvent) => {
    e.preventDefault()
    if (msg.trim().length < 2) return setErr('Tulis pesan dulu.')
    act((s) => addComplaintMessage(s, c.id, me!.id, msg.trim()))
    setMsg('')
  }

  return (
    <div>
      <Link to="/app/pengaduan" className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-fjord">
        <ArrowLeft className="h-4 w-4" /> Pusat Pengaduan
      </Link>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold tabular-nums text-muted">Tiket {c.ticket}</p>
          <h1 className="text-2xl font-bold">{c.category}</h1>
        </div>
        <Badge tone={COMPLAINT_STATUS[c.status].tone}>{COMPLAINT_STATUS[c.status].label}</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Card>
            <CardBody>
              <ol className="flex items-center gap-2" aria-label="Status tiket">
                {steps.map((s, i) => (
                  <li key={s} className="flex flex-1 flex-col gap-1.5">
                    <span className={cn('h-1.5 rounded-full', i <= cur ? 'bg-success' : 'bg-line')} />
                    <span className={cn('text-xs font-semibold', i <= cur ? 'text-ink' : 'text-muted')} aria-current={i === cur ? 'step' : undefined}>{COMPLAINT_STATUS[s].label}</span>
                  </li>
                ))}
              </ol>
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Percakapan" />
            <CardBody className="space-y-4">
              <ul className="space-y-3">
                {c.messages.map((m, i) => (
                  <li key={i} className={cn('flex', m.from === 'pengguna' ? 'justify-end' : 'justify-start')}>
                    <div className={cn('max-w-[85%] rounded-xl px-4 py-3 text-sm', m.from === 'pengguna' ? 'bg-fjord text-onaccent' : 'border border-line bg-bg')}>
                      <p className={cn('mb-1 text-xs font-semibold', m.from === 'pengguna' ? 'text-onaccent/80' : 'text-muted')}>{m.name}</p>
                      <p className="whitespace-pre-wrap">{m.text}</p>
                      <p className={cn('mt-1 text-[11px]', m.from === 'pengguna' ? 'text-onaccent/70' : 'text-muted')}>{tanggalWaktu(m.at)}</p>
                    </div>
                  </li>
                ))}
              </ul>
              {c.attachment && <img src={c.attachment} alt="Lampiran pengaduan" className="h-32 rounded-lg border border-line object-cover" />}
              {c.status !== 'selesai' ? (
                <form onSubmit={send} className="flex gap-2">
                  <Textarea aria-label="Tulis balasan" value={msg} invalid={!!err} onChange={(e) => { setMsg(e.target.value); setErr(undefined) }} placeholder="Tulis balasan..." className="min-h-[44px]" />
                  <Button type="submit" aria-label="Kirim pesan"><Send className="h-4 w-4" /></Button>
                </form>
              ) : (
                <p className="rounded-xl bg-success-bg p-3 text-sm text-success">Tiket sudah selesai. Buat pengaduan baru jika masih ada masalah.</p>
              )}
              {err && <p className="text-xs font-medium text-danger">{err}</p>}
            </CardBody>
          </Card>
        </div>
        <div className="space-y-4">
          <Card>
            <CardBody>
              <DL
                rows={[
                  ['Dibuat', tanggalWaktu(c.createdAt)],
                  ['Target respons', tanggalWaktu(c.targetAt)],
                  ['Sewa terkait', r ? `${r.propertyName} · ${r.roomName}` : '—'],
                ]}
              />
              {c.status !== 'selesai' && (
                <Button variant="secondary" size="sm" className="mt-4 w-full" onClick={() => { act((s) => advanceComplaint(s, c.id)); toast('Status tiket diperbarui (simulasi petugas).') }}>
                  <Sparkles className="h-4 w-4" /> Simulasikan respons petugas
                </Button>
              )}
            </CardBody>
          </Card>
          <EscalationInfo />
        </div>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Building2, Gavel, GraduationCap, Timer } from 'lucide-react'
import { Alert, Badge, Button, Card, CardBody, CardHeader, DL, Dialog, Field, Input, Money, Textarea } from '@/components/ui'
import { Photo, useToast } from '@/components/common'
import { ActivityLog, ConditionCompare } from '@/components/escrow'
import { useStore } from '@/store/store'
import { decideMediation } from '@/store/actions'
import { rupiah, tanggal, tanggalWaktu, daysBetween } from '@/lib/format'
import NotFound from '../NotFound'
import { useRentalParam } from './helpers'

export default function DisputeDetail() {
  const { rental: r, me, state } = useRentalParam()
  const { act } = useStore()
  const toast = useToast()
  const [amount, setAmount] = useState('')
  const [reason, setReason] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [confirm, setConfirm] = useState(false)

  if (!r || !r.claim) return <NotFound inApp />
  if (me.role !== 'mediasi') return <Alert tone="warning" title="Khusus Tim Mediasi">Ganti peran ke Tim Mediasi.</Alert>
  const student = state.users.find((u) => u.id === r.studentId)
  const owner = state.users.find((u) => u.id === r.ownerId)
  const m = r.mediation
  const open = r.status === 'keberatan'
  const left = m ? daysBetween(new Date(), m.deadline) : 0
  const n = amount === '' ? NaN : Number(amount.replace(/\D/g, ''))

  const validate = () => {
    const er: Record<string, string> = {}
    if (isNaN(n)) er.amount = 'Isi nominal potongan yang diputuskan (boleh Rp0).'
    else if (n > r.deposit) er.amount = `Tidak boleh melebihi deposit (${rupiah(r.deposit)}).`
    if (reason.trim().length < 30) er.reason = 'Tulis alasan keputusan minimal 30 huruf, rujuk bukti dan aturan perjanjian.'
    setErrors(er)
    if (!Object.keys(er).length) setConfirm(true)
  }

  return (
    <div>
      <Link to="/app/sengketa" className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-fjord">
        <ArrowLeft className="h-4 w-4" /> Kasus Sengketa
      </Link>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs text-muted">Kasus {r.code}</p>
          <h1 className="text-2xl font-bold">{r.propertyName} · {r.roomName}</h1>
          <p className="text-sm text-muted">{student?.name} (mahasiswa) vs {owner?.name} (pemilik)</p>
        </div>
        {open ? (
          <Badge tone={left <= 2 ? 'danger' : 'warning'}><Timer className="h-3.5 w-3.5" /> Target {tanggal(m?.deadline)} · {Math.max(left, 0)} hari lagi (simulasi)</Badge>
        ) : (
          <Badge tone="success">Sudah diputus</Badge>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardHeader icon={<Building2 className="h-5 w-5" />} title="Argumen pemilik" description={tanggalWaktu(r.claim.at)} />
              <CardBody className="space-y-3 text-sm">
                <p>“{r.claim.reason}”</p>
                <DL rows={[['Item', r.claim.items.join(', ')], ['Klaim', <Money value={r.claim.amount} />]]} />
                <div className="flex flex-wrap gap-2">
                  {r.claim.photos.map((p, i) => <Photo key={i} src={p} alt={`Bukti pemilik ${i + 1}`} className="h-20 w-28 rounded-lg border border-line" />)}
                </div>
              </CardBody>
            </Card>
            <Card>
              <CardHeader icon={<GraduationCap className="h-5 w-5" />} title="Argumen mahasiswa" description={r.studentResponse ? tanggalWaktu(r.studentResponse.at) : ''} />
              <CardBody className="text-sm">
                <p>“{r.studentResponse?.reason ?? '—'}”</p>
              </CardBody>
            </Card>
          </div>
          <Card>
            <CardHeader title="Bukti: check-in vs check-out" description="Item yang diklaim ditandai merah." />
            <CardBody>
              <ConditionCompare rental={r} highlight={r.claim.items} />
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Perjanjian" />
            <CardBody className="space-y-3 text-sm">
              <DL rows={[['Sewa/bulan', rupiah(r.rent)], ['Deposit', rupiah(r.deposit)], ['Mulai', tanggal(r.startDate)], ['Lama', `${r.months} bulan`]]} />
              <p className="font-semibold">Aturan potongan deposit:</p>
              <ul className="space-y-1 text-muted">{r.rules.map((x, i) => <li key={i}>• {x}</li>)}</ul>
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Log aktivitas" />
            <CardBody><ActivityLog log={r.log} /></CardBody>
          </Card>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          {open ? (
            <Card>
              <CardHeader icon={<Gavel className="h-5 w-5" />} title="Keputusan mediasi" />
              <CardBody className="space-y-4">
                <Field label="Potongan yang disetujui (Rp)" htmlFor="dec" error={errors.amount} hint={`Klaim pemilik ${rupiah(r.claim.amount)} · maks. ${rupiah(r.deposit)}`} required>
                  <Input id="dec" inputMode="numeric" value={amount === '' ? '' : Number(amount).toLocaleString('id-ID')} invalid={!!errors.amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))} placeholder="Contoh: 50.000" />
                </Field>
                <div className="flex flex-wrap gap-2">
                  {[0, Math.round(r.claim.amount / 2), r.claim.amount].map((v) => (
                    <Button key={v} size="sm" variant="outline" onClick={() => setAmount(String(v))}>
                      {v === 0 ? 'Tanpa potongan' : v === r.claim!.amount ? 'Sesuai klaim' : '50% klaim'}
                    </Button>
                  ))}
                </div>
                <Field label="Alasan tertulis" htmlFor="why" error={errors.reason} required>
                  <Textarea id="why" value={reason} invalid={!!errors.reason} onChange={(e) => setReason(e.target.value)} placeholder="Contoh: Foto check-in menunjukkan meja baik. Foto check-out menunjukkan goresan baru. Namun nominal klaim melebihi biaya wajar, sehingga disetujui 50%." />
                </Field>
                {!isNaN(n) && n <= r.deposit && (
                  <DL rows={[['Deposit', <Money value={r.deposit} />], ['Potongan diputuskan', <Money value={-n} />], ['Dikembalikan ke mahasiswa', <Money value={r.deposit - n} className="font-bold" />]]} />
                )}
                <Button size="lg" className="w-full" onClick={validate}>Putuskan</Button>
              </CardBody>
            </Card>
          ) : (
            <Card>
              <CardHeader title="Keputusan" description={tanggalWaktu(m?.decidedAt)} />
              <CardBody className="space-y-3 text-sm">
                <DL rows={[['Potongan', <Money value={m?.decidedAmount ?? 0} />], ['Dikembalikan', <Money value={r.refund?.refunded ?? 0} />], ['Oleh', m?.mediator]]} />
                <p className="rounded-xl bg-bg p-3">“{m?.reason}”</p>
              </CardBody>
            </Card>
          )}
        </div>
      </div>

      <Dialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Kirim keputusan?"
        description="Keputusan bersifat final di prototype ini dan langsung dieksekusi ke rekening escrow."
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirm(false)}>Batal</Button>
            <Button onClick={() => { act((s) => decideMediation(s, r.id, me.id, n, reason.trim())); setConfirm(false); toast('Keputusan dikirim. Deposit dikembalikan sesuai keputusan.') }}>Kirim keputusan</Button>
          </>
        }
      >
        <DL rows={[['Potongan ke pemilik', rupiah(isNaN(n) ? 0 : n)], ['Dikembalikan ke mahasiswa', rupiah(r.deposit - (isNaN(n) ? 0 : n))]]} />
      </Dialog>
    </div>
  )
}

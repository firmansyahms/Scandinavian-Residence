import { useState } from 'react'
import { ArrowRight, Building2, Check, Circle, CircleDot, GraduationCap, History, Landmark, Minus, RotateCcw, ShieldCheck, XCircle } from 'lucide-react'
import { Badge, CodeInput, Dialog, Button, Field } from './ui'
import { PhotoPicker, Photo } from './common'
import { FUND_META, rentalSteps, STATUS_META } from '@/store/derive'
import type { ChecklistItem, FundState, LogEntry, Rental, RentalStatus } from '@/store/types'
import { ROLE_LABEL } from '@/store/types'
import { tanggal, tanggalWaktu, rupiah } from '@/lib/format'
import { samplePhoto } from '@/lib/images'
import { cn } from '@/lib/utils'
import { PARTNER_PJP, DEMO_PIN } from '@/config/app'
import { FEES } from '@/config/fees'

export function RentalStatusBadge({ status }: { status: RentalStatus }) {
  const m = STATUS_META[status]
  return <Badge tone={m.tone}>{m.label}</Badge>
}

export function FundBadge({ state }: { state: FundState }) {
  const m = FUND_META[state]
  return <Badge tone={m.tone}>{m.label}</Badge>
}

// ---------- Timeline ----------
export function RentalTimeline({ rental }: { rental: Rental }) {
  if (rental.status === 'dibatalkan_dana_kembali') {
    const steps = rentalSteps({ ...rental, status: 'dana_ditahan' }).slice(0, 3)
    return (
      <ol className="space-y-0">
        {steps.map((s, i) => (
          <TimelineRow key={i} label={s.label} state="done" at={s.at} last={false} />
        ))}
        <TimelineRow label="Kamar dilaporkan tidak sesuai saat check-in" state="alert" detail={rental.cancelReason} last={false} />
        <TimelineRow label="Dana dikembalikan ke mahasiswa" state="done" detail="Jalur alternatif: seluruh dana dikembalikan dari escrow" at={rental.log[rental.log.length - 1]?.at} last />
      </ol>
    )
  }
  const steps = rentalSteps(rental)
  return (
    <ol>
      {steps.map((s, i) => (
        <TimelineRow key={i} label={s.label} state={s.state} at={s.at} detail={s.detail} last={i === steps.length - 1} />
      ))}
    </ol>
  )
}

function TimelineRow({ label, state, at, detail, last }: { label: string; state: 'done' | 'current' | 'upcoming' | 'skipped' | 'alert'; at?: string; detail?: string; last: boolean }) {
  const icon = {
    done: <Check className="h-3.5 w-3.5" />,
    current: <CircleDot className="h-3.5 w-3.5" />,
    upcoming: <Circle className="h-3 w-3" />,
    skipped: <Minus className="h-3.5 w-3.5" />,
    alert: <XCircle className="h-3.5 w-3.5" />,
  }[state]
  const dot = {
    done: 'bg-success text-onaccent',
    current: 'bg-fjord text-onaccent animate-pulse-ring',
    upcoming: 'bg-card text-faint border border-line',
    skipped: 'bg-subtle text-muted',
    alert: 'bg-danger text-onaccent',
  }[state]
  return (
    <li className="relative flex gap-3 pb-5 last:pb-0">
      {!last && <span className={cn('absolute left-[11px] top-6 h-[calc(100%-16px)] w-px', state === 'done' ? 'bg-success/40' : 'bg-line')} aria-hidden />}
      <span className={cn('relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full', dot)}>{icon}</span>
      <div className="min-w-0">
        <p className={cn('text-sm', state === 'current' ? 'font-semibold text-fjord' : state === 'upcoming' ? 'text-muted' : state === 'skipped' ? 'text-muted line-through decoration-1' : 'font-medium text-ink')}>
          {label}
          {state === 'current' && <span className="sr-only"> (langkah saat ini)</span>}
        </p>
        {(detail || at) && (
          <p className="mt-0.5 text-xs text-muted">
            {detail}
            {detail && at && ' · '}
            {at && tanggalWaktu(at)}
          </p>
        )}
      </div>
    </li>
  )
}

// ---------- Fund position ----------
export function FundPosition({ rental, compact }: { rental: Rental; compact?: boolean }) {
  const rows: { label: string; amount: number; state: FundState }[] = [
    { label: 'Sewa bulan pertama', amount: rental.rent, state: rental.firstRent },
    { label: 'Deposit', amount: rental.deposit, state: rental.depositState },
  ]
  return (
    <div className={cn('grid gap-3', compact ? 'grid-cols-1' : 'sm:grid-cols-2')}>
      {rows.map((r) => (
        <div key={r.label} className="rounded-xl border border-line bg-bg/60 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">{r.label}</p>
          <p className="mt-1 text-lg font-bold tabular-nums text-ink">{rupiah(r.amount)}</p>
          <div className="mt-2">
            <FundBadge state={r.state} />
          </div>
        </div>
      ))}
    </div>
  )
}

// ---------- Fund flow diagram ----------
export function FundFlowDiagram() {
  const Node = ({ icon, title, sub, accent }: { icon: React.ReactNode; title: string; sub: string; accent?: boolean }) => (
    <div className={cn('flex flex-1 flex-col items-center rounded-xl border p-5 text-center', accent ? 'border-fjord/30 bg-fjord-light/60' : 'border-line bg-card')}>
      <div className={cn('flex h-12 w-12 items-center justify-center rounded-full', accent ? 'bg-fjord text-onaccent' : 'bg-sage-light text-success')}>{icon}</div>
      <p className="mt-3 font-semibold text-ink">{title}</p>
      <p className="mt-1 text-xs text-muted">{sub}</p>
    </div>
  )
  const Arrow = ({ top, bottom }: { top: string; bottom: string }) => (
    <div className="flex flex-col items-center justify-center gap-1 px-2 py-2 text-center lg:w-44">
      <span className="text-xs font-semibold text-success">{top}</span>
      <ArrowRight className="h-6 w-6 rotate-90 text-fjord lg:rotate-0" aria-hidden />
      <span className="text-xs text-muted">{bottom}</span>
    </div>
  )
  return (
    <figure aria-label="Diagram alur dana escrow">
      <div className="flex flex-col items-stretch lg:flex-row">
        <Node icon={<GraduationCap className="h-6 w-6" />} title="Mahasiswa" sub="Bayar sewa pertama + deposit + biaya perlindungan" />
        <Arrow top="Bayar via VA / QRIS" bottom="Dana belum ke pemilik" />
        <Node accent icon={<Landmark className="h-6 w-6" />} title="Rekening Escrow" sub={`Bank/${PARTNER_PJP}. Kami hanya memberi instruksi, tidak memegang dana.`} />
        <Arrow top="Setelah check-in dikonfirmasi" bottom="Sewa pertama diteruskan" />
        <Node icon={<Building2 className="h-6 w-6" />} title="Pemilik Kos" sub={`Menerima sewa (dikurangi biaya layanan ${rupiah(FEES.monthlyServiceFee)})`} />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="flex gap-3 rounded-xl border border-line bg-card p-4 text-sm">
          <RotateCcw className="mt-0.5 h-5 w-5 shrink-0 text-wood" aria-hidden />
          <p className="text-muted">
            <span className="font-semibold text-ink">Kamar fiktif atau tidak sesuai?</span> Laporkan saat check-in, seluruh dana dikembalikan dari escrow ke mahasiswa.
          </p>
        </div>
        <div className="flex gap-3 rounded-xl border border-line bg-card p-4 text-sm">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden />
          <p className="text-muted">
            <span className="font-semibold text-ink">Deposit tetap di escrow</span> sampai kamu pindah, lalu dikembalikan berdasarkan foto kondisi kamar saat masuk dan keluar.
          </p>
        </div>
      </div>
      <figcaption className="sr-only">Mahasiswa membayar ke rekening escrow mitra. Sewa pertama diteruskan ke pemilik setelah check-in, deposit dikembalikan saat pindah.</figcaption>
    </figure>
  )
}

// ---------- Condition checklist form ----------
export function ChecklistForm({ items, onChange, variant, errors }: { items: ChecklistItem[]; onChange: (items: ChecklistItem[]) => void; variant: 'masuk' | 'keluar'; errors?: Record<string, string> }) {
  const set = (i: number, patch: Partial<ChecklistItem>) => onChange(items.map((it, idx) => (idx === i ? { ...it, ...patch } : it)))
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted">Tandai kondisi tiap item dan lampirkan foto.</p>
        <Button size="sm" variant="outline" onClick={() => onChange(items.map((it) => ({ ...it, photo: it.photo ?? samplePhoto(it.item, variant) })))}>
          Isi semua foto contoh
        </Button>
      </div>
      {items.map((it, i) => (
        <fieldset key={it.item} className="rounded-xl border border-line bg-card p-4">
          <legend className="sr-only">{it.item}</legend>
          <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-ink">{it.item}</p>
                <div className="flex rounded-xl border border-line p-0.5" role="radiogroup" aria-label={`Kondisi ${it.item}`}>
                  {(['baik', 'catatan'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      role="radio"
                      aria-checked={it.status === st}
                      onClick={() => set(i, { status: st })}
                      className={cn('rounded-lg px-3 py-1.5 text-xs font-semibold', it.status === st ? (st === 'baik' ? 'bg-success text-onaccent' : 'bg-warning text-onaccent') : 'text-muted hover:bg-bg')}
                    >
                      {st === 'baik' ? 'Baik' : 'Ada catatan'}
                    </button>
                  ))}
                </div>
              </div>
              {it.status === 'catatan' && (
                <Field label="Catatan" htmlFor={`note-${variant}-${i}`} error={errors?.[it.item]} required>
                  <input id={`note-${variant}-${i}`} value={it.note} onChange={(e) => set(i, { note: e.target.value })} placeholder="Contoh: engsel lemari longgar" className="h-10 w-full rounded-xl border border-line px-3 text-sm focus:border-fjord" />
                </Field>
              )}
            </div>
            <PhotoPicker label={`foto ${it.item}`} value={it.photo} onChange={(v) => set(i, { photo: v })} sample={() => samplePhoto(it.item, variant)} sampleLabel="Pakai foto contoh" />
          </div>
        </fieldset>
      ))}
    </div>
  )
}

// ---------- Compare in vs out ----------
export function ConditionCompare({ rental, highlight }: { rental: Rental; highlight?: string[] }) {
  const ins = rental.checkin?.items ?? []
  const outs = rental.checkout?.items ?? []
  return (
    <div className="space-y-3">
      <div className="hidden grid-cols-[120px_1fr_1fr] gap-3 px-1 text-xs font-semibold uppercase tracking-wide text-muted sm:grid">
        <span>Item</span>
        <span>Saat masuk</span>
        <span>Saat keluar</span>
      </div>
      {ins.map((a) => {
        const b = outs.find((o) => o.item === a.item)
        const changed = b && b.status !== a.status
        return (
          <div key={a.item} className={cn('grid gap-3 rounded-xl border p-3 sm:grid-cols-[120px_1fr_1fr]', highlight?.includes(a.item) ? 'border-danger/40 bg-danger-bg/40' : changed ? 'border-warning/40 bg-warning-bg/40' : 'border-line bg-card')}>
            <p className="font-semibold text-ink">{a.item}</p>
            <CondCell label="Saat masuk" c={a} />
            {b ? <CondCell label="Saat keluar" c={b} /> : <p className="text-sm text-muted">Belum diisi</p>}
          </div>
        )
      })}
    </div>
  )
}

function CondCell({ c, label }: { c: ChecklistItem; label: string }) {
  return (
    <div className="flex gap-3">
      {c.photo ? <Photo src={c.photo} alt={`${label}: ${c.item}`} className="h-16 w-24 shrink-0 rounded-lg border border-line" /> : <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded-lg border border-dashed border-line text-[11px] text-muted">Tanpa foto</div>}
      <div className="min-w-0 text-sm">
        <p className="text-xs text-muted sm:hidden">{label}</p>
        <Badge tone={c.status === 'baik' ? 'success' : 'warning'}>{c.status === 'baik' ? 'Baik' : 'Ada catatan'}</Badge>
        {c.note && <p className="mt-1 text-muted">{c.note}</p>}
      </div>
    </div>
  )
}

// ---------- Activity log ----------
export function ActivityLog({ log }: { log: LogEntry[] }) {
  const sorted = [...log].sort((a, b) => b.at.localeCompare(a.at))
  return (
    <div>
      <p className="mb-3 flex items-center gap-1.5 text-xs text-muted">
        <History className="h-3.5 w-3.5" aria-hidden /> Log ini hanya bisa ditambah, tidak bisa diubah atau dihapus.
      </p>
      <ol className="space-y-3">
        {sorted.map((l, i) => (
          <li key={i} className="flex gap-3 text-sm">
            <span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', l.role === 'sistem' ? 'bg-wood' : l.role === 'mahasiswa' ? 'bg-fjord' : l.role === 'pemilik' ? 'bg-sage' : 'bg-danger')} aria-hidden />
            <div className="min-w-0">
              <p className="text-ink">{l.action}</p>
              <p className="text-xs text-muted">
                {l.actor} · {l.role === 'sistem' ? 'Sistem' : ROLE_LABEL[l.role]} · {tanggalWaktu(l.at)}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

// ---------- PIN dialog ----------
export function PinDialog({ open, onClose, onSuccess, correctPin, title = 'Masukkan PIN transaksi', description }: { open: boolean; onClose: () => void; onSuccess: () => void; correctPin?: string; title?: string; description?: string }) {
  const [pin, setPin] = useState('')
  const [err, setErr] = useState<string>()
  const [tries, setTries] = useState(0)
  const [busy, setBusy] = useState(false)
  const submit = () => {
    if (pin.length !== 6) return setErr('PIN harus 6 digit.')
    if (tries >= 3) return
    if (pin !== correctPin) {
      const t = tries + 1
      setTries(t)
      setPin('')
      setErr(t >= 3 ? 'PIN salah 3 kali. Untuk keamanan, transaksi dibatalkan. Tutup dan coba lagi.' : `PIN salah. Sisa percobaan: ${3 - t}.`)
      return
    }
    setBusy(true)
    setTimeout(() => {
      setBusy(false)
      setPin('')
      setTries(0)
      setErr(undefined)
      onSuccess()
    }, 900)
  }
  const close = () => {
    setPin('')
    setErr(undefined)
    setTries(0)
    onClose()
  }
  return (
    <Dialog
      open={open}
      onClose={close}
      title={title}
      description={description ?? 'Konfirmasi dengan PIN 6 digit kamu.'}
      footer={
        <>
          <Button variant="outline" onClick={close}>
            Batal
          </Button>
          <Button onClick={submit} loading={busy} disabled={tries >= 3}>
            Konfirmasi
          </Button>
        </>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
        className="space-y-3 py-2"
      >
        <CodeInput label="PIN transaksi" value={pin} onChange={(v) => { setPin(v); setErr(undefined) }} mask invalid={!!err} autoFocus />
        {err ? <p className="text-center text-sm font-medium text-danger" role="alert">{err}</p> : <p className="text-center text-xs text-muted">PIN demo: {correctPin === DEMO_PIN ? DEMO_PIN : 'PIN yang kamu buat saat daftar'}</p>}
        <button type="submit" className="sr-only">Konfirmasi</button>
      </form>
    </Dialog>
  )
}

// ---------- Small helpers ----------
export function RentalSummaryRows(r: Rental): [string, string][] {
  return [
    ['Kos', r.propertyName],
    ['Kamar', r.roomName],
    ['Tanggal masuk', tanggal(r.startDate)],
    ['Lama sewa', `${r.months} bulan`],
    ['Sewa per bulan', rupiah(r.rent)],
    ['Deposit', rupiah(r.deposit)],
  ]
}

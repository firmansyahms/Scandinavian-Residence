import { useState } from 'react'
import { ArrowRight, Building2, Check, Circle, CircleDot, GraduationCap, History, Landmark, Minus, Plus, RotateCcw, ShieldCheck, Trash2, XCircle } from 'lucide-react'
import { Badge, CodeInput, Dialog, Button, Field } from './ui'
import { PhotoPicker, Photo } from './common'
import { FUND_META, rentalSteps, STATUS_META } from '@/store/derive'
import type { ChecklistItem, FundState, LogEntry, Rental, RentalStatus } from '@/store/types'
import { ROLE_LABEL } from '@/store/types'
import { tanggal, tanggalWaktu, rupiah } from '@/lib/format'
import { samplePhoto } from '@/lib/images'
import { cn, uid } from '@/lib/utils'
import { CHECKLIST_ITEMS } from '@/store/seed'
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
const normItem = (s: string) => s.trim().toLowerCase()

/** Validasi checklist: minimal satu item, nama wajib & tidak dobel, catatan & foto wajib. */
export function validateChecklist(items: ChecklistItem[]) {
  const er: Record<string, string> = {}
  if (items.length === 0) er._items = 'Tambahkan minimal satu item kondisi kamar.'
  const seen = new Set<string>()
  items.forEach((it, i) => {
    const n = normItem(it.item)
    if (!n) er[`name-${i}`] = 'Isi nama item.'
    else if (seen.has(n)) er[`name-${i}`] = 'Nama item sudah dipakai.'
    seen.add(n)
    if (it.status === 'catatan' && it.note.trim().length < 3) er[`note-${i}`] = 'Tulis catatan singkat.'
  })
  const noPhoto = items.map((it, i) => (!it.photo ? it.item.trim() || `item ${i + 1}` : null)).filter(Boolean)
  if (noPhoto.length) er._photo = `Lampirkan foto untuk: ${noPhoto.join(', ')}.`
  return er
}

/**
 * Checklist kondisi kamar yang diisi sendiri oleh pengguna: mulai kosong, tambah item dengan tombol "+".
 * Nama item memakai placeholder (mis. "Kasur") yang hilang saat diketik dan muncul lagi saat dikosongkan.
 * `suggestions` dipakai untuk placeholder per urutan dan tombol saran cepat.
 */
export function ChecklistForm({ items, onChange, variant, errors, suggestions = CHECKLIST_ITEMS }: { items: ChecklistItem[]; onChange: (items: ChecklistItem[]) => void; variant: 'masuk' | 'keluar'; errors?: Record<string, string>; suggestions?: string[] }) {
  const set = (i: number, patch: Partial<ChecklistItem>) => onChange(items.map((it, idx) => (idx === i ? { ...it, ...patch } : it)))
  const add = (name = '') => onChange([...items, { id: uid('ci'), item: name, status: 'baik', note: '' }])
  const remove = (i: number) => onChange(items.filter((_, idx) => idx !== i))
  const placeholderFor = (i: number) => suggestions[i] ?? 'Nama item, mis. Jendela'
  const unused = suggestions.filter((s) => !items.some((it) => normItem(it.item) === normItem(s)))
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted">Tambah barang atau bagian kamar, tandai kondisinya, lalu lampirkan foto.</p>
        {items.length > 0 && (
          <Button size="sm" variant="outline" onClick={() => onChange(items.map((it, i) => ({ ...it, photo: it.photo ?? samplePhoto(it.item.trim() || placeholderFor(i), variant) })))}>
            Isi semua foto contoh
          </Button>
        )}
      </div>

      {items.length === 0 && (
        <div className="rounded-xl border border-dashed border-line px-4 py-8 text-center">
          <p className="font-semibold text-ink">Belum ada item</p>
          <p className="mt-1 text-sm text-muted">Klik “Tambah item” atau pilih saran di bawah.</p>
        </div>
      )}

      {items.map((it, i) => {
        const nameErr = errors?.[`name-${i}`]
        const display = it.item.trim() || placeholderFor(i)
        return (
          <fieldset key={it.id ?? i} className="rounded-xl border border-line bg-card p-4">
            <legend className="sr-only">Item {i + 1}</legend>
            <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
              <div className="space-y-3">
                <div className="flex flex-wrap items-start gap-2">
                  <div className="min-w-[10rem] flex-1">
                    <input
                      id={`ci-name-${variant}-${i}`}
                      aria-label={`Nama item ${i + 1}`}
                      aria-invalid={!!nameErr || undefined}
                      value={it.item}
                      onChange={(e) => set(i, { item: e.target.value })}
                      placeholder={placeholderFor(i)}
                      className={cn(
                        'h-10 w-full rounded-xl border bg-transparent px-3 font-semibold text-ink placeholder:font-medium placeholder:text-muted/50 focus:border-fjord',
                        nameErr ? 'border-danger' : 'border-line',
                      )}
                    />
                    {nameErr && <p className="mt-1 text-xs font-medium text-danger">{nameErr}</p>}
                  </div>
                  <div className="flex rounded-xl border border-line p-0.5" role="radiogroup" aria-label={`Kondisi ${display}`}>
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
                  <button type="button" onClick={() => remove(i)} aria-label={`Hapus item ${display}`} title="Hapus item" className="rounded-lg p-2 text-muted hover:bg-danger-bg hover:text-danger">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                {it.status === 'catatan' && (
                  <Field label="Catatan" htmlFor={`note-${variant}-${i}`} error={errors?.[`note-${i}`]} required>
                    <input id={`note-${variant}-${i}`} value={it.note} onChange={(e) => set(i, { note: e.target.value })} placeholder="Contoh: engsel lemari longgar" className="h-10 w-full rounded-xl border border-line bg-transparent px-3 text-sm focus:border-fjord" />
                  </Field>
                )}
              </div>
              <PhotoPicker label={`foto ${display}`} value={it.photo} onChange={(v) => set(i, { photo: v })} sample={() => samplePhoto(display, variant)} sampleLabel="Pakai foto contoh" />
            </div>
          </fieldset>
        )
      })}

      <button
        type="button"
        onClick={() => add()}
        className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-line py-3.5 text-sm font-semibold text-fjord transition-colors hover:border-fjord/50 hover:bg-fjord-light/40"
      >
        <Plus className="h-4 w-4" /> Tambah item
      </button>
      {errors?._items && <p className="text-sm font-medium text-danger" role="alert">{errors._items}</p>}

      {unused.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-muted">Saran:</span>
          {unused.map((s) => (
            <button key={s} type="button" onClick={() => add(s)} className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-xs font-medium text-body hover:border-fjord/40 hover:text-fjord">
              <Plus className="h-3 w-3" aria-hidden /> {s}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ---------- Compare in vs out ----------
/**
 * `onlyCheckout`: hanya baris untuk item yang sudah ditambahkan di checklist keluar (pratinjau saat check-out),
 * bukan seluruh item check-in. `onAdd`: tampilkan tombol "+ Tambah item" (dan chip saran bila `suggestions` diisi).
 */
export function ConditionCompare({ rental, highlight, onlyCheckout, onAdd, suggestions }: { rental: Rental; highlight?: string[]; onlyCheckout?: boolean; onAdd?: (name?: string) => void; suggestions?: string[] }) {
  const ins = rental.checkin?.items ?? []
  const outs = (rental.checkout?.items ?? []).filter((o) => o.item.trim())
  // Default: gabungan semua item saat masuk + item baru yang hanya dicatat saat keluar.
  const names = onlyCheckout
    ? outs.map((o) => o.item)
    : [...ins.map((a) => a.item), ...outs.map((o) => o.item).filter((n) => !ins.some((a) => normItem(a.item) === normItem(n)))]
  const addButton = onAdd && (
    <>
      <button
        type="button"
        onClick={() => onAdd()}
        className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-line py-3.5 text-sm font-semibold text-fjord transition-colors hover:border-fjord/50 hover:bg-fjord-light/40"
      >
        <Plus className="h-4 w-4" /> Tambah item
      </button>
      {suggestions && suggestions.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-muted">Saran:</span>
          {suggestions.map((s) => (
            <button key={s} type="button" onClick={() => onAdd(s)} className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-xs font-medium text-body hover:border-fjord/40 hover:text-fjord">
              <Plus className="h-3 w-3" aria-hidden /> {s}
            </button>
          ))}
        </div>
      )}
    </>
  )
  if (names.length === 0)
    return (
      <div className="space-y-3">
        <div className="rounded-xl border border-dashed border-line px-4 py-8 text-center">
          <p className="font-semibold text-ink">Belum ada item untuk dibandingkan</p>
          <p className="mt-1 text-sm text-muted">Item yang kamu tambahkan dan beri nama akan muncul di sini berdampingan dengan kondisi saat masuk.</p>
        </div>
        {addButton}
      </div>
    )
  return (
    <div className="space-y-3">
      <div className="hidden grid-cols-[120px_1fr_1fr] gap-3 px-1 text-xs font-semibold uppercase tracking-wide text-muted sm:grid">
        <span>Item</span>
        <span>Saat masuk</span>
        <span>Saat keluar</span>
      </div>
      {names.map((name, idx) => {
        const a = ins.find((x) => normItem(x.item) === normItem(name))
        const b = outs.find((o) => normItem(o.item) === normItem(name))
        const changed = a && b && b.status !== a.status
        return (
          <div key={`${idx}-${normItem(name)}`} className={cn('grid gap-3 rounded-xl border p-3 sm:grid-cols-[120px_1fr_1fr]', highlight?.includes(name) ? 'border-danger/40 bg-danger-bg/40' : changed ? 'border-warning/40 bg-warning-bg/40' : 'border-line bg-card')}>
            <p className="font-semibold text-ink">{name}</p>
            {a ? <CondCell label="Saat masuk" c={a} /> : <p className="text-sm text-muted">Tidak dicatat saat masuk</p>}
            {b ? <CondCell label="Saat keluar" c={b} /> : <p className="text-sm text-muted">Belum diisi</p>}
          </div>
        )
      })}
      {addButton}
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

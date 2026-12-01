import { useState } from 'react'
import { Gift, Pause, Play, Plus, Ticket, Trash2 } from 'lucide-react'
import { Alert, Badge, Button, Card, CardBody, Dialog, EmptyState, Field, Input, PageHeader, Select } from '@/components/ui'
import { useToast } from '@/components/common'
import { useStore } from '@/store/store'
import { addVoucher, deleteVoucher, setVoucherActive } from '@/store/actions'
import { VOUCHERS, shortDate, voucherStatus, voucherValueLabel, type Voucher, type VoucherRule } from '@/config/promos'
import { FEES } from '@/config/fees'
import { rupiah } from '@/lib/format'
import { cn, dateInputValue, addDays } from '@/lib/utils'

const TONE_BG: Record<Voucher['tone'], string> = {
  fjord: 'bg-fjord text-onaccent',
  wood: 'bg-wood text-white',
  sage: 'bg-success text-white',
  danger: 'bg-danger text-white',
}
const STATUS_META = {
  aktif: { label: 'Aktif', tone: 'success' as const },
  nonaktif: { label: 'Nonaktif', tone: 'neutral' as const },
  berakhir: { label: 'Berakhir', tone: 'danger' as const },
}

/** Tim Perusahaan: kelola kode promo yang tampil di Cari Kos dan bisa dipakai saat mengajukan sewa. */
export default function PromosPage() {
  const { me, state, act } = useStore()
  const toast = useToast()
  const [addOpen, setAddOpen] = useState(false)
  const [toDelete, setToDelete] = useState<Voucher | null>(null)

  if (me?.role !== 'perusahaan') return <Alert tone="warning" title="Khusus Tim Perusahaan">Ganti peran ke Tim Perusahaan lewat akun demo.</Alert>

  const vouchers = state.vouchers ?? VOUCHERS
  const claimedBy = (code: string) => state.users.filter((u) => u.claimedVouchers?.includes(code)).length
  const usedIn = (code: string) => state.rentals.filter((r) => r.voucherCode === code).length
  const activeCount = vouchers.filter((v) => voucherStatus(v) === 'aktif').length

  return (
    <div>
      <PageHeader
        title="Kelola promo"
        description={`${activeCount} promo aktif dari ${vouchers.length}. Promo aktif tampil di halaman Cari Kos dan bisa dipakai saat mengajukan sewa.`}
        action={
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" /> Tambah promo
          </Button>
        }
      />

      {vouchers.length === 0 ? (
        <EmptyState icon={<Ticket className="h-6 w-6" />} title="Belum ada promo" description="Buat kode promo pertama untuk mahasiswa." action={<Button onClick={() => setAddOpen(true)}>Tambah promo</Button>} />
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {vouchers.map((v) => {
            const st = voucherStatus(v)
            const used = usedIn(v.code)
            return (
              <li key={v.code}>
                <Card className={cn('flex h-full overflow-hidden', st !== 'aktif' && 'opacity-75')}>
                  <div className={cn('flex w-24 shrink-0 flex-col items-center justify-center px-2 py-4 text-center sm:w-28', TONE_BG[v.tone], st !== 'aktif' && 'grayscale')}>
                    <Gift className="h-5 w-5 opacity-90" aria-hidden />
                    <span className="mt-1 text-[10px] font-semibold uppercase tracking-wide opacity-90">Diskon</span>
                    <span className="text-xl font-extrabold leading-tight">{v.value}</span>
                  </div>
                  <CardBody className="flex min-w-0 flex-1 flex-col gap-2 border-l-2 border-dashed border-line">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-ink">{v.title}</p>
                        <p className="text-sm text-muted">{v.desc}</p>
                      </div>
                      <Badge tone={STATUS_META[st].tone}>{STATUS_META[st].label}</Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                      <span className="rounded-md border border-dashed border-fjord/40 bg-fjord-light/40 px-2 py-0.5 font-mono font-bold tracking-wider text-fjord">{v.code}</span>
                      {v.minSpend && <span>{v.minSpend}</span>}
                      <span>s.d. {v.validUntil}</span>
                    </div>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-xs text-muted">
                        {claimedBy(v.code)} diklaim · {used} dipakai
                      </span>
                      <div className="flex gap-1.5">
                        {st !== 'berakhir' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              act((s) => setVoucherActive(s, me.id, v.code, st !== 'aktif'))
                              toast(st === 'aktif' ? `Promo ${v.code} dinonaktifkan.` : `Promo ${v.code} aktif lagi.`)
                            }}
                          >
                            {st === 'aktif' ? <><Pause className="h-3.5 w-3.5" /> Nonaktifkan</> : <><Play className="h-3.5 w-3.5" /> Aktifkan</>}
                          </Button>
                        )}
                        <Button size="sm" variant="ghost" className="text-danger hover:bg-danger-bg" aria-label={`Hapus promo ${v.code}`} onClick={() => setToDelete(v)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardBody>
                </Card>
              </li>
            )
          })}
        </ul>
      )}

      <AddPromoDialog open={addOpen} onClose={() => setAddOpen(false)} existing={vouchers.map((v) => v.code)} />

      <Dialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title={`Hapus promo ${toDelete?.code}?`}
        footer={
          <>
            <Button variant="outline" onClick={() => setToDelete(null)}>Batal</Button>
            <Button
              variant="danger"
              onClick={() => {
                act((s) => deleteVoucher(s, me.id, toDelete!.code))
                toast(`Promo ${toDelete!.code} dihapus.`)
                setToDelete(null)
              }}
            >
              Hapus promo
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted">
          Promo tidak lagi tampil dan kodenya tidak bisa dipakai untuk pengajuan baru. Pengajuan sewa yang sudah memakai kode ini tetap mendapat potongannya.
          {toDelete && usedIn(toDelete.code) > 0 && ` Kode ini sudah dipakai di ${usedIn(toDelete.code)} pengajuan.`} Kalau hanya ingin menghentikan sementara, pakai “Nonaktifkan”.
        </p>
      </Dialog>
    </div>
  )
}

// ---------------------------------------------------------------------
// Form tambah promo
// ---------------------------------------------------------------------
type Kind = VoucherRule['kind']
const EMPTY = {
  code: '',
  title: '',
  desc: '',
  kind: 'pct' as Kind,
  pct: '10',
  max: '150000',
  amount: '50000',
  minMonths: '',
  minRent: '',
  verifiedOnly: true,
  expires: '',
  tone: 'fjord' as Voucher['tone'],
}

function AddPromoDialog({ open, onClose, existing }: { open: boolean; onClose: () => void; existing: string[] }) {
  const { me, act } = useStore()
  const toast = useToast()
  const [f, setF] = useState({ ...EMPTY, expires: dateInputValue(addDays(new Date(), 30)) })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = <K extends keyof typeof EMPTY>(k: K, v: (typeof EMPTY)[K]) => {
    setF({ ...f, [k]: v })
    setErrors({ ...errors, [k]: '' })
  }
  const close = () => {
    setF({ ...EMPTY, expires: dateInputValue(addDays(new Date(), 30)) })
    setErrors({})
    onClose()
  }
  const num = (s: string) => Number(s.replace(/\D/g, '')) || 0

  const rule: VoucherRule = f.kind === 'pct' ? { kind: 'pct', pct: num(f.pct), max: num(f.max) } : f.kind === 'flat' ? { kind: 'flat', amount: num(f.amount) } : { kind: 'protection' }
  const autoDesc =
    f.kind === 'pct' ? `Diskon sewa bulan pertama ${num(f.pct)}%, maks. ${rupiah(num(f.max))}` : f.kind === 'flat' ? `Potongan ${rupiah(num(f.amount))} sewa bulan pertama` : 'Biaya perlindungan escrow jadi Rp0'
  const conditions = [
    num(f.minMonths) ? `Sewa min. ${num(f.minMonths)} bulan` : '',
    num(f.minRent) ? `Sewa min. ${rupiah(num(f.minRent))}/bulan` : '',
    f.verifiedOnly ? 'Kos terverifikasi' : '',
  ].filter(Boolean)

  const submit = () => {
    const code = f.code.trim().toUpperCase()
    const er: Record<string, string> = {}
    if (!/^[A-Z0-9]{4,16}$/.test(code)) er.code = 'Kode 4–16 huruf/angka, tanpa spasi.'
    else if (existing.includes(code)) er.code = 'Kode ini sudah dipakai promo lain.'
    if (f.title.trim().length < 3) er.title = 'Isi judul promo.'
    if (f.kind === 'pct' && (num(f.pct) < 1 || num(f.pct) > 100)) er.pct = 'Persen 1–100.'
    if (f.kind === 'pct' && num(f.max) < 1000) er.max = 'Isi batas maksimal potongan.'
    if (f.kind === 'flat' && num(f.amount) < 1000) er.amount = 'Isi nominal potongan.'
    if (!f.expires) er.expires = 'Pilih tanggal berakhir.'
    else if (new Date(`${f.expires}T23:59:59`) < new Date()) er.expires = 'Tanggal berakhir sudah lewat.'
    setErrors(er)
    if (Object.values(er).some(Boolean)) return toast('Periksa lagi isian yang ditandai merah.', 'error')

    const v: Voucher = {
      code,
      title: f.title.trim(),
      value: voucherValueLabel(rule, FEES.protectionFee),
      desc: f.desc.trim() || autoDesc,
      minSpend: conditions.join(' · ') || undefined,
      validUntil: shortDate(f.expires),
      expires: f.expires,
      rule,
      minMonths: num(f.minMonths) || undefined,
      minRent: num(f.minRent) || undefined,
      verifiedOnly: f.verifiedOnly || undefined,
      tone: f.tone,
    }
    act((s) => addVoucher(s, me!.id, v))
    toast(`Promo ${code} dibuat dan langsung tampil di Cari Kos.`)
    close()
  }

  return (
    <Dialog
      open={open}
      onClose={close}
      size="lg"
      title="Tambah promo"
      description="Promo langsung aktif, tampil di halaman Cari Kos, dan mahasiswa mendapat notifikasi."
      footer={
        <>
          <Button variant="outline" onClick={close}>Batal</Button>
          <Button onClick={submit}>
            <Plus className="h-4 w-4" /> Simpan promo
          </Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Kode promo" htmlFor="p-code" error={errors.code || undefined} hint="Contoh: KOSHEMAT. Huruf besar otomatis." required>
          <Input id="p-code" value={f.code} invalid={!!errors.code} onChange={(e) => set('code', e.target.value.toUpperCase().replace(/\s/g, ''))} placeholder="KOSHEMAT" className="font-mono uppercase" />
        </Field>
        <Field label="Judul" htmlFor="p-title" error={errors.title || undefined} required>
          <Input id="p-title" value={f.title} invalid={!!errors.title} onChange={(e) => set('title', e.target.value)} placeholder="Contoh: Promo Awal Semester" />
        </Field>

        <Field label="Jenis potongan" htmlFor="p-kind" required>
          <Select id="p-kind" value={f.kind} onChange={(e) => set('kind', e.target.value as Kind)}>
            <option value="pct">Persen dari sewa bulan pertama</option>
            <option value="flat">Nominal (Rp) dari sewa bulan pertama</option>
            <option value="protection">Gratis biaya perlindungan ({rupiah(FEES.protectionFee)})</option>
          </Select>
        </Field>
        {f.kind === 'pct' && (
          <div className="grid grid-cols-2 gap-3">
            <Field label="Persen (%)" htmlFor="p-pct" error={errors.pct || undefined} required>
              <Input id="p-pct" inputMode="numeric" value={f.pct} invalid={!!errors.pct} onChange={(e) => set('pct', e.target.value.replace(/\D/g, ''))} />
            </Field>
            <Field label="Maks. potongan (Rp)" htmlFor="p-max" error={errors.max || undefined} required>
              <Input id="p-max" inputMode="numeric" value={num(f.max) ? num(f.max).toLocaleString('id-ID') : ''} invalid={!!errors.max} onChange={(e) => set('max', e.target.value.replace(/\D/g, ''))} />
            </Field>
          </div>
        )}
        {f.kind === 'flat' && (
          <Field label="Nominal potongan (Rp)" htmlFor="p-amount" error={errors.amount || undefined} required>
            <Input id="p-amount" inputMode="numeric" value={num(f.amount) ? num(f.amount).toLocaleString('id-ID') : ''} invalid={!!errors.amount} onChange={(e) => set('amount', e.target.value.replace(/\D/g, ''))} />
          </Field>
        )}
        {f.kind === 'protection' && <div className="hidden sm:block" />}

        <div className="sm:col-span-2">
          <Field label="Deskripsi (opsional)" htmlFor="p-desc" hint={`Kosongkan untuk memakai: “${autoDesc}”`}>
            <Input id="p-desc" value={f.desc} onChange={(e) => set('desc', e.target.value)} placeholder={autoDesc} />
          </Field>
        </div>

        <Field label="Min. lama sewa (bulan)" htmlFor="p-months" hint="Kosongkan jika tanpa syarat.">
          <Input id="p-months" inputMode="numeric" value={f.minMonths} onChange={(e) => set('minMonths', e.target.value.replace(/\D/g, ''))} placeholder="Contoh: 6" />
        </Field>
        <Field label="Min. harga sewa/bulan (Rp)" htmlFor="p-minrent" hint="Kosongkan jika tanpa syarat.">
          <Input id="p-minrent" inputMode="numeric" value={num(f.minRent) ? num(f.minRent).toLocaleString('id-ID') : ''} onChange={(e) => set('minRent', e.target.value.replace(/\D/g, ''))} placeholder="Contoh: 1.000.000" />
        </Field>

        <Field label="Berlaku sampai" htmlFor="p-exp" error={errors.expires || undefined} required>
          <Input id="p-exp" type="date" value={f.expires} invalid={!!errors.expires} onChange={(e) => set('expires', e.target.value)} />
        </Field>
        <Field label="Warna tiket" htmlFor="p-tone">
          <div className="flex h-11 items-center gap-2" role="radiogroup" aria-label="Warna tiket">
            {(Object.keys(TONE_BG) as Voucher['tone'][]).map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={f.tone === t}
                aria-label={t}
                onClick={() => set('tone', t)}
                className={cn('h-8 w-8 rounded-full ring-offset-2 ring-offset-card transition', TONE_BG[t], f.tone === t ? 'ring-2 ring-fjord' : 'opacity-70 hover:opacity-100')}
              />
            ))}
          </div>
        </Field>

        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input type="checkbox" checked={f.verifiedOnly} onChange={(e) => set('verifiedOnly', e.target.checked)} className="h-4 w-4 accent-[rgb(var(--fjord))]" />
          Hanya untuk kos terverifikasi (bukan undangan pemilik di luar aplikasi)
        </label>

        {/* Pratinjau tiket */}
        <div className="sm:col-span-2">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Pratinjau</p>
          <div className="flex overflow-hidden rounded-2xl border border-line bg-card">
            <div className={cn('flex w-24 shrink-0 flex-col items-center justify-center px-2 py-4 text-center', TONE_BG[f.tone])}>
              <Gift className="h-5 w-5 opacity-90" aria-hidden />
              <span className="mt-1 text-[10px] font-semibold uppercase tracking-wide opacity-90">Diskon</span>
              <span className="text-xl font-extrabold">{voucherValueLabel(rule, FEES.protectionFee)}</span>
            </div>
            <div className="min-w-0 flex-1 border-l-2 border-dashed border-line p-3.5">
              <p className="truncate font-semibold text-ink">{f.title || 'Judul promo'}</p>
              <p className="truncate text-sm text-body">{f.desc || autoDesc}</p>
              {conditions.length > 0 && <p className="mt-0.5 truncate text-xs text-muted">{conditions.join(' · ')}</p>}
              <p className="mt-2 text-[11px] text-muted">
                <span className="mr-2 rounded border border-dashed border-fjord/40 px-1.5 py-0.5 font-mono font-bold text-fjord">{f.code || 'KODE'}</span>
                Berlaku s.d. {f.expires ? shortDate(f.expires) : '—'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Dialog>
  )
}

import { useCallback, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { isRoomTaken } from '@/store/derive'
import { ArrowLeft, BadgeCheck, Plus, Search, Smartphone, Ticket, Trash2, X, Zap } from 'lucide-react'
import { Alert, Button, Card, CardBody, CardHeader, Field, Input, Money, PageHeader, RadioCard, Select, Textarea } from '@/components/ui'
import { Photo, useToast } from '@/components/common'
import { useStore } from '@/store/store'
import { createRental, demoTools, updateRentalTerms, type RentalDraft } from '@/store/actions'
import { DEFAULT_RULES } from '@/store/seed'
import { FEES, initialPaymentBreakdown } from '@/config/fees'
import { addDays, dateInputValue, isValidPhone, cn } from '@/lib/utils'
import { rupiah } from '@/lib/format'
import { VOUCHERS, computeDiscounts, discounted, findVoucher, flashFor } from '@/config/promos'
import { VoucherPopover, type VoucherOption } from '@/components/VoucherPicker'
import NotFound from '../NotFound'

export default function NewRental() {
  const { id } = useParams()
  const { state, me, act } = useStore()
  const nav = useNavigate()
  const toast = useToast()
  const [sp] = useSearchParams()
  const editing = id ? state.rentals.find((r) => r.id === id && r.studentId === me!.id) : undefined
  // Kamar yang dipilih dari halaman publik Cari Kos (/kos/:id)
  const preProp = !editing ? state.properties.find((p) => p.id === sp.get('kos') && p.verified) : undefined
  const preRoomRaw = preProp?.rooms.find((r) => r.id === sp.get('kamar'))
  const preRoom = preRoomRaw && !isRoomTaken(state, preProp!.id, preRoomRaw.name) ? preRoomRaw : undefined

  const [mode, setMode] = useState<'listing' | 'invite'>(editing ? (editing.invitedOwner ? 'invite' : 'listing') : sp.get('mode') === 'undang' && !preRoom ? 'invite' : 'listing')
  const [q, setQ] = useState('')
  const [propertyId, setPropertyId] = useState(editing?.propertyId ?? (preRoom ? preProp!.id : ''))
  const [roomId, setRoomId] = useState(() => {
    if (!editing?.propertyId) return preRoom?.id ?? ''
    return state.properties.find((p) => p.id === editing.propertyId)?.rooms.find((r) => r.name === editing.roomName)?.id ?? ''
  })
  const [invite, setInvite] = useState({ name: editing?.invitedOwner?.name ?? '', phone: editing?.invitedOwner?.phone ?? '', propertyName: editing?.invitedOwner ? editing.propertyName : '', address: editing?.invitedOwner ? editing.address : '' })
  const [roomName, setRoomName] = useState(editing?.roomName ?? preRoom?.name ?? '')
  const [startDate, setStartDate] = useState(dateInputValue(editing?.startDate ?? addDays(new Date(), 14)))
  const [months, setMonths] = useState(String(editing?.months ?? 6))
  const [rent, setRent] = useState(String(editing?.rent ?? preRoom?.price ?? FEES.sampleRent))
  const [deposit, setDeposit] = useState(String(editing?.deposit ?? preRoom?.deposit ?? FEES.sampleDeposit))
  const [rules, setRules] = useState<string[]>(editing?.rules ?? DEFAULT_RULES)
  const [newRule, setNewRule] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  // Voucher: kode yang sedang dipakai + isian kolom + voucher yang sudah diklaim di halaman Cari Kos.
  const [voucherCode, setVoucherCode] = useState(editing?.voucherCode ?? '')
  const [voucherInput, setVoucherInput] = useState('')
  const [voucherErr, setVoucherErr] = useState<string>()
  const claimed = me?.claimedVouchers ?? []
  const [pickerOpen, setPickerOpen] = useState(false)
  const voucherAnchor = useRef<HTMLDivElement>(null)
  const closePicker = useCallback(() => setPickerOpen(false), [])

  // Cari kos: nama, alamat, atau kota (min. 2 huruf). Tidak menampilkan semua kos sekaligus.
  const needle = q.trim().toLowerCase()
  const searching = needle.length >= 2
  const results = useMemo(
    () => (searching ? state.properties.filter((p) => p.verified && `${p.name} ${p.address} ${p.city}`.toLowerCase().includes(needle)) : []),
    [state.properties, needle, searching],
  )
  const MAX_RESULTS = 5
  const prop = state.properties.find((p) => p.id === propertyId)
  // Datang dari halaman detail kos dengan kamar yang sudah dipilih: tampilkan kamar itu saja,
  // tanpa daftar semua kos. Untuk ganti kamar, pengguna kembali ke halaman detail kos.
  const locked = !!preRoom && mode === 'listing' && propertyId === preProp!.id && roomId === preRoom.id
  const lockedOwner = locked ? state.users.find((u) => u.id === preProp!.ownerId) : undefined

  if (id && !editing) return <NotFound inApp />
  if (me!.role !== 'mahasiswa') return <Alert tone="warning" title="Khusus mahasiswa">Ganti peran ke Mahasiswa untuk mengajukan sewa.</Alert>

  const pickRoom = (pid: string, rid: string) => {
    setPropertyId(pid)
    setRoomId(rid)
    const room = state.properties.find((p) => p.id === pid)?.rooms.find((r) => r.id === rid)
    if (room) {
      setRoomName(room.name)
      setRent(String(room.price))
      setDeposit(String(room.deposit))
    }
  }

  const rentN = Number(rent.replace(/\D/g, ''))
  const depN = Number(deposit.replace(/\D/g, ''))
  // Promo: flash sale otomatis untuk kamar terverifikasi yang sedang diskon, plus satu voucher.
  const promoCtx = {
    rent: rentN || 0,
    months: Number(months) || 0,
    verified: mode === 'listing',
    propertyId: mode === 'listing' ? propertyId : undefined,
    roomId: mode === 'listing' ? roomId : undefined,
  }
  const promo = computeDiscounts(promoCtx, voucherCode || undefined, state.vouchers)
  const preview = initialPaymentBreakdown(rentN || 0, depN || 0, promo.discounts)
  const flashSel = mode === 'listing' ? flashFor(propertyId, roomId) : undefined

  // Satu voucher hanya sekali pakai per akun (pengajuan lain yang sudah memakainya)
  const usedCodes = state.rentals.filter((r) => r.studentId === me!.id && r.id !== editing?.id && r.voucherCode).map((r) => r.voucherCode!)
  const voucherProblem = (code: string) =>
    usedCodes.includes(code) ? `Voucher ${code} sudah kamu pakai di pengajuan lain.` : computeDiscounts(promoCtx, code, state.vouchers).voucherError
  const appliedError = voucherCode ? voucherProblem(voucherCode) : undefined

  // Pilihan di pop-up: voucher yang diklaim akun ini (yang sudah dihapus Tim Perusahaan tidak ditampilkan)
  const voucherOptions: VoucherOption[] = claimed
    .map((code) => findVoucher(code, state.vouchers ?? VOUCHERS))
    .filter((v): v is NonNullable<typeof v> => !!v)
    .map((v) => {
      const error = voucherProblem(v.code)
      const saving = error ? undefined : computeDiscounts(promoCtx, v.code, state.vouchers).discounts.find((d) => d.label === `Voucher ${v.code}`)?.amount
      return { voucher: v, error, saving }
    })
  const usableCount = voucherOptions.filter((o) => !o.error).length

  const applyVoucher = (raw: string) => {
    const code = raw.trim().toUpperCase()
    if (!code) return setVoucherErr('Isi kode voucher dulu.')
    const problem = voucherProblem(code)
    if (problem) return setVoucherErr(problem)
    setVoucherCode(code)
    setVoucherInput('')
    setVoucherErr(undefined)
    setPickerOpen(false)
    toast(`Voucher ${code} dipakai.`)
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const er: Record<string, string> = {}
    if (mode === 'listing') {
      if (!propertyId || !roomId) er.room = 'Pilih kos dan kamar dulu.'
    } else {
      if (invite.name.trim().length < 3) er.inviteName = 'Isi nama pemilik kos.'
      if (!isValidPhone(invite.phone)) er.invitePhone = 'Nomor HP diawali 08 atau +62, 10–14 digit.'
      if (invite.propertyName.trim().length < 3) er.propertyName = 'Isi nama kos.'
      if (invite.address.trim().length < 8) er.address = 'Isi alamat kos dengan lengkap.'
      if (roomName.trim().length < 1) er.roomName = 'Isi nama/nomor kamar.'
    }
    const sd = new Date(startDate)
    if (!startDate || isNaN(sd.getTime())) er.startDate = 'Pilih tanggal masuk.'
    else if (sd < addDays(new Date(), -1)) er.startDate = 'Tanggal masuk tidak boleh di masa lalu.'
    const m = Number(months)
    if (!m || m < 1 || m > 24) er.months = 'Lama sewa 1–24 bulan.'
    if (!rentN || rentN < 100_000) er.rent = 'Harga sewa minimal Rp100.000.'
    if (rentN > 20_000_000) er.rent = 'Harga sewa terlalu besar untuk kos.'
    if (depN < 0 || isNaN(depN)) er.deposit = 'Isi deposit (boleh Rp0).'
    if (depN > rentN * 3) er.deposit = 'Deposit maksimal 3× harga sewa.'
    if (rules.length === 0) er.rules = 'Tambahkan minimal satu aturan potongan deposit.'
    if (appliedError) er.voucher = appliedError
    setErrors(er)
    if (Object.keys(er).length) {
      toast('Ada isian yang perlu diperbaiki.', 'error')
      return
    }
    const promoFields = { discounts: promo.discounts.length ? promo.discounts : undefined, voucherCode: voucherCode || undefined }
    const draft: RentalDraft =
      mode === 'listing'
        ? { ownerId: prop!.ownerId, propertyId: prop!.id, propertyName: prop!.name, address: `${prop!.address}, ${prop!.city}`, roomName, startDate: sd.toISOString(), months: m, rent: rentN, deposit: depN, rules, ...promoFields }
        : {
            // Dalam demo, undangan ke pemilik di luar aplikasi diterima oleh akun Ibu Sari agar alurnya bisa didemokan.
            ownerId: 'u-sari', propertyName: invite.propertyName.trim(), address: invite.address.trim(), roomName: roomName.trim(), invitedOwner: { name: invite.name.trim(), phone: invite.phone.trim() },
            startDate: sd.toISOString(), months: m, rent: rentN, deposit: depN, rules, ...promoFields,
          }
    setBusy(true)
    setTimeout(() => {
      if (editing) {
        act((s) => updateRentalTerms(s, editing.id, me!.id, draft))
        toast('Perjanjian diperbarui dan dikirim ulang ke pemilik.')
        nav(`/app/sewa/${editing.id}`)
      } else {
        const rid = act((s) => createRental(s, me!.id, draft))
        toast('Permintaan sewa terkirim ke pemilik kos.')
        nav(`/app/sewa/${rid}`)
      }
    }, 500)
  }

  return (
    <div>
      <PageHeader
        back={
          <Link to={editing ? `/app/sewa/${editing.id}` : preRoom ? `/kos/${preProp!.id}?kamar=${preRoom.id}` : '/app/sewa'} className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-fjord">
            <ArrowLeft className="h-4 w-4" /> Kembali
          </Link>
        }
        title={editing ? 'Perbarui perjanjian' : 'Ajukan sewa'}
        description="Isi perjanjian sewa. Pemilik akan meninjau dan menyetujui sebelum kamu membayar."
      />
      {editing?.changeRequest && (
        <Alert tone="warning" title="Permintaan perubahan dari pemilik" className="mb-6">
          “{editing.changeRequest}”
        </Alert>
      )}
      <form onSubmit={submit} noValidate className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          {locked ? (
            <Card>
              <CardHeader title="1. Kamar yang diajukan" />
              <CardBody>
                <div className="overflow-hidden rounded-xl border border-fjord">
                  <div className="flex gap-3 p-3">
                    <Photo src={preProp!.photo} alt={`Foto ${preProp!.name}`} className="h-20 w-24 shrink-0 rounded-lg" />
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 font-semibold">
                        {preProp!.name} <BadgeCheck className="h-4 w-4 text-success" aria-label="Terverifikasi" />
                      </p>
                      <p className="text-xs text-muted">{preProp!.address}, {preProp!.city}</p>
                      <p className="text-xs text-muted">Pemilik: {lockedOwner?.name}{lockedOwner?.isDemo ? '' : ' (akun non-demo)'}</p>
                    </div>
                  </div>
                  <div className="border-t border-line bg-fjord-light p-3 text-sm">
                    <span className="flex justify-between font-semibold">
                      {preRoom!.name}
                      <span>
                        <Money value={preRoom!.price} />
                        <span className="font-normal text-muted">/bulan</span>
                      </span>
                    </span>
                    {flashSel && (
                      <span className="mt-1 flex items-center gap-1 text-xs font-semibold text-danger">
                        <Zap className="h-3.5 w-3.5 fill-current" aria-hidden /> Flash sale −{flashSel.pct}%: bulan pertama jadi {rupiah(discounted(preRoom!.price, flashSel.pct))}
                      </span>
                    )}
                    <span className="block text-xs text-muted">{preRoom!.facilities.join(' · ')}</span>
                  </div>
                </div>
                <Link to={`/kos/${preProp!.id}?kamar=${preRoom!.id}`} className="mt-3 inline-flex text-sm font-semibold text-fjord hover:underline">
                  Ganti kamar
                </Link>
              </CardBody>
            </Card>
          ) : (
          <Card>
            <CardHeader title="1. Pilih kos" />
            <CardBody className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <RadioCard name="mode" checked={mode === 'listing'} onChange={() => setMode('listing')} icon={<BadgeCheck className="h-5 w-5" />} title="Kos terverifikasi" description="Pilih dari daftar kos di aplikasi" />
                <RadioCard name="mode" checked={mode === 'invite'} onChange={() => setMode('invite')} icon={<Smartphone className="h-5 w-5" />} title="Undang pemilik kos" description="Kos yang kamu temukan di Instagram/WhatsApp" />
              </div>

              {mode === 'listing' ? (
                <div className="space-y-3">
                  {/* Kos yang sudah dipilih (tanpa sedang mencari): tampilkan kos itu saja */}
                  {prop && !searching ? (
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm text-muted">Kos terpilih</p>
                      <button
                        type="button"
                        onClick={() => {
                          setPropertyId('')
                          setRoomId('')
                          window.setTimeout(() => document.getElementById('cari-kos-form')?.focus(), 30)
                        }}
                        className="text-sm font-semibold text-fjord hover:underline"
                      >
                        Ganti kos
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="relative">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
                        <Input id="cari-kos-form" aria-label="Cari kos" placeholder="Ketik nama kos, alamat, atau kota" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
                      </div>
                      {!searching && (
                        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-line px-4 py-6 text-center">
                          <p className="text-sm text-muted">Ketik minimal 2 huruf untuk mencari kos, contoh: <span className="font-semibold text-ink">Melati</span>, <span className="font-semibold text-ink">Depok</span>.</p>
                          <Link to="/kos" className="inline-flex items-center gap-1.5 rounded-xl bg-fjord px-4 py-2 text-sm font-semibold text-onaccent hover:bg-fjord-dark">
                            <Search className="h-4 w-4" aria-hidden /> Cari di halaman Cari Kos
                          </Link>
                          <p className="text-xs text-muted">Di sana kamu bisa memfilter lokasi, fasilitas, dan harga, lalu menekan “Ajukan sewa kamar ini”.</p>
                        </div>
                      )}
                      {searching && results.length === 0 && (
                        <p className="py-4 text-center text-sm text-muted">
                          Kos tidak ditemukan. Coba kata lain, <Link to="/kos" className="font-semibold text-fjord hover:underline">cari di halaman Cari Kos</Link>, atau undang pemilik kos.
                        </p>
                      )}
                      {searching && results.length > MAX_RESULTS && (
                        <p className="text-xs text-muted">
                          Menampilkan {MAX_RESULTS} dari {results.length} kos. Perjelas kata kunci atau <Link to="/kos" className="font-semibold text-fjord hover:underline">lihat semua di Cari Kos</Link>.
                        </p>
                      )}
                    </>
                  )}
                  {(searching ? results.slice(0, MAX_RESULTS) : prop ? [prop] : []).map((p) => {
                    const owner = state.users.find((u) => u.id === p.ownerId)
                    const taken = (roomNm: string) => isRoomTaken(state, p.id, roomNm, editing?.id)
                    return (
                      <div key={p.id} className={cn('overflow-hidden rounded-xl border', propertyId === p.id ? 'border-fjord' : 'border-line')}>
                        <div className="flex gap-3 p-3">
                          <Photo src={p.photo} alt={`Foto ${p.name}`} className="h-20 w-24 shrink-0 rounded-lg" />
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 font-semibold">
                              {p.name} <BadgeCheck className="h-4 w-4 text-success" aria-label="Terverifikasi" />
                            </p>
                            <p className="text-xs text-muted">{p.address}, {p.city}</p>
                            <p className="text-xs text-muted">Pemilik: {owner?.name}{owner?.isDemo ? '' : ' (akun non-demo)'}</p>
                          </div>
                        </div>
                        <div className="grid gap-2 border-t border-line bg-bg/40 p-3 sm:grid-cols-2">
                          {p.rooms.map((room) => {
                            const isTaken = taken(room.name)
                            const sel = propertyId === p.id && roomId === room.id
                            return (
                              <button
                                type="button"
                                key={room.id}
                                disabled={isTaken}
                                aria-pressed={sel}
                                onClick={() => {
                                  pickRoom(p.id, room.id)
                                  setQ('')
                                }}
                                className={cn('rounded-lg border p-2.5 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50', sel ? 'border-fjord bg-fjord-light' : 'border-line bg-card hover:bg-bg')}
                              >
                                <span className="flex justify-between font-semibold">
                                  {room.name} <Money value={room.price} />
                                </span>
                                <span className="block text-xs text-muted">{isTaken ? 'Sedang disewa/diajukan' : room.facilities.join(' · ')}</span>
                                {!isTaken && flashFor(p.id, room.id) && (
                                  <span className="mt-1 flex items-center gap-1 text-xs font-semibold text-danger">
                                    <Zap className="h-3 w-3 fill-current" aria-hidden /> Flash sale −{flashFor(p.id, room.id)!.pct}% bulan pertama
                                  </span>
                                )}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    )
                  })}
                  {errors.room && <p className="text-xs font-medium text-danger">{errors.room}</p>}
                  {demoTools(state) && <p className="text-xs text-muted">Tips demo: pilih kamar di Kos Melati agar bisa disetujui lewat akun Ibu Sari.</p>}
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Nama pemilik kos" htmlFor="iname" error={errors.inviteName} required>
                    <Input id="iname" value={invite.name} invalid={!!errors.inviteName} onChange={(e) => setInvite({ ...invite, name: e.target.value })} placeholder="Contoh: Bu Ratna" />
                  </Field>
                  <Field label="Nomor HP pemilik" htmlFor="iphone" error={errors.invitePhone} hint="Undangan dikirim via SMS/WhatsApp (simulasi)." required>
                    <Input id="iphone" type="tel" value={invite.phone} invalid={!!errors.invitePhone} onChange={(e) => setInvite({ ...invite, phone: e.target.value })} placeholder="08xxxxxxxxxx" />
                  </Field>
                  <Field label="Nama kos" htmlFor="pname" error={errors.propertyName} required>
                    <Input id="pname" value={invite.propertyName} invalid={!!errors.propertyName} onChange={(e) => setInvite({ ...invite, propertyName: e.target.value })} placeholder="Contoh: Kos Anggrek" />
                  </Field>
                  <Field label="Nama/nomor kamar" htmlFor="rname" error={errors.roomName} required>
                    <Input id="rname" value={roomName} invalid={!!errors.roomName} onChange={(e) => setRoomName(e.target.value)} placeholder="Contoh: Kamar 5" />
                  </Field>
                  <div className="sm:col-span-2">
                    <Field label="Alamat kos" htmlFor="addr" error={errors.address} required>
                      <Input id="addr" value={invite.address} invalid={!!errors.address} onChange={(e) => setInvite({ ...invite, address: e.target.value })} placeholder="Jalan, kelurahan, kota" />
                    </Field>
                  </div>
                  <div className="sm:col-span-2">
                    <Alert tone="info">Pemilik perlu mendaftar dan lolos e-KYC sebelum bisa menyetujui. Dalam demo, undangan ini masuk ke akun <strong>Ibu Sari</strong> agar alurnya bisa dicoba.</Alert>
                  </div>
                </div>
              )}
            </CardBody>
          </Card>
          )}

          <Card>
            <CardHeader title="2. Detail sewa" />
            <CardBody className="grid gap-4 sm:grid-cols-2">
              <Field label="Tanggal masuk" htmlFor="sd" error={errors.startDate} required>
                <Input id="sd" type="date" value={startDate} invalid={!!errors.startDate} onChange={(e) => setStartDate(e.target.value)} />
              </Field>
              <Field label="Lama sewa" htmlFor="months" error={errors.months} required>
                <Select id="months" value={months} invalid={!!errors.months} onChange={(e) => setMonths(e.target.value)}>
                  {[1, 3, 6, 12].map((m) => (
                    <option key={m} value={m}>
                      {m} bulan
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Harga sewa per bulan (Rp)" htmlFor="rent" error={errors.rent} required>
                <Input id="rent" inputMode="numeric" value={rentN ? rentN.toLocaleString('id-ID') : rent} invalid={!!errors.rent} onChange={(e) => setRent(e.target.value.replace(/\D/g, ''))} />
              </Field>
              <Field label="Deposit (Rp)" htmlFor="dep" error={errors.deposit} hint="Ditahan di escrow sampai kamu pindah." required>
                <Input id="dep" inputMode="numeric" value={depN ? depN.toLocaleString('id-ID') : deposit} invalid={!!errors.deposit} onChange={(e) => setDeposit(e.target.value.replace(/\D/g, ''))} />
              </Field>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="3. Aturan potongan deposit" description="Potongan hanya boleh sesuai aturan yang disepakati di sini." />
            <CardBody className="space-y-3">
              <ul className="space-y-2">
                {rules.map((r, i) => (
                  <li key={i} className="flex items-start justify-between gap-3 rounded-xl border border-line bg-bg/50 p-3 text-sm">
                    <span>{r}</span>
                    <button type="button" onClick={() => setRules(rules.filter((_, idx) => idx !== i))} aria-label={`Hapus aturan: ${r}`} className="rounded-lg p-1 text-muted hover:bg-danger-bg hover:text-danger">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
              <div className="flex gap-2">
                <Textarea aria-label="Aturan baru" value={newRule} onChange={(e) => setNewRule(e.target.value)} placeholder="Contoh: Kerusakan kasur karena basah dipotong maks. Rp200.000" className="min-h-[44px]" />
                <Button
                  variant="secondary"
                  onClick={() => {
                    if (newRule.trim().length < 5) return toast('Tulis aturan minimal 5 huruf.', 'error')
                    setRules([...rules, newRule.trim()])
                    setNewRule('')
                  }}
                >
                  <Plus className="h-4 w-4" /> Tambah
                </Button>
              </div>
              {errors.rules && <p className="text-xs font-medium text-danger">{errors.rules}</p>}
            </CardBody>
          </Card>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <Card>
            <CardHeader title="Perkiraan pembayaran awal" description="Dibayar setelah pemilik menyetujui." />
            <CardBody>
              <dl className="divide-y divide-line text-sm">
                {preview.items.map((i) => (
                  <div key={i.label} className="flex justify-between py-2">
                    <dt className={i.amount < 0 ? 'font-medium text-success' : 'text-muted'}>{i.label}</dt>
                    <dd className={cn('font-medium tabular-nums', i.amount < 0 && 'text-success')}>{rupiah(i.amount)}</dd>
                  </div>
                ))}
                <div className="flex justify-between pt-3">
                  <dt className="font-semibold">Total</dt>
                  <dd className="font-bold tabular-nums">{rupiah(preview.total)}</dd>
                </div>
              </dl>
              {preview.discount > 0 && <p className="mt-1 text-xs font-semibold text-success">Kamu hemat {rupiah(preview.discount)}</p>}

              <div className="mt-5 border-t border-line pt-4">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="voucher" className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                    <Ticket className="h-4 w-4 text-fjord" aria-hidden /> Kode voucher
                  </label>
                  {!voucherCode && claimed.length > 0 && (
                    <button type="button" onClick={() => setPickerOpen((o) => !o)} className="text-xs font-semibold text-fjord hover:underline" aria-expanded={pickerOpen}>
                      Voucher kamu ({usableCount} bisa dipakai)
                    </button>
                  )}
                </div>
                {voucherCode ? (
                  <div className={cn('mt-2 flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm', appliedError ? 'border-danger/40 bg-danger-bg' : 'border-success/40 bg-success-bg')}>
                    <span className={cn('font-mono font-bold tracking-wider', appliedError ? 'text-danger' : 'text-success')}>{voucherCode}</span>
                    <button type="button" onClick={() => setVoucherCode('')} aria-label={`Hapus voucher ${voucherCode}`} className="rounded p-1 text-muted hover:text-danger">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  // Klik kolom = pop-up "Voucher kamu" turun tepat di bawahnya
                  <div ref={voucherAnchor} className="relative mt-2">
                    <div className="flex gap-2">
                      <Input
                        id="voucher"
                        value={voucherInput}
                        invalid={!!voucherErr}
                        placeholder="Contoh: MABA2026"
                        className="font-mono uppercase"
                        autoComplete="off"
                        onFocus={() => setPickerOpen(true)}
                        onClick={() => setPickerOpen(true)}
                        onChange={(e) => {
                          setVoucherInput(e.target.value.toUpperCase())
                          setVoucherErr(undefined)
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault()
                            applyVoucher(voucherInput)
                          }
                        }}
                      />
                      <Button variant="secondary" onClick={() => applyVoucher(voucherInput)}>
                        Pakai
                      </Button>
                    </div>
                    <VoucherPopover open={pickerOpen} onClose={closePicker} options={voucherOptions} onPick={applyVoucher} anchorRef={voucherAnchor} />
                  </div>
                )}
                {(voucherCode ? appliedError : voucherErr) && <p className="mt-1.5 text-xs font-medium text-danger">{voucherCode ? appliedError : voucherErr}</p>}
                {!voucherCode && claimed.length === 0 && (
                  <p className="mt-2 text-xs text-muted">
                    Belum punya voucher? <Link to="/kos" className="font-semibold text-fjord hover:underline">Klaim di halaman Cari Kos</Link>.
                  </p>
                )}
              </div>

              <Button type="submit" size="lg" className="mt-5 w-full" loading={busy}>
                {editing ? 'Kirim ulang ke pemilik' : 'Kirim ke pemilik'}
              </Button>
              <p className="mt-3 text-xs text-muted">Belum ada uang yang dibayar di tahap ini.</p>
            </CardBody>
          </Card>
        </div>
      </form>
    </div>
  )
}

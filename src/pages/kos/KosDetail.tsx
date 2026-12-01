import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, BadgeCheck, CheckCircle2, GraduationCap, Lock, MapPin, ShieldCheck, TrainFront, Zap } from 'lucide-react'
import { formatKm, placeById } from '@/config/locations'
import { Alert, Badge, Button, Card, CardBody, CardHeader, Money } from '@/components/ui'
import { Photo, useToast } from '@/components/common'
import { SiteFooter, SiteHeader } from '../Landing'
import NotFound from '../NotFound'
import { useStore } from '@/store/store'
import { isRoomTaken } from '@/store/derive'
import { DEFAULT_RULES } from '@/store/seed'
import { initialPaymentBreakdown } from '@/config/fees'
import { discounted, flashDiscount, flashFor } from '@/config/promos'
import { rupiah } from '@/lib/format'
import { setReturnTo } from '@/lib/returnTo'
import { cn } from '@/lib/utils'

export default function KosDetail() {
  const { id } = useParams()
  const { state, me } = useStore()
  const nav = useNavigate()
  const toast = useToast()
  const prop = state.properties.find((p) => p.id === id && p.verified)
  const [params] = useSearchParams()
  const firstFree = prop?.rooms.find((r) => !isRoomTaken(state, prop.id, r.name))
  // Dari kartu flash sale (?kamar=...): langsung pilih kamar itu jika masih tersedia.
  const wanted = prop?.rooms.find((r) => r.id === params.get('kamar') && !isRoomTaken(state, prop.id, r.name))
  const [roomId, setRoomId] = useState(wanted?.id ?? firstFree?.id ?? '')

  if (!prop) return <NotFound />
  const owner = state.users.find((u) => u.id === prop.ownerId)
  const room = prop.rooms.find((r) => r.id === roomId)
  const roomTaken = room ? isRoomTaken(state, prop.id, room.name) : true
  const flash = room ? flashDiscount(prop.id, room.id, room.price) : undefined
  const est = room ? initialPaymentBreakdown(room.price, room.deposit, flash ? [flash] : []) : undefined
  const target = room ? `/app/sewa/baru?kos=${prop.id}&kamar=${room.id}` : '/app/sewa/baru'

  const checkout = () => {
    if (!room || roomTaken) return toast('Pilih kamar yang masih tersedia dulu.', 'error')
    if (!me) {
      // Belum login: simpan tujuan lalu langsung ke halaman masuk. Setelah OTP/onboarding
      // selesai, pengguna otomatis kembali ke formulir pengajuan dengan kamar ini terpilih.
      setReturnTo(target)
      nav('/masuk', {
        state: { notice: `Masuk dulu untuk mengajukan sewa ${room.name} di ${prop.name}. Setelah masuk, kamu langsung kembali ke formulir pengajuan.` },
      })
      return
    }
    if (me.role !== 'mahasiswa') return toast('Pengajuan sewa hanya untuk akun mahasiswa.', 'error')
    nav(target)
  }

  return (
    <div className="bg-bg">
      <SiteHeader />
      <main id="konten" className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6">
        <Link to="/kos" className="mb-5 inline-flex items-center gap-1 text-sm font-semibold text-fjord">
          <ArrowLeft className="h-4 w-4" /> Semua kos
        </Link>

        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-6">
            <div className="overflow-hidden rounded-2xl border border-line">
              <Photo src={prop.photo} alt={`Foto ${prop.name}`} className="aspect-[16/9] w-full" />
            </div>
            <div>
              <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight">
                {prop.name} <BadgeCheck className="h-6 w-6 text-success" aria-label="Terverifikasi" />
              </h1>
              <p className="mt-2 flex items-start gap-1.5 text-muted">
                <MapPin className="mt-1 h-4 w-4 shrink-0" aria-hidden /> {prop.address}, {prop.city}
              </p>
              <p className="mt-1 text-sm text-muted">Pemilik: {owner?.name ?? '—'} · identitas terverifikasi e-KYC (simulasi)</p>
              {prop.location && prop.location.near.length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-2" aria-label="Lokasi terdekat">
                  {[...prop.location.near]
                    .sort((a, b) => a.km - b.km)
                    .map((n) => {
                      const pl = placeById(n.id)
                      if (!pl) return null
                      const Icon = pl.type === 'kampus' ? GraduationCap : TrainFront
                      return (
                        <li key={n.id}>
                          <Link to={`/kos?lokasi=${pl.id}`} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1.5 text-xs font-medium text-body transition-colors hover:border-fjord/40 hover:text-fjord">
                            <Icon className="h-3.5 w-3.5 text-fjord" aria-hidden /> {pl.short} · {formatKm(n.km)}
                          </Link>
                        </li>
                      )
                    })}
                </ul>
              )}
            </div>

            <Card>
              <CardHeader title="Pilih kamar" description="Pilih kamar untuk melihat perkiraan pembayaran awal." />
              <CardBody>
                <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Daftar kamar">
                  {prop.rooms.map((r) => {
                    const taken = isRoomTaken(state, prop.id, r.name)
                    const sel = r.id === roomId
                    const fs = flashFor(prop.id, r.id)
                    return (
                      <button
                        key={r.id}
                        type="button"
                        role="radio"
                        aria-checked={sel}
                        disabled={taken}
                        onClick={() => setRoomId(r.id)}
                        className={cn(
                          'rounded-xl border p-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-55',
                          sel ? 'border-fjord bg-fjord-light ring-1 ring-fjord' : 'border-line bg-card hover:bg-bg',
                        )}
                      >
                        <span className="flex items-center justify-between gap-2">
                          <span className="font-semibold">{r.name}</span>
                          <Badge tone={taken ? 'neutral' : 'success'}>{taken ? 'Sudah disewa/diajukan' : 'Tersedia'}</Badge>
                        </span>
                        <span className="mt-2 block text-lg font-bold tabular-nums">
                          <Money value={r.price} />
                          <span className="text-sm font-normal text-muted">/bulan</span>
                        </span>
                        {fs && !taken && (
                          <span className="flex items-center gap-1 text-xs font-semibold text-danger">
                            <Zap className="h-3.5 w-3.5 fill-current" aria-hidden /> Flash sale −{fs.pct}%: bulan pertama {rupiah(discounted(r.price, fs.pct))}
                          </span>
                        )}
                        <span className="block text-xs text-muted">Deposit {rupiah(r.deposit)}</span>
                        <span className="mt-3 flex flex-wrap gap-1.5">
                          {r.facilities.map((f) => (
                            <span key={f} className="rounded-md bg-bg px-2 py-0.5 text-xs text-muted">{f}</span>
                          ))}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardHeader title="Aturan potongan deposit (standar)" description="Bisa disesuaikan saat menyusun perjanjian dengan pemilik." />
              <CardBody>
                <ul className="space-y-2.5">
                  {DEFAULT_RULES.map((r) => (
                    <li key={r} className="flex gap-2.5 text-sm text-muted">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden /> {r}
                    </li>
                  ))}
                </ul>
              </CardBody>
            </Card>
          </div>

          <div className="lg:sticky lg:top-24 lg:self-start">
            <Card>
              <CardHeader title="Perkiraan pembayaran awal" description={room ? `${prop.name} · ${room.name}` : 'Pilih kamar terlebih dahulu'} />
              <CardBody>
                {est ? (
                  <dl className="divide-y divide-line text-sm">
                    {est.items.map((i) => (
                      <div key={i.label} className="flex justify-between py-2">
                        <dt className={i.amount < 0 ? 'font-medium text-success' : 'text-muted'}>{i.label}</dt>
                        <dd className={cn('font-medium tabular-nums', i.amount < 0 && 'text-success')}>{rupiah(i.amount)}</dd>
                      </div>
                    ))}
                    <div className="flex justify-between pt-3">
                      <dt className="font-semibold">Total</dt>
                      <dd className="font-bold tabular-nums">{rupiah(est.total)}</dd>
                    </div>
                  </dl>
                ) : (
                  <Alert tone="warning">Semua kamar di kos ini sedang disewa atau diajukan.</Alert>
                )}
                <Button size="lg" className="mt-5 w-full" onClick={checkout} disabled={!room || roomTaken}>
                  {me ? 'Ajukan sewa kamar ini' : <><Lock className="h-4 w-4" /> Masuk untuk ajukan sewa</>}
                </Button>
                <p className="mt-3 flex items-start gap-2 text-xs text-muted">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
                  Belum ada uang yang dibayar. Pemilik meninjau perjanjian dulu, lalu dana dibayar ke rekening escrow. Punya voucher? Masukkan kodenya di formulir pengajuan.
                </p>
              </CardBody>
            </Card>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}

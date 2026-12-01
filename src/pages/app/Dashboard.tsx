import { Link } from 'react-router-dom'
import { ArrowRight, BadgeCheck, Bell, CalendarClock, CircleDollarSign, Gavel, Home, Inbox, Landmark, MessageSquareWarning, Plus, ShieldCheck, Timer, Users, Wallet } from 'lucide-react'
import { Badge, ButtonLink, Card, CardBody, CardHeader, EmptyState, Money, PageHeader } from '@/components/ui'
import { Photo } from '@/components/common'
import { FundPosition, RentalStatusBadge } from '@/components/escrow'
import { useStore } from '@/store/store'
import { BILL_META, billStatus, isActiveRental, nextDueBill, STATUS_META } from '@/store/derive'
import { tanggal, tanggalWaktu, bulanTahun, daysBetween } from '@/lib/format'
import { nextAction, visibleRentals } from './helpers'
import type { Rental } from '@/store/types'
import { FEES, ownerNet } from '@/config/fees'
import { rupiah } from '@/lib/format'
import { CompanyDashboard } from './Company'

export default function Dashboard() {
  const { me } = useStore()
  if (me!.role === 'pemilik') return <OwnerDashboard />
  if (me!.role === 'mediasi') return <MediatorDashboard />
  if (me!.role === 'perusahaan') return <CompanyDashboard />
  return <StudentDashboard />
}

function Greeting() {
  const { me } = useStore()
  const h = new Date().getHours()
  const salam = h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam'
  return (
    <PageHeader
      title={`${salam}, ${me!.name.split(' ').slice(0, me!.name.startsWith('Ibu') ? 2 : 1).join(' ')}`}
      description={
        <span className="inline-flex flex-wrap items-center gap-2">
          <Badge tone="success">
            <BadgeCheck className="h-3.5 w-3.5" /> Identitas terverifikasi
          </Badge>
          <span>{tanggal(new Date().toISOString())}</span>
        </span>
      }
    />
  )
}

function NotificationsCard() {
  const { me, state } = useStore()
  const items = state.notifications.filter((n) => n.userId === me!.id).slice(0, 5)
  return (
    <Card>
      <CardHeader icon={<Bell className="h-5 w-5" />} title="Notifikasi terbaru" />
      <CardBody>
        {items.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted">Belum ada notifikasi.</p>
        ) : (
          <ul className="divide-y divide-line">
            {items.map((n) => (
              <li key={n.id}>
                <Link to={n.link ?? '/app'} className="flex gap-3 py-3 text-sm hover:text-fjord">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? 'bg-line' : 'bg-fjord'}`} aria-hidden />
                  <span>
                    <span className="block">{n.text}</span>
                    <span className="text-xs text-muted">{tanggalWaktu(n.at)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardBody>
    </Card>
  )
}

function ActiveRentalCard({ r }: { r: Rental }) {
  const { me } = useStore()
  const act = nextAction(r, me!.role)
  return (
    <Card className="overflow-hidden">
      <div className="grid sm:grid-cols-[200px_1fr]">
        <Photo src={r.photo} alt={`Foto ${r.roomName} ${r.propertyName}`} className="h-40 w-full sm:h-full" />
        <div className="space-y-4 p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-xs text-muted">{r.code}</p>
              <h3 className="text-lg font-semibold">
                {r.propertyName} · {r.roomName}
              </h3>
              <p className="text-sm text-muted">Mulai {tanggal(r.startDate)} · {r.months} bulan</p>
            </div>
            <RentalStatusBadge status={r.status} />
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Posisi dana saat ini</p>
            <FundPosition rental={r} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {act && <ButtonLink to={act.to}>{act.label}</ButtonLink>}
            <ButtonLink to={`/app/sewa/${r.id}`} variant="outline">
              Lihat detail
            </ButtonLink>
            {act?.hint && <span className="text-xs text-muted">{act.hint}</span>}
          </div>
        </div>
      </div>
    </Card>
  )
}

function StudentDashboard() {
  const { me, state } = useStore()
  const mine = visibleRentals(state.rentals, me!.id, 'mahasiswa')
  const active = mine.filter(isActiveRental)
  const billsDue = mine
    .filter((r) => ['sewa_aktif', 'checkout_diajukan'].includes(r.status))
    .map((r) => ({ r, b: nextDueBill(r) }))
    .filter((x) => x.b)
  return (
    <div>
      <Greeting />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Sewa aktif</h2>
            <ButtonLink to="/app/sewa/baru" size="sm" variant="secondary">
              <Plus className="h-4 w-4" /> Ajukan sewa
            </ButtonLink>
          </div>
          {active.length === 0 ? (
            <EmptyState icon={<Home className="h-6 w-6" />} title="Belum ada sewa aktif" description="Ajukan sewa ke kos terverifikasi atau undang pemilik kos yang kamu temukan di Instagram/WhatsApp." action={<ButtonLink to="/app/sewa/baru">Ajukan sewa</ButtonLink>} />
          ) : (
            active.map((r) => <ActiveRentalCard key={r.id} r={r} />)
          )}
        </div>
        <div className="space-y-4">
          <Card>
            <CardHeader icon={<CalendarClock className="h-5 w-5" />} title="Tagihan berikutnya" />
            <CardBody>
              {billsDue.length === 0 ? (
                <p className="text-sm text-muted">Tidak ada tagihan yang perlu dibayar. 🎉</p>
              ) : (
                <ul className="space-y-3">
                  {billsDue.map(({ r, b }) => {
                    const st = billStatus(b!)
                    const days = daysBetween(new Date(), b!.dueDate)
                    return (
                      <li key={b!.id} className="rounded-xl border border-line p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold">Sewa {bulanTahun(b!.month)}</p>
                            <p className="text-xs text-muted">{r.propertyName} · {r.roomName}</p>
                          </div>
                          <Badge tone={BILL_META[st].tone}>{BILL_META[st].label}</Badge>
                        </div>
                        <p className="mt-2 text-xl font-bold"><Money value={b!.amount} /></p>
                        <p className="text-xs text-muted">Jatuh tempo {tanggal(b!.dueDate)}{st !== 'mendatang' && days >= 0 ? ` · ${days} hari lagi` : ''}</p>
                        {st !== 'mendatang' && (
                          <ButtonLink to={`/app/pembayaran/${r.id}/${b!.id}`} size="sm" className="mt-3 w-full">
                            Bayar sekarang
                          </ButtonLink>
                        )}
                      </li>
                    )
                  })}
                </ul>
              )}
            </CardBody>
          </Card>
          <NotificationsCard />
          <Card>
            <CardBody className="flex gap-3">
              <ShieldCheck className="h-5 w-5 shrink-0 text-success" />
              <p className="text-sm text-muted">
                Dana kamu ada di rekening escrow mitra, bukan di rekening pribadi pemilik. Ada masalah? <Link to="/app/pengaduan" className="font-semibold text-fjord underline">Buat pengaduan</Link>.
              </p>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  )
}

function Stat({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: React.ReactNode; sub?: string }) {
  return (
    <Card>
      <CardBody className="space-y-2">
        <div className="flex items-center gap-2 text-sm text-muted">
          <span className="text-fjord">{icon}</span> {label}
        </div>
        <p className="text-2xl font-bold tabular-nums">{value}</p>
        {sub && <p className="text-xs text-muted">{sub}</p>}
      </CardBody>
    </Card>
  )
}

function OwnerDashboard() {
  const { me, state } = useStore()
  const mine = visibleRentals(state.rentals, me!.id, 'pemilik')
  const requests = mine.filter((r) => r.status === 'menunggu_persetujuan' || r.status === 'perlu_perubahan')
  const todo = mine.filter((r) => ['checkin_menunggu_pemilik', 'checkout_diajukan'].includes(r.status))
  const forwarded = state.transactions.filter((t) => t.ownerId === me!.id && t.position === 'diteruskan').reduce((s, t) => s + (t.type === 'sewa_bulanan' ? ownerNet(t.amount) : t.amount), 0)
  const held = mine.filter((r) => r.depositState === 'ditahan').reduce((s, r) => s + r.deposit, 0)
  const heldRent = mine.filter((r) => r.firstRent === 'ditahan').reduce((s, r) => s + r.rent, 0)
  const props = state.properties.filter((p) => p.ownerId === me!.id)

  return (
    <div>
      <Greeting />
      <div className="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={<Inbox className="h-4 w-4" />} label="Permintaan masuk" value={requests.length} sub="Menunggu persetujuanmu" />
        <Stat icon={<CircleDollarSign className="h-4 w-4" />} label="Dana sudah diteruskan" value={<Money value={forwarded} />} sub="Total bersih setelah biaya layanan" />
        <Stat icon={<ShieldCheck className="h-4 w-4" />} label="Deposit ditahan" value={<Money value={held} />} sub="Di rekening escrow mitra" />
        <Stat icon={<Timer className="h-4 w-4" />} label="Sewa menunggu check-in" value={<Money value={heldRent} />} sub="Diteruskan setelah check-in dikonfirmasi" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Card>
            <CardHeader icon={<Inbox className="h-5 w-5" />} title="Permintaan sewa masuk" />
            <CardBody>
              {requests.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted">Belum ada permintaan baru.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {requests.map((r) => (
                    <RequestRow key={r.id} r={r} />
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>
          {todo.length > 0 && (
            <Card className="border-warning/30">
              <CardHeader title="Perlu tindakanmu" />
              <CardBody>
                <ul className="divide-y divide-line">
                  {todo.map((r) => (
                    <RequestRow key={r.id} r={r} />
                  ))}
                </ul>
              </CardBody>
            </Card>
          )}
          <Card>
            <CardHeader icon={<Users className="h-5 w-5" />} title="Kamar & penghuni" />
            <CardBody className="space-y-6">
              {props.length === 0 && <p className="text-sm text-muted">Belum ada kos terdaftar. Kos akan muncul setelah mahasiswa mengundangmu.</p>}
              {props.map((p) => (
                <div key={p.id}>
                  <p className="font-semibold">{p.name}</p>
                  <p className="mb-3 text-xs text-muted">{p.address}, {p.city}</p>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[460px] text-sm">
                      <thead className="text-left text-xs uppercase tracking-wide text-muted">
                        <tr>
                          <th className="pb-2 font-semibold">Kamar</th>
                          <th className="pb-2 font-semibold">Penghuni</th>
                          <th className="pb-2 font-semibold">Status</th>
                          <th className="pb-2 text-right font-semibold">Sewa</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {p.rooms.map((room) => {
                          const rr = mine.find((r) => r.propertyId === p.id && r.roomName === room.name && isActiveRental(r))
                          const tenant = rr ? state.users.find((u) => u.id === rr.studentId) : undefined
                          return (
                            <tr key={room.id}>
                              <td className="py-2.5 font-medium">{room.name}</td>
                              <td className="py-2.5">{tenant ? <Link className="text-fjord hover:underline" to={`/app/sewa/${rr!.id}`}>{tenant.name}</Link> : <span className="text-muted">Kosong</span>}</td>
                              <td className="py-2.5">{rr ? <Badge tone={STATUS_META[rr.status].tone}>{STATUS_META[rr.status].label}</Badge> : <Badge>Tersedia</Badge>}</td>
                              <td className="py-2.5 text-right"><Money value={room.price} /></td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </CardBody>
          </Card>
        </div>
        <div className="space-y-4">
          <Card>
            <CardHeader icon={<Landmark className="h-5 w-5" />} title="Rekening pencairan" />
            <CardBody className="space-y-2">
              <p className="text-lg font-semibold tabular-nums">{me!.payoutAccount ?? 'Bank Mitra (Simulasi) ****1234'}</p>
              <p className="text-xs text-muted">a.n. {me!.name}. Dana yang diteruskan dari escrow masuk ke rekening ini.</p>
              <Badge tone="success">Terverifikasi</Badge>
            </CardBody>
          </Card>
          <NotificationsCard />
          <Card>
            <CardBody className="flex gap-3 text-sm text-muted">
              <Wallet className="h-5 w-5 shrink-0 text-fjord" />
              <p>Biaya layanan {rupiah(FEES.monthlyServiceFee)} dipotong otomatis setiap kali sewa diteruskan ke rekeningmu.</p>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  )
}

function RequestRow({ r }: { r: Rental }) {
  const { state, me } = useStore()
  const student = state.users.find((u) => u.id === r.studentId)
  const act = nextAction(r, me!.role)
  return (
    <li className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-semibold">{student?.name} · {r.roomName}</p>
        <p className="text-xs text-muted">{r.propertyName} · mulai {tanggal(r.startDate)} · {r.months} bulan · <Money value={r.rent} />/bulan</p>
        <div className="mt-1.5"><RentalStatusBadge status={r.status} /></div>
      </div>
      <ButtonLink to={act?.to ?? `/app/sewa/${r.id}`} size="sm">
        {act?.label ?? 'Lihat'} <ArrowRight className="h-4 w-4" />
      </ButtonLink>
    </li>
  )
}

function MediatorDashboard() {
  const { state } = useStore()
  const open = state.rentals.filter((r) => r.status === 'keberatan')
  const decided = state.rentals.filter((r) => r.mediation?.decidedAt)
  return (
    <div>
      <Greeting />
      <div className="stagger grid gap-4 sm:grid-cols-3">
        <Stat icon={<Gavel className="h-4 w-4" />} label="Kasus terbuka" value={open.length} sub="Menunggu keputusan" />
        <Stat icon={<BadgeCheck className="h-4 w-4" />} label="Kasus diputus" value={decided.length} />
        <Stat icon={<Timer className="h-4 w-4" />} label="Target penyelesaian" value="7 hari" sub="Sejak keberatan diajukan (simulasi)" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card>
          <CardHeader icon={<Gavel className="h-5 w-5" />} title="Kasus sengketa terbuka" action={<ButtonLink to="/app/sengketa" size="sm" variant="outline">Semua kasus</ButtonLink>} />
          <CardBody>
            {open.length === 0 ? (
              <EmptyState icon={<Gavel className="h-6 w-6" />} title="Tidak ada sengketa aktif" description="Kasus muncul di sini saat mahasiswa mengajukan keberatan atas klaim potongan deposit. Ikuti Skenario Demo untuk membuatnya." action={<ButtonLink to="/app/skenario" variant="outline">Buka Skenario Demo</ButtonLink>} />
            ) : (
              <ul className="divide-y divide-line">
                {open.map((r) => (
                  <li key={r.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-semibold">{r.propertyName} · {r.roomName}</p>
                      <p className="text-xs text-muted">Klaim <Money value={r.claim?.amount ?? 0} /> dari deposit <Money value={r.deposit} /> · target {tanggal(r.mediation?.deadline)}</p>
                    </div>
                    <ButtonLink to={`/app/sengketa/${r.id}`} size="sm">Tinjau kasus</ButtonLink>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>
        <div className="space-y-4">
          <NotificationsCard />
          <Card>
            <CardBody className="flex gap-3 text-sm text-muted">
              <MessageSquareWarning className="h-5 w-5 shrink-0 text-fjord" />
              <p>Putuskan berdasarkan bukti foto check-in vs check-out, aturan di perjanjian, dan argumen kedua pihak. Tulis alasan dengan jelas.</p>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  )
}

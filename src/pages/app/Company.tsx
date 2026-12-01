import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Building2, CircleDollarSign, Download, GraduationCap, Home, MessageSquareWarning, Scale, Search, ShieldCheck, Trash2, UserX, Users } from 'lucide-react'
import { Alert, Badge, Button, Card, CardBody, CardHeader, Dialog, EmptyState, Field, Input, PageHeader, Select, Textarea } from '@/components/ui'
import { useToast } from '@/components/common'
import { useStore } from '@/store/store'
import { decideDataRequest, isReadyAccount, pendingDataRequests, type DataRequestRef } from '@/store/actions'
import { isActiveRental } from '@/store/derive'
import { ROLE_LABEL, type DemoState, type User } from '@/store/types'
import { maskPhone, rupiah, tanggalWaktu } from '@/lib/format'
import { cn } from '@/lib/utils'
import { describeAnswers, questionsFor } from '@/config/profiling'

/** Hanya Tim Perusahaan yang boleh membuka halaman internal ini. */
function CompanyOnly({ children }: { children: React.ReactNode }) {
  const { me } = useStore()
  if (me?.role !== 'perusahaan') return <Alert tone="warning" title="Khusus Tim Perusahaan">Ganti peran ke Tim Perusahaan lewat akun demo.</Alert>
  return <>{children}</>
}

function escrowHeld(s: DemoState) {
  return s.rentals.reduce((sum, r) => sum + (r.firstRent === 'ditahan' ? r.rent : 0) + (r.depositState === 'ditahan' ? r.deposit : 0), 0)
}

// ---------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------
export function CompanyDashboard() {
  const { state } = useStore()
  const users = state.users.filter((u) => u.role !== 'perusahaan' && !u.deletedAt)
  const pending = pendingDataRequests(state)
  const stats = [
    { icon: Users, label: 'Pengguna aktif', value: String(users.length), sub: `${users.filter((u) => u.role === 'mahasiswa').length} mahasiswa · ${users.filter((u) => u.role === 'pemilik').length} pemilik` },
    { icon: Home, label: 'Sewa berjalan', value: String(state.rentals.filter(isActiveRental).length), sub: `${state.rentals.length} perjanjian tercatat` },
    { icon: CircleDollarSign, label: 'Dana di escrow', value: rupiah(escrowHeld(state)), sub: 'Sewa pertama + deposit yang ditahan' },
    { icon: MessageSquareWarning, label: 'Pengaduan terbuka', value: String(state.complaints.filter((c) => c.status !== 'selesai').length), sub: `${state.complaints.length} tiket total` },
  ]
  return (
    <div>
      <PageHeader title="Dashboard Tim Perusahaan" description="Ringkasan operasional Scandinavian Residence (simulasi)." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardBody>
              <div className="flex items-center gap-2 text-sm text-muted">
                <s.icon className="h-4 w-4 text-fjord" aria-hidden /> {s.label}
              </div>
              <p className="mt-2 text-2xl font-bold tabular-nums text-ink">{s.value}</p>
              <p className="mt-0.5 text-xs text-muted">{s.sub}</p>
            </CardBody>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader icon={<ShieldCheck className="h-5 w-5" />} title="Permintaan data menunggu" description="Hak subjek data sesuai UU No. 27/2022 (simulasi)." />
          <CardBody>
            {pending.length === 0 ? (
              <p className="text-sm text-muted">Tidak ada permintaan yang menunggu.</p>
            ) : (
              <ul className="divide-y divide-line">
                {pending.slice(0, 4).map(({ user, req }) => (
                  <li key={user.id + req.at} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-ink">{user.name}</span>
                      <span className="text-xs text-muted">Hapus data · {tanggalWaktu(req.at)}</span>
                    </span>
                    <Badge tone="warning">Menunggu</Badge>
                  </li>
                ))}
              </ul>
            )}
            <Link to="/app/permintaan-data" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-fjord hover:underline">
              Buka permintaan data <ArrowRight className="h-4 w-4" />
            </Link>
          </CardBody>
        </Card>
        <Card>
          <CardHeader icon={<Building2 className="h-5 w-5" />} title="Pengguna terbaru" />
          <CardBody>
            <ul className="divide-y divide-line">
              {[...users].reverse().slice(0, 4).map((u) => (
                <li key={u.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="min-w-0 truncate font-medium text-ink">{u.name}</span>
                  <Badge tone={u.role === 'mahasiswa' ? 'info' : u.role === 'pemilik' ? 'wood' : 'neutral'}>{ROLE_LABEL[u.role]}</Badge>
                </li>
              ))}
            </ul>
            <Link to="/app/pengguna" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-fjord hover:underline">
              Lihat semua pengguna <ArrowRight className="h-4 w-4" />
            </Link>
          </CardBody>
        </Card>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------
// Permintaan data (hapus / unduh)
// ---------------------------------------------------------------------
export function DataRequestsPage() {
  const { state, me, act } = useStore()
  const toast = useToast()
  const [tab, setTab] = useState<'menunggu' | 'riwayat'>('menunggu')
  const [dlg, setDlg] = useState<null | { kind: 'setujui' | 'tolak'; user: User; ref: DataRequestRef }>(null)
  const [reason, setReason] = useState('')
  const [err, setErr] = useState<string>()

  const all = state.users
    .flatMap((user) => user.dataRequests.map((req) => ({ user, req })))
    .sort((a, b) => b.req.at.localeCompare(a.req.at))
  const pending = all.filter((x) => x.req.type === 'hapus' && (x.req.state ?? 'menunggu') === 'menunggu')
  const history = all.filter((x) => !pending.includes(x))
  const list = tab === 'menunggu' ? pending : history

  const close = () => {
    setDlg(null)
    setReason('')
    setErr(undefined)
  }
  const confirm = () => {
    if (!dlg) return
    if (dlg.kind === 'tolak' && reason.trim().length < 10) return setErr('Tulis alasan penolakan (min. 10 huruf).')
    act((s) => decideDataRequest(s, me!.id, dlg.ref, dlg.kind === 'setujui' ? 'setujui' : 'tolak', reason.trim()))
    toast(dlg.kind === 'setujui' ? `Data ${dlg.user.name} sudah dianonimkan.` : 'Permintaan ditolak dan pengguna diberi tahu.')
    close()
  }
  const activeRentals = dlg ? state.rentals.filter((r) => (r.studentId === dlg.user.id || r.ownerId === dlg.user.id) && isActiveRental(r)).length : 0

  return (
    <CompanyOnly>
      <PageHeader title="Permintaan data pribadi" description="Permintaan hapus dan unduh data dari pengguna. Proses maks. 3×24 jam (simulasi)." />
      <div className="mb-4 flex gap-1 rounded-xl border border-line bg-card p-1 sm:inline-flex" role="tablist">
        {(['menunggu', 'riwayat'] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={cn('flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition-colors sm:flex-none', tab === t ? 'bg-fjord text-onaccent' : 'text-muted hover:bg-bg hover:text-ink')}
          >
            {t === 'menunggu' ? `Menunggu (${pending.length})` : `Riwayat (${history.length})`}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <EmptyState icon={<ShieldCheck className="h-6 w-6" />} title={tab === 'menunggu' ? 'Tidak ada permintaan yang menunggu' : 'Belum ada riwayat'} description="Permintaan muncul saat pengguna menekan “Minta hapus data” atau “Unduh data saya” di Profil & Privasi." />
      ) : (
        <div className="space-y-3">
          {list.map(({ user, req }) => {
            const st = req.type === 'unduh' ? 'selesai' : req.state ?? 'menunggu'
            const ref: DataRequestRef = { userId: user.id, at: req.at }
            return (
              <Card key={user.id + req.at}>
                <CardBody className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 gap-3">
                    <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-xl', req.type === 'hapus' ? 'bg-danger-bg text-danger' : 'bg-fjord-light text-fjord')} aria-hidden>
                      {req.type === 'hapus' ? <Trash2 className="h-5 w-5" /> : <Download className="h-5 w-5" />}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-ink">
                        {req.type === 'hapus' ? 'Hapus data' : 'Unduh data'} · {user.name}
                      </p>
                      <p className="text-xs text-muted">
                        {ROLE_LABEL[user.role]} · diajukan {tanggalWaktu(req.at)}
                        {req.decidedAt && ` · diproses ${tanggalWaktu(req.decidedAt)}`}
                      </p>
                      {req.reason && <p className="mt-1 text-sm text-muted">Alasan: “{req.reason}”</p>}
                    </div>
                  </div>
                  {st === 'menunggu' ? (
                    <div className="flex shrink-0 gap-2">
                      <Button size="sm" variant="outline" onClick={() => setDlg({ kind: 'tolak', user, ref })}>
                        Tolak
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => setDlg({ kind: 'setujui', user, ref })}>
                        Setujui & hapus
                      </Button>
                    </div>
                  ) : (
                    <Badge tone={st === 'ditolak' ? 'danger' : 'success'}>{st === 'ditolak' ? 'Ditolak' : req.type === 'unduh' ? 'Siap diunduh' : 'Selesai'}</Badge>
                  )}
                </CardBody>
              </Card>
            )
          })}
        </div>
      )}

      <Dialog
        open={!!dlg}
        onClose={close}
        title={dlg?.kind === 'setujui' ? `Hapus data ${dlg.user.name}?` : 'Tolak permintaan hapus data?'}
        footer={
          <>
            <Button variant="outline" onClick={close}>Batal</Button>
            <Button variant={dlg?.kind === 'setujui' ? 'danger' : 'primary'} onClick={confirm}>
              {dlg?.kind === 'setujui' ? 'Setujui & anonimkan' : 'Tolak permintaan'}
            </Button>
          </>
        }
      >
        {dlg?.kind === 'setujui' ? (
          <div className="space-y-3 text-sm text-muted">
            <p>Nama, email, nomor HP, NIK, dokumen e-KYC, dan riwayat login akan dihapus. Akun tidak bisa dipakai masuk lagi.</p>
            <p>Catatan transaksi dan perjanjian sewa tetap disimpan tanpa identitas, karena wajib diarsipkan.</p>
            {activeRentals > 0 && (
              <Alert tone="warning" title={`${activeRentals} sewa masih berjalan`}>
                Pertimbangkan menolak dulu sampai sewa selesai dan deposit dikembalikan.
              </Alert>
            )}
            <p className="text-xs">Demo: gunakan “Reset data demo” untuk mengembalikan akun contoh.</p>
          </div>
        ) : (
          <Field label="Alasan penolakan" htmlFor="rej" error={err} hint="Alasan ini dikirim ke pengguna." required>
            <Textarea id="rej" value={reason} invalid={!!err} onChange={(e) => { setReason(e.target.value); setErr(undefined) }} placeholder="Contoh: Masih ada sewa berjalan. Data dapat dihapus setelah deposit dikembalikan." />
          </Field>
        )}
      </Dialog>
    </CompanyOnly>
  )
}

// ---------------------------------------------------------------------
// Daftar pengguna
// ---------------------------------------------------------------------
type Kind = 'mahasiswa' | 'pemilik' | 'mediasi' | 'dihapus'
type AccountStatus = 'online' | 'aktif' | 'tidak_aktif' | 'belum_aktif' | 'dihapus'

/** Tidak online lebih lama dari ini = "Tidak aktif" */
const INACTIVE_DAYS = 30

const KIND_META: Record<Kind, { label: string; icon: typeof Users; avatar: string; badge: 'info' | 'wood' | 'neutral' | 'danger' }> = {
  mahasiswa: { label: 'Mahasiswa', icon: GraduationCap, avatar: 'bg-fjord-light text-fjord', badge: 'info' },
  pemilik: { label: 'Pemilik Kos', icon: Building2, avatar: 'bg-wood-light text-wood-ink', badge: 'wood' },
  mediasi: { label: 'Tim Mediasi', icon: Scale, avatar: 'bg-sage-light text-success', badge: 'neutral' },
  dihapus: { label: 'Dihapus', icon: UserX, avatar: 'bg-subtle text-muted', badge: 'danger' },
}

const STATUS_META: Record<AccountStatus, { label: string; dot: string; text: string }> = {
  online: { label: 'Sedang online', dot: 'bg-success', text: 'text-success' },
  aktif: { label: 'Aktif', dot: 'bg-success', text: 'text-success' },
  tidak_aktif: { label: 'Tidak aktif', dot: 'bg-warning', text: 'text-warning' },
  belum_aktif: { label: 'Belum aktif', dot: 'bg-muted', text: 'text-muted' },
  dihapus: { label: 'Dihapus', dot: 'bg-danger', text: 'text-danger' },
}

function kindOf(u: User): Kind {
  if (u.deletedAt) return 'dihapus'
  return u.role === 'pemilik' ? 'pemilik' : u.role === 'mediasi' ? 'mediasi' : 'mahasiswa'
}

/** Terakhir online: dicatat saat akun ditinggalkan; data lama memakai riwayat login terakhir. */
function lastSeen(u: User) {
  return u.lastSeenAt ?? u.loginHistory[0]?.at
}

function statusOf(u: User, currentId: string | null): AccountStatus {
  if (u.deletedAt) return 'dihapus'
  if (!isReadyAccount(u)) return 'belum_aktif'
  if (u.id === currentId) return 'online'
  const seen = lastSeen(u)
  if (!seen || Date.now() - new Date(seen).getTime() > INACTIVE_DAYS * 86_400_000) return 'tidak_aktif'
  return 'aktif'
}

/** "baru saja", "3 jam lalu", "kemarin", "12 hari lalu", lalu tanggal lengkap. */
function relativeTime(iso?: string) {
  if (!iso) return 'belum pernah'
  const diff = Date.now() - new Date(iso).getTime()
  const min = Math.floor(diff / 60_000)
  if (min < 1) return 'baru saja'
  if (min < 60) return `${min} menit lalu`
  const h = Math.floor(min / 60)
  if (h < 24) return `${h} jam lalu`
  const d = Math.floor(h / 24)
  if (d === 1) return 'kemarin'
  if (d < 60) return `${d} hari lalu`
  return tanggalWaktu(iso)
}

/** Ringkasan "Kenali kamu" untuk Tim Perusahaan. */
function ConsumerProfile({ u }: { u: User }) {
  if (u.deletedAt || questionsFor(u.role).length === 0) return null
  const items = describeAnswers(u.role, u.preferences?.answers ?? {})
  if (items.length === 0)
    return <p className="mt-0.5 text-xs italic text-muted">{u.preferences?.skipped ? 'Profil konsumen dilewati' : 'Profil konsumen belum diisi'}</p>
  return (
    <p className="mt-0.5 truncate text-xs text-body" title={items.map((x) => `${x.question} ${x.answer}`).join('\n')}>
      <span className="font-semibold text-fjord">Profil:</span> {items.map((x) => x.answer).join(' · ')}
    </p>
  )
}

export function UsersPage() {
  const { state } = useStore()
  const [kind, setKind] = useState<'semua' | Kind>('semua')
  const [status, setStatus] = useState<'semua' | AccountStatus>('semua')
  const [q, setQ] = useState('')

  const current = state.session.userId
  const rows = state.users
    .filter((u) => u.role !== 'perusahaan')
    .map((u) => ({ u, kind: kindOf(u), status: statusOf(u, current), seen: lastSeen(u) }))
  const kinds: ('semua' | Kind)[] = ['semua', 'mahasiswa', 'pemilik', 'mediasi', 'dihapus']
  const count = (k: 'semua' | Kind) => (k === 'semua' ? rows.length : rows.filter((r) => r.kind === k).length)

  const needle = q.trim().toLowerCase()
  const shown = rows
    .filter((r) => kind === 'semua' || r.kind === kind)
    .filter((r) => status === 'semua' || r.status === status || (status === 'aktif' && r.status === 'online'))
    .filter((r) => !needle || `${r.u.name} ${r.u.email}`.toLowerCase().includes(needle))
    // Paling baru online di atas; akun dihapus di bawah
    .sort((a, b) => Number(a.kind === 'dihapus') - Number(b.kind === 'dihapus') || (b.status === 'online' ? 1 : 0) - (a.status === 'online' ? 1 : 0) || (b.seen ?? '').localeCompare(a.seen ?? ''))

  return (
    <CompanyOnly>
      <PageHeader title="Pengguna" description={`${rows.length} akun terdaftar (simulasi). Tidak online lebih dari ${INACTIVE_DAYS} hari dianggap tidak aktif.`} />

      {/* Filter jenis akun */}
      <div className="mb-3 flex flex-wrap gap-2" role="tablist" aria-label="Jenis akun">
        {kinds.map((k) => {
          const meta = k === 'semua' ? null : KIND_META[k]
          const Icon = meta?.icon ?? Users
          return (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={kind === k}
              onClick={() => setKind(k)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors',
                kind === k ? 'border-fjord bg-fjord text-onaccent' : 'border-line bg-card text-body hover:border-fjord/40 hover:text-ink',
              )}
            >
              <Icon className="h-4 w-4" aria-hidden /> {meta?.label ?? 'Semua'}
              <span className={cn('rounded-full px-1.5 text-xs tabular-nums', kind === k ? 'bg-white/20' : 'bg-subtle text-muted')}>{count(k)}</span>
            </button>
          )
        })}
      </div>

      {/* Cari + filter status */}
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <Input aria-label="Cari pengguna" placeholder="Cari nama atau email" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
        </div>
        <Select aria-label="Status akun" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="sm:w-56">
          <option value="semua">Semua status</option>
          <option value="aktif">Aktif (termasuk online)</option>
          <option value="online">Sedang online</option>
          <option value="tidak_aktif">Tidak aktif</option>
          <option value="belum_aktif">Belum aktif</option>
          <option value="dihapus">Dihapus</option>
        </Select>
      </div>

      {shown.length === 0 ? (
        <EmptyState icon={<Users className="h-6 w-6" />} title="Tidak ada pengguna yang cocok" description="Coba ubah filter atau kata pencarian." />
      ) : (
        <Card>
          <div className="hidden grid-cols-[minmax(0,1fr)_140px_150px_170px_70px] gap-4 border-b border-line px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted lg:grid">
            <span>Akun</span>
            <span>Jenis</span>
            <span>Status</span>
            <span>Terakhir online</span>
            <span className="text-right">Sewa</span>
          </div>
          <ul className="divide-y divide-line">
            {shown.map(({ u, kind: k, status: st, seen }) => {
              const meta = KIND_META[k]
              const sm = STATUS_META[st]
              const rentals = state.rentals.filter((r) => r.studentId === u.id || r.ownerId === u.id).length
              return (
                <li key={u.id} className="grid gap-2 px-5 py-3.5 lg:grid-cols-[minmax(0,1fr)_140px_150px_170px_70px] lg:items-center lg:gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className={cn('relative grid h-10 w-10 shrink-0 place-items-center rounded-full', meta.avatar)} aria-hidden>
                      <meta.icon className="h-5 w-5" />
                      {st === 'online' && <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-card bg-success" />}
                    </span>
                    <div className="min-w-0">
                      <p className={cn('truncate font-semibold', k === 'dihapus' ? 'text-muted' : 'text-ink')}>{u.name}</p>
                      <p className="truncate text-xs text-muted">{u.deletedAt ? `Dianonimkan ${tanggalWaktu(u.deletedAt)}` : `${u.email} · ${maskPhone(u.phone)}`}</p>
                      <ConsumerProfile u={u} />
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pl-[52px] text-xs lg:contents lg:text-sm">
                    <span>
                      <Badge tone={meta.badge}>{k === 'dihapus' ? `${ROLE_LABEL[u.role]} · dihapus` : meta.label}</Badge>
                    </span>
                    <span className={cn('inline-flex items-center gap-1.5 font-medium', sm.text)}>
                      <span className={cn('h-2 w-2 rounded-full', sm.dot, st === 'online' && 'animate-pulse')} aria-hidden /> {sm.label}
                    </span>
                    <span className="text-muted" title={seen ? tanggalWaktu(seen) : undefined}>
                      <span className="lg:hidden">Terakhir online </span>
                      {st === 'online' ? 'sekarang' : k === 'dihapus' ? '—' : relativeTime(seen)}
                    </span>
                    <span className="text-muted lg:text-right">
                      {rentals}
                      <span className="lg:hidden"> sewa</span>
                    </span>
                  </div>
                </li>
              )
            })}
          </ul>
        </Card>
      )}
    </CompanyOnly>
  )
}

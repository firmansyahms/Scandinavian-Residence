import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Home, Plus } from 'lucide-react'
import { ButtonLink, Card, EmptyState, Money, PageHeader } from '@/components/ui'
import { Photo } from '@/components/common'
import { RentalStatusBadge } from '@/components/escrow'
import { useStore } from '@/store/store'
import { isActiveRental } from '@/store/derive'
import { tanggal } from '@/lib/format'
import { cn } from '@/lib/utils'
import { nextAction, visibleRentals } from './helpers'

export default function Rentals() {
  const { me, state } = useStore()
  const [tab, setTab] = useState<'aktif' | 'selesai'>('aktif')
  const all = visibleRentals(state.rentals, me!.id, me!.role)
  const list = all.filter((r) => (tab === 'aktif' ? isActiveRental(r) : !isActiveRental(r)))
  const title = me!.role === 'pemilik' ? 'Sewa Saya' : me!.role === 'mediasi' ? 'Semua Sewa' : 'Sewa Saya'
  const desc = me!.role === 'pemilik' ? 'Semua perjanjian sewa di kos milikmu.' : me!.role === 'mediasi' ? 'Akses baca untuk keperluan mediasi.' : 'Perjanjian sewa kamu, dari pengajuan sampai selesai.'

  return (
    <div>
      <PageHeader
        title={title}
        description={desc}
        action={
          me!.role === 'mahasiswa' && (
            <ButtonLink to="/app/sewa/baru">
              <Plus className="h-4 w-4" /> Ajukan sewa
            </ButtonLink>
          )
        }
      />
      <div role="tablist" aria-label="Filter sewa" className="mb-5 inline-flex rounded-xl border border-line bg-card p-1">
        {(['aktif', 'selesai'] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cn('rounded-lg px-4 py-2 text-sm font-semibold', tab === t ? 'bg-fjord text-onaccent' : 'text-muted hover:text-ink')}>
            {t === 'aktif' ? 'Berjalan' : 'Selesai & dibatalkan'} ({all.filter((r) => (t === 'aktif' ? isActiveRental(r) : !isActiveRental(r))).length})
          </button>
        ))}
      </div>
      {list.length === 0 ? (
        <EmptyState
          icon={<Home className="h-6 w-6" />}
          title={tab === 'aktif' ? 'Belum ada sewa berjalan' : 'Belum ada sewa yang selesai'}
          description={me!.role === 'mahasiswa' ? 'Mulai dengan mengajukan sewa ke kos pilihanmu.' : 'Sewa akan muncul di sini.'}
          action={me!.role === 'mahasiswa' && tab === 'aktif' ? <ButtonLink to="/app/sewa/baru">Ajukan sewa</ButtonLink> : undefined}
        />
      ) : (
        <div className="stagger grid gap-4 md:grid-cols-2">
          {list.map((r) => {
            const act = nextAction(r, me!.role)
            const other = state.users.find((u) => u.id === (me!.role === 'pemilik' ? r.studentId : r.ownerId))
            return (
              <Card key={r.id} lift className="flex flex-col overflow-hidden">
                <Link to={`/app/sewa/${r.id}`} className="group block">
                  <Photo src={r.photo} alt={`Foto ${r.roomName}`} className="h-36 w-full transition-opacity group-hover:opacity-90" />
                </Link>
                <div className="flex flex-1 flex-col gap-3 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-muted">{r.code}</p>
                      <Link to={`/app/sewa/${r.id}`} className="font-semibold hover:text-fjord">
                        {r.propertyName} · {r.roomName}
                      </Link>
                      <p className="text-sm text-muted">
                        {me!.role === 'pemilik' ? 'Penyewa' : 'Pemilik'}: {other?.name ?? r.invitedOwner?.name ?? '—'}
                      </p>
                    </div>
                  </div>
                  <RentalStatusBadge status={r.status} />
                  <p className="text-sm text-muted">
                    {tanggal(r.startDate)} · {r.months} bulan · <Money value={r.rent} className="font-medium text-ink" />/bulan
                  </p>
                  <div className="mt-auto flex flex-wrap gap-2 pt-1">
                    {act && (
                      <ButtonLink to={act.to} size="sm">
                        {act.label}
                      </ButtonLink>
                    )}
                    <ButtonLink to={`/app/sewa/${r.id}`} size="sm" variant="outline">
                      Detail
                    </ButtonLink>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

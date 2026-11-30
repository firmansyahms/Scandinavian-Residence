import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Gavel } from 'lucide-react'
import { Alert, Badge, ButtonLink, Card, EmptyState, Money, PageHeader } from '@/components/ui'
import { useStore } from '@/store/store'
import { tanggal, daysBetween } from '@/lib/format'
import { cn } from '@/lib/utils'

export default function Disputes() {
  const { me, state } = useStore()
  const [tab, setTab] = useState<'terbuka' | 'diputus'>('terbuka')
  if (me!.role !== 'mediasi') return <Alert tone="warning" title="Khusus Tim Mediasi">Ganti peran ke Tim Mediasi untuk melihat kasus sengketa.</Alert>
  const open = state.rentals.filter((r) => r.status === 'keberatan')
  const decided = state.rentals.filter((r) => r.mediation?.decidedAt)
  const list = tab === 'terbuka' ? open : decided
  return (
    <div>
      <PageHeader title="Kasus Sengketa" description="Keberatan mahasiswa atas klaim potongan deposit. Putuskan berdasarkan bukti, perjanjian, dan argumen kedua pihak." />
      <div role="tablist" aria-label="Filter kasus" className="mb-5 inline-flex rounded-xl border border-line bg-card p-1">
        {(['terbuka', 'diputus'] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cn('rounded-lg px-4 py-2 text-sm font-semibold', tab === t ? 'bg-fjord text-onaccent' : 'text-muted hover:text-ink')}>
            {t === 'terbuka' ? `Terbuka (${open.length})` : `Sudah diputus (${decided.length})`}
          </button>
        ))}
      </div>
      {list.length === 0 ? (
        <EmptyState
          icon={<Gavel className="h-6 w-6" />}
          title={tab === 'terbuka' ? 'Tidak ada kasus terbuka' : 'Belum ada kasus yang diputus'}
          description="Kasus muncul saat mahasiswa mengajukan keberatan atas klaim potongan deposit."
          action={<ButtonLink to="/app/skenario" variant="outline">Lihat Skenario Demo</ButtonLink>}
        />
      ) : (
        <Card className="divide-y divide-line">
          {list.map((r) => {
            const student = state.users.find((u) => u.id === r.studentId)
            const owner = state.users.find((u) => u.id === r.ownerId)
            const left = r.mediation ? daysBetween(new Date(), r.mediation.deadline) : 0
            return (
              <div key={r.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs text-muted">{r.code}</p>
                  <Link to={`/app/sengketa/${r.id}`} className="font-semibold hover:text-fjord">{r.propertyName} · {r.roomName}</Link>
                  <p className="text-sm text-muted">{student?.name} vs {owner?.name}</p>
                  <p className="mt-1 text-sm">
                    Klaim <Money value={r.claim?.amount ?? 0} className="font-semibold" /> dari deposit <Money value={r.deposit} />
                  </p>
                </div>
                <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                  {tab === 'terbuka' ? (
                    <Badge tone={left <= 2 ? 'danger' : 'warning'}>Target {tanggal(r.mediation?.deadline)} · {Math.max(left, 0)} hari lagi</Badge>
                  ) : (
                    <Badge tone="success">Diputus: potongan <Money value={r.mediation!.decidedAmount!} /></Badge>
                  )}
                  <ButtonLink to={`/app/sengketa/${r.id}`} size="sm" variant={tab === 'terbuka' ? 'primary' : 'outline'}>{tab === 'terbuka' ? 'Tinjau kasus' : 'Lihat'}</ButtonLink>
                </div>
              </div>
            )
          })}
        </Card>
      )}
    </div>
  )
}

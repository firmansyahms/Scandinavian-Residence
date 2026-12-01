import { Link } from 'react-router-dom'
import { ArrowRight, Check, Copy, Gift, Ticket } from 'lucide-react'
import { Alert, Badge, Button, ButtonLink, EmptyState, PageHeader } from '@/components/ui'
import { useToast } from '@/components/common'
import { TICKET_TONE } from '@/components/VoucherPicker'
import { useStore } from '@/store/store'
import { claimVoucher } from '@/store/actions'
import { VOUCHERS, voucherStatus, type Voucher } from '@/config/promos'
import { cn } from '@/lib/utils'

type Group = 'bisa' | 'dipakai' | 'tidak' | 'klaim'

/** Voucher Saya (mahasiswa): voucher yang sudah diklaim, sudah dipakai, tidak berlaku, dan yang masih bisa diklaim. */
export default function MyVouchers() {
  const { me, state, act } = useStore()
  const toast = useToast()
  if (me?.role !== 'mahasiswa') return <Alert tone="warning" title="Khusus mahasiswa">Voucher dipakai saat mahasiswa mengajukan sewa.</Alert>

  const all = state.vouchers ?? VOUCHERS
  const claimed = me.claimedVouchers ?? []
  const usedIn = (code: string) => state.rentals.find((r) => r.studentId === me.id && r.voucherCode === code)

  const items: { v: Voucher; group: Group; note?: string; rentalId?: string }[] = []
  for (const code of claimed) {
    const v = all.find((x) => x.code === code)
    if (!v) continue
    const used = usedIn(code)
    const st = voucherStatus(v)
    if (used) items.push({ v, group: 'dipakai', note: `Dipakai di ${used.propertyName} · ${used.roomName}`, rentalId: used.id })
    else if (st !== 'aktif') items.push({ v, group: 'tidak', note: st === 'berakhir' ? `Berakhir ${v.validUntil}` : 'Dinonaktifkan oleh Scandinavian Residence' })
    else items.push({ v, group: 'bisa' })
  }
  for (const v of all) if (!claimed.includes(v.code) && voucherStatus(v) === 'aktif') items.push({ v, group: 'klaim' })

  const sections: { group: Group; title: string; desc: string }[] = [
    { group: 'bisa', title: 'Bisa dipakai', desc: 'Pilih saat mengisi kolom “Kode voucher” di formulir pengajuan sewa.' },
    { group: 'klaim', title: 'Bisa kamu klaim', desc: 'Klaim dulu supaya tersimpan di akunmu.' },
    { group: 'dipakai', title: 'Sudah dipakai', desc: 'Satu voucher hanya bisa dipakai sekali.' },
    { group: 'tidak', title: 'Tidak berlaku', desc: 'Sudah berakhir atau dinonaktifkan.' },
  ]

  const claim = async (v: Voucher) => {
    try {
      await navigator.clipboard?.writeText(v.code)
    } catch {
      /* abaikan */
    }
    act((s) => claimVoucher(s, me.id, v.code))
    toast(`Voucher ${v.code} diklaim & kodenya disalin.`)
  }

  return (
    <div>
      <PageHeader
        title="Voucher Saya"
        description={`${items.filter((i) => i.group === 'bisa').length} voucher siap dipakai untuk pengajuan sewa berikutnya.`}
        action={
          <ButtonLink to="/kos" variant="outline">
            Cari kos <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        }
      />

      {items.length === 0 ? (
        <EmptyState icon={<Ticket className="h-6 w-6" />} title="Belum ada voucher" description="Belum ada promo aktif saat ini. Cek lagi nanti di halaman Cari Kos." />
      ) : (
        <div className="space-y-8">
          {sections.map(({ group, title, desc }) => {
            const list = items.filter((i) => i.group === group)
            if (list.length === 0) return null
            return (
              <section key={group}>
                <h2 className="text-lg font-bold text-ink">
                  {title} <span className="text-sm font-medium text-muted">({list.length})</span>
                </h2>
                <p className="text-sm text-muted">{desc}</p>
                <ul className="mt-3 grid gap-3 lg:grid-cols-2">
                  {list.map(({ v, note, rentalId }, i) => {
                    const dim = group === 'dipakai' || group === 'tidak'
                    return (
                      <li key={v.code} className="animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
                        <div className={cn('flex h-full overflow-hidden rounded-2xl border border-line bg-card shadow-soft', dim && 'opacity-70')}>
                          <div className={cn('flex w-24 shrink-0 flex-col items-center justify-center px-2 py-4 text-center', TICKET_TONE[v.tone], dim && 'grayscale')}>
                            <Gift className="h-5 w-5 opacity-90" aria-hidden />
                            <span className="mt-1 text-[10px] font-semibold uppercase tracking-wide opacity-90">Diskon</span>
                            <span className="text-xl font-extrabold leading-tight">{v.value}</span>
                          </div>
                          <div className="flex min-w-0 flex-1 flex-col gap-1 border-l-2 border-dashed border-line p-3.5">
                            <div className="flex items-start justify-between gap-2">
                              <p className="truncate font-semibold text-ink">{v.title}</p>
                              <span className="shrink-0 rounded border border-dashed border-fjord/40 px-1.5 py-0.5 font-mono text-[11px] font-bold tracking-wider text-fjord">{v.code}</span>
                            </div>
                            <p className="line-clamp-2 text-sm text-body">{v.desc}</p>
                            {v.minSpend && <p className="truncate text-xs text-muted">{v.minSpend}</p>}
                            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
                              <span className="text-xs text-muted">{note ?? `Berlaku s.d. ${v.validUntil}`}</span>
                              {group === 'bisa' && (
                                <Badge tone="success">
                                  <Check className="h-3 w-3" /> Siap dipakai
                                </Badge>
                              )}
                              {group === 'klaim' && (
                                <Button size="sm" onClick={() => claim(v)}>
                                  <Copy className="h-3.5 w-3.5" /> Klaim
                                </Button>
                              )}
                              {group === 'dipakai' && rentalId && (
                                <Link to={`/app/sewa/${rentalId}`} className="text-xs font-semibold text-fjord hover:underline">
                                  Lihat sewa
                                </Link>
                              )}
                            </div>
                          </div>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}

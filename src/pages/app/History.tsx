import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDownLeft, ArrowUpRight, Landmark, ListFilter, ReceiptText, RotateCcw } from 'lucide-react'
import { Badge, Button, Card, EmptyState, Field, Input, Money, PageHeader, Select } from '@/components/ui'
import { useStore } from '@/store/store'
import { POSITION_LABEL, TX_LABEL, type FundPosition, type TxType } from '@/store/types'
import { tanggalWaktu } from '@/lib/format'
import { cn } from '@/lib/utils'

export default function History() {
  const { me, state } = useStore()
  const [type, setType] = useState<TxType | ''>('')
  const [pos, setPos] = useState<FundPosition | ''>('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  const mine = useMemo(
    () => state.transactions.filter((t) => me!.role === 'mediasi' || t.studentId === me!.id || t.ownerId === me!.id).sort((a, b) => b.date.localeCompare(a.date)),
    [state.transactions, me],
  )
  const list = mine.filter((t) => {
    if (type && t.type !== type) return false
    if (pos && t.position !== pos) return false
    if (from && t.date < new Date(from).toISOString()) return false
    if (to) {
      const end = new Date(to)
      end.setHours(23, 59, 59)
      if (t.date > end.toISOString()) return false
    }
    return true
  })
  const filtered = type || pos || from || to
  const dateErr = from && to && from > to ? 'Tanggal akhir harus setelah tanggal awal.' : undefined

  return (
    <div>
      <PageHeader title="Riwayat transaksi" description="Semua perpindahan dana, lengkap dengan posisi dana saat ini." />
      <Card className="mb-6 p-5">
        <p className="mb-3 flex items-center gap-2 text-sm font-semibold">
          <ListFilter className="h-4 w-4" /> Filter
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Jenis" htmlFor="ftype">
            <Select id="ftype" value={type} onChange={(e) => setType(e.target.value as TxType | '')}>
              <option value="">Semua jenis</option>
              {Object.entries(TX_LABEL).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </Select>
          </Field>
          <Field label="Status / posisi dana" htmlFor="fpos">
            <Select id="fpos" value={pos} onChange={(e) => setPos(e.target.value as FundPosition | '')}>
              <option value="">Semua status</option>
              {Object.entries(POSITION_LABEL).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </Select>
          </Field>
          <Field label="Dari tanggal" htmlFor="ffrom">
            <Input id="ffrom" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </Field>
          <Field label="Sampai tanggal" htmlFor="fto" error={dateErr}>
            <Input id="fto" type="date" value={to} invalid={!!dateErr} onChange={(e) => setTo(e.target.value)} />
          </Field>
        </div>
        {filtered && (
          <Button variant="ghost" size="sm" className="mt-3" onClick={() => { setType(''); setPos(''); setFrom(''); setTo('') }}>
            <RotateCcw className="h-4 w-4" /> Hapus filter
          </Button>
        )}
      </Card>

      <p className="mb-3 text-sm text-muted" aria-live="polite">{list.length} transaksi</p>
      {list.length === 0 ? (
        <EmptyState icon={<ReceiptText className="h-6 w-6" />} title={filtered ? 'Tidak ada transaksi yang cocok' : 'Belum ada transaksi'} description={filtered ? 'Coba ubah atau hapus filter.' : 'Transaksi muncul setelah kamu membayar ke escrow.'} />
      ) : (
        <Card className="divide-y divide-line overflow-hidden">
          {list.map((t) => {
            const r = state.rentals.find((x) => x.id === t.rentalId)
            const Icon = t.position === 'escrow' ? Landmark : t.position === 'dikembalikan' ? ArrowDownLeft : ArrowUpRight
            const tone = t.position === 'escrow' ? 'info' : t.position === 'diteruskan' ? 'success' : 'wood'
            return (
              <div key={t.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-full', tone === 'info' ? 'bg-fjord-light text-fjord' : tone === 'success' ? 'bg-success-bg text-success' : 'bg-wood-light text-wood-ink')}>
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold">{TX_LABEL[t.type]}</p>
                    <p className="truncate text-xs text-muted">{r ? `${r.propertyName} · ${r.roomName}` : ''} · {t.receiptNo}</p>
                    <p className="text-xs text-muted">{tanggalWaktu(t.date)}{t.method ? ` · ${t.method}` : ''}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end sm:gap-1">
                  <Money value={t.amount} className="font-bold" />
                  <Badge tone={tone}>{POSITION_LABEL[t.position]}</Badge>
                </div>
                <Link to={`/app/kuitansi/${t.id}`} className="text-sm font-semibold text-fjord hover:underline sm:w-28 sm:text-right">
                  Lihat kuitansi
                </Link>
              </div>
            )
          })}
        </Card>
      )}
    </div>
  )
}

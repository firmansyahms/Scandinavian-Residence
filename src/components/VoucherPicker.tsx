import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Check, Gift, Ticket } from 'lucide-react'
import type { Voucher } from '@/config/promos'
import { rupiah } from '@/lib/format'
import { cn } from '@/lib/utils'

export const TICKET_TONE: Record<Voucher['tone'], string> = {
  fjord: 'bg-fjord text-onaccent',
  wood: 'bg-wood text-white',
  sage: 'bg-success text-white',
  danger: 'bg-danger text-white',
}

export interface VoucherOption {
  voucher: Voucher
  /** Alasan tidak bisa dipakai (undefined = bisa dipakai) */
  error?: string
  /** Perkiraan potongan bila dipakai */
  saving?: number
}

/**
 * Panel "Voucher kamu" yang turun di bawah kolom kode voucher.
 * Voucher yang bisa dipakai di atas (dengan perkiraan hemat); yang tidak bisa tampil redup dengan alasannya.
 */
export function VoucherPopover({ open, onClose, options, onPick, anchorRef }: { open: boolean; onClose: () => void; options: VoucherOption[]; onPick: (code: string) => void; anchorRef: React.RefObject<HTMLElement> }) {
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node
      if (!panel.current?.contains(t) && !anchorRef.current?.contains(t)) onClose()
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose, anchorRef])

  if (!open) return null
  const usable = options.filter((o) => !o.error).sort((a, b) => (b.saving ?? 0) - (a.saving ?? 0))
  const unusable = options.filter((o) => o.error)

  return (
    <div
      ref={panel}
      role="listbox"
      aria-label="Voucher kamu"
      className="motion-ok absolute left-0 right-0 top-full z-30 mt-2 max-h-[22rem] origin-top animate-slide-down overflow-y-auto rounded-xl border border-line bg-card p-2 shadow-xl"
    >
      <p className="flex items-center gap-1.5 px-2 pb-2 pt-1 text-xs font-semibold uppercase tracking-wide text-muted">
        <Ticket className="h-3.5 w-3.5" aria-hidden /> Voucher kamu
      </p>
      {options.length === 0 ? (
        <div className="px-2 pb-3 pt-1 text-sm text-muted">
          Belum ada voucher yang kamu klaim.{' '}
          <Link to="/kos" className="font-semibold text-fjord hover:underline">
            Klaim di Cari Kos
          </Link>
        </div>
      ) : (
        <ul className="space-y-1.5">
          {[...usable, ...unusable].map(({ voucher: v, error, saving }, i) => (
            <li key={v.code} className="animate-fade-up" style={{ animationDelay: `${i * 45}ms` }}>
              <button
                type="button"
                role="option"
                aria-selected={false}
                aria-disabled={!!error}
                disabled={!!error}
                onClick={() => onPick(v.code)}
                className={cn(
                  'flex w-full overflow-hidden rounded-lg border text-left transition-all',
                  error ? 'cursor-not-allowed border-line opacity-55' : 'border-line hover:-translate-y-0.5 hover:border-fjord/50 hover:shadow-soft',
                )}
              >
                <span className={cn('flex w-16 shrink-0 flex-col items-center justify-center px-1 py-2 text-center', TICKET_TONE[v.tone], error && 'grayscale')}>
                  <Gift className="h-3.5 w-3.5 opacity-90" aria-hidden />
                  <span className="text-sm font-extrabold leading-tight">{v.value}</span>
                </span>
                <span className="min-w-0 flex-1 border-l border-dashed border-line px-2.5 py-2">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-ink">{v.title}</span>
                    <span className="shrink-0 font-mono text-[10px] font-bold tracking-wider text-fjord">{v.code}</span>
                  </span>
                  {error ? (
                    <span className="mt-0.5 block text-xs text-danger">{error}</span>
                  ) : (
                    <span className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-success">
                      <Check className="h-3 w-3" aria-hidden /> {saving ? `Hemat ${rupiah(saving)}` : 'Bisa dipakai'}
                    </span>
                  )}
                  <span className="block truncate text-[11px] text-muted">
                    {v.minSpend ? `${v.minSpend} · ` : ''}s.d. {v.validUntil}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

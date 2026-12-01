import { forwardRef, useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { createPortal } from 'react-dom'
import { Link, type LinkProps } from 'react-router-dom'
import { AlertCircle, CheckCircle2, ChevronDown, Info, Loader2, TriangleAlert, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Tone } from '@/store/derive'

// ---------- Button ----------
type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'sage'
type Size = 'sm' | 'md' | 'lg'

const variantCls: Record<Variant, string> = {
  primary: 'bg-fjord text-onaccent hover:bg-fjord-dark shadow-soft',
  secondary: 'bg-fjord-light text-fjord hover:bg-fjord/15',
  outline: 'border border-line bg-card text-ink hover:bg-bg',
  ghost: 'text-ink hover:bg-subtle',
  danger: 'bg-danger text-onaccent hover:bg-danger-dark',
  sage: 'bg-success text-onaccent hover:bg-success-dark',
}
const sizeCls: Record<Size, string> = {
  sm: 'h-9 px-3 text-sm gap-1.5',
  md: 'h-11 px-4 text-sm gap-2',
  lg: 'h-12 px-6 text-base gap-2',
}

export function buttonClass(variant: Variant = 'primary', size: Size = 'md', className?: string) {
  return cn(
    'inline-flex items-center justify-center rounded-xl font-semibold transition-[background-color,color,box-shadow,transform] duration-200 active:scale-[0.97] enabled:hover:-translate-y-px disabled:cursor-not-allowed disabled:opacity-50 select-none whitespace-nowrap',
    variantCls[variant],
    sizeCls[size],
    className,
  )
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ variant = 'primary', size = 'md', loading, className, children, disabled, type = 'button', ...rest }, ref) {
  return (
    <button ref={ref} type={type} className={buttonClass(variant, size, className)} disabled={disabled || loading} {...rest}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {children}
    </button>
  )
})

export function ButtonLink({ variant = 'primary', size = 'md', className, ...rest }: LinkProps & { variant?: Variant; size?: Size }) {
  return <Link className={buttonClass(variant, size, className)} {...rest} />
}

// ---------- Card ----------
export function Card({ className, children, lift, ...rest }: { className?: string; children: ReactNode; lift?: boolean } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('rounded-xl border border-line bg-card shadow-soft', lift && 'hover-lift', className)} {...rest}>
      {children}
    </div>
  )
}

export function CardHeader({ title, description, action, icon }: { title: ReactNode; description?: ReactNode; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 px-5 pt-5">
      <div className="flex min-w-0 items-start gap-3">
        {icon && <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-fjord-light text-fjord">{icon}</div>}
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-ink">{title}</h3>
          {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
        </div>
      </div>
      {action}
    </div>
  )
}

export function CardBody({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('p-5', className)}>{children}</div>
}

// ---------- Badge ----------
const toneCls: Record<Tone, string> = {
  neutral: 'bg-subtle text-body',
  success: 'bg-success-bg text-success',
  warning: 'bg-warning-bg text-warning',
  danger: 'bg-danger-bg text-danger',
  info: 'bg-fjord-light text-fjord',
  wood: 'bg-wood-light text-wood-ink',
}

export function Badge({ tone = 'neutral', children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold', toneCls[tone], className)}>{children}</span>
}

// ---------- Alert ----------
export function Alert({ tone = 'info', title, children, className }: { tone?: Tone; title?: ReactNode; children?: ReactNode; className?: string }) {
  const Icon = tone === 'success' ? CheckCircle2 : tone === 'danger' ? AlertCircle : tone === 'warning' ? TriangleAlert : Info
  const border: Record<Tone, string> = {
    neutral: 'border-line', success: 'border-success/30', warning: 'border-warning/30', danger: 'border-danger/30', info: 'border-fjord/25', wood: 'border-wood/40',
  }
  return (
    <div role={tone === 'danger' ? 'alert' : 'status'} className={cn('flex gap-3 rounded-xl border p-4 text-sm', toneCls[tone], border[tone], className)}>
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
      <div className="min-w-0 space-y-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className="text-body [&_a]:font-semibold [&_a]:underline">{children}</div>}
      </div>
    </div>
  )
}

// ---------- Form ----------
export function Field({ label, hint, error, children, required, htmlFor }: { label: ReactNode; hint?: ReactNode; error?: string; children: ReactNode; required?: boolean; htmlFor?: string }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-semibold text-ink">
        {label}
        {required && <span className="text-danger"> *</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-muted">{hint}</p>}
      {error && (
        <p className="flex items-center gap-1 text-xs font-medium text-danger" role="alert">
          <AlertCircle className="h-3.5 w-3.5" aria-hidden /> {error}
        </p>
      )}
    </div>
  )
}

const inputBase = 'w-full rounded-xl border bg-card px-3.5 text-sm text-ink placeholder:text-placeholder transition-colors focus:border-fjord aria-[invalid=true]:border-danger'

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }>(function Input({ className, invalid, ...rest }, ref) {
  return <input ref={ref} aria-invalid={invalid || undefined} className={cn(inputBase, 'h-11 border-line', className)} {...rest} />
})

export function Textarea({ className, invalid, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }) {
  return <textarea aria-invalid={invalid || undefined} className={cn(inputBase, 'min-h-[96px] border-line py-2.5', className)} {...rest} />
}

export function Select({ className, invalid, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }) {
  return (
    <div className="relative">
      <select aria-invalid={invalid || undefined} className={cn(inputBase, 'h-11 appearance-none border-line pr-9', className)} {...rest}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
    </div>
  )
}

export function Checkbox({ checked, onChange, label, description, id, required }: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode; description?: ReactNode; id?: string; required?: boolean }) {
  const auto = useId()
  const cid = id ?? auto
  return (
    <label htmlFor={cid} className={cn('flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors', checked ? 'border-fjord/40 bg-fjord-light/50' : 'border-line bg-card hover:bg-bg')}>
      <input id={cid} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded accent-fjord" />
      <span className="min-w-0 text-sm">
        <span className="font-medium text-ink">
          {label}
          {required !== undefined && (
            <span className={cn('ml-2 rounded-full px-2 py-0.5 text-[11px] font-semibold', required ? 'bg-danger-bg text-danger' : 'bg-subtle text-muted')}>{required ? 'Wajib' : 'Opsional'}</span>
          )}
        </span>
        {description && <span className="mt-1 block text-muted">{description}</span>}
      </span>
    </label>
  )
}

export function RadioCard({ checked, onChange, title, description, icon, name }: { checked: boolean; onChange: () => void; title: ReactNode; description?: ReactNode; icon?: ReactNode; name: string }) {
  return (
    <label className={cn('flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors', checked ? 'border-fjord bg-fjord-light/60 ring-1 ring-fjord' : 'border-line bg-card hover:bg-bg')}>
      <input type="radio" name={name} checked={checked} onChange={onChange} className="mt-1 h-4 w-4 accent-fjord" />
      {icon && <span className="text-fjord">{icon}</span>}
      <span>
        <span className="block text-sm font-semibold text-ink">{title}</span>
        {description && <span className="mt-0.5 block text-sm text-muted">{description}</span>}
      </span>
    </label>
  )
}

// ---------- Code / PIN input ----------
export function CodeInput({ value, onChange, length = 6, mask = false, invalid, autoFocus, label }: { value: string; onChange: (v: string) => void; length?: number; mask?: boolean; invalid?: boolean; autoFocus?: boolean; label: string }) {
  const refs = useRef<(HTMLInputElement | null)[]>([])
  useEffect(() => {
    if (autoFocus) refs.current[0]?.focus()
  }, [autoFocus])
  const setAt = (i: number, ch: string) => {
    const arr = value.padEnd(length, ' ').split('')
    arr[i] = ch
    onChange(arr.join('').replace(/\s+$/, '').replace(/ /g, ''))
  }
  return (
    <div role="group" aria-label={label} className="flex justify-center gap-2 sm:gap-2.5">
      {Array.from({ length }, (_, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el
          }}
          inputMode="numeric"
          autoComplete="one-time-code"
          type={mask ? 'password' : 'text'}
          maxLength={1}
          aria-label={`${label} digit ${i + 1}`}
          aria-invalid={invalid || undefined}
          value={value[i] ?? ''}
          onChange={(e) => {
            const d = e.target.value.replace(/\D/g, '')
            if (!d) return
            if (d.length > 1) {
              const merged = (value.slice(0, i) + d).slice(0, length)
              onChange(merged)
              refs.current[Math.min(merged.length, length - 1)]?.focus()
              return
            }
            setAt(i, d)
            refs.current[i + 1]?.focus()
          }}
          onKeyDown={(e) => {
            if (e.key === 'Backspace') {
              e.preventDefault()
              if (value[i]) onChange(value.slice(0, i) + value.slice(i + 1))
              else if (i > 0) {
                onChange(value.slice(0, i - 1) + value.slice(i))
                refs.current[i - 1]?.focus()
              }
            } else if (e.key === 'ArrowLeft') refs.current[i - 1]?.focus()
            else if (e.key === 'ArrowRight') refs.current[i + 1]?.focus()
          }}
          onPaste={(e) => {
            const d = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
            if (d) {
              e.preventDefault()
              onChange(d)
              refs.current[Math.min(d.length, length - 1)]?.focus()
            }
          }}
          onFocus={(e) => e.target.select()}
          className={cn(
            'h-12 w-10 rounded-xl border bg-card text-center text-lg font-semibold tabular-nums text-ink sm:h-14 sm:w-12 sm:text-xl',
            invalid ? 'border-danger' : 'border-line focus:border-fjord',
          )}
        />
      ))}
    </div>
  )
}

// ---------- Dialog ----------
export function Dialog({ open, onClose, title, description, children, footer, size = 'md' }: { open: boolean; onClose: () => void; title: ReactNode; description?: ReactNode; children?: ReactNode; footer?: ReactNode; size?: 'md' | 'lg' }) {
  const panel = useRef<HTMLDivElement>(null)
  // onClose disimpan di ref: banyak pemanggil membuat fungsi baru tiap render (mis. PinDialog).
  // Kalau masuk dependensi efek, fokus akan dilempar balik ke input pertama setiap kali state berubah,
  // sehingga PIN/kode tidak bisa diketik lebih dari satu digit.
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose
  useEffect(() => {
    if (!open) return
    const onClose = () => onCloseRef.current()
    const prev = document.activeElement as HTMLElement | null
    const t = setTimeout(() => {
      const el = panel.current?.querySelector<HTMLElement>('[data-autofocus], input, textarea, select, button:not([data-close])')
      el?.focus()
    }, 30)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab' && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
        if (!f.length) return
        const first = f[0]
        const last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      clearTimeout(t)
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      prev?.focus?.()
    }
  }, [open])
  if (!open) return null
  // Dirender langsung di <body> (portal): kalau dialog dipanggil dari dalam elemen ber-backdrop-blur/transform
  // (mis. header sticky), posisi 'fixed' akan terkurung di elemen itu. Dengan portal, dialog selalu
  // di tengah layar dan latar belakang seluruh halaman ikut gelap + blur.
  return createPortal(
    <div className="fixed inset-0 z-[60] flex animate-fade-in items-end justify-center bg-black/55 p-0 backdrop-blur-md sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={panel} role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : undefined} className={cn('max-h-[92vh] w-full animate-slide-up overflow-y-auto rounded-t-2xl border border-line bg-card shadow-xl sm:animate-scale-in sm:rounded-xl', size === 'lg' ? 'sm:max-w-2xl' : 'sm:max-w-md')}>
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-ink">{title}</h2>
            {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
          </div>
          <button data-close onClick={onClose} className="rounded-lg p-1.5 text-muted hover:bg-bg" aria-label="Tutup">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
        {footer && <div className="flex flex-col-reverse gap-2 border-t border-line px-5 py-4 sm:flex-row sm:justify-end">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

// ---------- Accordion ----------
export function Accordion({ items }: { items: { q: string; a: ReactNode }[] }) {
  // Semua tertutup sampai pengguna mengklik salah satu pertanyaan.
  const [open, setOpen] = useState<number | null>(null)
  return (
    <div className="divide-y divide-line rounded-xl border border-line bg-card">
      {items.map((it, i) => {
        const isOpen = open === i
        const id = `acc-${i}`
        return (
          <div key={i}>
            <h3>
              <button aria-expanded={isOpen} aria-controls={id} onClick={() => setOpen(isOpen ? null : i)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-semibold text-ink hover:bg-bg/60">
                {it.q}
                <ChevronDown className={cn('h-5 w-5 shrink-0 text-muted transition-transform duration-300', isOpen && 'rotate-180 text-fjord')} aria-hidden />
              </button>
            </h3>
            {/* grid-rows 0fr → 1fr: buka-tutup dengan tinggi yang halus */}
            <div id={id} role="region" aria-hidden={!isOpen} className={cn('grid transition-[grid-template-rows,opacity] duration-300 ease-out', isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')}>
              <div className="overflow-hidden" {...(isOpen ? {} : { inert: '' })}>
                <div className="px-5 pb-5 text-sm leading-relaxed text-muted">{it.a}</div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ---------- Misc ----------
export function EmptyState({ icon, title, description, action }: { icon: ReactNode; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex animate-fade-up flex-col items-center rounded-xl border border-dashed border-line bg-card/60 px-6 py-10 text-center">
      <div className="flex h-12 w-12 animate-float items-center justify-center rounded-full bg-sage-light text-success">{icon}</div>
      <p className="mt-4 font-semibold text-ink">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function Spinner({ label = 'Memuat...' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted" role="status">
      <Loader2 className="h-5 w-5 animate-spin text-fjord" aria-hidden /> {label}
    </div>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('shimmer animate-shimmer rounded-xl', className)} />
}

export function Money({ value, className }: { value: number; className?: string }) {
  return <span className={cn('tabular-nums', className)}>{value < 0 ? '−' : ''}Rp{Math.abs(value).toLocaleString('id-ID')}</span>
}

export function PageHeader({ title, description, action, back }: { title: ReactNode; description?: ReactNode; action?: ReactNode; back?: ReactNode }) {
  return (
    <div className="mb-6">
      {back}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-[28px]">{title}</h1>
          {description && <p className="mt-1 text-sm text-muted sm:text-base">{description}</p>}
        </div>
        {action}
      </div>
    </div>
  )
}

export function DL({ rows, className }: { rows: [ReactNode, ReactNode][]; className?: string }) {
  return (
    <dl className={cn('divide-y divide-line text-sm', className)}>
      {rows.map(([k, v], i) => (
        <div key={i} className="flex items-start justify-between gap-4 py-2.5">
          <dt className="text-muted">{k}</dt>
          <dd className="text-right font-medium text-ink">{v}</dd>
        </div>
      ))}
    </dl>
  )
}

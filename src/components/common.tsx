import { createContext, useCallback, useContext, useEffect, useRef, useState, type ImgHTMLAttributes, type ReactNode } from 'react'
import { CheckCircle2, ImagePlus, MessageSquareHeart, TriangleAlert, X } from 'lucide-react'
import { FEEDBACK_URL } from '@/config/app'
import { fileToSmallDataUrl, ROOM_FALLBACK } from '@/lib/images'
import { cn } from '@/lib/utils'

// ---------- Logo ----------
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M4 15 16 5l12 10" />
      <path d="M7 13v14h18V13" />
      <rect x="12" y="17" width="8" height="6" rx="1.5" />
      <path d="M13.5 17v-2a2.5 2.5 0 0 1 5 0v2" />
    </svg>
  )
}

export function Logo({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-fjord', className)}>
      <LogoMark className="h-7 w-7" />
      <span className={cn('font-bold leading-none tracking-tight text-ink', compact ? 'text-[15px]' : 'text-[17px]')}>
        Scandinavian <span className="font-semibold text-fjord">Residence</span>
      </span>
    </span>
  )
}

// ---------- Banner & feedback ----------
export function DemoBanner() {
  return (
    <div className="no-print relative z-50 bg-ink px-4 py-1.5 text-center text-xs font-medium text-onaccent">
      Prototype tugas kuliah — semua data dan transaksi adalah simulasi.
    </div>
  )
}

export function FeedbackButton() {
  return (
    <a
      href={FEEDBACK_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="no-print fixed bottom-20 right-4 z-40 inline-flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2.5 text-sm font-semibold text-fjord shadow-soft transition-colors hover:bg-fjord-light lg:bottom-6 lg:right-6"
    >
      <MessageSquareHeart className="h-4 w-4" aria-hidden />
      Beri Masukan
      <span className="sr-only">(membuka kuesioner di tab baru)</span>
    </a>
  )
}

/** Pop-up himbauan prototype di atas tombol "Beri Masukan". Muncul pertama kali setelah beberapa detik, lalu setiap 2 menit. */
const DISCLAIMER_FIRST_DELAY = 4000
const DISCLAIMER_INTERVAL = 2 * 60 * 1000
const DISCLAIMER_VISIBLE = 12000

export function DisclaimerPopup() {
  const [phase, setPhase] = useState<'hidden' | 'in' | 'out'>('hidden')
  const [cycle, setCycle] = useState(0)
  const hovered = useRef(false)
  const expired = useRef(false)

  useEffect(() => {
    const show = () => {
      expired.current = false
      setCycle((c) => c + 1)
      setPhase('in')
    }
    const first = window.setTimeout(show, DISCLAIMER_FIRST_DELAY)
    const every = window.setInterval(show, DISCLAIMER_INTERVAL)
    return () => {
      window.clearTimeout(first)
      window.clearInterval(every)
    }
  }, [])

  const close = useCallback(() => setPhase((p) => (p === 'in' ? 'out' : p)), [])

  // Tutup otomatis; jika kursor sedang di atas pop-up, tunggu sampai kursor keluar.
  useEffect(() => {
    if (phase !== 'in') return
    const t = window.setTimeout(() => {
      expired.current = true
      if (!hovered.current) close()
    }, DISCLAIMER_VISIBLE)
    return () => window.clearTimeout(t)
  }, [phase, cycle, close])

  if (phase === 'hidden') return null

  return (
    <div
      key={cycle}
      role="status"
      aria-live="polite"
      onMouseEnter={() => (hovered.current = true)}
      onMouseLeave={() => {
        hovered.current = false
        if (expired.current) close()
      }}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget && phase === 'out') setPhase('hidden')
      }}
      className={cn(
        // HP & tablet: di bagian atas layar, turun dari atas. Desktop: di atas tombol "Beri Masukan", masuk dari kanan ke kiri.
        'no-print group fixed inset-x-3 top-3 z-[60] mx-auto max-w-md sm:inset-x-6',
        'lg:inset-x-auto lg:bottom-[5.25rem] lg:right-6 lg:top-auto lg:mx-0 lg:w-[min(calc(100vw-3rem),360px)] lg:max-w-none',
        phase === 'in' ? 'animate-popup-top-in lg:animate-popup-right-in' : 'animate-popup-top-out lg:animate-popup-right-out',
      )}
    >
      <div className="relative overflow-hidden rounded-2xl border border-wood/40 bg-card shadow-lift">
        <div className="flex items-start gap-3 p-4 pr-10">
          <span className="relative mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-wood-light text-wood-ink">
            <span className="absolute inset-0 animate-ping rounded-full bg-wood/30 [animation-iteration-count:2]" aria-hidden />
            <TriangleAlert className="relative h-[18px] w-[18px] animate-wiggle" aria-hidden />
          </span>
          <div>
            <p className="text-sm font-bold text-ink">INI HANYA PROTOTYPE</p>
            <p className="mt-1 text-xs leading-relaxed text-body">
              Prototype tugas kuliah Teknologi Keuangan. Semua data, nama orang, nama kos, bank, dan transaksi adalah simulasi. Tidak ada dana sungguhan yang diproses, dan layanan ini tidak berizin.
            </p>
          </div>
        </div>
        <button onClick={close} aria-label="Tutup himbauan" className="absolute right-2 top-2 rounded-lg p-1.5 text-muted transition-colors hover:bg-subtle hover:text-ink">
          <X className="h-4 w-4" />
        </button>
        {/* Sisa waktu tampil */}
        <span
          className="absolute inset-x-0 bottom-0 h-1 origin-left animate-drain bg-wood group-hover:[animation-play-state:paused]"
          style={{ animationDuration: `${DISCLAIMER_VISIBLE}ms` }}
          aria-hidden
        />
      </div>
      {/* Ekor yang menunjuk ke tombol Beri Masukan */}
      <span className="absolute -bottom-1.5 right-10 hidden h-3 w-3 rotate-45 border-b border-r border-wood/40 bg-card lg:block" aria-hidden />
    </div>
  )
}

// ---------- Reveal on scroll ----------
/** Menampilkan isi dengan efek muncul saat masuk ke layar. `delay` dalam ms untuk efek berurutan. */
export function Reveal({ children, delay = 0, className, as: Tag = 'div' }: { children: ReactNode; delay?: number; className?: string; as?: 'div' | 'li' | 'section' }) {
  const ref = useRef<HTMLElement | null>(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') return setShown(true)
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true)
          io.disconnect()
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <Tag
      ref={ref as never}
      className={cn('reveal', shown && 'is-visible', className)}
      style={{ ['--reveal-delay' as string]: `${delay}ms` }}
    >
      {children}
    </Tag>
  )
}

// ---------- Photo with fallback ----------
export function Photo({ src, alt, className, ...rest }: ImgHTMLAttributes<HTMLImageElement>) {
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const imgRef = useRef<HTMLImageElement>(null)
  useEffect(() => {
    if (imgRef.current?.complete) setLoaded(true)
  }, [])
  return (
    <img
      ref={imgRef}
      src={failed || !src ? ROOM_FALLBACK : src}
      alt={alt}
      loading="lazy"
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      className={cn('bg-sand object-cover transition-opacity duration-700', loaded || failed ? 'opacity-100' : 'opacity-0', className)}
      {...rest}
    />
  )
}

// ---------- Toast ----------
interface ToastItem {
  id: number
  text: string
  tone: 'success' | 'error'
}
const ToastCtx = createContext<(text: string, tone?: 'success' | 'error') => void>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const push = useCallback((text: string, tone: 'success' | 'error' = 'success') => {
    const id = Date.now() + Math.random()
    setItems((x) => [...x, { id, text, tone }])
    setTimeout(() => setItems((x) => x.filter((t) => t.id !== id)), 4000)
  }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="no-print pointer-events-none fixed inset-x-0 top-10 z-[70] flex flex-col items-center gap-2 px-4" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={cn('pointer-events-auto flex max-w-md animate-slide-down items-start gap-2 rounded-xl border bg-card px-4 py-3 text-sm font-medium shadow-lg', t.tone === 'success' ? 'border-success/30 text-success' : 'border-danger/30 text-danger')}>
            {t.tone === 'success' ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />}
            <span className="text-ink">{t.text}</span>
            <button className="ml-2 text-muted" onClick={() => setItems((x) => x.filter((i) => i.id !== t.id))} aria-label="Tutup notifikasi">
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}
export const useToast = () => useContext(ToastCtx)

// ---------- Upload ----------
export function PhotoPicker({ value, onChange, sample, sampleLabel = 'Gunakan contoh', label, aspect = 'aspect-[16/10]', error }: { value?: string; onChange: (v: string | undefined) => void; sample?: () => string; sampleLabel?: string; label: string; aspect?: string; error?: string }) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string>()
  const toast = useToast()
  const onFile = async (f?: File) => {
    if (!f) return
    setBusy(true)
    setErr(undefined)
    try {
      onChange(await fileToSmallDataUrl(f))
    } catch (e) {
      const m = (e as Error).message
      setErr(m)
      toast(m, 'error')
    } finally {
      setBusy(false)
    }
  }
  const shown = err ?? error
  return (
    <div className="space-y-2">
      <div className={cn('relative overflow-hidden rounded-xl border bg-bg', shown ? 'border-danger' : 'border-dashed border-line', aspect)}>
        {value ? (
          <>
            <img src={value} alt={`Pratinjau ${label}`} className="h-full w-full object-cover" />
            <button onClick={() => onChange(undefined)} className="absolute right-2 top-2 rounded-full bg-card/90 p-1.5 text-ink shadow" aria-label={`Hapus ${label}`}>
              <X className="h-4 w-4" />
            </button>
          </>
        ) : (
          <label className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-1.5 p-3 text-center text-sm text-muted hover:bg-sand focus-within:ring-2 focus-within:ring-fjord">
            <ImagePlus className="h-6 w-6 text-fjord" aria-hidden />
            <span className="font-semibold text-ink">{busy ? 'Memproses...' : `Unggah ${label}`}</span>
            <span className="text-xs">JPG/PNG, maks. 10 MB</span>
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
        )}
      </div>
      {sample && !value && (
        <button type="button" onClick={() => onChange(sample())} className="text-sm font-semibold text-fjord underline-offset-2 hover:underline">
          {sampleLabel}
        </button>
      )}
      {shown && <p className="text-xs font-medium text-danger">{shown}</p>}
    </div>
  )
}

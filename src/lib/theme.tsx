import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { Moon, Sun } from 'lucide-react'
import { cn } from './utils'

export type Theme = 'light' | 'dark'
export const THEME_KEY = 'sr-theme'

const ThemeCtx = createContext<{ theme: Theme; toggle: () => void; setTheme: (t: Theme, opts?: { instant?: boolean }) => void }>({ theme: 'light', toggle: () => {}, setTheme: () => {} })

function initialTheme(): Theme {
  if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) return 'dark'
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    /* storage diblokir */
  }
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'dark'
  return 'light'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(initialTheme)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch {
      /* abaikan */
    }
  }, [theme])

  // Kuitansi selalu dicetak dengan tema terang
  useEffect(() => {
    const before = () => document.documentElement.classList.remove('dark')
    const after = () => document.documentElement.classList.toggle('dark', theme === 'dark')
    window.addEventListener('beforeprint', before)
    window.addEventListener('afterprint', after)
    return () => {
      window.removeEventListener('beforeprint', before)
      window.removeEventListener('afterprint', after)
    }
  }, [theme])

  const setTheme = useCallback((t: Theme, opts?: { instant?: boolean }) => {
    if (opts?.instant) return setThemeState(t)
    const root = document.documentElement
    root.classList.add('theme-anim')
    setThemeState(t)
    window.setTimeout(() => root.classList.remove('theme-anim'), 400)
  }, [])

  const toggle = useCallback(() => setTheme(theme === 'dark' ? 'light' : 'dark'), [theme, setTheme])

  return <ThemeCtx.Provider value={{ theme, toggle, setTheme }}>{children}</ThemeCtx.Provider>
}

export const useTheme = () => useContext(ThemeCtx)

type ViewTransitionDoc = Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } }

/**
 * Tombol ganti tema dengan animasi lingkaran yang membesar dari posisi tombol
 * (diadaptasi dari Magic UI AnimatedThemeToggler, memakai View Transitions API).
 * Browser tanpa dukungan View Transitions / pengguna dengan "reduce motion" tetap mendapat transisi warna biasa.
 */
export function ThemeToggle({ className, withLabel, duration = 450 }: { className?: string; withLabel?: boolean; duration?: number }) {
  const { theme, setTheme, toggle } = useTheme()
  const ref = useRef<HTMLButtonElement>(null)
  const dark = theme === 'dark'
  const label = dark ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'

  const onClick = useCallback(async () => {
    const doc = document as ViewTransitionDoc
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (!ref.current || !doc.startViewTransition || reduce) return toggle()

    const next: Theme = dark ? 'light' : 'dark'
    const transition = doc.startViewTransition(() => {
      // instant: tanpa transisi warna CSS, supaya snapshot tema baru langsung berwarna final.
      flushSync(() => setTheme(next, { instant: true }))
      // Pasang kelas langsung agar snapshot "sesudah" sudah memakai tema baru.
      document.documentElement.classList.toggle('dark', next === 'dark')
    })
    await transition.ready

    const { top, left, width, height } = ref.current.getBoundingClientRect()
    const x = left + width / 2
    const y = top + height / 2
    const maxRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${maxRadius}px at ${x}px ${y}px)`] },
      { duration, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' },
    )
  }, [dark, duration, setTheme, toggle])

  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        'relative inline-flex items-center gap-2 rounded-xl p-2.5 text-ink transition-colors hover:bg-subtle active:scale-95',
        withLabel && 'w-full px-3 py-2.5 text-sm font-medium text-muted hover:text-ink',
        className,
      )}
    >
      <span className="relative h-5 w-5" aria-hidden>
        <Sun key={dark ? 'sun-off' : 'sun'} className={cn('absolute inset-0 h-5 w-5 transition-all duration-300', dark ? 'rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100')} />
        <Moon key={dark ? 'moon' : 'moon-off'} className={cn('absolute inset-0 h-5 w-5 transition-all duration-300', dark ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-0 opacity-0')} />
      </span>
      {withLabel && <span>{dark ? 'Tema terang' : 'Tema gelap'}</span>}
    </button>
  )
}

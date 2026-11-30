import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { Moon, Sun } from 'lucide-react'
import { cn } from './utils'

export type Theme = 'light' | 'dark'
export const THEME_KEY = 'sr-theme'

const ThemeCtx = createContext<{ theme: Theme; toggle: () => void; setTheme: (t: Theme) => void }>({ theme: 'light', toggle: () => {}, setTheme: () => {} })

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

  const setTheme = useCallback((t: Theme) => {
    const root = document.documentElement
    root.classList.add('theme-anim')
    setThemeState(t)
    window.setTimeout(() => root.classList.remove('theme-anim'), 400)
  }, [])

  const toggle = useCallback(() => setTheme(theme === 'dark' ? 'light' : 'dark'), [theme, setTheme])

  return <ThemeCtx.Provider value={{ theme, toggle, setTheme }}>{children}</ThemeCtx.Provider>
}

export const useTheme = () => useContext(ThemeCtx)

export function ThemeToggle({ className, withLabel }: { className?: string; withLabel?: boolean }) {
  const { theme, toggle } = useTheme()
  const dark = theme === 'dark'
  const label = dark ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'
  return (
    <button
      type="button"
      onClick={toggle}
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

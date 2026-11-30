import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import { Logo } from '@/components/common'
import { ThemeToggle } from '@/lib/theme'
import { cn } from '@/lib/utils'

const STEPS = ['Daftar', 'OTP', 'Persetujuan data', 'Verifikasi identitas', 'PIN']

/** Tata letak langkah pendaftaran (OTP → persetujuan → e-KYC → PIN). `hideSteps` untuk OTP saat masuk. */
export function OnboardingLayout({ step, title, description, children, wide, hideSteps }: { step: number; title: string; description?: ReactNode; children: ReactNode; wide?: boolean; hideSteps?: boolean }) {
  return (
    <div className="min-h-[calc(100vh-28px)] bg-bg">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5 sm:px-6">
        <Link to="/" aria-label="Kembali ke beranda">
          <Logo compact />
        </Link>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Link to="/" className="rounded-xl px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-subtle hover:text-ink">
            Ke beranda
          </Link>
        </div>
      </header>
      <main id="konten" className={cn('mx-auto px-4 pb-24 sm:px-6', wide ? 'max-w-3xl' : 'max-w-lg')}>
        {!hideSteps && (
          <>
            <ol className="mb-8 flex items-center gap-1.5" aria-label="Langkah pendaftaran">
              {STEPS.map((s, i) => (
                <li key={s} className="flex flex-1 flex-col gap-1.5">
                  <span className="relative h-1.5 overflow-hidden rounded-full bg-line">
                    <span
                      className={cn('absolute inset-y-0 left-0 rounded-full transition-[width] duration-700 ease-out', i < step ? 'w-full bg-success' : i === step ? 'w-full bg-fjord' : 'w-0')}
                      style={{ transitionDelay: `${i * 80}ms` }}
                    />
                  </span>
                  <span className={cn('hidden text-[11px] font-medium sm:flex sm:items-center sm:gap-1', i === step ? 'text-fjord' : 'text-muted')} aria-current={i === step ? 'step' : undefined}>
                    {i < step && <Check className="h-3 w-3 animate-pop text-success" aria-hidden />}
                    {s}
                  </span>
                </li>
              ))}
            </ol>
            <p className="text-xs font-semibold uppercase tracking-wide text-wood sm:hidden">
              Langkah {step + 1} dari {STEPS.length} · {STEPS[step]}
            </p>
          </>
        )}
        <div key={title} className="animate-fade-up">
          <h1 className="mt-1 text-2xl font-bold sm:text-[28px]">{title}</h1>
          {description && <p className="mt-2 text-muted">{description}</p>}
          <div className="mt-6">{children}</div>
        </div>
      </main>
    </div>
  )
}

import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { BadgeCheck, Check, KeyRound, Landmark, LockKeyhole, ShieldCheck, Sparkles } from 'lucide-react'
import { Logo, Photo } from '@/components/common'
import { ThemeToggle } from '@/lib/theme'
import { PHOTOS } from '@/lib/images'
import { cn } from '@/lib/utils'

/**
 * Tata letak halaman Masuk dan Daftar.
 * - Masuk: panel biru fjord dengan foto kamar, nuansa "pulang".
 * - Daftar: panel sage/kayu dengan daftar langkah, nuansa "memulai".
 */
export function AuthLayout({ variant, title, description, children }: { variant: 'masuk' | 'daftar'; title: string; description: ReactNode; children: ReactNode }) {
  const isLogin = variant === 'masuk'
  return (
    <div className="min-h-[calc(100vh-28px)] bg-bg lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      {/* Panel samping (desktop) */}
      <aside
        className={cn(
          'relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-10',
          isLogin ? 'bg-fjord text-onaccent' : 'bg-sage-light text-ink',
        )}
        aria-hidden
      >
        {isLogin ? <LoginPanel /> : <RegisterPanel />}
      </aside>

      {/* Form */}
      <div className="flex min-h-[calc(100vh-28px)] flex-col">
        <header className="flex items-center justify-between px-4 py-5 sm:px-8">
          <Link to="/" aria-label="Kembali ke beranda">
            <Logo compact />
          </Link>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <Link to={isLogin ? '/daftar' : '/masuk'} className="rounded-xl px-3 py-2 text-sm font-semibold text-fjord transition-colors hover:bg-subtle">
              {isLogin ? 'Daftar' : 'Masuk'}
            </Link>
          </div>
        </header>

        {/* Pita warna di HP agar kedua halaman tetap terasa berbeda */}
        <div className={cn('mx-4 mb-2 flex items-center gap-3 rounded-xl p-4 text-sm lg:hidden sm:mx-8', isLogin ? 'bg-fjord text-onaccent' : 'bg-sage-light text-ink')}>
          {isLogin ? <LockKeyhole className="h-5 w-5 shrink-0" /> : <Sparkles className="h-5 w-5 shrink-0 text-success" />}
          <p>{isLogin ? 'Selamat datang kembali. Dana kamu tetap aman di escrow.' : 'Buat akun dalam 5 langkah singkat, sekitar 3 menit.'}</p>
        </div>

        <main id="konten" className="flex flex-1 items-start justify-center px-4 pb-24 pt-4 sm:px-8 lg:items-center lg:pt-0">
          <div key={variant} className="w-full max-w-md animate-fade-up">
            <p className={cn('text-xs font-semibold uppercase tracking-[0.14em]', isLogin ? 'text-fjord' : 'text-success')}>{isLogin ? 'Masuk' : 'Daftar akun baru'}</p>
            <h1 className="mt-2 text-[28px] font-bold leading-tight sm:text-[32px]">{title}</h1>
            <p className="mt-2 text-muted">{description}</p>
            <div className="mt-7">{children}</div>
            <p className="mt-8 text-center text-sm text-muted">
              {isLogin ? 'Belum punya akun? ' : 'Sudah punya akun? '}
              <Link to={isLogin ? '/daftar' : '/masuk'} className="font-semibold text-fjord underline-offset-2 hover:underline">
                {isLogin ? 'Daftar di sini' : 'Masuk di sini'}
              </Link>
            </p>
          </div>
        </main>
      </div>
    </div>
  )
}

function LoginPanel() {
  return (
    <>
      <div className="absolute inset-0">
        <Photo src={PHOTOS.room3} alt="" className="h-full w-full scale-105 animate-[fade-in_1.2s_ease-out_both] opacity-25 mix-blend-luminosity" />
        <div className="absolute inset-0 bg-gradient-to-t from-fjord via-fjord/80 to-fjord/40" />
      </div>
      <div className="relative">
        <LockKeyhole className="h-9 w-9 animate-pop" />
      </div>
      <div className="relative max-w-md space-y-6">
        <h2 className="animate-fade-up text-4xl font-bold leading-tight">Selamat datang kembali.</h2>
        <p className="animate-fade-up text-lg text-onaccent/85 [animation-delay:100ms]">Lanjutkan sewa kamu. Dana dan deposit tetap ditahan di rekening escrow mitra sampai waktunya diteruskan atau dikembalikan.</p>
        <ul className="stagger space-y-3 text-sm">
          {[
            { icon: KeyRound, t: 'Masuk aman dengan kode OTP' },
            { icon: Landmark, t: 'Dana di rekening escrow Bank/PJP mitra' },
            { icon: ShieldCheck, t: 'Setiap pembayaran dikonfirmasi PIN' },
          ].map((x) => (
            <li key={x.t} className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-onaccent/15">
                <x.icon className="h-4 w-4" />
              </span>
              {x.t}
            </li>
          ))}
        </ul>
      </div>
      <p className="relative text-xs text-onaccent/70">Prototype tugas kuliah · semua data simulasi</p>
    </>
  )
}

function RegisterPanel() {
  const steps = ['Isi data akun', 'Verifikasi OTP', 'Persetujuan data pribadi', 'Verifikasi identitas (e-KYC)', 'Buat PIN transaksi']
  return (
    <>
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 animate-float rounded-full bg-wood-light opacity-80 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 animate-float rounded-full bg-card/60 blur-3xl [animation-delay:-3s]" />
      <div className="relative">
        <Sparkles className="h-9 w-9 animate-pop text-success" />
      </div>
      <div className="relative max-w-md space-y-6">
        <h2 className="animate-fade-up text-4xl font-bold leading-tight">Mulai sewa kos tanpa was-was.</h2>
        <p className="animate-fade-up text-lg text-body [animation-delay:100ms]">Satu akun untuk mengajukan sewa, membayar ke escrow, dan mendapatkan deposit kembali utuh.</p>
        <ol className="stagger space-y-2.5">
          {steps.map((s, i) => (
            <li key={s} className={cn('flex items-center gap-3 rounded-xl border p-3 text-sm', i === 0 ? 'border-success/40 bg-card' : 'border-transparent bg-card/50')}>
              <span className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold', i === 0 ? 'bg-success text-onaccent' : 'bg-subtle text-muted')}>
                {i === 0 ? <Check className="h-4 w-4" /> : i + 1}
              </span>
              <span className={i === 0 ? 'font-semibold' : 'text-body'}>{s}</span>
            </li>
          ))}
        </ol>
      </div>
      <p className="relative flex items-center gap-2 text-xs text-muted">
        <BadgeCheck className="h-4 w-4 text-success" /> Data dilindungi sesuai UU No. 27/2022 (PDP)
      </p>
    </>
  )
}

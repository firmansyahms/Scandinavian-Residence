import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AtSign, Building2, ChevronDown, GraduationCap, KeyRound, Scale, Zap } from 'lucide-react'
import { AuthLayout } from './AuthLayout'
import { Button, Field, Input } from '@/components/ui'
import { useToast } from '@/components/common'
import { useStore } from '@/store/store'
import { findAccount, loginAs, startLogin } from '@/store/actions'
import { ROLE_LABEL } from '@/store/types'
import { DEMO_OTP, DEMO_PIN } from '@/config/app'
import { cn } from '@/lib/utils'
import { takeReturnTo } from '@/lib/returnTo'

/** Akun siap pakai untuk masuk lewat formulir (data fiktif). */
export const DEMO_ACCOUNTS = [
  { role: 'Mahasiswa', name: 'Rina Aulia', email: 'rina.aulia@contoh.ac.id', phone: '081234567890' },
  { role: 'Pemilik Kos', name: 'Ibu Sari Wulandari', email: 'sari.wulandari@contoh.id', phone: '081298765432' },
]

export default function Login() {
  const { act, state } = useStore()
  const nav = useNavigate()
  const toast = useToast()
  const [ident, setIdent] = useState('')
  const [err, setErr] = useState<string>()
  const [busy, setBusy] = useState(false)
  const [showAccounts, setShowAccounts] = useState(true)

  const registered = state.users.filter((u) => u.isDemo === undefined && u.role !== 'mediasi')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!ident.trim()) return setErr('Isi email atau nomor HP kamu.')
    const u = findAccount(state, ident)
    if (!u) return setErr('Akun tidak ditemukan. Periksa lagi, atau daftar akun baru.')
    setBusy(true)
    setTimeout(() => {
      act((s) => startLogin(s, u.id))
      nav('/masuk/otp')
    }, 500)
  }

  const quick = (id: string, name: string) => {
    act((s) => loginAs(s, id))
    toast(`Masuk sebagai ${name}.`)
    nav(takeReturnTo() ?? '/app')
  }

  const fill = (v: string) => {
    setIdent(v)
    setErr(undefined)
  }

  return (
    <AuthLayout variant="masuk" title="Masuk ke akunmu" description="Gunakan email atau nomor HP yang terdaftar. Kami akan mengirim kode OTP.">
      <form onSubmit={submit} noValidate className="space-y-5">
        <Field label="Email atau nomor HP" htmlFor="ident" error={err} required>
          <div className="relative">
            <AtSign className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
            <Input id="ident" autoComplete="username" autoFocus value={ident} invalid={!!err} onChange={(e) => fill(e.target.value)} placeholder="nama@kampus.ac.id atau 08xxxxxxxxxx" className="pl-10" />
          </div>
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={busy}>
          Kirim kode OTP
        </Button>
      </form>

      {/* Akun yang bisa dipakai */}
      <div className="mt-6 rounded-xl border border-line bg-card">
        <button type="button" onClick={() => setShowAccounts(!showAccounts)} aria-expanded={showAccounts} className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-sm font-semibold">
          <span className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-fjord" /> Akun yang bisa kamu pakai
          </span>
          <ChevronDown className={cn('h-4 w-4 text-muted transition-transform duration-300', showAccounts && 'rotate-180')} />
        </button>
        <div className={cn('grid transition-[grid-template-rows] duration-300', showAccounts ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
          <div className="overflow-hidden">
            <ul className="space-y-2 px-4 pb-4">
              {DEMO_ACCOUNTS.map((a) => (
                <AccountRow key={a.email} name={a.name} role={a.role} email={a.email} phone={a.phone} onFill={() => fill(a.email)} />
              ))}
              {registered.map((u) => (
                <AccountRow key={u.id} name={u.name} role={`${ROLE_LABEL[u.role]} · daftar sendiri`} email={u.email} onFill={() => fill(u.email)} own />
              ))}
              <li className="pt-1 text-xs text-muted">
                Kode OTP demo: <strong className="text-ink">{DEMO_OTP}</strong> · PIN transaksi akun demo: <strong className="text-ink">{DEMO_PIN}</strong>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Masuk cepat */}
      <div className="mt-4 rounded-xl border border-fjord/20 bg-fjord-light/50 p-4">
        <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-fjord">
          <Zap className="h-4 w-4" /> Masuk cepat tanpa OTP (demo)
        </p>
        <div className="grid gap-2 sm:grid-cols-3">
          <Button variant="outline" size="sm" onClick={() => quick('u-rina', 'Rina')}>
            <GraduationCap className="h-4 w-4 text-fjord" /> Rina
          </Button>
          <Button variant="outline" size="sm" onClick={() => quick('u-sari', 'Ibu Sari')}>
            <Building2 className="h-4 w-4 text-fjord" /> Ibu Sari
          </Button>
          <Button variant="outline" size="sm" onClick={() => quick('u-mediasi', 'Tim Mediasi')}>
            <Scale className="h-4 w-4 text-fjord" /> Tim Mediasi
          </Button>
        </div>
        <p className="mt-2 text-xs text-muted">Masuk sebagai Rina, Ibu Sari, atau Tim Mediasi (demo).</p>
      </div>
    </AuthLayout>
  )
}

function AccountRow({ name, role, email, phone, onFill, own }: { name: string; role: string; email: string; phone?: string; onFill: () => void; own?: boolean }) {
  return (
    <li>
      <button type="button" onClick={onFill} className="group w-full rounded-xl border border-line bg-bg/50 p-3 text-left text-sm transition-all duration-200 hover:-translate-y-px hover:border-fjord/40 hover:bg-fjord-light/40">
        <span className="flex items-center justify-between gap-2">
          <span className="font-semibold">{name}</span>
          <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-semibold', own ? 'bg-sage-light text-success' : 'bg-fjord-light text-fjord')}>{role}</span>
        </span>
        <span className="mt-1 block text-muted">
          {email}
          {phone && <span className="tabular-nums"> · {phone}</span>}
        </span>
        <span className="mt-1 block text-xs font-semibold text-fjord opacity-70 transition-opacity group-hover:opacity-100">Klik untuk isi otomatis</span>
      </button>
    </li>
  )
}

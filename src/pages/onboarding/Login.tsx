import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AtSign } from 'lucide-react'
import { AuthLayout } from './AuthLayout'
import { Alert, Button, Field, Input } from '@/components/ui'
import { useStore } from '@/store/store'
import { findAccount, isDemoAccount, startLogin } from '@/store/actions'
import { DEMO_ACCOUNT } from '@/config/app'

export default function Login() {
  const { act, state } = useStore()
  const nav = useNavigate()
  // Pesan dari halaman lain (mis. detail kos) yang mengarahkan ke sini.
  const notice = (useLocation().state as { notice?: string } | null)?.notice
  const [ident, setIdent] = useState('')
  const [err, setErr] = useState<string>()
  const [busy, setBusy] = useState(false)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!ident.trim()) return setErr('Isi email atau nomor HP kamu.')
    // Akun demo: masuk sebagai Mahasiswa dan boleh berpindah peran.
    if (isDemoAccount(ident)) {
      setBusy(true)
      setTimeout(() => {
        act((s) => startLogin(s, DEMO_ACCOUNT.startUserId, true))
        nav('/masuk/otp')
      }, 500)
      return
    }
    const u = findAccount(state, ident)
    if (!u) return setErr('Akun tidak ditemukan. Periksa lagi, atau daftar akun baru.')
    setBusy(true)
    setTimeout(() => {
      act((s) => startLogin(s, u.id))
      nav('/masuk/otp')
    }, 500)
  }

  return (
    <AuthLayout variant="masuk" title="Masuk ke akunmu" description="Gunakan email atau nomor HP yang terdaftar. Kami akan mengirim kode OTP.">
      {notice && (
        <Alert tone="info" className="mb-5">
          {notice}
        </Alert>
      )}
      <form onSubmit={submit} noValidate className="space-y-5">
        <Field label="Email atau nomor HP" htmlFor="ident" error={err} required>
          <div className="relative">
            <AtSign className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
            <Input
              id="ident"
              autoComplete="username"
              autoFocus
              value={ident}
              invalid={!!err}
              onChange={(e) => {
                setIdent(e.target.value)
                setErr(undefined)
              }}
              placeholder="nama@kampus.ac.id atau 08xxxxxxxxxx"
              className="pl-10"
            />
          </div>
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={busy}>
          Kirim kode OTP
        </Button>
      </form>
      <div className="mt-6 rounded-xl border border-dashed border-line p-4 text-sm">
        <p className="font-semibold text-ink">Mau coba semua peran?</p>
        <p className="mt-0.5 text-muted">
          Akun demo bisa berpindah antara Mahasiswa, Pemilik Kos, dan Tim Mediasi:{' '}
          <span className="font-mono text-xs font-semibold text-ink">{DEMO_ACCOUNT.email}</span>
        </p>
        <button
          type="button"
          onClick={() => {
            setIdent(DEMO_ACCOUNT.email)
            setErr(undefined)
          }}
          className="mt-2 text-sm font-semibold text-fjord hover:underline"
        >
          Pakai akun demo
        </button>
      </div>
    </AuthLayout>
  )
}

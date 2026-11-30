import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MessageSquareText } from 'lucide-react'
import { OnboardingLayout } from './Layout'
import { Alert, Button, CodeInput } from '@/components/ui'
import { useToast } from '@/components/common'
import { useStore } from '@/store/store'
import { verifyOtp } from '@/store/actions'
import { DEMO_OTP } from '@/config/app'
import { maskPhone } from '@/lib/format'
import { nextOnboardingPath } from '@/store/derive'
import { takeReturnTo } from '@/lib/returnTo'

export default function Otp() {
  const { me, act, state } = useStore()
  const isLogin = !!state.session.pendingOtp
  const nav = useNavigate()
  const toast = useToast()
  const [code, setCode] = useState('')
  const [err, setErr] = useState<string>()
  const [left, setLeft] = useState(60)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (me?.otpVerified && !isLogin && !busy) nav('/masuk/persetujuan', { replace: true })
  }, [me, nav, isLogin, busy])

  useEffect(() => {
    if (left <= 0) return
    const t = setTimeout(() => setLeft((x) => x - 1), 1000)
    return () => clearTimeout(t)
  }, [left])

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault()
    if (code.length < 6) return setErr('Masukkan 6 digit kode OTP.')
    if (code !== DEMO_OTP) return setErr('Kode OTP salah. Coba lagi ya.')
    setBusy(true)
    setTimeout(() => {
      act((s) => verifyOtp(s, me!.id))
      if (isLogin) toast(`Selamat datang kembali, ${me!.name}.`)
      nav(isLogin ? nextOnboardingPath(me!) ?? takeReturnTo() ?? '/app' : '/masuk/persetujuan', { replace: true })
    }, 600)
  }

  return (
    <OnboardingLayout step={1} hideSteps={isLogin} title={isLogin ? 'Verifikasi masuk' : 'Masukkan kode OTP'} description={<>Kode 6 digit dikirim via SMS ke <span className="font-semibold text-ink">{maskPhone(me?.phone ?? '')}</span>.</>}>
      <Alert tone="wood" className="mb-6" title={`Kode demo: ${DEMO_OTP}`}>
        Dalam versi nyata, kode dikirim via SMS dan tidak pernah ditampilkan di layar. Jangan bagikan OTP ke siapa pun.
      </Alert>
      <form onSubmit={submit} className="space-y-5">
        <CodeInput label="Kode OTP" value={code} onChange={(v) => { setCode(v); setErr(undefined) }} invalid={!!err} autoFocus />
        {err && <p className="text-center text-sm font-medium text-danger" role="alert">{err}</p>}
        <Button type="submit" size="lg" className="w-full" loading={busy}>
          Verifikasi
        </Button>
      </form>
      <div className="mt-6 flex items-center justify-center gap-2 text-sm text-muted">
        <MessageSquareText className="h-4 w-4" aria-hidden />
        {left > 0 ? (
          <span aria-live="polite">
            Kirim ulang kode dalam <span className="font-semibold tabular-nums text-ink">0:{String(left).padStart(2, '0')}</span>
          </span>
        ) : (
          <button
            className="font-semibold text-fjord hover:underline"
            onClick={() => {
              setLeft(60)
              setCode('')
              toast('Kode OTP baru dikirim (simulasi). Kode demo tetap 123456.')
            }}
          >
            Kirim ulang kode
          </button>
        )}
      </div>
    </OnboardingLayout>
  )
}

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { KeyRound } from 'lucide-react'
import { OnboardingLayout } from './Layout'
import { Alert, Button, CodeInput } from '@/components/ui'
import { useToast } from '@/components/common'
import { useStore } from '@/store/store'
import { savePin } from '@/store/actions'
import { takeReturnTo } from '@/lib/returnTo'

export function pinProblem(pin: string): string | undefined {
  if (pin.length !== 6) return 'PIN harus 6 digit angka.'
  if (/^(\d)\1{5}$/.test(pin)) return 'PIN tidak boleh angka yang sama semua (misalnya 111111).'
  if ('0123456789'.includes(pin) || '9876543210'.includes(pin)) return 'PIN tidak boleh angka berurutan (misalnya 123456 atau 654321).'
  return undefined
}

export default function CreatePin() {
  const { me, act } = useStore()
  const nav = useNavigate()
  const toast = useToast()
  const [step, setStep] = useState<1 | 2>(1)
  const [pin, setPin] = useState('')
  const [confirm, setConfirm] = useState('')
  const [err, setErr] = useState<string>()

  const next = (e: React.FormEvent) => {
    e.preventDefault()
    if (step === 1) {
      const p = pinProblem(pin)
      if (p) return setErr(p)
      setErr(undefined)
      setStep(2)
      return
    }
    if (confirm.length !== 6) return setErr('Masukkan ulang 6 digit PIN.')
    if (confirm !== pin) {
      setConfirm('')
      return setErr('PIN konfirmasi tidak sama. Coba ketik ulang.')
    }
    act((s) => savePin(s, me!.id, pin))
    toast('Akun siap! Selamat datang di Scandinavian Residence.')
    nav(takeReturnTo() ?? '/app', { replace: true })
  }

  return (
    <OnboardingLayout step={4} title={step === 1 ? 'Buat PIN transaksi' : 'Konfirmasi PIN'} description={step === 1 ? 'PIN 6 digit dipakai untuk mengonfirmasi setiap pembayaran.' : 'Ketik ulang PIN yang sama.'}>
      <form onSubmit={next} className="space-y-5">
        <div className="flex justify-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-fjord-light text-fjord">
            <KeyRound className="h-6 w-6" />
          </div>
        </div>
        {step === 1 ? (
          <CodeInput key="p1" label="PIN baru" value={pin} onChange={(v) => { setPin(v); setErr(undefined) }} mask invalid={!!err} autoFocus />
        ) : (
          <CodeInput key="p2" label="Konfirmasi PIN" value={confirm} onChange={(v) => { setConfirm(v); setErr(undefined) }} mask invalid={!!err} autoFocus />
        )}
        {err && <p className="text-center text-sm font-medium text-danger" role="alert">{err}</p>}
        <Button type="submit" size="lg" className="w-full">
          {step === 1 ? 'Lanjut' : 'Simpan PIN'}
        </Button>
        {step === 2 && (
          <button type="button" className="w-full text-sm font-semibold text-fjord hover:underline" onClick={() => { setStep(1); setPin(''); setConfirm(''); setErr(undefined) }}>
            Ganti PIN
          </button>
        )}
        <Alert tone="neutral">Jangan pakai tanggal lahir. Kami tidak pernah meminta PIN kamu lewat chat atau telepon.</Alert>
      </form>
    </OnboardingLayout>
  )
}

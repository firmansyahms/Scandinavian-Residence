import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle2, KeyRound, TriangleAlert } from 'lucide-react'
import { OnboardingLayout } from './Layout'
import { Alert, Button, CodeInput } from '@/components/ui'
import { useToast } from '@/components/common'
import { useStore } from '@/store/store'
import { savePin } from '@/store/actions'
import { cn } from '@/lib/utils'

/** Kesalahan yang membuat PIN tidak bisa dipakai. */
export function pinError(pin: string): string | undefined {
  if (pin.length !== 6) return 'PIN harus 6 digit angka.'
  return undefined
}

/**
 * Pola PIN yang mudah ditebak. Ini hanya peringatan: karena prototype ini simulasi,
 * pengguna tetap boleh memakai PIN lemah (misalnya 123456) jika mau.
 */
export function pinWeakness(pin: string): string | undefined {
  if (pin.length !== 6) return undefined
  if (/^(\d)\1{5}$/.test(pin)) return 'Angkanya sama semua (misalnya 111111).'
  if ('0123456789'.includes(pin) || '9876543210'.includes(pin)) return 'Angkanya berurutan (misalnya 123456 atau 654321).'
  if (/^(\d\d)\1\1$/.test(pin) || /^(\d{3})\1$/.test(pin)) return 'Polanya berulang (misalnya 121212 atau 123123).'
  return undefined
}

/** Peringatan PIN lemah (tidak memblokir). */
export function WeakPinWarning({ reason, className }: { reason: string; className?: string }) {
  return (
    <div role="status" className={cn('flex gap-2.5 rounded-xl border border-warning/40 bg-warning-bg p-3 text-left text-sm', className)}>
      <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden />
      <div>
        <p className="font-semibold text-ink">PIN ini lemah dan mudah ditebak</p>
        <p className="mt-0.5 text-muted">{reason} Sebaiknya pakai kombinasi lain, tapi kamu tetap boleh melanjutkan.</p>
      </div>
    </div>
  )
}

export default function CreatePin() {
  const { me, act } = useStore()
  const nav = useNavigate()
  const toast = useToast()
  const [step, setStep] = useState<1 | 2>(1)
  const [pin, setPin] = useState('')
  const [confirm, setConfirm] = useState('')
  const [err, setErr] = useState<string>()
  const weak = step === 1 ? pinWeakness(pin) : undefined

  const restart = () => {
    setStep(1)
    setPin('')
    setConfirm('')
    setErr(undefined)
  }

  const next = (e: React.FormEvent) => {
    e.preventDefault()
    if (step === 1) {
      const p = pinError(pin)
      if (p) return setErr(p)
      setErr(undefined)
      setStep(2)
      return
    }
    if (confirm.length !== 6) return setErr('Ketik ulang 6 digit PIN.')
    if (confirm !== pin) {
      setConfirm('')
      return setErr('PIN tidak sama dengan yang tadi. Coba ketik ulang, atau tekan “Ganti PIN” untuk mulai lagi.')
    }
    act((s) => savePin(s, me!.id, pin))
    toast('PIN tersimpan. Akun siap! Satu langkah lagi (boleh dilewati).')
    // Lanjut ke "Kenali kamu" (opsional). Halaman itu yang mengarahkan ke tujuan akhir (returnTo / dasbor).
    nav('/masuk/preferensi', { replace: true })
  }

  return (
    <OnboardingLayout
      step={4}
      title={step === 1 ? 'Buat PIN transaksi' : 'Ulangi PIN transaksi'}
      description={step === 1 ? 'PIN 6 digit dipakai untuk mengonfirmasi setiap pembayaran.' : 'Ketik ulang PIN yang sama supaya kamu yakin mengingatnya.'}
    >
      <form onSubmit={next} className="space-y-5">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-fjord-light text-fjord">
            <KeyRound className="h-6 w-6" />
          </div>
          {/* Langkah 1 dari 2 / 2 dari 2 */}
          <div className="flex items-center gap-2 text-xs font-semibold" aria-label={`Langkah ${step} dari 2`}>
            <span className={cn('flex items-center gap-1', step === 1 ? 'text-fjord' : 'text-success')}>
              {step === 2 ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> : <span className="grid h-4 w-4 place-items-center rounded-full bg-fjord text-[10px] text-onaccent">1</span>}
              Buat PIN
            </span>
            <span className="h-px w-6 bg-line" aria-hidden />
            <span className={cn('flex items-center gap-1', step === 2 ? 'text-fjord' : 'text-muted')}>
              <span className={cn('grid h-4 w-4 place-items-center rounded-full text-[10px]', step === 2 ? 'bg-fjord text-onaccent' : 'border border-line')}>2</span>
              Ulangi PIN
            </span>
          </div>
        </div>

        {step === 1 ? (
          <CodeInput key="p1" label="PIN baru" value={pin} onChange={(v) => { setPin(v); setErr(undefined) }} mask invalid={!!err} autoFocus />
        ) : (
          <CodeInput key="p2" label="Ulangi PIN" value={confirm} onChange={(v) => { setConfirm(v); setErr(undefined) }} mask invalid={!!err} autoFocus />
        )}
        {err && <p className="text-center text-sm font-medium text-danger" role="alert">{err}</p>}
        {weak && !err && <WeakPinWarning reason={weak} />}

        <Button type="submit" size="lg" className="w-full">
          {step === 1 ? (weak ? 'Tetap pakai PIN ini' : 'Lanjut') : 'Simpan PIN'}
        </Button>
        {(step === 2 || weak) && (
          <button type="button" className="w-full text-sm font-semibold text-fjord hover:underline" onClick={restart}>
            Ganti PIN
          </button>
        )}
        <Alert tone="neutral">Jangan pakai tanggal lahir. Kami tidak pernah meminta PIN kamu lewat chat atau telepon.</Alert>
      </form>
    </OnboardingLayout>
  )
}

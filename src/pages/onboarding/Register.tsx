import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Building2, Check, GraduationCap } from 'lucide-react'
import { AuthLayout } from './AuthLayout'
import { Alert, Button, Field, Input } from '@/components/ui'
import { useStore } from '@/store/store'
import { findAccount, registerUser } from '@/store/actions'
import { isValidEmail, isValidPhone, cn } from '@/lib/utils'
import type { Role } from '@/store/types'

const ROLES: { id: Extract<Role, 'mahasiswa' | 'pemilik'>; title: string; desc: string; icon: typeof GraduationCap; perks: string[] }[] = [
  { id: 'mahasiswa', title: 'Mahasiswa', desc: 'Saya mencari kamar kos', icon: GraduationCap, perks: ['Bayar ke escrow, bukan rekening pribadi', 'Deposit kembali berdasarkan bukti foto'] },
  { id: 'pemilik', title: 'Pemilik Kos', desc: 'Saya menyewakan kamar', icon: Building2, perks: ['Penyewa sudah terverifikasi', 'Sewa pertama terjamin sebelum check-in'] },
]

export default function Register() {
  const { act, state } = useStore()
  const nav = useNavigate()
  const [role, setRole] = useState<Extract<Role, 'mahasiswa' | 'pemilik'>>('mahasiswa')
  const [form, setForm] = useState({ name: '', email: '', phone: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)

  const set = (k: keyof typeof form, v: string) => {
    setForm({ ...form, [k]: v })
    if (errors[k]) setErrors({ ...errors, [k]: '' })
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const er: Record<string, string> = {}
    if (form.name.trim().length < 3) er.name = 'Nama minimal 3 huruf.'
    if (!isValidEmail(form.email)) er.email = 'Format email belum benar, contoh: nama@kampus.ac.id'
    else if (findAccount(state, form.email)) er.email = 'Email ini sudah terdaftar. Silakan masuk.'
    if (!isValidPhone(form.phone)) er.phone = 'Nomor HP diawali 08 atau +62, 10–14 digit.'
    else if (findAccount(state, form.phone)) er.phone = 'Nomor HP ini sudah terdaftar. Silakan masuk.'
    setErrors(er)
    if (Object.values(er).some(Boolean)) return
    setBusy(true)
    setTimeout(() => {
      act((s) => registerUser(s, { role, ...form }))
      nav('/masuk/otp')
    }, 600)
  }

  return (
    <AuthLayout variant="daftar" title="Buat akun baru" description="Pilih peranmu, lalu isi data singkat. Setelah ini ada OTP, persetujuan data, e-KYC, dan PIN.">
      <form onSubmit={submit} noValidate className="space-y-5">
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Saya mendaftar sebagai</legend>
          <div className="grid gap-3 sm:grid-cols-2" role="radiogroup">
            {ROLES.map((r) => {
              const on = role === r.id
              return (
                <label
                  key={r.id}
                  className={cn(
                    'relative flex cursor-pointer flex-col gap-2 rounded-xl border p-4 transition-all duration-300 has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-fjord',
                    on ? 'border-success bg-success-bg/60 shadow-soft ring-1 ring-success' : 'border-line bg-card hover:-translate-y-0.5 hover:border-success/40',
                  )}
                >
                  <input type="radio" name="role" className="sr-only" checked={on} onChange={() => setRole(r.id)} />
                  <span className="flex items-center justify-between">
                    <span className={cn('flex h-10 w-10 items-center justify-center rounded-xl transition-colors duration-300', on ? 'bg-success text-onaccent' : 'bg-subtle text-muted')}>
                      <r.icon className="h-5 w-5" />
                    </span>
                    <span className={cn('flex h-5 w-5 items-center justify-center rounded-full border transition-all duration-300', on ? 'scale-100 border-success bg-success text-onaccent' : 'scale-90 border-line')}>
                      {on && <Check className="h-3 w-3 animate-pop" />}
                    </span>
                  </span>
                  <span>
                    <span className="block font-semibold">{r.title}</span>
                    <span className="block text-sm text-muted">{r.desc}</span>
                  </span>
                  <ul className="space-y-1 text-xs text-body">
                    {r.perks.map((p) => (
                      <li key={p} className="flex gap-1.5">
                        <Check className="mt-0.5 h-3 w-3 shrink-0 text-success" /> {p}
                      </li>
                    ))}
                  </ul>
                </label>
              )
            })}
          </div>
        </fieldset>
        <Field label="Nama lengkap" htmlFor="name" error={errors.name} required>
          <Input id="name" autoComplete="name" value={form.name} invalid={!!errors.name} onChange={(e) => set('name', e.target.value)} placeholder="Sesuai KTP" />
        </Field>
        <Field label="Email" htmlFor="email" error={errors.email} required>
          <Input id="email" type="email" autoComplete="email" value={form.email} invalid={!!errors.email} onChange={(e) => set('email', e.target.value)} placeholder="nama@kampus.ac.id" />
        </Field>
        <Field label="Nomor HP" htmlFor="phone" error={errors.phone} hint="Kode OTP akan dikirim ke nomor ini (simulasi)." required>
          <Input id="phone" type="tel" inputMode="tel" autoComplete="tel" value={form.phone} invalid={!!errors.phone} onChange={(e) => set('phone', e.target.value)} placeholder="08xxxxxxxxxx" />
        </Field>
        <Button type="submit" size="lg" variant="sage" className="w-full" loading={busy}>
          Daftar &amp; kirim kode OTP
        </Button>
        <Alert tone="neutral">Gunakan data fiktif. Akun yang kamu daftarkan tersimpan di browser ini dan bisa dipakai masuk lagi di halaman Masuk.</Alert>
      </form>
    </AuthLayout>
  )
}

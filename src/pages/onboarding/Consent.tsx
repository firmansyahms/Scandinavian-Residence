import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Clock, Database, Share2, Target } from 'lucide-react'
import { OnboardingLayout } from './Layout'
import { Alert, Button, Card, CardBody, Checkbox } from '@/components/ui'
import { useStore } from '@/store/store'
import { saveConsents } from '@/store/actions'
import { consentTemplate } from '@/store/seed'
import { PARTNER_EKYC, PARTNER_PJP } from '@/config/app'

export default function ConsentPage() {
  const { me, act } = useStore()
  const nav = useNavigate()
  const role = me?.role ?? 'mahasiswa'
  const tpl = consentTemplate(role, new Date().toISOString(), false)
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const [touched, setTouched] = useState(false)

  useEffect(() => {
    if (me?.consentDone) nav('/masuk/verifikasi', { replace: true })
  }, [me, nav])

  const required = tpl.filter((c) => c.required)
  const optional = tpl.filter((c) => !c.required)
  const allRequired = required.every((c) => checked[c.id])

  const docs = role === 'pemilik' ? 'KTP, selfie, dan bukti kepemilikan atau pengelolaan kos' : 'KTP, selfie, dan KTM (Kartu Tanda Mahasiswa)'

  return (
    <OnboardingLayout step={2} wide title="Persetujuan data pribadi" description="Sebelum lanjut, baca dulu data apa yang kami pakai dan untuk apa. Singkat kok.">
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          { icon: Database, t: 'Data yang dikumpulkan', d: `Nama, email, nomor HP, ${docs}, foto kondisi kamar saat masuk dan keluar, serta riwayat transaksi.` },
          { icon: Target, t: 'Tujuannya', d: 'Memverifikasi identitas, mencegah penipuan, menjalankan escrow, dan menjadi bukti saat ada sengketa deposit.' },
          { icon: Clock, t: 'Lama penyimpanan', d: 'Data identitas dan transaksi: selama akun aktif + 5 tahun. Foto kamar: 1 tahun setelah sewa selesai.' },
          { icon: Share2, t: 'Pihak yang menerima', d: `Bank Mitra dan ${PARTNER_PJP} untuk memproses dana, serta ${PARTNER_EKYC} untuk verifikasi identitas.` },
        ].map((x) => (
          <Card key={x.t}>
            <CardBody className="flex gap-3">
              <x.icon className="mt-0.5 h-5 w-5 shrink-0 text-fjord" aria-hidden />
              <div>
                <p className="font-semibold">{x.t}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">{x.d}</p>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      <div className="mt-8 space-y-3">
        <h2 className="text-sm font-semibold">Persetujuan wajib</h2>
        {required.map((c) => (
          <Checkbox key={c.id} required checked={!!checked[c.id]} onChange={(v) => setChecked({ ...checked, [c.id]: v })} label={c.label} />
        ))}
        <button type="button" className="text-sm font-semibold text-fjord hover:underline" onClick={() => setChecked({ ...checked, ...Object.fromEntries(required.map((c) => [c.id, true])) })}>
          Centang semua yang wajib
        </button>
      </div>
      <div className="mt-6 space-y-3">
        <h2 className="text-sm font-semibold">Persetujuan opsional</h2>
        {optional.map((c) => (
          <Checkbox key={c.id} required={false} checked={!!checked[c.id]} onChange={(v) => setChecked({ ...checked, [c.id]: v })} label={c.label} />
        ))}
      </div>

      <Alert tone="info" className="mt-6">
        Kamu bisa menarik persetujuan kapan saja di menu <strong>Profil &amp; Privasi</strong>. Baca selengkapnya di{' '}
        <Link to="/kebijakan-privasi" target="_blank">Kebijakan Privasi</Link> dan <Link to="/syarat-ketentuan" target="_blank">Syarat &amp; Ketentuan</Link>.
      </Alert>

      {touched && !allRequired && (
        <p className="mt-4 text-sm font-medium text-danger" role="alert">
          Semua persetujuan wajib perlu dicentang untuk melanjutkan.
        </p>
      )}
      <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
        <Button
          size="lg"
          disabled={!allRequired}
          onClick={() => {
            setTouched(true)
            if (!allRequired) return
            act((s) => saveConsents(s, me!.id, checked))
            nav('/masuk/verifikasi')
          }}
        >
          Setuju &amp; Lanjutkan
        </Button>
      </div>
      {!allRequired && <p className="mt-2 text-right text-xs text-muted">Tombol aktif setelah semua persetujuan wajib dicentang.</p>}
    </OnboardingLayout>
  )
}

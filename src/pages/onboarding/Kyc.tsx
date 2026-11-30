import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BadgeCheck, Check, Loader2, ShieldAlert } from 'lucide-react'
import { OnboardingLayout } from './Layout'
import { Alert, Button, Card, CardBody, DL } from '@/components/ui'
import { PhotoPicker } from '@/components/common'
import { useStore } from '@/store/store'
import { saveKyc } from '@/store/actions'
import { sampleDoc, sampleKtp, sampleSelfie } from '@/lib/images'
import { maskNik } from '@/lib/format'
import { PARTNER_EKYC } from '@/config/app'
import { cn } from '@/lib/utils'

const SAMPLE_NIK = '1234567890125678'
const CHECKS = ['Membaca data KTP (OCR)', 'Mencocokkan wajah selfie dengan foto KTP', 'Memeriksa dokumen pendukung', 'Mengecek data ke Dukcapil (simulasi)']

export default function Kyc() {
  const { me, act } = useStore()
  const nav = useNavigate()
  const isOwner = me?.role === 'pemilik'
  const [ktp, setKtp] = useState<string>()
  const [selfie, setSelfie] = useState<string>()
  const [extra, setExtra] = useState<string>()
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [phase, setPhase] = useState<'form' | 'checking' | 'done'>('form')
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (me?.kycDone && phase === 'form') nav('/masuk/pin', { replace: true })
  }, [me, nav, phase])

  useEffect(() => {
    if (phase !== 'checking') return
    if (progress >= CHECKS.length) {
      const t = setTimeout(() => {
        act((s) => saveKyc(s, me!.id, { ktp, selfie, ...(isOwner ? { ownership: extra } : { ktm: extra }) }, SAMPLE_NIK))
        setPhase('done')
      }, 400)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setProgress((p) => p + 1), 700)
    return () => clearTimeout(t)
  }, [phase, progress, act, me, ktp, selfie, extra, isOwner])

  const submit = () => {
    const er: Record<string, string> = {}
    if (!ktp) er.ktp = 'Foto KTP wajib diunggah.'
    if (!selfie) er.selfie = 'Selfie wajib diunggah.'
    if (!extra) er.extra = isOwner ? 'Bukti kepemilikan/pengelolaan wajib diunggah.' : 'Foto KTM wajib diunggah.'
    setErrors(er)
    if (Object.keys(er).length) return
    setProgress(0)
    setPhase('checking')
  }

  if (phase !== 'form') {
    return (
      <OnboardingLayout step={3} title={phase === 'done' ? 'Identitas terverifikasi' : 'Memverifikasi identitas'}>
        <Card>
          <CardBody className="space-y-5">
            {phase === 'checking' ? (
              <div className="flex items-center gap-3 rounded-xl bg-fjord-light/60 p-4 text-sm font-semibold text-fjord" role="status">
                <Loader2 className="h-5 w-5 animate-spin" /> Memverifikasi lewat mitra e-KYC (simulasi)...
              </div>
            ) : (
              <div className="flex items-center gap-3 rounded-xl bg-success-bg p-4 text-success" role="status">
                <BadgeCheck className="h-7 w-7 animate-pop" />
                <div>
                  <p className="font-bold">Terverifikasi</p>
                  <p className="text-sm text-body">Diverifikasi oleh {PARTNER_EKYC}</p>
                </div>
              </div>
            )}
            <ul className="space-y-2.5">
              {CHECKS.map((c, i) => (
                <li key={c} className={cn('flex items-center gap-3 text-sm', i < progress ? 'text-ink' : 'text-muted')}>
                  {i < progress ? <Check className="h-4 w-4 text-success" /> : i === progress && phase === 'checking' ? <Loader2 className="h-4 w-4 animate-spin text-fjord" /> : <span className="h-4 w-4 rounded-full border border-line" />}
                  {c}
                </li>
              ))}
            </ul>
            {phase === 'done' && (
              <>
                <DL
                  rows={[
                    ['Nama', me?.name],
                    ['NIK', <span className="tabular-nums">{maskNik(SAMPLE_NIK)}</span>],
                    ['Dokumen', isOwner ? 'KTP, selfie, bukti kepemilikan kos' : 'KTP, selfie, KTM'],
                    ['Status', <span className="text-success">Terverifikasi</span>],
                  ]}
                />
                <Button size="lg" className="w-full" onClick={() => nav('/masuk/pin')}>
                  Lanjut buat PIN
                </Button>
              </>
            )}
          </CardBody>
        </Card>
      </OnboardingLayout>
    )
  }

  return (
    <OnboardingLayout step={3} wide title="Verifikasi identitas (e-KYC)" description={isOwner ? 'Unggah KTP, selfie, dan bukti kepemilikan atau pengelolaan kos.' : 'Unggah KTP, selfie, dan KTM untuk membuktikan kamu mahasiswa aktif.'}>
      <Alert tone="danger" title="Jangan unggah KTP asli" className="mb-6">
        Ini prototype. Pakai tombol “Gunakan KTP contoh” yang bertanda CONTOH, atau gambar lain yang bukan dokumen asli.
      </Alert>
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          <p className="text-sm font-semibold">1. Foto KTP <span className="text-danger">*</span></p>
          <PhotoPicker label="KTP" value={ktp} onChange={(v) => { setKtp(v); setErrors({ ...errors, ktp: '' }) }} sample={() => sampleKtp(me?.name)} sampleLabel="Gunakan KTP contoh" error={errors.ktp || undefined} />
        </div>
        <div className="space-y-2">
          <p className="text-sm font-semibold">2. Selfie <span className="text-danger">*</span></p>
          <PhotoPicker label="selfie" value={selfie} onChange={(v) => { setSelfie(v); setErrors({ ...errors, selfie: '' }) }} sample={sampleSelfie} sampleLabel="Gunakan selfie contoh" error={errors.selfie || undefined} />
          <p className="text-xs text-muted">Pastikan wajah terlihat jelas, tanpa masker dan kacamata hitam.</p>
        </div>
        <div className="space-y-2 sm:col-span-2 sm:max-w-[calc(50%-12px)]">
          <p className="text-sm font-semibold">3. {isOwner ? 'Bukti kepemilikan/pengelolaan kos' : 'KTM (Kartu Tanda Mahasiswa)'} <span className="text-danger">*</span></p>
          <PhotoPicker
            label={isOwner ? 'bukti kepemilikan' : 'KTM'}
            value={extra}
            onChange={(v) => { setExtra(v); setErrors({ ...errors, extra: '' }) }}
            sample={() => sampleDoc(isOwner ? 'BUKTI KEPEMILIKAN KOS' : 'KARTU TANDA MAHASISWA')}
            sampleLabel={isOwner ? 'Gunakan dokumen contoh' : 'Gunakan KTM contoh'}
            error={errors.extra || undefined}
          />
          {isOwner && <p className="text-xs text-muted">Contoh: sertifikat, PBB, atau surat kuasa pengelolaan.</p>}
        </div>
      </div>
      <p className="mt-6 flex items-start gap-2 text-xs text-muted">
        <ShieldAlert className="h-4 w-4 shrink-0" /> Dokumen hanya dikirim ke {PARTNER_EKYC} untuk verifikasi, sesuai persetujuan yang kamu berikan.
      </p>
      <div className="mt-6 flex justify-end">
        <Button size="lg" onClick={submit}>
          Verifikasi sekarang
        </Button>
      </div>
    </OnboardingLayout>
  )
}

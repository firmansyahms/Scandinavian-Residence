import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BadgeCheck, Download, Sparkles, KeyRound, LogIn, ShieldCheck, Trash2, UserRound } from 'lucide-react'
import { Alert, Badge, Button, Card, CardBody, CardHeader, CodeInput, DL, Dialog, PageHeader } from '@/components/ui'
import { useToast } from '@/components/common'
import { useStore } from '@/store/store'
import { requestData, savePin, setConsent } from '@/store/actions'
import { ROLE_LABEL } from '@/store/types'
import { maskNik, maskPhone, tanggal, tanggalWaktu } from '@/lib/format'
import { PARTNER_EKYC } from '@/config/app'
import { describeAnswers, questionsFor } from '@/config/profiling'
import { pinError, pinWeakness, WeakPinWarning } from '../onboarding/CreatePin'

export default function Profile() {
  const { me, state, act } = useStore()
  const toast = useToast()
  const u = me!
  const prefs = describeAnswers(u.role, u.preferences?.answers ?? {})
  const [pinOpen, setPinOpen] = useState(false)
  const [withdraw, setWithdraw] = useState<string | null>(null)
  const [delOpen, setDelOpen] = useState(false)

  const download = () => {
    act((s) => requestData(s, u.id, 'unduh'))
    const data = {
      catatan: 'Ekspor data pribadi (simulasi prototype). Foto tidak disertakan.',
      dibuat: new Date().toISOString(),
      profil: { nama: u.name, email: u.email, hp: u.phone, peran: ROLE_LABEL[u.role], nik: maskNik(u.nik) },
      persetujuan: u.consents.map((c) => ({ persetujuan: c.label, status: c.granted ? 'Diberikan' : 'Tidak/ditarik', waktu: c.withdrawnAt ?? c.at })),
      sewa: state.rentals.filter((r) => r.studentId === u.id || r.ownerId === u.id).map((r) => ({ kode: r.code, kos: r.propertyName, kamar: r.roomName, status: r.status })),
      transaksi: state.transactions.filter((t) => t.studentId === u.id || t.ownerId === u.id).map((t) => ({ kuitansi: t.receiptNo, jenis: t.type, nominal: t.amount, tanggal: t.date })),
      riwayatLogin: u.loginHistory,
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `data-saya-scandinavian-residence.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    toast('File data kamu sudah diunduh.')
  }

  const wc = u.consents.find((c) => c.id === withdraw)
  const requiredWithdrawn = u.consents.some((c) => c.required && !c.granted)

  return (
    <div>
      <PageHeader title="Profil & Privasi" description="Kelola data pribadi, keamanan akun, dan persetujuan data." />
      {requiredWithdrawn && (
        <Alert tone="warning" className="mb-6" title="Ada persetujuan wajib yang ditarik">
          Dalam layanan nyata, transaksi baru tidak bisa dilakukan sampai persetujuan wajib diberikan lagi. Sewa yang sedang berjalan tetap diselesaikan sesuai aturan.
        </Alert>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader icon={<UserRound className="h-5 w-5" />} title="Data profil" />
          <CardBody>
            <DL
              rows={[
                ['Nama', u.name],
                ['Peran', ROLE_LABEL[u.role]],
                ['Email', u.email],
                ['Nomor HP', maskPhone(u.phone)],
                ['NIK', <span className="tabular-nums">{maskNik(u.nik)}</span>],
                ...(u.campus ? ([['Kampus', u.campus]] as [string, string][]) : []),
                ['Verifikasi identitas', <Badge tone="success"><BadgeCheck className="h-3.5 w-3.5" /> Terverifikasi</Badge>],
                ['Diverifikasi oleh', `${PARTNER_EKYC}, ${tanggal(u.kyc.verifiedAt)}`],
              ]}
            />
          </CardBody>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader icon={<KeyRound className="h-5 w-5" />} title="Keamanan" />
            <CardBody className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">PIN transaksi</p>
                  <p className="text-xs text-muted">6 digit, dipakai untuk setiap pembayaran.</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => setPinOpen(true)}>Ubah PIN</Button>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
                <div>
                  <p className="text-sm font-semibold">Login dengan OTP</p>
                  <p className="text-xs text-muted">Kode dikirim ke {maskPhone(u.phone)}.</p>
                </div>
                <Badge tone="success">Aktif</Badge>
              </div>
            </CardBody>
          </Card>
          {questionsFor(u.role).length > 0 && (
            <Card>
              <CardHeader
                icon={<Sparkles className="h-5 w-5" />}
                title={u.role === 'mahasiswa' ? 'Preferensi kos' : 'Profil kos & penyewa'}
                description="Dipakai untuk rekomendasi. Opsional, bisa diubah kapan saja."
              />
              <CardBody className="space-y-3">
                {prefs.length > 0 ? (
                  <dl className="divide-y divide-line text-sm">
                    {prefs.map((p) => (
                      <div key={p.question} className="flex flex-col gap-0.5 py-2 sm:flex-row sm:justify-between sm:gap-4">
                        <dt className="text-muted">{p.question}</dt>
                        <dd className="font-medium text-ink sm:text-right">{p.answer}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="text-sm text-muted">{u.preferences?.skipped ? 'Kamu melewati pertanyaan ini saat mendaftar.' : 'Belum diisi.'}</p>
                )}
                <Link to="/masuk/preferensi?ubah=1" className="inline-flex text-sm font-semibold text-fjord hover:underline">
                  {prefs.length > 0 ? 'Ubah preferensi' : 'Isi sekarang (1 menit)'}
                </Link>
              </CardBody>
            </Card>
          )}
          <Card>
            <CardHeader icon={<Download className="h-5 w-5" />} title="Hak atas data" description="Sesuai UU No. 27/2022 tentang Pelindungan Data Pribadi." />
            <CardBody className="space-y-3">
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button variant="outline" onClick={download}><Download className="h-4 w-4" /> Unduh data saya</Button>
                <Button variant="outline" className="text-danger" onClick={() => setDelOpen(true)}><Trash2 className="h-4 w-4" /> Minta hapus data</Button>
              </div>
              {u.dataRequests.length > 0 && (
                <ul className="divide-y divide-line text-sm">
                  {u.dataRequests.map((d, i) => (
                    <li key={i} className="flex justify-between gap-3 py-2">
                      <span>{d.type === 'unduh' ? 'Unduh data' : 'Hapus data'} · <span className="text-muted">{tanggalWaktu(d.at)}</span></span>
                      <span className="text-right text-xs text-muted">{d.status}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>
        </div>

        <Card className="lg:col-span-2">
          <CardHeader icon={<ShieldCheck className="h-5 w-5" />} title="Persetujuan data" description={<>Kamu bisa menarik persetujuan kapan saja. Baca <Link to="/kebijakan-privasi" className="font-semibold text-fjord underline">Kebijakan Privasi</Link>.</>} />
          <CardBody>
            <ul className="divide-y divide-line">
              {u.consents.map((c) => (
                <li key={c.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{c.label}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted">
                      <Badge tone={c.required ? 'danger' : 'neutral'}>{c.required ? 'Wajib' : 'Opsional'}</Badge>
                      <Badge tone={c.granted ? 'success' : 'neutral'}>{c.granted ? 'Diberikan' : c.withdrawnAt ? 'Ditarik' : 'Tidak diberikan'}</Badge>
                      {c.granted ? `sejak ${tanggal(c.at)}` : c.withdrawnAt ? `ditarik ${tanggal(c.withdrawnAt)}` : ''}
                    </p>
                  </div>
                  {c.granted ? (
                    <Button size="sm" variant="outline" onClick={() => setWithdraw(c.id)}>Tarik persetujuan</Button>
                  ) : (
                    <Button size="sm" variant="secondary" onClick={() => { act((s) => setConsent(s, u.id, c.id, true)); toast('Persetujuan diberikan.') }}>Berikan persetujuan</Button>
                  )}
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader icon={<LogIn className="h-5 w-5" />} title="Riwayat aktivitas login" description="Tidak mengenali aktivitas? Segera ubah PIN dan buat pengaduan." />
          <CardBody>
            <ul className="divide-y divide-line text-sm">
              {u.loginHistory.slice(0, 8).map((l, i) => (
                <li key={i} className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row">
                  <span className="font-medium">{l.device}</span>
                  <span className="text-muted">{l.method} · {tanggalWaktu(l.at)}{i === 0 ? ' · sesi ini' : ''}</span>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      </div>

      <ChangePinDialog open={pinOpen} onClose={() => setPinOpen(false)} />

      <Dialog
        open={!!wc}
        onClose={() => setWithdraw(null)}
        title="Tarik persetujuan?"
        description={wc?.label}
        footer={
          <>
            <Button variant="outline" onClick={() => setWithdraw(null)}>Batal</Button>
            <Button variant="danger" onClick={() => { act((s) => setConsent(s, u.id, wc!.id, false)); toast('Persetujuan ditarik.'); setWithdraw(null) }}>Tarik persetujuan</Button>
          </>
        }
      >
        <p className="text-sm text-muted">
          {wc?.required
            ? 'Ini persetujuan wajib. Setelah ditarik, kamu tidak bisa membuat transaksi baru. Data yang wajib disimpan menurut aturan (misalnya catatan transaksi) tetap disimpan sampai masa simpan berakhir.'
            : 'Kami akan berhenti memakai datamu untuk tujuan ini. Kamu bisa memberikannya lagi kapan saja.'}
        </p>
      </Dialog>

      <Dialog
        open={delOpen}
        onClose={() => setDelOpen(false)}
        title="Minta hapus data?"
        footer={
          <>
            <Button variant="outline" onClick={() => setDelOpen(false)}>Batal</Button>
            <Button variant="danger" onClick={() => { act((s) => requestData(s, u.id, 'hapus')); toast('Permintaan hapus data diajukan (simulasi).'); setDelOpen(false) }}>Ajukan permintaan</Button>
          </>
        }
      >
        <p className="text-sm text-muted">Permintaan diproses maks. 3×24 jam (simulasi). Data sewa yang masih berjalan dan catatan transaksi yang wajib disimpan tidak langsung dihapus. Permintaan diteruskan ke Tim Perusahaan untuk disetujui atau ditolak (dengan alasan).</p>
      </Dialog>
    </div>
  )
}

function ChangePinDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { me, act } = useStore()
  const toast = useToast()
  const [old, setOld] = useState('')
  const [p1, setP1] = useState('')
  const [p2, setP2] = useState('')
  const [err, setErr] = useState<string>()
  const close = () => {
    setOld(''); setP1(''); setP2(''); setErr(undefined)
    onClose()
  }
  const submit = () => {
    if (old !== me!.pin) return setErr('PIN lama salah.')
    const p = pinError(p1)
    if (p) return setErr(p)
    if (p1 === old) return setErr('PIN baru harus berbeda dari PIN lama.')
    if (p1 !== p2) return setErr('Konfirmasi PIN baru tidak sama.')
    act((s) => savePin(s, me!.id, p1))
    toast('PIN berhasil diubah.')
    close()
  }
  return (
    <Dialog open={open} onClose={close} title="Ubah PIN transaksi" footer={<><Button variant="outline" onClick={close}>Batal</Button><Button onClick={submit}>{pinWeakness(p1) ? 'Tetap simpan PIN ini' : 'Simpan PIN'}</Button></>}>
      <div className="space-y-5">
        <div className="space-y-2">
          <p className="text-center text-sm font-semibold">PIN lama</p>
          <CodeInput label="PIN lama" value={old} onChange={(v) => { setOld(v); setErr(undefined) }} mask autoFocus />
        </div>
        <div className="space-y-2">
          <p className="text-center text-sm font-semibold">PIN baru</p>
          <CodeInput label="PIN baru" value={p1} onChange={(v) => { setP1(v); setErr(undefined) }} mask />
        </div>
        <div className="space-y-2">
          <p className="text-center text-sm font-semibold">Konfirmasi PIN baru</p>
          <CodeInput label="Konfirmasi PIN baru" value={p2} onChange={(v) => { setP2(v); setErr(undefined) }} mask />
        </div>
        {err && <p className="text-center text-sm font-medium text-danger" role="alert">{err}</p>}
        {/* PIN lemah: hanya peringatan, tetap boleh disimpan */}
        {!err && pinWeakness(p1) && <WeakPinWarning reason={pinWeakness(p1)!} />}
        <p className="text-center text-xs text-muted">PIN demo awal: 123456. Hindari angka berurutan atau sama semua.</p>
      </div>
    </Dialog>
  )
}

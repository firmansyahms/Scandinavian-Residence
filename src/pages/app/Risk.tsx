import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, Bot, CheckCircle2, CreditCard, Fingerprint, Landmark, RotateCcw, Scale, Server, ShieldAlert, ShieldCheck, UserX } from 'lucide-react'
import { Alert, Badge, Button, Card, CardBody, CardHeader, Dialog, EmptyState, Field, PageHeader, Textarea } from '@/components/ui'
import { useToast } from '@/components/common'
import { useStore } from '@/store/store'
import { isReadyAccount, reopenRiskAlert, reviewRiskAlert } from '@/store/actions'
import { billStatus, isActiveRental } from '@/store/derive'
import { AML_THRESHOLD, BURST_LIMIT, RISK_LABEL, alertStatus, riskAlerts, type RiskAlert, type RiskCategory, type RiskSeverity } from '@/config/risk'
import { SLA } from '@/config/app'
import { rupiah, tanggalWaktu } from '@/lib/format'
import { cn } from '@/lib/utils'

const SEV: Record<RiskSeverity, { label: string; tone: 'danger' | 'warning' | 'neutral' }> = {
  tinggi: { label: 'Tinggi', tone: 'danger' },
  sedang: { label: 'Sedang', tone: 'warning' },
  rendah: { label: 'Rendah', tone: 'neutral' },
}
const STATUS_LABEL = { aman: 'Aman (bukan masalah)', dilaporkan: 'Dilaporkan ke PPATK (LTKM, simulasi)', ditindaklanjuti: 'Ditindaklanjuti' } as const

type Action = 'aman' | 'dilaporkan' | 'ditindaklanjuti'

/** Tim Perusahaan: Risiko & Kepatuhan (APU-PPT, fraud, kredit, operasional, siber). Semua simulasi. */
export default function RiskPage() {
  const { me, state, act } = useStore()
  const toast = useToast()
  const [tab, setTab] = useState<'terbuka' | 'selesai'>('terbuka')
  const [cat, setCat] = useState<'semua' | RiskCategory>('semua')
  const [dlg, setDlg] = useState<{ alert: RiskAlert; action: Action } | null>(null)
  const [note, setNote] = useState('')
  const [err, setErr] = useState<string>()

  if (me?.role !== 'perusahaan') return <Alert tone="warning" title="Khusus Tim Perusahaan">Ganti peran ke Tim Perusahaan lewat akun demo.</Alert>

  const alerts = riskAlerts(state)
  const open = alerts.filter((a) => alertStatus(state, a.id) === 'terbuka')
  const done = alerts.filter((a) => alertStatus(state, a.id) !== 'terbuka')
  const list = (tab === 'terbuka' ? open : done).filter((a) => cat === 'semua' || a.category === cat)
  const openIn = (c: RiskCategory) => open.filter((a) => a.category === c)

  // Indikator untuk register risiko
  const users = state.users.filter((u) => u.role !== 'perusahaan' && !u.deletedAt)
  const kycRate = users.length ? Math.round((users.filter(isReadyAccount).length / users.length) * 100) : 0
  const activeRentals = state.rentals.filter(isActiveRental)
  const bills = state.rentals.flatMap((r) => r.bills)
  const lateBills = bills.filter((b) => billStatus(b) === 'terlambat').length
  const dueBills = bills.filter((b) => billStatus(b) !== 'mendatang').length
  const fiktif = state.rentals.filter((r) => r.status === 'dibatalkan_dana_kembali').length
  const openComplaints = state.complaints.filter((c) => c.status !== 'selesai').length
  const reported = done.filter((a) => state.riskReviews?.[a.id]?.status === 'dilaporkan').length
  const level = (n: number, high = 3) => (n >= high ? 'tinggi' : n >= 1 ? 'sedang' : 'rendah') as RiskSeverity

  const register: { cat: RiskCategory; icon: typeof CreditCard; level: RiskSeverity; indicator: string; mitigations: string[] }[] = [
    {
      cat: 'kredit',
      icon: CreditCard,
      level: level(openIn('kredit').length, 2),
      indicator: `${lateBills} dari ${dueBills} tagihan jatuh tempo terlambat`,
      mitigations: ['Sewa pertama & deposit dibayar di muka ke escrow', 'Tidak ada pinjaman/paylater: perusahaan tidak menanggung gagal bayar', 'Pengingat H-3, H+1, H+7 (penagihan beretika)'],
    },
    {
      cat: 'fraud',
      icon: UserX,
      level: level(openIn('fraud').length),
      indicator: `${openIn('fraud').length} peringatan terbuka · ${fiktif} laporan kamar fiktif`,
      mitigations: ['e-KYC pemilik & mahasiswa sebelum transaksi', 'Verifikasi kos (dokumen + kunjungan) sebelum tayang', 'Dana baru diteruskan setelah check-in dikonfirmasi', 'Satu voucher sekali pakai per akun'],
    },
    {
      cat: 'operasional',
      icon: Bot,
      level: level(openIn('operasional').length, 2),
      indicator: `${openComplaints} pengaduan terbuka · target selesai ${SLA.complaintResolveDays} hari`,
      mitigations: ['SLA pengaduan & eskalasi tertulis', 'Log aktivitas tidak bisa diubah', 'Rekonsiliasi harian dengan PJP mitra', 'Rencana kelangsungan usaha (BCP)'],
    },
    {
      cat: 'siber',
      icon: Server,
      level: 'rendah',
      indicator: `${kycRate}% akun memakai OTP + PIN · PIN terkunci setelah 3x salah`,
      mitigations: ['OTP saat masuk + PIN tiap pembayaran', 'Enkripsi data saat dikirim (TLS) & disimpan', 'Hak akses berbasis peran', 'Uji penetrasi berkala & pemantauan log'],
    },
  ]

  const confirm = () => {
    if (!dlg) return
    if (dlg.action !== 'aman' && note.trim().length < 10) return setErr('Tulis catatan tindak lanjut (min. 10 huruf).')
    act((s) => reviewRiskAlert(s, me.id, dlg.alert.id, dlg.action, note))
    toast(dlg.action === 'dilaporkan' ? 'Laporan transaksi mencurigakan dicatat (simulasi).' : dlg.action === 'aman' ? 'Peringatan ditandai aman.' : 'Peringatan ditindaklanjuti.')
    setDlg(null)
    setNote('')
    setErr(undefined)
  }

  return (
    <div>
      <PageHeader title="Risiko & Kepatuhan" description="Pemantauan APU-PPT, fraud, kredit, operasional, dan siber. Semua data dan laporan adalah simulasi." />

      {/* ---------- Register risiko ---------- */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {register.map((r) => (
          <Card key={r.cat} className="flex flex-col">
            <CardBody className="flex flex-1 flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-semibold text-ink">
                  <r.icon className="h-5 w-5 text-fjord" aria-hidden /> Risiko {RISK_LABEL[r.cat].toLowerCase()}
                </span>
                <Badge tone={SEV[r.level].tone}>{SEV[r.level].label}</Badge>
              </div>
              <p className="text-sm text-body">{r.indicator}</p>
              <ul className="mt-1 space-y-1 text-xs text-muted">
                {r.mitigations.map((m) => (
                  <li key={m} className="flex gap-1.5">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" aria-hidden /> {m}
                  </li>
                ))}
              </ul>
            </CardBody>
          </Card>
        ))}
      </div>

      {/* ---------- APU-PPT ---------- */}
      <Card className="mt-6">
        <CardHeader icon={<Landmark className="h-5 w-5" />} title="Program APU-PPT" description="Anti Pencucian Uang dan Pencegahan Pendanaan Terorisme (simulasi)." />
        <CardBody className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Fingerprint, t: 'Uji tuntas (CDD)', v: `${kycRate}% akun lolos e-KYC`, d: 'Identitas diverifikasi lewat mitra e-KYC sebelum transaksi pertama.' },
            { icon: ShieldAlert, t: 'Uji tuntas lanjutan (EDD)', v: `Ambang ${rupiah(AML_THRESHOLD)}`, d: `Pembayaran di atas ambang, pembayar pihak ketiga, atau ${BURST_LIMIT}+ pengajuan/24 jam ditinjau manual.` },
            { icon: Scale, t: 'Screening daftar pantau', v: 'DTTOT & DPPSPM', d: 'Nama pendaftar dicocokkan dengan daftar terduga teroris & pendanaan proliferasi senjata pemusnah massal.' },
            { icon: ShieldCheck, t: 'Pelaporan', v: `${reported} LTKM dicatat`, d: 'Transaksi mencurigakan dilaporkan ke PPATK; dokumen disimpan minimal 5 tahun.' },
          ].map((x) => (
            <div key={x.t} className="rounded-xl border border-line p-3.5">
              <p className="flex items-center gap-1.5 font-semibold text-ink">
                <x.icon className="h-4 w-4 text-fjord" aria-hidden /> {x.t}
              </p>
              <p className="mt-1 font-bold text-fjord">{x.v}</p>
              <p className="mt-1 text-xs text-muted">{x.d}</p>
            </div>
          ))}
        </CardBody>
      </Card>

      {/* ---------- Peringatan ---------- */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-ink">Peringatan</h2>
        <div className="flex flex-wrap gap-2">
          <div className="flex rounded-xl border border-line bg-card p-1" role="tablist">
            {(['terbuka', 'selesai'] as const).map((t) => (
              <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cn('rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-colors', tab === t ? 'bg-fjord text-onaccent' : 'text-muted hover:text-ink')}>
                {t === 'terbuka' ? `Perlu ditinjau (${open.length})` : `Sudah ditinjau (${done.length})`}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['semua', 'apu', 'fraud', 'kredit', 'operasional'] as const).map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={cat === c}
                onClick={() => setCat(c)}
                className={cn('h-9 rounded-full border px-3 text-sm font-medium transition-colors', cat === c ? 'border-fjord bg-fjord-light text-fjord' : 'border-line bg-card text-muted hover:text-ink')}
              >
                {c === 'semua' ? 'Semua' : RISK_LABEL[c]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {list.length === 0 ? (
        <div className="mt-4">
          <EmptyState icon={<ShieldCheck className="h-6 w-6" />} title={tab === 'terbuka' ? 'Tidak ada peringatan yang perlu ditinjau' : 'Belum ada yang ditinjau'} description="Peringatan muncul otomatis dari transaksi, pengaduan, dan akun." />
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {list.map((a, i) => {
            const review = state.riskReviews?.[a.id]
            return (
              <li key={a.id} className="animate-fade-up" style={{ animationDelay: `${Math.min(i, 6) * 50}ms` }}>
                <Card className={cn('border-l-4', a.severity === 'tinggi' ? 'border-l-danger' : a.severity === 'sedang' ? 'border-l-warning' : 'border-l-line')}>
                  <CardBody className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={SEV[a.severity].tone}>{SEV[a.severity].label}</Badge>
                        <span className="text-xs font-semibold uppercase tracking-wide text-muted">{RISK_LABEL[a.category]}</span>
                        <span className="text-xs text-muted">· {a.source === 'contoh' ? 'contoh kasus' : 'otomatis'} · {tanggalWaktu(a.at)}</span>
                      </div>
                      <p className="mt-1.5 font-semibold text-ink">{a.title}</p>
                      <p className="text-sm text-muted">{a.detail}</p>
                      <p className="mt-1 text-xs text-body">{a.subject}</p>
                      {review && (
                        <p className="mt-1.5 text-xs font-medium text-success">
                          {STATUS_LABEL[review.status]} · {tanggalWaktu(review.at)}
                          {review.note && ` · “${review.note}”`}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      {a.link && (
                        <Link to={a.link} className="inline-flex h-9 items-center rounded-lg px-3 text-sm font-semibold text-fjord hover:bg-fjord-light/50">
                          Lihat
                        </Link>
                      )}
                      {review ? (
                        <Button size="sm" variant="ghost" onClick={() => act((s) => reopenRiskAlert(s, me.id, a.id))}>
                          <RotateCcw className="h-3.5 w-3.5" /> Buka lagi
                        </Button>
                      ) : (
                        <>
                          <Button size="sm" variant="outline" onClick={() => setDlg({ alert: a, action: 'aman' })}>
                            Tandai aman
                          </Button>
                          <Button size="sm" variant={a.category === 'apu' ? 'danger' : 'primary'} onClick={() => setDlg({ alert: a, action: a.category === 'apu' ? 'dilaporkan' : 'ditindaklanjuti' })}>
                            {a.category === 'apu' ? <><AlertTriangle className="h-3.5 w-3.5" /> Laporkan ke PPATK</> : 'Tindak lanjuti'}
                          </Button>
                        </>
                      )}
                    </div>
                  </CardBody>
                </Card>
              </li>
            )
          })}
        </ul>
      )}

      <p className="mt-6 text-xs text-muted">
        {activeRentals.length} sewa berjalan dipantau. Peringatan “contoh kasus” memakai data fiktif untuk mendemokan alur peninjauan; tidak ada laporan yang benar-benar dikirim.
      </p>

      <Dialog
        open={!!dlg}
        onClose={() => {
          setDlg(null)
          setNote('')
          setErr(undefined)
        }}
        title={dlg?.action === 'dilaporkan' ? 'Laporkan transaksi mencurigakan?' : dlg?.action === 'aman' ? 'Tandai peringatan ini aman?' : 'Tindak lanjuti peringatan?'}
        description={dlg?.alert.title}
        footer={
          <>
            <Button variant="outline" onClick={() => setDlg(null)}>Batal</Button>
            <Button variant={dlg?.action === 'dilaporkan' ? 'danger' : 'primary'} onClick={confirm}>
              {dlg?.action === 'dilaporkan' ? 'Kirim LTKM (simulasi)' : dlg?.action === 'aman' ? 'Tandai aman' : 'Simpan tindak lanjut'}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          {dlg?.action === 'dilaporkan' && (
            <Alert tone="warning">Laporan Transaksi Keuangan Mencurigakan (LTKM) ke PPATK bersifat rahasia: pengguna tidak diberi tahu (larangan tipping-off).</Alert>
          )}
          <Field
            label={dlg?.action === 'aman' ? 'Catatan (opsional)' : 'Catatan tindak lanjut'}
            htmlFor="risk-note"
            error={err}
            required={dlg?.action !== 'aman'}
          >
            <Textarea
              id="risk-note"
              value={note}
              invalid={!!err}
              onChange={(e) => {
                setNote(e.target.value)
                setErr(undefined)
              }}
              placeholder={dlg?.action === 'aman' ? 'Contoh: Nama berbeda tanggal lahir, bukan orang yang sama.' : 'Contoh: Akun dibekukan sementara, minta e-KYC ulang & bukti sumber dana.'}
            />
          </Field>
        </div>
      </Dialog>
    </div>
  )
}

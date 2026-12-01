import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, BedDouble, CalendarCheck, CalendarDays, Check, ClipboardCheck, Clock, House, Tag, UserRound, FileText, Gavel, Hourglass, MessageSquareWarning, Pencil, ReceiptText, Scale, ShieldCheck, TriangleAlert, Undo2 } from 'lucide-react'
import { Alert, Badge, Button, ButtonLink, Card, CardBody, CardHeader, DL, Dialog, Field, Money, Textarea } from '@/components/ui'
import { Photo, useToast } from '@/components/common'
import { ActivityLog, ConditionCompare, FundPosition, RentalStatusBadge, RentalTimeline } from '@/components/escrow'
import { useStore } from '@/store/store'
import { acceptClaim, approveRental, confirmCheckin, objectClaim, ownerNoClaim, requestChange } from '@/store/actions'
import { BILL_META, billStatus, endDate } from '@/store/derive'
import { bulanTahun, rupiah, tanggal, tanggalWaktu, daysBetween } from '@/lib/format'
import { FEES, initialPaymentBreakdown, ownerNet } from '@/config/fees'
import { PARTNER_PJP, SLA } from '@/config/app'
import type { Rental } from '@/store/types'
import { cn } from '@/lib/utils'
import NotFound from '../NotFound'
import { useRentalParam } from './helpers'

export default function RentalDetail() {
  const { rental: r, me, state } = useRentalParam()
  if (!r) return <NotFound inApp />
  const student = state.users.find((u) => u.id === r.studentId)
  const owner = state.users.find((u) => u.id === r.ownerId)
  const role = me.role

  return (
    <div>
      <Link to="/app/sewa" className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-fjord">
        <ArrowLeft className="h-4 w-4" /> Sewa Saya
      </Link>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        <Photo src={r.photo} alt={`Foto ${r.roomName}`} className="h-20 w-28 shrink-0 rounded-xl border border-line" />
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted">No. perjanjian {r.code}</p>
          <h1 className="text-2xl font-bold">
            {r.propertyName} · {r.roomName}
          </h1>
          <p className="text-sm text-muted">{r.address}</p>
        </div>
        <RentalStatusBadge status={r.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-6">
          <ActionPanel r={r} />

          <Card>
            <CardHeader icon={<FileText className="h-5 w-5" />} title="Ringkasan perjanjian" description={`No. ${r.code}`} />
            <CardBody className="space-y-6">
              <AgreementSummary r={r} studentName={student?.name} ownerName={r.invitedOwner?.name ?? owner?.name} />
              {r.invitedOwner && (
                <Alert tone="neutral">
                  Pemilik diundang dari luar aplikasi: {r.invitedOwner.name} ({r.invitedOwner.phone}). Dalam demo, undangan diterima oleh akun Ibu Sari.
                </Alert>
              )}
            </CardBody>
          </Card>

          {r.checkin && (
            <Card>
              <CardHeader
                icon={<ClipboardCheck className="h-5 w-5" />}
                title={r.checkout ? 'Kondisi kamar: saat masuk vs saat keluar' : 'Kondisi kamar saat masuk'}
                description={r.checkin.confirmedAt ? `Check-in dikonfirmasi pemilik ${tanggalWaktu(r.checkin.confirmedAt)}` : 'Menunggu konfirmasi pemilik'}
              />
              <CardBody className="space-y-3">
                <ConditionCompare rental={r} highlight={r.claim?.items} />
                {(r.checkin.note || r.checkout?.note) && (
                  <div className="grid gap-3 text-sm sm:grid-cols-2">
                    {r.checkin.note && <p className="rounded-xl bg-bg p-3"><span className="font-semibold">Catatan masuk:</span> {r.checkin.note}</p>}
                    {r.checkout?.note && <p className="rounded-xl bg-bg p-3"><span className="font-semibold">Catatan keluar:</span> {r.checkout.note}</p>}
                  </div>
                )}
              </CardBody>
            </Card>
          )}

          {r.claim && <ClaimCard r={r} />}

          {['sewa_aktif', 'checkout_diajukan', 'klaim_diajukan', 'keberatan', 'selesai'].includes(r.status) && (
            <Card>
              <CardHeader icon={<ReceiptText className="h-5 w-5" />} title="Tagihan sewa" action={<ButtonLink to="/app/pembayaran" size="sm" variant="outline">Semua tagihan</ButtonLink>} />
              <CardBody>
                <ul className="divide-y divide-line text-sm">
                  {r.bills.map((b, i) => {
                    const st = billStatus(b)
                    return (
                      <li key={b.id} className="flex items-center justify-between gap-3 py-2.5">
                        <span>
                          Bulan ke-{i + 1} · {bulanTahun(b.month)}
                        </span>
                        <span className="flex items-center gap-3">
                          <Money value={b.amount} />
                          <Badge tone={BILL_META[st].tone}>{BILL_META[st].label}</Badge>
                        </span>
                      </li>
                    )
                  })}
                </ul>
              </CardBody>
            </Card>
          )}

          <Card>
            <CardHeader title="Log aktivitas" />
            <CardBody>
              <ActivityLog log={r.log} />
            </CardBody>
          </Card>
        </div>

        <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <Card>
            <CardHeader icon={<ShieldCheck className="h-5 w-5" />} title="Posisi dana" />
            <CardBody>
              <FundPosition rental={r} compact />
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Status sewa" />
            <CardBody>
              <RentalTimeline rental={r} />
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <DL
                rows={[
                  ['Mahasiswa', student?.name],
                  ['Pemilik', r.invitedOwner?.name ?? owner?.name],
                  ...(role === 'pemilik' ? ([['Diterima per bulan', rupiah(ownerNet(r.rent))]] as [string, string][]) : []),
                ]}
              />
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  )
}

function ClaimCard({ r }: { r: Rental }) {
  const c = r.claim!
  return (
    <Card>
      <CardHeader icon={<Scale className="h-5 w-5" />} title="Klaim potongan deposit" description={`Diajukan pemilik ${tanggalWaktu(c.at)}`} />
      <CardBody className="space-y-4">
        <DL rows={[['Item', c.items.join(', ')], ['Nominal klaim', <Money value={c.amount} />], ['Deposit', <Money value={r.deposit} />]]} />
        <p className="rounded-xl bg-bg p-3 text-sm"><span className="font-semibold">Alasan pemilik:</span> {c.reason}</p>
        {c.photos.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {c.photos.map((p, i) => (
              <Photo key={i} src={p} alt={`Bukti klaim ${i + 1}`} className="h-24 w-36 rounded-lg border border-line" />
            ))}
          </div>
        )}
        {r.studentResponse && (
          <p className="rounded-xl bg-bg p-3 text-sm">
            <span className="font-semibold">Respons mahasiswa:</span> {r.studentResponse.decision === 'setuju' ? 'Menyetujui klaim.' : `Keberatan — “${r.studentResponse.reason}”`}
          </p>
        )}
        {r.mediation?.decidedAt && (
          <p className="rounded-xl border border-fjord/20 bg-fjord-light/50 p-3 text-sm">
            <span className="font-semibold">Keputusan mediasi ({r.mediation.mediator}):</span> potongan {rupiah(r.mediation.decidedAmount!)}. “{r.mediation.reason}”
          </p>
        )}
      </CardBody>
    </Card>
  )
}

function ActionPanel({ r }: { r: Rental }) {
  const { me, act } = useStore()
  const toast = useToast()
  const nav = useNavigate()
  const role = me!.role
  const [dlg, setDlg] = useState<null | 'change' | 'approve' | 'confirmCheckin' | 'noClaim' | 'accept' | 'object'>(null)
  const [text, setText] = useState('')
  const [err, setErr] = useState<string>()
  const close = () => {
    setDlg(null)
    setText('')
    setErr(undefined)
  }
  const base = `/app/sewa/${r.id}`
  const init = initialPaymentBreakdown(r.rent, r.deposit, r.discounts)

  let panel: React.ReactNode = null

  if (r.status === 'menunggu_persetujuan') {
    panel =
      role === 'pemilik' ? (
        <ActionCard tone="warning" title="Permintaan sewa menunggu persetujuanmu" body="Baca ringkasan perjanjian di bawah. Jika sesuai, setujui. Jika ada yang perlu diubah (harga, tanggal, aturan), minta perubahan.">
          <Button onClick={() => setDlg('approve')}><Check className="h-4 w-4" /> Setujui</Button>
          <Button variant="outline" onClick={() => setDlg('change')}><Pencil className="h-4 w-4" /> Minta Perubahan</Button>
        </ActionCard>
      ) : (
        <ActionCard tone="info" icon={<Hourglass className="h-5 w-5" />} title="Menunggu persetujuan pemilik" body="Kami sudah mengirim notifikasi ke pemilik. Belum ada uang yang kamu bayar. Tips demo: ganti peran ke Pemilik Kos untuk menyetujui." />
      )
  } else if (r.status === 'perlu_perubahan') {
    panel =
      role === 'mahasiswa' ? (
        <ActionCard tone="warning" title="Pemilik meminta perubahan" body={`“${r.changeRequest}”`}>
          <ButtonLink to={`${base}/ubah`}><Pencil className="h-4 w-4" /> Perbarui perjanjian</ButtonLink>
        </ActionCard>
      ) : (
        <ActionCard tone="info" icon={<Hourglass className="h-5 w-5" />} title="Menunggu mahasiswa memperbarui perjanjian" body={`Permintaanmu: “${r.changeRequest}”`} />
      )
  } else if (r.status === 'menunggu_pembayaran') {
    panel =
      role === 'mahasiswa' ? (
        <ActionCard tone="info" title="Perjanjian disetujui. Saatnya bayar ke escrow" body={`Total ${rupiah(init.total)} (sewa pertama + deposit + biaya perlindungan). Dana ditahan di rekening escrow, belum ke pemilik.`}>
          <ButtonLink to={`${base}/bayar`}>Lihat rincian & bayar</ButtonLink>
        </ActionCard>
      ) : (
        <ActionCard tone="info" icon={<Hourglass className="h-5 w-5" />} title="Menunggu pembayaran mahasiswa" body="Kamu akan dapat notifikasi saat dana masuk ke rekening escrow." />
      )
  } else if (r.status === 'dana_ditahan') {
    panel =
      role === 'mahasiswa' ? (
        <ActionCard tone="info" icon={<ShieldCheck className="h-5 w-5" />} title="Dana ditahan di escrow" body={`Saat tiba di kos (${tanggal(r.startDate)}), cek kamar dan isi checklist kondisi. Jika kamar fiktif atau tidak sesuai, laporkan dan dana dikembalikan.`}>
          <ButtonLink to={`${base}/checkin`}><ClipboardCheck className="h-4 w-4" /> Check-in & cek kamar</ButtonLink>
          <ButtonLink to={`${base}/checkin?lapor=1`} variant="outline"><TriangleAlert className="h-4 w-4" /> Laporkan kamar tidak sesuai</ButtonLink>
        </ActionCard>
      ) : (
        <ActionCard tone="info" icon={<ShieldCheck className="h-5 w-5" />} title="Dana sudah di escrow" body={`Sewa ${rupiah(r.rent)} diteruskan ke rekeningmu setelah mahasiswa check-in dan kamu mengonfirmasi checklist kondisi kamar.`} />
      )
  } else if (r.status === 'checkin_menunggu_pemilik') {
    panel =
      role === 'pemilik' ? (
        <ActionCard tone="warning" title="Konfirmasi checklist check-in" body="Periksa checklist dan foto dari penyewa di bawah. Setelah kamu konfirmasi, sewa bulan pertama diteruskan ke rekeningmu. Deposit tetap ditahan.">
          <Button onClick={() => setDlg('confirmCheckin')}><Check className="h-4 w-4" /> Konfirmasi checklist</Button>
        </ActionCard>
      ) : (
        <ActionCard tone="info" icon={<Hourglass className="h-5 w-5" />} title="Menunggu konfirmasi pemilik" body="Checklist sudah terkirim. Dana masih di escrow sampai pemilik mengonfirmasi. Tips demo: ganti peran ke Pemilik Kos.">
          <ButtonLink to={`${base}/checkin?lapor=1`} variant="outline"><TriangleAlert className="h-4 w-4" /> Laporkan kamar tidak sesuai</ButtonLink>
        </ActionCard>
      )
  } else if (r.status === 'sewa_aktif') {
    panel =
      role === 'mahasiswa' ? (
        <ActionCard tone="success" icon={<ShieldCheck className="h-5 w-5" />} title="Masa sewa aktif" body={`Sewa pertama sudah diteruskan ke pemilik. Deposit ${rupiah(r.deposit)} tetap aman di escrow sampai kamu pindah.`}>
          <ButtonLink to="/app/pembayaran">Bayar tagihan</ButtonLink>
          <ButtonLink to={`${base}/checkout`} variant="outline">Ajukan check-out</ButtonLink>
        </ActionCard>
      ) : (
        <ActionCard tone="success" icon={<ShieldCheck className="h-5 w-5" />} title="Masa sewa aktif" body={`Deposit ${rupiah(r.deposit)} ditahan di escrow sampai penyewa check-out.`} />
      )
  } else if (r.status === 'checkout_diajukan') {
    panel =
      role === 'pemilik' ? (
        <ActionCard tone="warning" title="Penyewa mengajukan check-out" body={`Tanggal keluar ${tanggal(r.checkout?.date)}. Bandingkan kondisi saat masuk dan keluar di bawah. Ajukan klaim jika ada kerusakan sesuai aturan, atau kembalikan deposit penuh.`}>
          <ButtonLink to={`${base}/klaim`}><Scale className="h-4 w-4" /> Ajukan klaim potongan</ButtonLink>
          <Button variant="outline" onClick={() => setDlg('noClaim')}><Undo2 className="h-4 w-4" /> Tidak ada potongan</Button>
        </ActionCard>
      ) : (
        <ActionCard tone="info" icon={<Hourglass className="h-5 w-5" />} title="Check-out diajukan" body="Menunggu pemilik meninjau kondisi kamar. Deposit masih di escrow. Tips demo: ganti peran ke Pemilik Kos." />
      )
  } else if (r.status === 'klaim_diajukan') {
    panel =
      role === 'mahasiswa' ? (
        <ActionCard tone="warning" title={`Pemilik mengajukan potongan ${rupiah(r.claim!.amount)}`} body="Lihat bukti dan alasan di bawah. Setujui jika sesuai, atau ajukan keberatan agar Tim Mediasi meninjau.">
          <Button onClick={() => setDlg('accept')}><Check className="h-4 w-4" /> Setujui</Button>
          <Button variant="outline" onClick={() => setDlg('object')}><MessageSquareWarning className="h-4 w-4" /> Ajukan Keberatan</Button>
        </ActionCard>
      ) : (
        <ActionCard tone="info" icon={<Hourglass className="h-5 w-5" />} title="Menunggu respons mahasiswa" body="Mahasiswa bisa menyetujui klaim atau mengajukan keberatan." />
      )
  } else if (r.status === 'keberatan') {
    const left = daysBetween(new Date(), r.mediation!.deadline)
    panel = (
      <ActionCard tone="danger" icon={<Gavel className="h-5 w-5" />} title="Kasus dalam mediasi" body={`Tim Mediasi meninjau bukti check-in vs check-out, perjanjian, dan argumen kedua pihak. Target keputusan: ${tanggal(r.mediation!.deadline)} (${Math.max(left, 0)} hari lagi, simulasi). Deposit tetap di escrow.`}>
        {role === 'mediasi' && <ButtonLink to={`/app/sengketa/${r.id}`}>Putuskan kasus</ButtonLink>}
      </ActionCard>
    )
  } else if (r.status === 'selesai' && r.refund) {
    panel = (
      <Card className="border-success/30">
        <CardHeader icon={<Check className="h-5 w-5" />} title="Sewa selesai · deposit dikembalikan" description={tanggalWaktu(r.refund.at)} />
        <CardBody>
          <DL
            rows={[
              ['Deposit awal', <Money value={r.refund.deposit} />],
              ['Potongan disetujui', <Money value={-r.refund.deduction} />],
              ['Dikembalikan ke mahasiswa', <Money value={r.refund.refunded} className="text-lg font-bold text-success" />],
              ['Status', <Badge tone="wood">Dikembalikan ke mahasiswa</Badge>],
            ]}
          />
          <ButtonLink to={`/app/kuitansi/${r.refund.txId}`} variant="outline" className="mt-4">
            <ReceiptText className="h-4 w-4" /> Lihat kuitansi
          </ButtonLink>
        </CardBody>
      </Card>
    )
  } else if (r.status === 'dibatalkan_dana_kembali') {
    panel = (
      <ActionCard tone="danger" icon={<Undo2 className="h-5 w-5" />} title="Dana dikembalikan ke mahasiswa" body={`Kamar dilaporkan tidak sesuai: “${r.cancelReason}”. Seluruh dana dikembalikan dari rekening escrow. Tidak ada dana yang diteruskan ke pemilik.`}>
        <ButtonLink to="/app/riwayat" variant="outline">Lihat riwayat</ButtonLink>
        <ButtonLink to="/app/pengaduan" variant="outline">Buat pengaduan</ButtonLink>
      </ActionCard>
    )
  }

  const finalRefund = r.claim ? r.deposit - r.claim.amount : r.deposit

  return (
    <>
      {panel}
      <Dialog
        open={dlg === 'approve'}
        onClose={close}
        title="Setujui perjanjian?"
        description="Mahasiswa akan diminta membayar ke rekening escrow."
        footer={<><Button variant="outline" onClick={close}>Batal</Button><Button onClick={() => { act((s) => approveRental(s, r.id, me!.id)); toast('Perjanjian disetujui.'); close() }}>Ya, setujui</Button></>}
      >
        <DL rows={[['Kamar', r.roomName], ['Mulai', tanggal(r.startDate)], ['Sewa/bulan', rupiah(r.rent)], ['Kamu terima/bulan', rupiah(ownerNet(r.rent))], ['Deposit', rupiah(r.deposit)]]} />
      </Dialog>
      <Dialog
        open={dlg === 'change'}
        onClose={close}
        title="Minta perubahan"
        description="Jelaskan apa yang perlu diubah."
        footer={
          <>
            <Button variant="outline" onClick={close}>Batal</Button>
            <Button
              onClick={() => {
                if (text.trim().length < 10) return setErr('Tulis minimal 10 huruf agar jelas.')
                act((s) => requestChange(s, r.id, me!.id, text.trim()))
                toast('Permintaan perubahan dikirim ke mahasiswa.')
                close()
              }}
            >
              Kirim
            </Button>
          </>
        }
      >
        <Field label="Perubahan yang diminta" htmlFor="chg" error={err} required>
          <Textarea id="chg" value={text} invalid={!!err} onChange={(e) => { setText(e.target.value); setErr(undefined) }} placeholder="Contoh: Deposit Rp1.000.000 saja, dan mulai tanggal 1." />
        </Field>
      </Dialog>
      <Dialog
        open={dlg === 'confirmCheckin'}
        onClose={close}
        title="Konfirmasi checklist check-in?"
        footer={<><Button variant="outline" onClick={close}>Batal</Button><Button onClick={() => { act((s) => confirmCheckin(s, r.id, me!.id)); toast('Check-in dikonfirmasi. Sewa pertama diteruskan ke rekeningmu.'); close() }}>Ya, konfirmasi</Button></>}
      >
        <p className="text-sm text-muted">Dengan konfirmasi ini kamu setuju kondisi kamar sesuai checklist penyewa. Checklist ini jadi acuan saat check-out.</p>
        <DL className="mt-3" rows={[['Sewa bulan pertama', rupiah(r.rent)], ['Biaya layanan', `−${rupiah(FEES.monthlyServiceFee)}`], ['Diteruskan ke rekeningmu', rupiah(ownerNet(r.rent))], ['Deposit', 'Tetap ditahan di escrow']]} />
      </Dialog>
      <Dialog
        open={dlg === 'noClaim'}
        onClose={close}
        title="Kembalikan deposit penuh?"
        footer={<><Button variant="outline" onClick={close}>Batal</Button><Button variant="sage" onClick={() => { act((s) => ownerNoClaim(s, r.id, me!.id)); toast('Deposit dikembalikan penuh ke mahasiswa.'); close() }}>Ya, kembalikan penuh</Button></>}
      >
        <p className="text-sm text-muted">Deposit {rupiah(r.deposit)} akan dikembalikan ke mahasiswa dan sewa ditandai selesai. Tindakan ini tidak bisa dibatalkan.</p>
      </Dialog>
      <Dialog
        open={dlg === 'accept'}
        onClose={close}
        title="Setujui potongan deposit?"
        footer={<><Button variant="outline" onClick={close}>Batal</Button><Button onClick={() => { act((s) => acceptClaim(s, r.id)); toast(`Deposit ${rupiah(finalRefund)} dikembalikan ke rekeningmu.`); close() }}>Ya, setujui</Button></>}
      >
        <DL rows={[['Deposit awal', rupiah(r.deposit)], ['Potongan', `−${rupiah(r.claim?.amount ?? 0)}`], ['Dikembalikan ke kamu', rupiah(finalRefund)]]} />
      </Dialog>
      <Dialog
        open={dlg === 'object'}
        onClose={close}
        title="Ajukan keberatan"
        description={`Kasus akan ditinjau Tim Mediasi, target maks. ${SLA.mediationDays} hari (simulasi).`}
        footer={
          <>
            <Button variant="outline" onClick={close}>Batal</Button>
            <Button
              onClick={() => {
                if (text.trim().length < 15) return setErr('Jelaskan alasanmu minimal 15 huruf.')
                act((s) => objectClaim(s, r.id, text.trim()))
                toast('Keberatan terkirim. Kasus masuk ke Tim Mediasi.')
                close()
                nav(`/app/sewa/${r.id}`)
              }}
            >
              Kirim keberatan
            </Button>
          </>
        }
      >
        <Field label="Alasan keberatan" htmlFor="obj" error={err} required>
          <Textarea id="obj" value={text} invalid={!!err} onChange={(e) => { setText(e.target.value); setErr(undefined) }} placeholder="Contoh: Goresan di meja sudah ada sejak masuk, terlihat di foto check-in." />
        </Field>
      </Dialog>
    </>
  )
}

function ActionCard({ tone, title, body, children, icon }: { tone: 'info' | 'warning' | 'success' | 'danger'; title: string; body: React.ReactNode; children?: React.ReactNode; icon?: React.ReactNode }) {
  const cls = { info: 'border-fjord/20 bg-fjord-light/40', warning: 'border-warning/30 bg-warning-bg/50', success: 'border-success/25 bg-success-bg/50', danger: 'border-danger/25 bg-danger-bg/50' }[tone]
  const ic = { info: 'text-fjord', warning: 'text-warning', success: 'text-success', danger: 'text-danger' }[tone]
  return (
    <section aria-label="Langkah berikutnya" className={`rounded-xl border p-5 ${cls}`}>
      <div className="flex gap-3">
        <span className={`mt-0.5 shrink-0 ${ic}`}>{icon ?? <TriangleAlert className="h-5 w-5" />}</span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Langkah berikutnya</p>
          <h2 className="mt-0.5 font-semibold text-ink">{title}</h2>
          <p className="mt-1 text-sm leading-relaxed text-body">{body}</p>
          {children && <div className="mt-4 flex flex-wrap gap-2">{children}</div>}
        </div>
      </div>
    </section>
  )
}

// ---------------------------------------------------------------------
// Ringkasan perjanjian (terstruktur, bukan paragraf)
// ---------------------------------------------------------------------
function SummaryLabel({ children }: { children: React.ReactNode }) {
  return <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-muted">{children}</p>
}

function Party({ role, name, icon }: { role: string; name?: string; icon: React.ReactNode }) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-xl border border-line bg-bg/50 p-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-fjord-light text-fjord" aria-hidden>
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-xs text-muted">{role}</p>
        <p className="truncate font-semibold text-ink">{name ?? '—'}</p>
      </div>
    </div>
  )
}

function AgreementSummary({ r, studentName, ownerName }: { r: Rental; studentName?: string; ownerName?: string }) {
  const init = initialPaymentBreakdown(r.rent, r.deposit, r.discounts)
  const facts: { icon: React.ReactNode; label: string; value: React.ReactNode }[] = [
    { icon: <BedDouble className="h-4 w-4" />, label: 'Kamar', value: r.roomName },
    { icon: <CalendarDays className="h-4 w-4" />, label: 'Mulai', value: tanggal(r.startDate) },
    { icon: <CalendarCheck className="h-4 w-4" />, label: 'Selesai', value: tanggal(endDate(r)) },
    { icon: <Clock className="h-4 w-4" />, label: 'Lama sewa', value: `${r.months} bulan` },
  ]
  const costs: { label: string; note: string; value: number; promo?: boolean }[] = [
    { label: 'Sewa per bulan', note: 'Dibayar mahasiswa tiap bulan', value: r.rent },
    { label: 'Deposit', note: `Ditahan di escrow ${PARTNER_PJP}, kembali saat pindah`, value: r.deposit },
    { label: 'Biaya perlindungan', note: 'Sekali, dibayar mahasiswa', value: FEES.protectionFee },
    ...(r.discounts ?? []).map((d) => ({ label: d.label, note: 'Potongan pembayaran awal, ditanggung Scandinavian Residence', value: -d.amount, promo: true })),
  ]
  const steps = [
    { title: 'Bayar ke escrow', body: 'Sewa pertama + deposit masuk rekening escrow, belum ke pemilik.' },
    { title: 'Check-in dikonfirmasi', body: 'Mahasiswa & pemilik mengonfirmasi checklist kondisi kamar.' },
    { title: 'Sewa diteruskan', body: `Pemilik menerima sewa dikurangi biaya layanan ${rupiah(FEES.monthlyServiceFee)}.` },
    { title: 'Deposit kembali', body: 'Saat pindah, dikembalikan sesuai aturan potongan di bawah.' },
  ]

  return (
    <>
      <section>
        <SummaryLabel>Pihak</SummaryLabel>
        <div className="grid gap-3 sm:grid-cols-2">
          <Party role="Penyewa (mahasiswa)" name={studentName} icon={<UserRound className="h-5 w-5" />} />
          <Party role="Pemilik kos" name={ownerName} icon={<House className="h-5 w-5" />} />
        </div>
      </section>

      <section>
        <SummaryLabel>Kamar & periode</SummaryLabel>
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label} className="rounded-xl border border-line p-3">
              <dt className="flex items-center gap-1.5 text-xs text-muted">
                <span className="text-fjord" aria-hidden>{f.icon}</span> {f.label}
              </dt>
              <dd className="mt-1 text-sm font-semibold text-ink">{f.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <SummaryLabel>Biaya</SummaryLabel>
        <dl className="divide-y divide-line overflow-hidden rounded-xl border border-line">
          {costs.map((c) => (
            <div key={c.label} className={cn('flex items-center justify-between gap-4 px-4 py-3', c.promo && 'bg-success-bg/60')}>
              <dt className="min-w-0">
                <p className={cn('flex items-center gap-1.5 text-sm font-medium', c.promo ? 'text-success' : 'text-ink')}>
                  {c.promo && <Tag className="h-3.5 w-3.5" aria-hidden />} {c.label}
                </p>
                <p className="text-xs text-muted">{c.note}</p>
              </dt>
              <dd className={cn('shrink-0 text-sm font-semibold tabular-nums', c.promo ? 'text-success' : 'text-ink')}>{rupiah(c.value)}</dd>
            </div>
          ))}
          <div className="flex items-center justify-between gap-4 bg-bg/60 px-4 py-3">
            <dt className="text-sm font-semibold text-ink">Total pembayaran awal</dt>
            <dd className="text-base font-bold tabular-nums text-ink">{rupiah(init.total)}</dd>
          </div>
        </dl>
      </section>

      <section>
        <SummaryLabel>Alur dana</SummaryLabel>
        <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="rounded-xl border border-line p-3">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-fjord text-xs font-bold text-onaccent">{i + 1}</span>
              <p className="mt-2 text-sm font-semibold text-ink">{s.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <SummaryLabel>Deposit hanya boleh dipotong jika</SummaryLabel>
        <ul className="space-y-2">
          {r.rules.map((x, i) => (
            <li key={i} className="flex items-start gap-3 rounded-xl border border-line bg-bg/50 p-3 text-sm text-body">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-fjord-light text-xs font-bold text-fjord">{i + 1}</span>
              <span className="pt-0.5">{x}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

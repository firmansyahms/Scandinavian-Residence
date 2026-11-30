import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Headset, Inbox, MessageSquareWarning, SendHorizontal, Sparkles } from 'lucide-react'
import { Card, EmptyState, PageHeader } from '@/components/ui'
import { useStore } from '@/store/store'
import { csReply, getCsChat, markCsRead, sendCsMessage } from '@/store/actions'
import { ROLE_LABEL, type CsChat, type CsMessage, type DemoState } from '@/store/types'
import { tanggalWaktu } from '@/lib/format'
import { cn } from '@/lib/utils'

const QUICK_TOPICS = ['Kapan deposit saya kembali?', 'Pembayaran saya belum terkonfirmasi', 'Kamar tidak sesuai saat check-in', 'Lupa PIN transaksi']

/** Jawaban otomatis sederhana berdasarkan kata kunci (simulasi asisten CS). */
function autoAnswer(text: string): string {
  const t = text.toLowerCase()
  const has = (...k: string[]) => k.some((x) => t.includes(x))
  if (has('deposit', 'jaminan')) return 'Deposit ditahan di rekening escrow mitra sampai kamu check-out. Setelah itu deposit dikembalikan utuh, atau dikurangi potongan yang disetujui/diputuskan mediasi. Statusnya bisa kamu cek di menu Sewa Saya.'
  if (has('bayar', 'pembayaran', 'va', 'virtual', 'tagihan', 'transfer')) return 'Status pembayaran biasanya terkonfirmasi dalam beberapa menit (simulasi). Jika lebih dari 1 jam belum berubah, kirimkan nomor kuitansi atau kode sewa di sini supaya petugas kami bisa cek ke PJP Mitra.'
  if (has('kamar', 'check-in', 'checkin', 'tidak sesuai', 'rusak')) return 'Jika kamar tidak sesuai saat check-in, laporkan lewat tombol "Laporkan kamar tidak sesuai" di detail sewa. Dana sewa dan deposit akan dikembalikan ke mahasiswa sesuai Syarat & Ketentuan.'
  if (has('pin', 'otp', 'akun', 'password', 'login', 'masuk')) return 'Demi keamanan, kami tidak pernah meminta PIN atau OTP kamu. Untuk demo, PIN semua akun adalah 123456. Kalau akunmu terasa diakses orang lain, segera ganti PIN dan kabari kami.'
  if (has('sengketa', 'mediasi', 'klaim', 'potongan', 'keberatan')) return `Klaim potongan deposit yang tidak kamu setujui akan masuk ke Tim Mediasi. Keputusan diambil berdasarkan foto check-in, check-out, dan perjanjian sewa.`
  if (has('teruskan', 'diteruskan', 'pencairan', 'cair', 'rekening')) return 'Sewa bulan pertama diteruskan ke pemilik setelah check-in dikonfirmasi kedua pihak. Sewa bulanan berikutnya diteruskan setelah mahasiswa membayar tagihan.'
  if (has('terima kasih', 'makasih', 'thanks')) return 'Sama-sama! Senang bisa membantu. 😊'
  if (has('halo', 'hai', 'hi', 'pagi', 'siang', 'sore', 'malam')) return 'Halo! Ceritakan kendalamu ya, kami bantu sebisa mungkin.'
  return 'Terima kasih, pesanmu sudah kami terima. Petugas CS akan membalas secepatnya (simulasi). Untuk masalah yang butuh tindak lanjut resmi, kamu juga bisa membuat tiket di Pusat Pengaduan.'
}

export default function CsChatPage() {
  const { me } = useStore()
  if (me!.role === 'mediasi') return <CsInbox />
  return <UserChat />
}

// ---------- Sisi pengguna (mahasiswa / pemilik kos) ----------
function UserChat() {
  const { me, state, act } = useStore()
  const [typing, setTyping] = useState(false)
  const chat = state.csChats?.find((c) => c.userId === me!.id)

  useEffect(() => {
    if (!chat) act((s) => void getCsChat(s, me!.id))
  }, [chat, act, me])

  useEffect(() => {
    if (chat?.unreadByUser) act((s) => markCsRead(s, me!.id, 'user'))
  }, [chat?.unreadByUser, act, me])

  const send = (text: string) => {
    const uid = me!.id
    act((s) => sendCsMessage(s, uid, text))
    setTyping(true)
    window.setTimeout(() => {
      act((s) => {
        csReply(s, uid, 'Asisten CS', autoAnswer(text), true)
        markCsRead(s, uid, 'user')
      })
      setTyping(false)
    }, 1400 + Math.random() * 800)
  }

  return (
    <div>
      <PageHeader
        title="Chat Customer Service"
        description="Tanya apa saja seputar sewa, pembayaran, dan deposit. Balasan di sini adalah simulasi."
        action={
          <Link to="/app/pengaduan" className="inline-flex items-center gap-2 text-sm font-semibold text-fjord hover:underline">
            <MessageSquareWarning className="h-4 w-4" /> Buat tiket pengaduan resmi
          </Link>
        }
      />
      <ChatWindow
        title="CS Scandinavian Residence"
        subtitle="Online · biasanya membalas dalam hitungan menit"
        messages={chat?.messages ?? []}
        selfSide="pengguna"
        typing={typing}
        onSend={send}
        quickTopics={QUICK_TOPICS}
      />
    </div>
  )
}

// ---------- Sisi CS (peran Tim Mediasi bertindak sebagai petugas) ----------
function CsInbox() {
  const { me, state, act } = useStore()
  const chats = [...(state.csChats ?? [])].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  const [activeId, setActiveId] = useState<string | null>(null)
  const active = chats.find((c) => c.userId === activeId) ?? null

  useEffect(() => {
    if (active?.unreadByCs) act((s) => markCsRead(s, active.userId, 'cs'))
  }, [active?.unreadByCs, active?.userId, act])

  const csName = `Petugas CS (${me!.name})`

  return (
    <div>
      <PageHeader title="Inbox Customer Service" description="Balas chat dari mahasiswa dan pemilik kos. Kamu bertindak sebagai petugas CS (demo)." />
      {chats.length === 0 ? (
        <EmptyState icon={<Inbox className="h-6 w-6" />} title="Belum ada chat masuk" description="Chat dari pengguna akan muncul di sini." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
          <Card className={cn('overflow-hidden', active && 'hidden lg:block')}>
            <ul className="divide-y divide-line">
              {chats.map((c) => (
                <InboxRow key={c.userId} chat={c} state={state} active={c.userId === activeId} onClick={() => setActiveId(c.userId)} />
              ))}
            </ul>
          </Card>
          {active ? (
            <div>
              <button onClick={() => setActiveId(null)} className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-fjord lg:hidden">
                <ArrowLeft className="h-4 w-4" /> Semua chat
              </button>
              <ChatWindow
                title={userLabel(state, active.userId).name}
                subtitle={userLabel(state, active.userId).role}
                messages={active.messages}
                selfSide="cs"
                onSend={(text) => act((s) => csReply(s, active.userId, csName, text))}
              />
            </div>
          ) : (
            <Card className="hidden items-center justify-center p-10 text-center text-sm text-muted lg:flex">Pilih percakapan di sebelah kiri untuk mulai membalas.</Card>
          )}
        </div>
      )}
    </div>
  )
}

function userLabel(state: DemoState, userId: string) {
  const u = state.users.find((x) => x.id === userId)
  return { name: u?.name ?? 'Pengguna', role: u ? ROLE_LABEL[u.role] : '' }
}

function InboxRow({ chat, state, active, onClick }: { chat: CsChat; state: DemoState; active: boolean; onClick: () => void }) {
  const { name, role } = userLabel(state, chat.userId)
  const last = chat.messages[chat.messages.length - 1]
  return (
    <li>
      <button onClick={onClick} className={cn('flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-bg', active && 'bg-fjord-light/50')}>
        <Avatar name={name} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center justify-between gap-2">
            <span className="truncate text-sm font-semibold text-ink">{name}</span>
            {chat.unreadByCs > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1.5 text-[11px] font-bold text-onaccent">{chat.unreadByCs}</span>}
          </span>
          <span className="block text-xs text-muted">{role}</span>
          {last && <span className="mt-1 block truncate text-xs text-body">{last.from === 'cs' ? 'Kamu: ' : ''}{last.text}</span>}
        </span>
      </button>
    </li>
  )
}

// ---------- Komponen bersama ----------
function Avatar({ name, cs }: { name: string; cs?: boolean }) {
  return (
    <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold', cs ? 'bg-fjord text-onaccent' : 'bg-wood-light text-wood-ink')} aria-hidden>
      {cs ? <Headset className="h-4 w-4" /> : name.replace(/^(Ibu|Pak|Bu)\s/, '').charAt(0)}
    </span>
  )
}

function jam(iso: string) {
  return new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
}

function ChatWindow({ title, subtitle, messages, selfSide, typing, onSend, quickTopics }: { title: string; subtitle: string; messages: CsMessage[]; selfSide: CsMessage['from']; typing?: boolean; onSend: (text: string) => void; quickTopics?: string[] }) {
  const [text, setText] = useState('')
  const listRef = useRef<HTMLDivElement>(null)
  const isCsView = selfSide === 'cs'

  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [messages.length, typing])

  const submit = (value = text) => {
    const v = value.trim()
    if (!v) return
    onSend(v)
    setText('')
  }

  return (
    <Card className="flex h-[calc(100vh-260px)] min-h-[460px] flex-col overflow-hidden">
      {/* Kepala */}
      <div className="flex items-center gap-3 border-b border-line px-4 py-3">
        <span className="relative">
          <Avatar name={title} cs={!isCsView} />
          {!isCsView && <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-card bg-success" aria-hidden />}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-ink">{title}</span>
          <span className="block truncate text-xs text-muted">{subtitle}</span>
        </span>
      </div>

      {/* Pesan */}
      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-bg/60 px-4 py-4" aria-live="polite">
        {messages.map((m, i) => {
          const mine = m.from === selfSide
          const prev = messages[i - 1]
          const showDate = !prev || new Date(prev.at).toDateString() !== new Date(m.at).toDateString()
          return (
            <div key={m.id}>
              {showDate && <p className="my-2 text-center text-[11px] font-medium text-muted">{tanggalWaktu(m.at).split(',')[0]}</p>}
              <div className={cn('flex animate-fade-up items-end gap-2', mine && 'flex-row-reverse')}>
                {!mine && <Avatar name={m.name} cs={m.from === 'cs'} />}
                <div className={cn('max-w-[78%] rounded-2xl px-3.5 py-2.5 text-sm shadow-soft', mine ? 'rounded-br-md bg-fjord text-onaccent' : 'rounded-bl-md border border-line bg-card text-ink')}>
                  {!mine && (
                    <p className="mb-0.5 flex items-center gap-1 text-[11px] font-semibold text-fjord">
                      {m.name}
                      {m.auto && <Sparkles className="h-3 w-3" aria-label="balasan otomatis" />}
                    </p>
                  )}
                  <p className="whitespace-pre-wrap leading-relaxed">{m.text}</p>
                  <p className={cn('mt-1 text-right text-[10px]', mine ? 'text-onaccent/70' : 'text-muted')}>{jam(m.at)}</p>
                </div>
              </div>
            </div>
          )
        })}
        {typing && (
          <div className="flex animate-fade-up items-end gap-2">
            <Avatar name="CS" cs />
            <div className="flex gap-1 rounded-2xl rounded-bl-md border border-line bg-card px-4 py-3" aria-label="CS sedang mengetik">
              {[0, 150, 300].map((d) => (
                <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-muted" style={{ animationDelay: `${d}ms` }} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Topik cepat */}
      {quickTopics && messages.filter((m) => m.from === 'pengguna').length === 0 && (
        <div className="flex gap-2 overflow-x-auto border-t border-line px-4 py-2.5">
          {quickTopics.map((q) => (
            <button key={q} onClick={() => submit(q)} className="shrink-0 rounded-full border border-fjord/30 bg-fjord-light/50 px-3 py-1.5 text-xs font-semibold text-fjord transition-colors hover:bg-fjord-light">
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
        className="flex items-end gap-2 border-t border-line bg-card p-3"
      >
        <label htmlFor="cs-input" className="sr-only">Tulis pesan</label>
        <textarea
          id="cs-input"
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              submit()
            }
          }}
          placeholder={isCsView ? 'Tulis balasan sebagai petugas CS...' : 'Tulis pesan... (Enter untuk kirim)'}
          className="max-h-32 min-h-[44px] flex-1 resize-none rounded-xl border border-line bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-placeholder focus:border-fjord focus:outline-none focus:ring-2 focus:ring-fjord/30"
        />
        <button type="submit" disabled={!text.trim()} aria-label="Kirim pesan" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-fjord text-onaccent transition-all hover:bg-fjord-dark active:scale-95 disabled:opacity-40">
          <SendHorizontal className="h-5 w-5" />
        </button>
      </form>
    </Card>
  )
}

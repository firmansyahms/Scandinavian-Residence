import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Check, Sparkles } from 'lucide-react'
import { OnboardingLayout } from './Layout'
import { Button, Select } from '@/components/ui'
import { useToast } from '@/components/common'
import { useStore } from '@/store/store'
import { savePreferences } from '@/store/actions'
import { questionsFor } from '@/config/profiling'
import { PLACES } from '@/config/locations'
import { takeReturnTo } from '@/lib/returnTo'
import { cn } from '@/lib/utils'

const CAMPUSES = PLACES.filter((p) => p.type === 'kampus')
const CAMPUS_CITIES = [...new Set(CAMPUSES.map((p) => p.city))]

/**
 * "Kenali kamu": kuesioner singkat setelah membuat PIN (atau dari Profil, ?ubah=1).
 * Satu pertanyaan per layar, pilihan A/B/C/D. Bisa dilewati per pertanyaan atau semuanya.
 */
export default function Preferences() {
  const { me, act } = useStore()
  const nav = useNavigate()
  const toast = useToast()
  const [params] = useSearchParams()
  const editing = params.get('ubah') === '1'
  const questions = questionsFor(me!.role)
  const [i, setI] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string[]>>(me?.preferences?.answers ?? {})
  // Cegah klik ganda saat lanjut otomatis (jawaban tersimpan dua kali di pertanyaan terakhir)
  const advancing = useRef(false)

  // Peran tanpa kuesioner (mis. Tim Mediasi): langsung lanjut
  /**
   * Tujuan setelah selesai/lewati: mahasiswa langsung ke Cari Kos (difilter ke kampusnya bila dijawab),
   * peran lain ke dasbor. Jika datang dari halaman kos (returnTo), kembali ke sana.
   */
  const landing = (a: Record<string, string[]>) => {
    if (me!.role !== 'mahasiswa') return '/app'
    const kampus = a.kampus?.[0]
    return kampus ? `/kos?lokasi=${kampus}` : '/kos'
  }
  const done = (final: Record<string, string[]> = answers) => nav(editing ? '/app/profil' : takeReturnTo() ?? landing(final), { replace: true })
  useEffect(() => {
    if (questions.length === 0) done()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  if (questions.length === 0) return null

  const q = questions[i]
  const picked = answers[q.id] ?? []
  const last = i === questions.length - 1

  const finish = (final: Record<string, string[]>) => {
    act((s) => savePreferences(s, me!.id, final))
    toast(editing ? 'Preferensi diperbarui.' : me!.role === 'mahasiswa' ? 'Terima kasih! Ini kos yang bisa kamu lihat sekarang.' : 'Terima kasih! Profil kosmu tersimpan.')
    done(final)
  }
  const skipAll = () => {
    if (!editing) act((s) => savePreferences(s, me!.id, null))
    done()
  }
  const next = (final = answers) => (last ? finish(final) : setI(i + 1))

  const choose = (key: string) => {
    if (q.multi) {
      setAnswers({ ...answers, [q.id]: picked.includes(key) ? picked.filter((k) => k !== key) : [...picked, key] })
      return
    }
    if (advancing.current) return
    const updated = { ...answers, [q.id]: [key] }
    setAnswers(updated)
    // Pilihan tunggal: lanjut otomatis sebentar setelah dipilih
    advancing.current = true
    window.setTimeout(() => {
      advancing.current = false
      next(updated)
    }, 220)
  }

  return (
    <OnboardingLayout
      step={5}
      hideSteps
      title={editing ? 'Ubah preferensi' : 'Kenali kamu'}
      description={me!.role === 'mahasiswa' ? 'Bantu kami merekomendasikan kos yang cocok. Hanya butuh 1 menit.' : 'Bantu kami mengenal kos dan penyewa yang kamu cari.'}
    >
      {/* Progres + lewati semua */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="flex-1">
          <p className="mb-1.5 text-xs font-semibold text-muted">
            Pertanyaan {i + 1} dari {questions.length}
          </p>
          <div className="h-1.5 overflow-hidden rounded-full bg-line">
            <div className="h-full rounded-full bg-fjord transition-[width] duration-500 ease-out" style={{ width: `${((i + 1) / questions.length) * 100}%` }} />
          </div>
        </div>
        <button type="button" onClick={skipAll} className="shrink-0 text-sm font-semibold text-muted hover:text-ink">
          {editing ? 'Batal' : 'Lewati semua'}
        </button>
      </div>

      <div key={q.id} className="animate-fade-up">
        <h2 className="text-xl font-bold text-ink">{q.title}</h2>
        {q.help && <p className="mt-1 text-sm text-muted">{q.help}</p>}

        {q.kind === 'campus' ? (
          <div className="mt-5">
            <Select aria-label={q.title} value={picked[0] ?? ''} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value ? [e.target.value] : [] })}>
              <option value="">Pilih kampus…</option>
              {CAMPUS_CITIES.map((city) => (
                <optgroup key={city} label={city}>
                  {CAMPUSES.filter((c) => c.city === city).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </Select>
          </div>
        ) : (
          <div className="mt-5 grid gap-2.5 sm:grid-cols-2" role={q.multi ? 'group' : 'radiogroup'} aria-label={q.title}>
            {q.options.map((o) => {
              const sel = picked.includes(o.key)
              return (
                <button
                  key={o.key}
                  type="button"
                  role={q.multi ? 'checkbox' : 'radio'}
                  aria-checked={sel}
                  onClick={() => choose(o.key)}
                  className={cn(
                    'flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all active:scale-[0.98]',
                    sel ? 'border-fjord bg-fjord-light ring-1 ring-fjord' : 'border-line bg-card hover:border-fjord/40 hover:bg-bg',
                  )}
                >
                  <span className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-bold', sel ? 'bg-fjord text-onaccent' : 'bg-subtle text-muted')}>
                    {sel && q.multi ? <Check className="h-4 w-4" /> : o.key}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold text-ink">{o.label}</span>
                    {o.desc && <span className="block text-xs text-muted">{o.desc}</span>}
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </div>

      <div className="mt-8 flex items-center justify-between gap-3">
        <Button variant="ghost" onClick={() => setI(i - 1)} disabled={i === 0}>
          <ArrowLeft className="h-4 w-4" /> Kembali
        </Button>
        <div className="flex items-center gap-2">
          {picked.length === 0 && (
            <button type="button" onClick={() => next()} className="px-2 text-sm font-semibold text-muted hover:text-ink">
              Lewati
            </button>
          )}
          <Button onClick={() => next()} disabled={picked.length === 0}>
            {last ? (
              <>
                <Sparkles className="h-4 w-4" /> {editing ? 'Simpan' : 'Selesai'}
              </>
            ) : (
              'Lanjut'
            )}
          </Button>
        </div>
      </div>
      <p className="mt-6 text-center text-xs text-muted">Jawabanmu hanya dipakai untuk rekomendasi dan bisa diubah kapan saja di Profil & Privasi.</p>
    </OnboardingLayout>
  )
}

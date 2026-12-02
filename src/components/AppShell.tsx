import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Bell, BookOpenCheck, Calculator, ShieldAlert, Check, ChevronDown, Eye, EyeOff, Gavel, History, Home, KeyRound, LayoutDashboard, LogOut, Menu, MessageSquareWarning, Plus, Search, MessagesSquare, PanelLeftClose, PanelLeftOpen, RotateCcw, ShieldCheck, Ticket, UserRound, Users, Wallet, X } from 'lucide-react'
import { Logo, LogoMark } from './common'
import { ThemeToggle } from '@/lib/theme'
import { Button, Dialog, Field, Input } from './ui'
import { useToast } from './common'
import { useStore } from '@/store/store'
import { createDemoAccount, demoTools, findAccount, isDemoAccount, logout, setViewAs, pendingDataRequests, markAllRead, switchAccount, switchableAccounts, switchRole } from '@/store/actions'
import { ROLE_LABEL, type DemoState, type Role, type User } from '@/store/types'
import { billStatus } from '@/store/derive'
import { openAlertCount } from '@/config/risk'
import { nextAction, visibleRentals } from '@/pages/app/helpers'
import { tanggalWaktu } from '@/lib/format'
import { cn, isValidPhone } from '@/lib/utils'
import { ScenarioSteps } from '@/pages/app/Scenario'

interface NavItem {
  to: string
  label: string
  short: string
  icon: typeof Home
  end?: boolean
}

/**
 * Angka di menu samping: hal yang menunggu tindakan pengguna di halaman itu.
 * Kunci = alamat menu (mis. '/app/permintaan-data').
 */
function navBadges(state: DemoState, me: User): Record<string, number> {
  const b: Record<string, number> = {}
  const add = (to: string, n: number) => {
    if (n > 0) b[to] = n
  }
  const chats = state.csChats ?? []
  if (me.role === 'perusahaan') {
    add('/app/permintaan-data', pendingDataRequests(state).length)
    add('/app/risiko', openAlertCount(state))
    return b
  }
  if (me.role === 'mediasi') {
    add('/app/sengketa', state.rentals.filter((r) => r.status === 'keberatan').length)
    add('/app/chat-cs', chats.reduce((sum, c) => sum + (c.unreadByCs || 0), 0))
    return b
  }
  const mine = visibleRentals(state.rentals, me.id, me.role)
  // "Ajukan check-out" pada sewa aktif bukan hal mendesak, jadi tidak dihitung
  add('/app/sewa', mine.filter((r) => r.status !== 'sewa_aktif' && nextAction(r, me.role)).length)
  if (me.role === 'mahasiswa') {
    add('/app/pembayaran', mine.filter((r) => r.status === 'sewa_aktif').flatMap((r) => r.bills).filter((x) => ['belum', 'terlambat'].includes(billStatus(x))).length)
  }
  add('/app/chat-cs', chats.find((c) => c.userId === me.id)?.unreadByUser ?? 0)
  return b
}

function CountBadge({ n, className }: { n?: number; className?: string }) {
  if (!n) return null
  return (
    <span className={cn('inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1.5 text-[11px] font-bold leading-none text-onaccent', className)} aria-label={`${n} menunggu`}>
      {n > 99 ? '99+' : n}
    </span>
  )
}

function navFor(role: Role): NavItem[] {
  // Tim Perusahaan: menu internal saja
  if (role === 'perusahaan')
    return [
      { to: '/app', label: 'Dashboard', short: 'Beranda', icon: LayoutDashboard, end: true },
      { to: '/app/permintaan-data', label: 'Permintaan Data', short: 'Data', icon: ShieldCheck },
      { to: '/app/risiko', label: 'Risiko & Kepatuhan', short: 'Risiko', icon: ShieldAlert },
      { to: '/app/simulasi', label: 'Simulasi Bisnis', short: 'Simulasi', icon: Calculator },
      { to: '/app/pengguna', label: 'Pengguna', short: 'Pengguna', icon: Users },
      { to: '/app/promo', label: 'Promo', short: 'Promo', icon: Ticket },
      { to: '/app/profil', label: 'Profil & Privasi', short: 'Profil', icon: UserRound },
    ]
  const base: NavItem[] = [
    { to: '/app', label: 'Dashboard', short: 'Beranda', icon: LayoutDashboard, end: true },
    { to: '/app/sewa', label: 'Sewa Saya', short: 'Sewa', icon: Home },
    { to: '/app/pembayaran', label: 'Pembayaran', short: 'Bayar', icon: Wallet },
    { to: '/app/riwayat', label: 'Riwayat', short: 'Riwayat', icon: History },
    { to: '/app/pengaduan', label: 'Pengaduan', short: 'Aduan', icon: MessageSquareWarning },
    { to: '/app/chat-cs', label: role === 'mediasi' ? 'Inbox CS' : 'Chat CS', short: 'Chat', icon: MessagesSquare },
    { to: '/app/profil', label: 'Profil & Privasi', short: 'Profil', icon: UserRound },
  ]
  if (role === 'mediasi') base.splice(1, 0, { to: '/app/sengketa', label: 'Kasus Sengketa', short: 'Sengketa', icon: Gavel })
  // Mahasiswa: Voucher Saya setelah Pembayaran
  if (role === 'mahasiswa') base.splice(3, 0, { to: '/app/voucher', label: 'Voucher Saya', short: 'Voucher', icon: Ticket })
  return base
}

export function RoleSwitcher({ className }: { className?: string }) {
  const { me, act, state } = useStore()
  const nav = useNavigate()
  const toast = useToast()
  // Hanya akun demo yang bisa berpindah peran.
  if (!me || !demoTools(state)) return null
  const roles: Role[] = ['mahasiswa', 'pemilik', 'mediasi', 'perusahaan']
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <span className="hidden text-xs font-medium text-muted xl:inline">Peran demo:</span>
      <div role="radiogroup" aria-label="Pengalih peran demo" className="flex rounded-xl border border-line bg-card p-0.5">
        {roles.map((r) => (
          <button
            key={r}
            role="radio"
            aria-checked={me.role === r}
            onClick={() => {
              if (me.role === r) return
              act((s) => switchRole(s, r))
              nav('/app')
              toast(`Sekarang kamu melihat sebagai ${ROLE_LABEL[r]}.`)
            }}
            className={cn('rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all duration-300 active:scale-95 sm:px-3', me.role === r ? 'bg-fjord text-onaccent' : 'text-muted hover:bg-bg hover:text-ink')}
          >
            {ROLE_LABEL[r]}
          </button>
        ))}
      </div>
    </div>
  )
}

function Notifications() {
  const { me, state, act } = useStore()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const items = state.notifications.filter((n) => n.userId === me?.id).slice(0, 12)
  const unread = items.filter((n) => !n.read).length
  useEffect(() => {
    if (!open) return
    const h = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', h)
    document.addEventListener('keydown', k)
    return () => {
      document.removeEventListener('mousedown', h)
      document.removeEventListener('keydown', k)
    }
  }, [open])
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label={`Notifikasi, ${unread} belum dibaca`} className="relative rounded-xl p-2.5 text-ink hover:bg-subtle">
        <Bell className="h-5 w-5" />
        {unread > 0 && <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-onaccent">{unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-50 w-[min(92vw,360px)] origin-top-right animate-scale-in rounded-xl border border-line bg-card shadow-xl">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="font-semibold">Notifikasi</p>
            {unread > 0 && (
              <button className="text-xs font-semibold text-fjord hover:underline" onClick={() => act((s) => markAllRead(s, me!.id))}>
                Tandai semua dibaca
              </button>
            )}
          </div>
          <ul className="max-h-96 overflow-y-auto">
            {items.length === 0 && <li className="px-4 py-8 text-center text-sm text-muted">Belum ada notifikasi. Santai dulu ☕</li>}
            {items.map((n) => (
              <li key={n.id} className="border-b border-line last:border-0">
                <Link
                  to={n.link ?? '/app'}
                  onClick={() => {
                    setOpen(false)
                    act((s) => {
                      const x = s.notifications.find((y) => y.id === n.id)
                      if (x) x.read = true
                    })
                  }}
                  className={cn('flex gap-3 px-4 py-3 text-sm hover:bg-bg', !n.read && 'bg-fjord-light/40')}
                >
                  <span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', n.read ? 'bg-transparent' : 'bg-fjord')} aria-hidden />
                  <span>
                    <span className="block text-ink">{n.text}</span>
                    <span className="mt-0.5 block text-xs text-muted">{tanggalWaktu(n.at)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

function Initial({ name, className }: { name: string; className?: string }) {
  return (
    <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-wood-light text-sm font-bold text-wood-ink', className)} aria-hidden>
      {name.replace(/^(Ibu|Pak|Bu)\s/, '').charAt(0)}
    </span>
  )
}

/** Profil di header: bisa diklik. Akun demo bisa ganti ke akun lain dengan peran yang sama. */
/** Akun demo: tambah akun baru dengan peran yang sedang aktif, langsung siap dipakai. */
function AddAccountDialog({ open, onClose, role }: { open: boolean; onClose: () => void; role: Exclude<Role, 'perusahaan'> }) {
  const { state, act } = useStore()
  const nav = useNavigate()
  const toast = useToast()
  const empty = { name: '', email: '', phone: '' }
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const label = ROLE_LABEL[role]
  const close = () => {
    setForm(empty)
    setErrors({})
    onClose()
  }
  const set = (k: keyof typeof empty, v: string) => {
    setForm({ ...form, [k]: v })
    setErrors({ ...errors, [k]: '' })
  }
  const submit = () => {
    const er: Record<string, string> = {}
    if (form.name.trim().length < 3) er.name = 'Isi nama minimal 3 huruf.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) er.email = 'Format email belum benar.'
    else if (findAccount(state, form.email) || isDemoAccount(form.email)) er.email = 'Email ini sudah dipakai akun lain.'
    if (!isValidPhone(form.phone)) er.phone = 'Nomor HP diawali 08 atau +62, 10–14 digit.'
    else if (findAccount(state, form.phone) || isDemoAccount(form.phone)) er.phone = 'Nomor HP ini sudah dipakai akun lain.'
    setErrors(er)
    if (Object.values(er).some(Boolean)) return toast('Periksa lagi isian yang ditandai merah.', 'error')
    act((s) => createDemoAccount(s, { role, ...form }))
    toast(`Akun ${label} “${form.name.trim()}” dibuat. Sekarang kamu memakai akun ini.`)
    close()
    nav('/app')
  }
  const placeholder = role === 'mahasiswa' ? 'Contoh: Ayu Lestari' : role === 'pemilik' ? 'Contoh: Pak Budi Santoso' : 'Contoh: Tim Mediasi 2'
  // Contoh email sesuai peran (mahasiswa biasanya memakai email kampus)
  const emailExample = role === 'mahasiswa' ? 'ayu.lestari@kampus.ac.id' : role === 'pemilik' ? 'budi.santoso@contoh.id' : 'mediasi2@scandinavian-residence.contoh'
  return (
    <Dialog
      open={open}
      onClose={close}
      title={`Tambah akun ${label}`}
      description="Akun demo langsung terverifikasi (tanpa OTP & e-KYC). PIN transaksi: 123456."
      footer={
        <>
          <Button variant="outline" onClick={close}>Batal</Button>
          <Button onClick={submit}>
            <Plus className="h-4 w-4" /> Buat & pakai akun
          </Button>
        </>
      }
    >
      <form
        className="space-y-4"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <Field label="Nama" htmlFor="add-name" error={errors.name || undefined} required>
          <Input id="add-name" value={form.name} invalid={!!errors.name} onChange={(e) => set('name', e.target.value)} placeholder={placeholder} />
        </Field>
        <Field label="Email" htmlFor="add-email" error={errors.email || undefined} hint={<>Bisa dipakai untuk masuk sebagai akun biasa. Contoh: <span className="font-mono text-ink">{emailExample}</span></>} required>
          <Input id="add-email" type="email" value={form.email} invalid={!!errors.email} onChange={(e) => set('email', e.target.value)} placeholder={emailExample} />
        </Field>
        <Field label="Nomor HP" htmlFor="add-phone" error={errors.phone || undefined} required>
          <Input id="add-phone" type="tel" value={form.phone} invalid={!!errors.phone} onChange={(e) => set('phone', e.target.value)} placeholder="08xxxxxxxxxx" />
        </Field>
        {/* Enter di kolom mana pun = kirim */}
        <button type="submit" className="hidden" aria-hidden tabIndex={-1} />
      </form>
    </Dialog>
  )
}

function AccountMenu({ onLogout }: { onLogout: () => void }) {
  const { me, state, act } = useStore()
  const nav = useNavigate()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [addOpen, setAddOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!me) return null
  const demo = demoTools(state)
  const accounts = demo ? switchableAccounts(state, me.role) : []
  // Akun demo boleh menambah akun Mahasiswa / Pemilik Kos / Tim Mediasi (bukan Tim Perusahaan)
  const canAdd = demo && me.role !== 'perusahaan'
  const item = 'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-body hover:bg-bg hover:text-ink'

  return (
    <div ref={ref} className="relative ml-1 hidden sm:block">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Akun: ${me.name}`}
        className="flex items-center gap-2 rounded-xl py-1 pl-1 pr-2 transition-colors hover:bg-bg"
      >
        <Initial name={me.name} />
        <span className="hidden text-left leading-tight xl:block">
          <span className="block text-sm font-semibold">{me.name}</span>
          <span className="block text-xs text-muted">{ROLE_LABEL[me.role]}</span>
        </span>
        <ChevronDown className={cn('h-4 w-4 text-muted transition-transform', open && 'rotate-180')} aria-hidden />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-50 mt-2 w-72 animate-scale-in rounded-xl border border-line bg-card p-1.5 shadow-xl">
          <div className="flex items-center gap-3 border-b border-line px-3 pb-3 pt-2">
            <Initial name={me.name} />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-semibold text-ink">{me.name}</p>
              {me.email && <p className="truncate text-xs text-muted">{me.email}</p>}
              <p className="mt-0.5 text-xs font-medium text-success">
                {ROLE_LABEL[me.role]}
                {demo && ' · akun demo'}
              </p>
            </div>
          </div>

          {(accounts.length > 1 || canAdd) && (
            <div className="border-b border-line py-1.5">
              <p className="px-3 pb-1 pt-0.5 text-[11px] font-semibold uppercase tracking-wide text-muted">Ganti akun {ROLE_LABEL[me.role]}</p>
              {accounts.map((u) => {
                const current = u.id === me.id
                return (
                  <button
                    key={u.id}
                    role="menuitemradio"
                    aria-checked={current}
                    type="button"
                    disabled={current}
                    onClick={() => {
                      act((s) => switchAccount(s, u.id))
                      setOpen(false)
                      nav('/app')
                      toast(`Sekarang memakai akun ${u.name}.`)
                    }}
                    className={cn(item, current && 'cursor-default bg-fjord-light/50 hover:bg-fjord-light/50')}
                  >
                    <Initial name={u.name} className="h-7 w-7 text-xs" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-ink">{u.name}</span>
                      <span className="block truncate text-xs text-muted">{u.email}</span>
                    </span>
                    {current && <Check className="h-4 w-4 shrink-0 text-fjord" aria-label="Akun aktif" />}
                  </button>
                )
              })}
              {canAdd && (
                <button
                  role="menuitem"
                  type="button"
                  onClick={() => {
                    setOpen(false)
                    setAddOpen(true)
                  }}
                  className={cn(item, 'font-semibold text-fjord hover:text-fjord')}
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-dashed border-fjord/50" aria-hidden>
                    <Plus className="h-4 w-4" />
                  </span>
                  Tambah akun {ROLE_LABEL[me.role]}
                </button>
              )}
            </div>
          )}

          <div className="pt-1.5">
            <Link role="menuitem" to="/app/profil" className={item} onClick={() => setOpen(false)}>
              <UserRound className="h-4 w-4" /> Profil & Privasi
            </Link>
            <button
              role="menuitem"
              type="button"
              className={cn(item, 'text-danger hover:bg-danger-bg hover:text-danger')}
              onClick={() => {
                setOpen(false)
                onLogout()
              }}
            >
              <LogOut className="h-4 w-4" /> Keluar
            </button>
          </div>
        </div>
      )}
      {canAdd && <AddAccountDialog open={addOpen} onClose={() => setAddOpen(false)} role={me.role as Exclude<Role, 'perusahaan'>} />}
    </div>
  )
}

/** Tombol di sebelah dark mode (akun demo saja): "lihat sebagai pengguna" <-> mode demo. */
function ViewAsToggle() {
  const { me, state, act } = useStore()
  const toast = useToast()
  if (!me || !state.session.demoMode) return null
  const on = !!state.session.viewAs
  const label = on ? 'Kembali ke mode akun demo' : `Lihat sebagai ${ROLE_LABEL[me.role]} (tanpa fitur demo)`
  return (
    <button
      type="button"
      onClick={() => {
        act((s) => setViewAs(s, !on))
        toast(on ? 'Kembali ke mode akun demo.' : `Mode lihat: tampilan persis seperti ${ROLE_LABEL[me.role]} asli.`)
      }}
      aria-pressed={on}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-xl p-2.5 text-sm font-semibold transition-colors active:scale-95',
        on ? 'bg-fjord text-onaccent hover:bg-fjord-dark sm:px-3' : 'text-ink hover:bg-subtle',
      )}
    >
      {on ? <EyeOff className="h-5 w-5" aria-hidden /> : <Eye className="h-5 w-5" aria-hidden />}
      {on && <span className="hidden sm:inline">Mode lihat</span>}
    </button>
  )
}

export default function AppShell() {
  const { me, act, reset, state } = useStore()
  // Fitur demo tampil hanya di akun demo yang tidak sedang "lihat sebagai pengguna"
  const demoMode = demoTools(state)
  const viewAs = !!state.session.demoMode && !!state.session.viewAs
  const nav = useNavigate()
  const toast = useToast()
  const loc = useLocation()
  const [moreOpen, setMoreOpen] = useState(false)
  const [scenarioOpen, setScenarioOpen] = useState(false)
  const [resetOpen, setResetOpen] = useState(false)
  // Sidebar desktop bisa diciutkan jadi ikon saja; pilihan diingat di browser ini
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('sr-sidebar-collapsed') === '1'
    } catch {
      return false
    }
  })
  const toggleCollapsed = () => {
    const next = !collapsed
    setCollapsed(next)
    try {
      localStorage.setItem('sr-sidebar-collapsed', next ? '1' : '0')
    } catch {
      /* abaikan */
    }
  }
  useEffect(() => setMoreOpen(false), [loc.pathname])
  if (!me) return null
  const bottomPaths = ['/app', '/app/sewa', '/app/pembayaran', '/app/riwayat', '/app/sengketa', '/app/permintaan-data', '/app/risiko', '/app/pengguna']
  const items = navFor(me.role)
  const badges = navBadges(state, me)
  const moreBadge = items.filter((i) => !bottomPaths.includes(i.to)).reduce((sum, i) => sum + (badges[i.to] ?? 0), 0)
  const bottom = items.filter((i) => bottomPaths.includes(i.to)).slice(0, 4)
  const doReset = () => {
    reset()
    setResetOpen(false)
    toast('Data demo dikembalikan ke kondisi awal.')
    nav('/app')
  }
  const doLogout = () => {
    act(logout)
    nav('/')
  }

  return (
    <div className="min-h-[calc(100vh-28px)] lg:flex">
      {/* Sidebar */}
      <aside className={cn('no-print group/side sticky top-0 hidden h-screen shrink-0 flex-col overflow-hidden border-r border-line bg-card transition-[width] duration-300 ease-out motion-reduce:transition-none lg:flex', collapsed ? 'w-[76px]' : 'w-64')}>
        {/* Header: logo tetap di tempat, teksnya memudar; saat ciut, tombol perluas muncul menggantikan logo ketika di-hover */}
        <div className="relative flex h-[68px] items-center pl-6 pr-3">
          <Link to="/" aria-label="Ke landing page" title={collapsed ? 'Scandinavian Residence' : undefined} className="flex min-w-0 items-center gap-2 text-fjord" tabIndex={collapsed ? -1 : undefined}>
            <LogoMark className={cn('h-7 w-7 shrink-0 transition-opacity duration-200', collapsed && 'group-hover/side:opacity-0')} />
            <span className={cn('whitespace-nowrap text-[15px] font-bold leading-none tracking-tight text-ink transition-all duration-300', collapsed ? 'pointer-events-none -translate-x-2 opacity-0' : 'translate-x-0 opacity-100')}>
              Scandinavian <span className="font-semibold text-fjord">Residence</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-expanded={!collapsed}
            aria-label={collapsed ? 'Perluas menu samping' : 'Ciutkan menu samping'}
            title={collapsed ? 'Perluas menu' : 'Ciutkan menu'}
            className={cn(
              'absolute top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted transition-all duration-300 hover:bg-bg hover:text-ink active:scale-90',
              collapsed ? 'left-[22px] opacity-0 focus-visible:opacity-100 group-hover/side:opacity-100' : 'left-[206px] opacity-100',
            )}
          >
            <span className="relative block h-5 w-5">
              <PanelLeftClose className={cn('absolute inset-0 h-5 w-5 transition-all duration-300', collapsed ? 'rotate-90 scale-50 opacity-0' : 'rotate-0 scale-100 opacity-100')} aria-hidden />
              <PanelLeftOpen className={cn('absolute inset-0 h-5 w-5 transition-all duration-300', collapsed ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-50 opacity-0')} aria-hidden />
            </span>
          </button>
        </div>
        <nav aria-label="Menu utama" className="flex-1 space-y-1 overflow-y-auto overflow-x-hidden px-3">
          {items.map((i) => (
            <NavLink
              key={i.to}
              to={i.to}
              end={i.end}
              title={collapsed ? i.label : undefined}
              aria-label={collapsed ? (badges[i.to] ? `${i.label}, ${badges[i.to]} menunggu` : i.label) : undefined}
              className={({ isActive }) => cn('flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors', isActive ? 'bg-fjord-light text-fjord' : 'text-muted hover:bg-bg hover:text-ink')}
            >
              <span className="relative shrink-0">
                <i.icon className="h-5 w-5" aria-hidden />
                <CountBadge n={badges[i.to]} className={cn('absolute -right-2.5 -top-2 h-4 min-w-4 px-1 text-[10px] transition-all duration-300', collapsed ? 'scale-100 opacity-100' : 'scale-0 opacity-0')} />
              </span>
              <span className={cn('flex flex-1 items-center gap-3 whitespace-nowrap transition-all duration-300', collapsed ? '-translate-x-2 opacity-0' : 'translate-x-0 opacity-100')} aria-hidden={collapsed || undefined}>
                <span className="flex-1">{i.label}</span>
                <CountBadge n={badges[i.to]} />
              </span>
            </NavLink>
          ))}
        </nav>
        <div className="space-y-1 border-t border-line p-3">
          {(
            [
              demoMode && { key: 'scenario', label: 'Skenario Demo', icon: BookOpenCheck, onClick: () => setScenarioOpen(true) },
              !viewAs && { key: 'reset', label: 'Reset data demo', icon: RotateCcw, onClick: () => setResetOpen(true) },
              { key: 'logout', label: 'Keluar', icon: LogOut, onClick: doLogout },
            ].filter(Boolean) as { key: string; label: string; icon: typeof Home; onClick: () => void }[]
          ).map((b) => (
            <button
              key={b.key}
              onClick={b.onClick}
              title={collapsed ? b.label : undefined}
              aria-label={collapsed ? b.label : undefined}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-bg hover:text-ink"
            >
              <b.icon className="h-5 w-5 shrink-0" aria-hidden />
              <span className={cn('whitespace-nowrap transition-all duration-300', collapsed ? '-translate-x-2 opacity-0' : 'translate-x-0 opacity-100')}>{b.label}</span>
            </button>
          ))}
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        {/* Top bar */}
        <header className="no-print sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
            <Link to="/" className="lg:hidden" aria-label="Ke landing page">
              <Logo compact className="[&>span:last-child]:hidden min-[400px]:[&>span:last-child]:inline" />
            </Link>
            <RoleSwitcher className="hidden md:flex" />
            {/* Mahasiswa tanpa pengalih peran (akun biasa / mode lihat): kolom cari kos -> halaman Cari Kos */}
            {!demoMode && me.role === 'mahasiswa' && (
              <Link
                to="/kos"
                className="group hidden h-10 w-full max-w-md items-center gap-2.5 rounded-xl border border-line bg-card pl-3.5 pr-1.5 text-sm text-muted transition-colors hover:border-fjord/50 md:flex"
              >
                <Search className="h-4 w-4 shrink-0 text-fjord" aria-hidden />
                <span className="flex-1 truncate">Cari kos dekat kampus, area, atau stasiun</span>
                <span className="rounded-lg bg-fjord px-3 py-1.5 text-xs font-semibold text-onaccent transition-colors group-hover:bg-fjord-dark">Cari Kos</span>
              </Link>
            )}
            <div className="ml-auto flex items-center gap-1">
              {!demoMode && me.role === 'mahasiswa' && (
                <Link to="/kos" aria-label="Cari kos" title="Cari kos" className="rounded-xl p-2.5 text-ink transition-colors hover:bg-subtle md:hidden">
                  <Search className="h-5 w-5" />
                </Link>
              )}
              {demoMode && (
                <Button size="sm" variant="ghost" className="hidden sm:inline-flex lg:hidden" onClick={() => setScenarioOpen(true)}>
                  <BookOpenCheck className="h-4 w-4" /> Skenario
                </Button>
              )}
              <ViewAsToggle />
              <ThemeToggle />
              <Notifications />
              <AccountMenu onLogout={doLogout} />
            </div>
          </div>
          {demoMode && (
            <div className="border-t border-line px-4 py-2 md:hidden">
              <RoleSwitcher className="justify-center" />
            </div>
          )}
          {viewAs && (
            <div className="motion-ok animate-slide-down border-t border-fjord/30 bg-fjord-light/70">
              <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-1.5 text-xs sm:px-6 sm:text-sm lg:px-8">
                <span className="flex min-w-0 items-center gap-1.5 text-fjord">
                  <Eye className="h-4 w-4 shrink-0" aria-hidden />
                  <span className="truncate">
                    Melihat sebagai <strong>{me.name}</strong> ({ROLE_LABEL[me.role]}), persis seperti pengguna asli
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    act((s) => setViewAs(s, false))
                    toast('Kembali ke mode akun demo.')
                  }}
                  className="shrink-0 rounded-lg bg-fjord px-2.5 py-1 font-semibold text-onaccent hover:bg-fjord-dark"
                >
                  Kembali ke mode demo
                </button>
              </div>
            </div>
          )}
        </header>

        <main id="konten" className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-16">
          <div key={loc.pathname} className="animate-fade-up">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Bottom nav (HP) */}
      <nav aria-label="Menu utama" className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card/95 backdrop-blur lg:hidden">
        <ul className="grid grid-cols-5">
          {bottom.map((i) => (
            <li key={i.to}>
              <NavLink to={i.to} end={i.end} className={({ isActive }) => cn('flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold', isActive ? 'text-fjord' : 'text-muted')}>
                <span className="relative">
                  <i.icon className="h-5 w-5" aria-hidden />
                  <CountBadge n={badges[i.to]} className="absolute -right-3 -top-2 h-4 min-w-4 px-1 text-[10px]" />
                </span>
                {i.short}
              </NavLink>
            </li>
          ))}
          <li>
            <button onClick={() => setMoreOpen(true)} aria-expanded={moreOpen} className="flex w-full flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold text-muted">
              <span className="relative">
                <Menu className="h-5 w-5" aria-hidden />
                <CountBadge n={moreBadge} className="absolute -right-3 -top-2 h-4 min-w-4 px-1 text-[10px]" />
              </span>
              Lainnya
            </button>
          </li>
        </ul>
      </nav>

      {moreOpen && (
        <div className="fixed inset-0 z-50 animate-fade-in bg-black/50 lg:hidden" onClick={() => setMoreOpen(false)}>
          <div className="absolute inset-x-0 bottom-0 animate-slide-up rounded-t-2xl border-t border-line bg-card p-4 pb-8" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Menu lainnya">
            <div className="mb-3 flex items-center justify-between">
              <p className="font-semibold">Menu lainnya</p>
              <button onClick={() => setMoreOpen(false)} aria-label="Tutup menu" className="rounded-lg p-1.5 hover:bg-bg">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-1">
              {items
                .filter((i) => !bottom.includes(i))
                .map((i) => (
                  <NavLink key={i.to} to={i.to} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium hover:bg-bg">
                    <i.icon className="h-5 w-5 text-fjord" /> <span className="flex-1">{i.label}</span>
                    <CountBadge n={badges[i.to]} />
                  </NavLink>
                ))}
              {demoMode && (
                <button onClick={() => { setMoreOpen(false); setScenarioOpen(true) }} className="flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium hover:bg-bg">
                  <BookOpenCheck className="h-5 w-5 text-fjord" /> Skenario Demo
                </button>
              )}
              {!viewAs && (
                <button onClick={() => { setMoreOpen(false); setResetOpen(true) }} className="flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium hover:bg-bg">
                  <RotateCcw className="h-5 w-5 text-fjord" /> Reset data demo
                </button>
              )}
              <button onClick={doLogout} className="flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium hover:bg-bg">
                <LogOut className="h-5 w-5 text-fjord" /> Keluar
              </button>
            </div>
          </div>
        </div>
      )}

      <Dialog open={scenarioOpen} onClose={() => setScenarioOpen(false)} title="Skenario Demo" description="Ikuti langkah ini untuk mendemokan alur dari awal sampai deposit kembali." size="lg">
        <ScenarioSteps onNavigate={() => setScenarioOpen(false)} />
      </Dialog>

      <Dialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset data demo?"
        description="Semua sewa, transaksi, pengaduan, dan akun baru akan kembali ke kondisi awal."
        footer={
          <>
            <Button variant="outline" onClick={() => setResetOpen(false)}>
              Batal
            </Button>
            <Button variant="danger" onClick={doReset}>
              <RotateCcw className="h-4 w-4" /> Reset sekarang
            </Button>
          </>
        }
      >
        <p className="flex items-start gap-2 text-sm text-muted">
          <KeyRound className="mt-0.5 h-4 w-4 shrink-0" /> PIN semua akun demo kembali ke 123456.
        </p>
      </Dialog>
    </div>
  )
}

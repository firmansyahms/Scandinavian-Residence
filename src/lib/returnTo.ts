/** Simpan halaman tujuan setelah login (misalnya kamar yang ingin diajukan dari halaman Cari Kos). */
const KEY = 'sr:returnTo'

export function setReturnTo(path: string) {
  try {
    sessionStorage.setItem(KEY, path)
  } catch {
    /* abaikan jika storage diblokir */
  }
}

/** Ambil lalu hapus tujuan yang tersimpan. */
export function takeReturnTo(): string | undefined {
  try {
    const v = sessionStorage.getItem(KEY)
    sessionStorage.removeItem(KEY)
    return v && v.startsWith('/') ? v : undefined
  } catch {
    return undefined
  }
}

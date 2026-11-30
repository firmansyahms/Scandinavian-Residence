/** Foto interior Skandinavia (Unsplash, tanpa wajah). Fallback ke ilustrasi jika gagal dimuat. */
const U = (id: string, w = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`

export const PHOTOS = {
  hero: U('photo-1505693416388-ac5ce068fe85', 1200),
  room1: U('photo-1522771739844-6a9f6d5f14af'),
  room2: U('photo-1540518614846-7eded433c457'),
  room3: U('photo-1586023492125-27b2c045efd7'),
  room4: U('photo-1493809842364-78817add7ffb'),
  room5: U('photo-1560448204-e02f11c3d0e2'),
}

function svgUri(svg: string) {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}

/** Ilustrasi kamar netral (dipakai sebagai fallback foto) */
export const ROOM_FALLBACK = svgUri(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260"><rect width="400" height="260" fill="#EFE9DF"/><rect y="190" width="400" height="70" fill="#E2D3BC"/><rect x="40" y="40" width="110" height="90" rx="4" fill="#fff" stroke="#E6E0D6" stroke-width="3"/><line x1="95" y1="40" x2="95" y2="130" stroke="#E6E0D6" stroke-width="3"/><rect x="190" y="140" width="170" height="55" rx="8" fill="#fff"/><rect x="190" y="120" width="40" height="30" rx="6" fill="#DCE5DF"/><rect x="235" y="125" width="40" height="25" rx="6" fill="#DCE5DF"/><rect x="200" y="195" width="10" height="16" fill="#C9A97C"/><rect x="340" y="195" width="10" height="16" fill="#C9A97C"/><path d="M330 110c-8-20 8-30 14-42M330 110c10-18 26-14 30-26M330 110c-14-8-26 0-34-6" stroke="#7E9C8A" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="318" y="108" width="24" height="30" rx="4" fill="#C9A97C"/></svg>',
)

const ITEM_COLORS: Record<string, string> = {
  Kasur: '#DCE5DF',
  Lemari: '#F0E4D1',
  Meja: '#E7DCCB',
  'Kipas/AC': '#E4EBF0',
  'Kamar mandi': '#E0EAEE',
  'Dinding & lantai': '#EEE8DE',
  Kunci: '#F3E8D2',
}

function esc(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/** Foto contoh kondisi kamar (ilustrasi berlabel, aman untuk demo) */
export function samplePhoto(label: string, variant: 'masuk' | 'keluar' | 'bukti' = 'masuk') {
  const bg = ITEM_COLORS[label] ?? '#ECE6DC'
  const tag = variant === 'masuk' ? 'SAAT MASUK' : variant === 'keluar' ? 'SAAT KELUAR' : 'BUKTI'
  const scratch =
    variant !== 'masuk'
      ? '<path d="M120 120l60 40M140 110l50 45" stroke="#A2453D" stroke-width="4" stroke-linecap="round" opacity=".55"/>'
      : ''
  return svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="${bg}"/><rect x="90" y="70" width="140" height="90" rx="10" fill="#fff" opacity=".85"/>${scratch}<rect x="10" y="10" width="${tag.length * 8 + 16}" height="22" rx="11" fill="#2C4A5E"/><text x="18" y="25" font-family="sans-serif" font-size="11" font-weight="700" fill="#fff">${tag}</text><text x="160" y="185" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="600" fill="#23292E">Foto contoh · ${esc(label)}</text></svg>`,
  )
}

/** KTP contoh bertanda CONTOH */
export function sampleKtp(name = 'NAMA CONTOH') {
  return svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 214"><rect width="340" height="214" rx="12" fill="#DDE7EE"/><rect x="0" y="0" width="340" height="34" rx="12" fill="#2C4A5E"/><text x="170" y="22" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#fff">KARTU IDENTITAS (CONTOH DEMO)</text><g font-family="monospace" font-size="11" fill="#23292E"><text x="16" y="60">NIK      : 1234 5678 9012 5678</text><text x="16" y="80">Nama     : ${esc(name.toUpperCase().slice(0, 20))}</text><text x="16" y="100">Tmp/Tgl  : KOTA FIKTIF, 01-01-2006</text><text x="16" y="120">Alamat   : JL. CONTOH NO. 0</text><text x="16" y="140">Status   : BELUM KAWIN</text></g><rect x="252" y="52" width="72" height="90" rx="6" fill="#fff" stroke="#9FB3C0"/><circle cx="288" cy="85" r="16" fill="#C7D3DB"/><rect x="266" y="106" width="44" height="24" rx="10" fill="#C7D3DB"/><text x="170" y="150" text-anchor="middle" transform="rotate(-18 170 120)" font-family="sans-serif" font-size="48" font-weight="800" fill="#A2453D" opacity=".35">CONTOH</text><text x="16" y="198" font-family="sans-serif" font-size="10" fill="#5F6B73">Bukan dokumen asli · hanya untuk prototype</text></svg>`,
  )
}

export function sampleSelfie() {
  return svgUri(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><rect width="240" height="240" fill="#EBF1ED"/><circle cx="120" cy="96" r="42" fill="#C7D3CB"/><rect x="58" y="150" width="124" height="90" rx="50" fill="#C7D3CB"/><text x="120" y="228" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#3F6B52">SELFIE CONTOH (SILUET)</text></svg>',
  )
}

export function sampleDoc(title: string) {
  return svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 214"><rect width="340" height="214" rx="12" fill="#F5EEE3"/><rect x="0" y="0" width="340" height="34" rx="12" fill="#C9A97C"/><text x="170" y="22" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#23292E">${esc(title)} (CONTOH)</text><g fill="#D9C7AB"><rect x="20" y="56" width="200" height="10" rx="5"/><rect x="20" y="78" width="260" height="10" rx="5"/><rect x="20" y="100" width="180" height="10" rx="5"/><rect x="20" y="122" width="230" height="10" rx="5"/></g><text x="170" y="170" text-anchor="middle" transform="rotate(-14 170 150)" font-family="sans-serif" font-size="44" font-weight="800" fill="#A2453D" opacity=".3">CONTOH</text></svg>`,
  )
}

/** QR contoh deterministik (ilustrasi, bukan QR sungguhan) */
export function sampleQr(seed: string) {
  let h = 0
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0
  const n = 25
  const cells: string[] = []
  const finder = (x: number, y: number) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7)
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      if (finder(x, y)) continue
      h = (Math.imul(h, 1103515245) + 12345) >>> 0
      if ((h >> 16) & 1) cells.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`)
    }
  const f = (x: number, y: number) =>
    `<rect x="${x}" y="${y}" width="7" height="7" fill="#23292E"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" fill="#23292E"/>`
  return svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 29 29" shape-rendering="crispEdges"><rect x="-2" y="-2" width="29" height="29" fill="#fff"/><g fill="#23292E">${cells.join('')}</g>${f(0, 0)}${f(n - 7, 0)}${f(0, n - 7)}</svg>`,
  )
}

/** Perkecil foto unggahan agar muat di localStorage */
export function fileToSmallDataUrl(file: File, max = 640): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('File harus berupa gambar (JPG/PNG).'))
    if (file.size > 10 * 1024 * 1024) return reject(new Error('Ukuran gambar maksimal 10 MB.'))
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Gagal membaca file.'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Gambar tidak bisa dibuka.'))
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')
        if (!ctx) return reject(new Error('Browser tidak mendukung.'))
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.6))
      }
      img.src = reader.result as string
    }
    reader.readAsDataURL(file)
  })
}

import { useNavigate } from 'react-router-dom'
import { useStore } from '@/store/store'
import { useToast } from '@/components/common'
import { setReturnTo } from './returnTo'

export const CS_CHAT_PATH = '/app/chat-cs'

/** Sudah login → langsung ke tujuan. Belum → simpan tujuan, lalu arahkan ke halaman masuk. */
export function useOpenCsChat(target = CS_CHAT_PATH) {
  const { me } = useStore()
  const nav = useNavigate()
  const toast = useToast()
  return () => {
    if (me) return nav(target)
    setReturnTo(target)
    toast('Masuk dulu untuk melanjutkan ke layanan Customer Service.')
    nav('/masuk')
  }
}

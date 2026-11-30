import { Compass } from 'lucide-react'
import { ButtonLink, EmptyState } from '@/components/ui'

export default function NotFound({ inApp }: { inApp?: boolean }) {
  return (
    <div className={inApp ? 'py-10' : 'mx-auto max-w-lg px-4 py-24'}>
      <EmptyState
        icon={<Compass className="h-6 w-6" />}
        title="Halaman tidak ditemukan"
        description="Mungkin tautannya sudah berubah, atau data demo baru saja di-reset."
        action={<ButtonLink to={inApp ? '/app' : '/'}>{inApp ? 'Ke Dashboard' : 'Ke Beranda'}</ButtonLink>}
      />
    </div>
  )
}

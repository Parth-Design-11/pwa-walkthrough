import { Suspense } from 'react'
import WalletPage from '@/views/WalletPage'

export default function WalletRoute() {
  return (
    <Suspense fallback={<div className="p-5 text-center text-muted-foreground">Loading...</div>}>
      <WalletPage />
    </Suspense>
  )
}

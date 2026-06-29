import { Suspense } from 'react'
import EnterpriseDetailPage from '@/views/EnterpriseDetailPage'

export default function EnterpriseRoute() {
  return (
    <Suspense fallback={<div className="p-5 text-center text-muted-foreground">Loading...</div>}>
      <EnterpriseDetailPage />
    </Suspense>
  )
}

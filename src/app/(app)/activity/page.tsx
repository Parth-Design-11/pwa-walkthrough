import { Suspense } from 'react'
import ActivityPage from '@/views/ActivityPage'

export default function ActivityRoute() {
  return (
    <Suspense fallback={<div className="p-5 text-center text-muted-foreground">Loading...</div>}>
      <ActivityPage />
    </Suspense>
  )
}

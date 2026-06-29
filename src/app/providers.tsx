'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { Toaster } from '@/components/ui/toaster'
import { TooltipProvider } from '@/components/ui/tooltip'
import { BrandProvider } from '@/contexts/BrandContext'
import { PhoneProvider } from '@/contexts/PhoneContext'
import { EnterpriseProvider } from '@/contexts/EnterpriseContext'

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient())

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <BrandProvider>
          <PhoneProvider>
            <EnterpriseProvider>
              <Toaster />
              <Sonner />
              {children}
            </EnterpriseProvider>
          </PhoneProvider>
        </BrandProvider>
      </TooltipProvider>
    </QueryClientProvider>
  )
}

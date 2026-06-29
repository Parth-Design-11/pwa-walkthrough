'use client'

import { createContext, useContext, type ReactNode } from 'react'
import { useConsents } from '@/hooks/useConsents'
import { usePhone } from '@/contexts/PhoneContext'
import type { Enterprise } from '@/server/wallet-types'

export type { Enterprise, Brand } from '@/server/wallet-types'

interface EnterpriseContextType {
  enterprises: Enterprise[]
  loading: boolean
  error: string | null
  refetch: (silent?: boolean) => Promise<void>
  revokeLOB: (lobId: string) => Promise<void>
  grantLOB: (lobId: string, channels: string[]) => Promise<void>
  updateChannels: (lobId: string, channels: string[]) => Promise<void>
  revokeEnterprise: (enterpriseId: string) => Promise<void>
  approveEnterprise: (enterpriseId: string) => Promise<void>
  revokeBrand: (brandId: string) => Promise<void>
}

const EnterpriseContext = createContext<EnterpriseContextType | null>(null)

export function EnterpriseProvider({ children }: Readonly<{ children: ReactNode }>) {
  const { phoneNumber } = usePhone()
  const consents = useConsents(phoneNumber)

  return (
    <EnterpriseContext.Provider value={consents}>
      {children}
    </EnterpriseContext.Provider>
  )
}

export function useEnterprises() {
  const ctx = useContext(EnterpriseContext)
  if (!ctx) throw new Error('useEnterprises must be used within EnterpriseProvider')
  return ctx
}

'use client'

import { createContext, useContext, useState, useEffect, useMemo, type ReactNode } from 'react'

interface PhoneContextType {
  phoneNumber: string
  setPhoneNumber: (phone: string) => void
  sessionLoading: boolean
}

const PhoneContext = createContext<PhoneContextType | null>(null)

export function PhoneProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [phoneNumber, setPhoneNumber] = useState('')
  const [sessionLoading, setSessionLoading] = useState(true)

  useEffect(() => {
    fetch('/api/auth/session')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.phoneNumber) setPhoneNumber(data.phoneNumber)
      })
      .catch(() => {})
      .finally(() => setSessionLoading(false))
  }, [])

  const value = useMemo(
    () => ({ phoneNumber, setPhoneNumber, sessionLoading }),
    [phoneNumber, sessionLoading],
  )

  return (
    <PhoneContext.Provider value={value}>
      {children}
    </PhoneContext.Provider>
  )
}

export function usePhone() {
  const ctx = useContext(PhoneContext)
  if (!ctx) throw new Error('usePhone must be used within PhoneProvider')
  return ctx
}

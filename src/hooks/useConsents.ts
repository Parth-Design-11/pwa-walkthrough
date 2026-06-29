'use client'

import { useState, useEffect, useCallback } from 'react'
import type { Enterprise } from '@/server/wallet-types'

export type { Enterprise, Brand, LOB } from '@/server/wallet-types'

async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error ?? 'Request failed')
  return data as T
}

export function useConsents(phoneNumber: string) {
  const [enterprises, setEnterprises] = useState<Enterprise[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchData = useCallback(async (silent = false) => {
    if (!phoneNumber) {
      setEnterprises([])
      setLoading(false)
      return
    }
    if (!silent) setLoading(true)
    setError(null)

    try {
      const data = await apiFetch<{ enterprises: Enterprise[] }>('/api/wallet')
      setEnterprises(data.enterprises)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch consents')
    } finally {
      setLoading(false)
    }
  }, [phoneNumber])

  useEffect(() => {
    fetchData()
    const interval = setInterval(() => fetchData(true), 30000)
    return () => clearInterval(interval)
  }, [fetchData])

  const revokeLOB = useCallback(async (lobId: string) => {
    await apiFetch('/api/consents/revoke', {
      method: 'POST',
      body: JSON.stringify({ lobId }),
    })
    await fetchData(true)
  }, [fetchData])

  const grantLOB = useCallback(async (lobId: string, channels: string[]) => {
    await apiFetch('/api/consents/grant', {
      method: 'POST',
      body: JSON.stringify({ lobId, channels }),
    })
    await fetchData(true)
  }, [fetchData])

  const updateChannels = useCallback(async (lobId: string, channels: string[]) => {
    await apiFetch('/api/consents/channels', {
      method: 'PATCH',
      body: JSON.stringify({ lobId, channels }),
    })
    await fetchData(true)
  }, [fetchData])

  const revokeEnterprise = useCallback(async (enterpriseId: string) => {
    await apiFetch('/api/consents/revoke-enterprise', {
      method: 'POST',
      body: JSON.stringify({ enterpriseId }),
    })
    await fetchData(true)
  }, [fetchData])

  const approveEnterprise = useCallback(async (enterpriseId: string) => {
    await apiFetch('/api/consents/approve-enterprise', {
      method: 'POST',
      body: JSON.stringify({ enterpriseId }),
    })
    await fetchData(true)
  }, [fetchData])

  const revokeBrand = useCallback(async (brandId: string) => {
    await apiFetch('/api/consents/revoke-brand', {
      method: 'POST',
      body: JSON.stringify({ brandId }),
    })
    await fetchData(true)
  }, [fetchData])

  return {
    enterprises,
    loading,
    error,
    refetch: fetchData,
    revokeLOB,
    grantLOB,
    updateChannels,
    revokeEnterprise,
    approveEnterprise,
    revokeBrand,
  }
}

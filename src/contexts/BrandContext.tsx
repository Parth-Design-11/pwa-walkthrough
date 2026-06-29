'use client'

import { createContext, useContext, useState, useLayoutEffect, useCallback, useMemo, ReactNode } from 'react'

export type Brand = 'jio' | 'airtel' | 'vi' | 'generic'

const BRANDS: Brand[] = ['jio', 'airtel', 'vi', 'generic']

interface BrandContextType {
  brand: Brand
  cycleBrand: () => void
  setBrand: (b: Brand) => void
}

const BrandContext = createContext<BrandContextType>({
  brand: 'airtel',
  cycleBrand: () => {},
  setBrand: () => {},
})

export function useBrand() {
  return useContext(BrandContext)
}

function readBrandFromDom(): Brand {
  if (typeof document === 'undefined') return 'airtel'
  const attr = document.documentElement.dataset.brand
  if (attr && BRANDS.includes(attr as Brand)) return attr as Brand
  try {
    const stored = localStorage.getItem('brand') as Brand | null
    if (stored && BRANDS.includes(stored)) return stored
  } catch {
    // ignore
  }
  return 'airtel'
}

export function BrandProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [brand, setBrand] = useState<Brand>(() => readBrandFromDom())

  useLayoutEffect(() => {
    setBrand(readBrandFromDom())
  }, [])

  const cycleBrand = useCallback(() => {
    setBrand((current) => {
      const idx = BRANDS.indexOf(current)
      return BRANDS[(idx + 1) % BRANDS.length]
    })
  }, [])

  useLayoutEffect(() => {
    localStorage.setItem('brand', brand)
    document.documentElement.dataset.brand = brand
  }, [brand])

  const value = useMemo(
    () => ({ brand, cycleBrand, setBrand }),
    [brand, cycleBrand],
  )

  return (
    <BrandContext.Provider value={value}>
      {children}
    </BrandContext.Provider>
  )
}

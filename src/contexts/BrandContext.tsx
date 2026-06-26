import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Brand = 'jio' | 'airtel' | 'vi' | 'generic';

const BRANDS: Brand[] = ['jio', 'airtel', 'vi', 'generic'];

interface BrandContextType {
  brand: Brand;
  cycleBrand: () => void;
  setBrand: (b: Brand) => void;
}

const BrandContext = createContext<BrandContextType>({
  brand: 'jio',
  cycleBrand: () => {},
  setBrand: () => {},
});

export function useBrand() {
  return useContext(BrandContext);
}

export function BrandProvider({ children }: { children: ReactNode }) {
  const [brand, setBrand] = useState<Brand>(() => {
    return (localStorage.getItem('brand') as Brand) || 'airtel';
  });

  const cycleBrand = () => {
    const idx = BRANDS.indexOf(brand);
    const next = BRANDS[(idx + 1) % BRANDS.length];
    setBrand(next);
  };

  useEffect(() => {
    localStorage.setItem('brand', brand);
    document.documentElement.setAttribute('data-brand', brand);
  }, [brand]);

  return (
    <BrandContext.Provider value={{ brand, cycleBrand, setBrand }}>
      {children}
    </BrandContext.Provider>
  );
}

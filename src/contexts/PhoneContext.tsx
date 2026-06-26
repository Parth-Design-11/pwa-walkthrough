import { createContext, useContext, useState, type ReactNode } from 'react';

interface PhoneContextType {
  phoneNumber: string;
  setPhoneNumber: (phone: string) => void;
}

const PhoneContext = createContext<PhoneContextType | null>(null);

export function PhoneProvider({ children }: { children: ReactNode }) {
  const [phoneNumber, setPhoneNumber] = useState('');
  return (
    <PhoneContext.Provider value={{ phoneNumber, setPhoneNumber }}>
      {children}
    </PhoneContext.Provider>
  );
}

export function usePhone() {
  const ctx = useContext(PhoneContext);
  if (!ctx) throw new Error('usePhone must be used within PhoneProvider');
  return ctx;
}

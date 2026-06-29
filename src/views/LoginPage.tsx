'use client'

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';
import { useBrand } from '@/contexts/BrandContext';
import { usePhone } from '@/contexts/PhoneContext';
import jioLogo from '@/assets/logos/jio.png';
import airtelLogo from '@/assets/logos/airtel.png';
import viLogo from '@/assets/logos/vi.png';
import tanlaLogo from '@/assets/logos/tanla.svg';
import { WiselyLogo } from '@/components/WiselyLogo';
import { assetSrc } from '@/lib/assetSrc';

interface LoginPageProps {
  onLogin?: () => void;
}

const brandConfig = {
  jio: { name: 'Jio', logo: assetSrc(jioLogo) },
  airtel: { name: 'Airtel', logo: assetSrc(airtelLogo) },
  vi: { name: 'Vi', logo: assetSrc(viLogo) },
  generic: { name: 'Consent', logo: null },
};

const OTP_SLOT_IDS = ['otp-0', 'otp-1', 'otp-2', 'otp-3', 'otp-4', 'otp-5'] as const;

export default function LoginPage({ onLogin }: Readonly<LoginPageProps>) {
  const router = useRouter();
  const { brand, cycleBrand } = useBrand();
  const { setPhoneNumber } = usePhone();
  const phoneInput = '9876543210';
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [verifying, setVerifying] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const config = brandConfig[brand];

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleOtpChange = (idx: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const next = [...otp];
    next[idx] = value.slice(-1);
    setOtp(next);
    if (value && idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
    if (value && idx === 5) {
      inputRefs.current[idx]?.blur();
    }
  };

  const handleOtpKeyDown = (idx: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const cleanPhone = phoneInput.replace(/\s/g, '');
    if (cleanPhone.length < 10) return;
    setVerifying(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber: cleanPhone, otp: otp.join('') }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Login failed');
      setPhoneNumber(cleanPhone);
      onLogin?.();
      router.push('/');
      router.refresh();
    } catch {
      // keep user on login
    } finally {
      setVerifying(false);
    }
  };

  const otpFilled = otp.every((d) => d !== '');
  const displayPhone = phoneInput;

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      {/* Top section */}
      <div className="hero-gradient px-6 pt-14 pb-10 text-left rounded-b-[2rem] relative overflow-hidden">
        <div className="absolute -top-8 -right-8 h-28 w-28 rounded-full bg-primary-foreground/10" />
        <div className="absolute -bottom-6 -left-6 h-20 w-20 rounded-full bg-primary-foreground/8" />
        <div className="absolute top-4 right-16 h-10 w-10 rounded-full bg-primary-foreground/5" />

        <div className="mb-5">
          <button
            type="button"
            onClick={cycleBrand}
            className="cursor-pointer w-fit flex items-center gap-3"
            aria-label={`Switch brand from ${config.name}`}
          >
            {config.logo ? (
              <img
                src={config.logo}
                alt={config.name}
                className={`h-14 w-14 ${brand === 'jio' ? 'rounded-full' : 'rounded-xl'} bg-primary-foreground/15 p-1.5 border border-primary-foreground/20 object-contain`}
              />
            ) : (
              <div className="h-14 w-14 rounded-xl bg-primary-foreground/15 border border-primary-foreground/20 flex items-center justify-center">
                <WiselyLogo className="h-7 w-7" color="#ffffff" />
              </div>
            )}
            <div className="leading-none">
              <span className="font-display font-bold text-base text-primary-foreground leading-tight block">Consent Wallet</span>
              <span className="text-[11px] text-primary-foreground/70 leading-tight">Stop spam. Stay in control.</span>
            </div>
          </button>
        </div>

        <div>
          <h2 className="font-display font-bold text-lg leading-tight text-primary-foreground">
            Verify your number to see<br />which brands can reach you.consent
          </h2>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-6 pt-8">
        <div>

          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Verify OTP</p>
          <p className="text-sm text-muted-foreground mb-6">
            Sent to <span className="font-semibold text-card-foreground">+91 {displayPhone}</span>
          </p>

          <div className="flex justify-center gap-3 mb-6">
            {OTP_SLOT_IDS.map((slotId, i) => (
              <input
                key={slotId}
                ref={(el) => { inputRefs.current[i] = el; }}
                type="tel"
                inputMode="numeric"
                maxLength={1}
                value={otp[i]}
                onChange={(e) => handleOtpChange(i, e.target.value)}
                onKeyDown={(e) => handleOtpKeyDown(i, e)}
                aria-label={`OTP digit ${i + 1}`}
                className={`h-12 w-10 rounded-xl border-2 text-center text-lg font-display font-bold bg-card shadow-card transition-colors outline-none tabular-nums ${
                  otp[i] ? 'border-primary text-card-foreground' : 'border-border text-muted-foreground'
                } focus:border-primary focus:ring-2 focus:ring-primary/20`}
              />
            ))}
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            disabled={!otpFilled || verifying || phoneInput.length < 10}
            onClick={handleVerify}
            className="w-full h-12 rounded-xl hero-gradient text-primary-foreground font-display font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-40 shadow-card"
          >
            {verifying ? (
              <span className="text-sm">Verifying…</span>
            ) : (
              <>Verify & Login</>
            )}
          </motion.button>

          <button className="w-full mt-4 text-center text-xs font-semibold text-primary">
            Resend OTP
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 pb-8 flex flex-col items-center gap-2">
        <p className="text-[10px] text-muted-foreground flex items-center gap-1">
          <ShieldCheck className="h-3 w-3" />
          Protected under DPDPA 2023 & TCCCPR
        </p>
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] text-muted-foreground/60">Powered by</span>
          <img src={assetSrc(tanlaLogo)} alt="Tanla" className="h-3.5 w-auto object-contain" />
        </div>
      </div>
    </div>
  );
}

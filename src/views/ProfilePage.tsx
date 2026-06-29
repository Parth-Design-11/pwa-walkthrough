'use client'

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Globe, Bell, ChevronRight,
  AlertTriangle, HelpCircle, LogOut, History,
  User, Phone, Check, X, Search, Pencil, Mail, ShieldCheck,
  Smartphone, Share, type LucideIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import tanlaLogo from '@/assets/logos/tanla.svg';
import { assetSrc } from '@/lib/assetSrc';

const OTP_SLOT_IDS = ['otp-0', 'otp-1', 'otp-2', 'otp-3', 'otp-4', 'otp-5'] as const;

const LANGUAGES = [
  'English', 'Hindi', 'Bengali', 'Assamese', 'Gujarati', 'Kannada',
  'Malayalam', 'Marathi', 'Odia', 'Punjabi', 'Tamil', 'Telugu',
  'Manipuri', 'Urdu',
];

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
};

type SettingRowProps = Readonly<{
  icon: LucideIcon;
  label: string;
  desc: string;
  value?: string;
  toggle?: boolean;
  toggleValue?: boolean;
  highlight?: boolean;
  isLast?: boolean;
  onClick?: () => void;
}>;

function SettingRowTrailing({ toggle, toggleValue, value }: Readonly<Pick<SettingRowProps, 'toggle' | 'toggleValue' | 'value'>>) {
  if (toggle) {
    return (
      <div className={`w-11 h-6 rounded-full flex-shrink-0 relative transition-colors ${toggleValue ? 'bg-primary' : 'bg-muted'}`}>
        <motion.div
          className="absolute top-0.5 h-5 w-5 rounded-full bg-card shadow-sm"
          animate={{ left: toggleValue ? '20px' : '2px' }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      </div>
    );
  }
  if (value) {
    return (
      <div className="flex items-center gap-1 flex-shrink-0">
        <span className="text-xs text-muted-foreground">{value}</span>
        <ChevronRight className="h-4 w-4 text-muted-foreground/50" />
      </div>
    );
  }
  return <ChevronRight className="h-4 w-4 text-muted-foreground/50 flex-shrink-0" />;
}

function SettingRow({ icon: Icon, label, desc, value, toggle, toggleValue, highlight, isLast, onClick }: SettingRowProps) {
  const borderClass = isLast ? '' : 'border-b border-border/40';

  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3.5 px-4 py-3.5 text-left active:bg-secondary/50 transition-colors ${borderClass}`}
    >
      <div className={`h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
        highlight ? 'bg-destructive/10' : 'bg-muted'
      }`}>
        <Icon className={`h-[18px] w-[18px] ${highlight ? 'text-destructive' : 'text-foreground'}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className={`font-semibold text-sm ${highlight ? 'text-destructive' : 'text-card-foreground'}`}>{label}</p>
        <p className="text-[11px] text-muted-foreground mt-0.5">{desc}</p>
      </div>
      <SettingRowTrailing toggle={toggle} toggleValue={toggleValue} value={value} />
    </button>
  );
}

function InstallAppRow() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent;
    setIsIOS(/iphone|ipad|ipod/i.test(ua));

    const isStandalone =
      globalThis.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;

    if (isStandalone) {
      setIsInstalled(true);
      return;
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    globalThis.addEventListener('beforeinstallprompt', handler);
    globalThis.addEventListener('appinstalled', () => setIsInstalled(true));
    return () => globalThis.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') setIsInstalled(true);
      setDeferredPrompt(null);
    } else if (isIOS) {
      toast('Tap the Share button in Safari, then "Add to Home Screen"', { icon: '📲' });
    } else {
      toast('Open browser menu → "Install app" or "Add to Home Screen"', { icon: '📲' });
    }
  };

  if (isInstalled) {
    return (
      <div className="flex items-center gap-3.5 px-4 py-3.5">
        <div className="p-2 rounded-xl bg-accent/10"><Check className="h-4 w-4 text-accent" /></div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-card-foreground">App Installed</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">Already on your home screen</p>
        </div>
      </div>
    );
  }

  return (
    <button onClick={handleInstall} className="w-full flex items-center gap-3.5 px-4 py-3.5 text-left transition-colors hover:bg-secondary/50 active:bg-secondary">
      <div className="p-2 rounded-xl bg-accent/10"><Smartphone className="h-4 w-4 text-accent" /></div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-card-foreground">Add to Home Screen</p>
        <p className="text-[11px] text-muted-foreground mt-0.5">
          {isIOS ? 'Tap Share → Add to Home Screen' : 'Install for quick access'}
        </p>
      </div>
      <Share className="h-4 w-4 text-muted-foreground/50 flex-shrink-0" />
    </button>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const [notificationsOn, setNotificationsOn] = useState(true);
  const [language, setLanguage] = useState('English');
  const [showLangPicker, setShowLangPicker] = useState(false);
  const [langSearch, setLangSearch] = useState('');

  // Profile editing
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [email, setEmail] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [emailOtp, setEmailOtp] = useState(['', '', '', '', '', '']);
  const [emailVerified, setEmailVerified] = useState(false);
  const [showEmailOtp, setShowEmailOtp] = useState(false);
  const [verifyingEmail, setVerifyingEmail] = useState(false);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleEdit = () => {
    setNameInput(name);
    setEmailInput(email);
    setEditing(true);
    setShowEmailOtp(false);
    setEmailOtp(['', '', '', '', '', '']);
  };

  const handleCancelEdit = () => {
    setEditing(false);
    setShowEmailOtp(false);
    setEmailOtp(['', '', '', '', '', '']);
  };

  const handleSave = () => {
    const trimmedName = nameInput.trim();
    const trimmedEmail = emailInput.trim();

    if (trimmedName) setName(trimmedName);
    if (trimmedEmail && trimmedEmail !== email) {
      // Need email OTP verification
      setShowEmailOtp(true);
      toast.info('OTP sent to ' + trimmedEmail);
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
      return;
    }
    setEditing(false);
    toast.success('Profile updated');
  };

  const handleOtpChange = (idx: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const next = [...emailOtp];
    next[idx] = value.slice(-1);
    setEmailOtp(next);
    if (value && idx < 5) otpRefs.current[idx + 1]?.focus();
    if (value && idx === 5) otpRefs.current[idx]?.blur();
  };

  const handleOtpKeyDown = (idx: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !emailOtp[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  };

  const handleVerifyEmail = () => {
    setVerifyingEmail(true);
    setTimeout(() => {
      setEmail(emailInput.trim());
      setEmailVerified(true);
      setVerifyingEmail(false);
      setShowEmailOtp(false);
      setEditing(false);
      if (nameInput.trim()) setName(nameInput.trim());
      toast.success('Email verified & profile updated');
    }, 1200);
  };

  const emailOtpFilled = emailOtp.every(d => d !== '');

  const handleLanguage = () => { setLangSearch(''); setShowLangPicker(true); };
  const handleSelectLang = (lang: string) => {
    setLanguage(lang);
    setShowLangPicker(false);
    setLangSearch('');
    toast.success(`Language changed to ${lang}`);
  };
  const filteredLangs = LANGUAGES.filter((l) => l.toLowerCase().includes(langSearch.toLowerCase()));

  const handleNotifications = () => {
    setNotificationsOn(!notificationsOn);
    toast.success(notificationsOn ? 'Notifications disabled' : 'Notifications enabled');
  };

  const handleActivityHistory = () => router.push('/activity');
  const handleComplaint = () => router.push('/complaint');
  const handleFAQ = () => toast.info('Help & FAQ section coming soon');

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Profile Hero Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="hero-gradient rounded-b-3xl px-5 pt-8 pb-6 text-primary-foreground sticky top-0 z-50"
      >
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-primary-foreground/20 flex items-center justify-center flex-shrink-0">
              <User className="h-7 w-7 text-primary-foreground" />
            </div>
            <div className="min-w-0 flex-1">
              {name && !editing ? (
                <>
                  <p className="font-display font-bold text-base text-primary-foreground">{name}</p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <Phone className="h-3 w-3 text-primary-foreground/60" />
                    <span className="text-xs text-primary-foreground/70">+91 98765 43210</span>
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-primary-foreground/80" />
                  <span className="font-display font-bold text-base text-primary-foreground">+91 98765 43210</span>
                </div>
              )}
              {email && emailVerified && !editing && (
                <div className="flex items-center gap-1 mt-0.5">
                  <Mail className="h-3 w-3 text-primary-foreground/60" />
                  <span className="text-xs text-primary-foreground/70">{email}</span>
                  <ShieldCheck className="h-3 w-3 text-primary-foreground/60" />
                </div>
              )}
            </div>
            {!editing && (
              <button onClick={handleEdit} className="p-2 rounded-xl bg-primary-foreground/10 hover:bg-primary-foreground/20 transition-colors">
                <Pencil className="h-4 w-4 text-primary-foreground" />
              </button>
            )}
          </div>

          {/* Expandable edit section */}
          <AnimatePresence>
            {editing && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <div className="mt-4 pt-4 border-t border-primary-foreground/15 space-y-3">
                  {/* Name input */}
                  <div>
                    <label htmlFor="profile-name" className="text-[10px] uppercase tracking-wider text-primary-foreground/60 font-semibold">Name</label>
                    <input
                      id="profile-name"
                      autoFocus
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      placeholder="Enter your name"
                      className="w-full mt-1 bg-primary-foreground/15 rounded-lg px-3 py-2 text-sm font-medium text-primary-foreground placeholder:text-primary-foreground/40 outline-none focus:ring-2 focus:ring-primary-foreground/30"
                    />
                  </div>

                  {/* Email input */}
                  <div>
                    <label htmlFor="profile-email" className="text-[10px] uppercase tracking-wider text-primary-foreground/60 font-semibold">Email</label>
                    <input
                      id="profile-email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="Enter your email"
                      type="email"
                      disabled={showEmailOtp}
                      className="w-full mt-1 bg-primary-foreground/15 rounded-lg px-3 py-2 text-sm font-medium text-primary-foreground placeholder:text-primary-foreground/40 outline-none focus:ring-2 focus:ring-primary-foreground/30 disabled:opacity-60"
                    />
                  </div>

                  {/* Email OTP verification */}
                  <AnimatePresence>
                    {showEmailOtp && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                      >
                        <fieldset className="border-0 p-0 m-0">
                          <legend className="text-[10px] uppercase tracking-wider text-primary-foreground/60 font-semibold">Verify Email OTP</legend>
                          <div className="flex justify-center gap-2 mt-2">
                            {OTP_SLOT_IDS.map((slotId, i) => (
                            <input
                              key={slotId}
                              ref={(el) => { otpRefs.current[i] = el; }}
                              type="tel"
                              inputMode="numeric"
                              maxLength={1}
                              value={emailOtp[i]}
                              onChange={(e) => handleOtpChange(i, e.target.value)}
                              onKeyDown={(e) => handleOtpKeyDown(i, e)}
                              className={`h-10 w-9 rounded-lg border text-center text-sm font-bold bg-primary-foreground/10 transition-colors outline-none tabular-nums ${
                                emailOtp[i] ? 'border-primary-foreground/50 text-primary-foreground' : 'border-primary-foreground/20 text-primary-foreground/60'
                              } focus:border-primary-foreground focus:ring-1 focus:ring-primary-foreground/30`}
                              aria-label={`OTP digit ${i + 1}`}
                            />
                          ))}
                          </div>
                        </fieldset>
                        <button
                          onClick={handleVerifyEmail}
                          disabled={!emailOtpFilled || verifyingEmail}
                          className="w-full mt-3 py-2 rounded-lg bg-primary-foreground/20 text-primary-foreground font-semibold text-xs disabled:opacity-40 flex items-center justify-center gap-1.5"
                        >
                          {verifyingEmail ? (
                            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}>
                              <ShieldCheck className="h-4 w-4" />
                            </motion.div>
                          ) : 'Verify Email'}
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Save / Cancel buttons */}
                  {!showEmailOtp && (
                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={handleSave}
                        className="flex-1 py-2 rounded-lg bg-primary-foreground/20 text-primary-foreground font-semibold text-xs flex items-center justify-center gap-1.5"
                      >
                        <Check className="h-3.5 w-3.5" /> Save
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        className="flex-1 py-2 rounded-lg bg-primary-foreground/10 text-primary-foreground/70 font-semibold text-xs flex items-center justify-center gap-1.5"
                      >
                        <X className="h-3.5 w-3.5" /> Cancel
                      </button>
                    </div>
                  )}
                  {showEmailOtp && (
                    <button
                      onClick={handleCancelEdit}
                      className="w-full py-2 rounded-lg bg-primary-foreground/10 text-primary-foreground/70 font-semibold text-xs flex items-center justify-center gap-1.5"
                    >
                      <X className="h-3.5 w-3.5" /> Cancel
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
      </motion.div>

      {/* Preferences */}
      <div className="px-5 mt-6">
        <h2 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-1">Preferences</h2>
        <div className="bg-card rounded-2xl shadow-card border border-border/40 overflow-hidden">
          <SettingRow icon={Globe} label="Language" desc="Communication language preference" value={language} onClick={handleLanguage} />
          <SettingRow icon={Bell} label="Notifications" desc="Consent change & expiry alerts" toggle toggleValue={notificationsOn} onClick={handleNotifications} />
          <SettingRow icon={History} label="Activity History" desc="Full consent audit trail" isLast onClick={handleActivityHistory} />
        </div>
      </div>


      {/* Support */}
      <div className="px-5 mt-6">
        <h2 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-1">Support</h2>
        <div className="bg-card rounded-2xl shadow-card border border-border/40 overflow-hidden">
          <SettingRow icon={AlertTriangle} label="Raise a Complaint" desc="Report unauthorised spam" highlight onClick={handleComplaint} />
          <SettingRow icon={HelpCircle} label="Help & FAQ" desc="How consent wallet works" isLast onClick={handleFAQ} />
        </div>
      </div>

      {/* Install App */}
      <div className="px-5 mt-6">
        <h2 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-1">Install App</h2>
        <div className="bg-card rounded-2xl shadow-card border border-border/40 overflow-hidden">
          <InstallAppRow />
        </div>
      </div>

      {/* Logout */}
      <div className="px-5 mt-8 flex flex-col items-center gap-3">
        <button
          onClick={async () => {
            await fetch('/api/auth/logout', { method: 'POST' });
            router.push('/login');
            router.refresh();
          }}
          className="flex items-center gap-2 text-destructive font-semibold text-sm hover:opacity-80 transition-opacity"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
        <p className="text-[11px] text-muted-foreground">Consent Wallet v1.0.0</p>
        <div className="flex items-center gap-1.5 mt-1">
          <span className="text-[10px] text-muted-foreground/60">Powered by</span>
          <img src={assetSrc(tanlaLogo)} alt="Tanla" className="h-3.5 w-auto object-contain" />
        </div>
      </div>

      {/* Language Picker Modal */}
      <AnimatePresence>
        {showLangPicker && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-end justify-center p-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              className="absolute inset-0 bg-foreground/20 backdrop-blur-sm"
              onClick={() => setShowLangPicker(false)}
              aria-label="Close language picker"
            />
            <motion.div
              className="relative bg-card rounded-t-2xl shadow-elevated w-full max-w-lg max-h-[70vh] flex flex-col"
              initial={{ y: '100%' }}
              animate={{ y: 0, transition: { type: 'spring', bounce: 0.2 } }}
              exit={{ y: '100%' }}
            >
              <div className="flex items-center justify-between px-5 pt-5 pb-3 flex-shrink-0">
                <h3 className="font-display font-bold text-base text-card-foreground">Select Language</h3>
                <button onClick={() => setShowLangPicker(false)} className="p-1.5 rounded-lg hover:bg-secondary transition-colors">
                  <X className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>
              <div className="px-5 pb-3 flex-shrink-0">
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-secondary border border-border/40">
                  <Search className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  <input
                    autoFocus
                    value={langSearch}
                    onChange={(e) => setLangSearch(e.target.value)}
                    placeholder="Search languages..."
                    className="flex-1 bg-transparent text-sm text-card-foreground placeholder:text-muted-foreground outline-none"
                  />
                </div>
              </div>
              <div className="px-5 pb-8 space-y-1 overflow-y-auto flex-1">
                {filteredLangs.map((lang) => (
                  <button
                    key={lang}
                    onClick={() => handleSelectLang(lang)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                      lang === language
                        ? 'bg-accent/10 text-accent'
                        : 'text-card-foreground hover:bg-secondary'
                    }`}
                  >
                    {lang}
                    {lang === language && <Check className="h-4 w-4 text-accent" />}
                  </button>
                ))}
                {filteredLangs.length === 0 && (
                  <p className="text-center text-sm text-muted-foreground py-6">No languages found</p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

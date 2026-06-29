'use client'

import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Home, Wallet, User, Sparkles } from 'lucide-react';

const tabs = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/wallet', label: 'My Wallet', icon: Wallet },
  { path: '/agent', label: 'Assistant', icon: Sparkles },
  { path: '/profile', label: 'Profile', icon: User },
];

function isTabActive(pathname: string, tabPath: string): boolean {
  if (tabPath === '/') return pathname === '/';
  return pathname === tabPath || pathname.startsWith(`${tabPath}/`);
}

export default function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();

  const show = tabs.some((tab) => isTabActive(pathname, tab.path));
  if (!show) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 frosted-surface border-t border-border/50 pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto">
        {tabs.map((tab) => {
          const isActive = isTabActive(pathname, tab.path);
          const Icon = tab.icon;
          return (
            <button
              key={tab.path}
              onClick={() => router.push(tab.path)}
              className="relative flex flex-col items-center gap-0.5 px-4 py-1 transition-colors"
            >
              <div className="relative flex flex-col items-center">
                {isActive && (
                  <motion.div
                    layoutId="bottomNavIndicator"
                    className="absolute -inset-x-3 -inset-y-1.5 rounded-2xl bg-accent/10"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
                  />
                )}
                <Icon
                  className={`relative z-10 h-5 w-5 transition-colors ${
                    isActive ? 'text-accent' : 'text-muted-foreground'
                  }`}
                />
                <span
                  className={`relative z-10 text-[10px] font-medium transition-colors ${
                    isActive ? 'text-accent' : 'text-muted-foreground'
                  }`}
                >
                  {tab.label}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

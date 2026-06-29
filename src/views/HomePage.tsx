'use client'

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Bell, AlertTriangle, ShieldCheck, Wallet, Shield, ChevronRight } from 'lucide-react';
import { useEnterprises } from '@/contexts/EnterpriseContext';
import { useBrand } from '@/contexts/BrandContext';
import { notifications } from '@/data/mockData';
import jioLogo from '@/assets/logos/jio.png';
import airtelLogo from '@/assets/logos/airtel.png';
import viLogo from '@/assets/logos/vi.png';
import tanlaIcon from '@/assets/logos/tanla-icon.png';
import { WiselyLogo } from '@/components/WiselyLogo';

const brandConfig = {
  jio: { name: 'Jio', logo: jioLogo },
  airtel: { name: 'Airtel', logo: airtelLogo },
  vi: { name: 'Vi', logo: viLogo },
  generic: { name: 'Consent', logo: tanlaIcon }
};

export default function HomePage() {
  const router = useRouter();
  const { brand, cycleBrand } = useBrand();
  const { enterprises, loading } = useEnterprises();
  const config = brandConfig[brand];
  const unreadCount = notifications.filter((n) => n.unread).length;
  const scrollRef = useRef<HTMLDivElement>(null);

  const activeCount = enterprises.filter(e => e.status === 'active').length;
  const pendingCount = enterprises.filter(e => e.status === 'pending').length;
  const revokedCount = enterprises.filter(e => e.status === 'revoked').length;

  const quickActions = [
    { icon: ShieldCheck, label: 'Review New Requests', desc: 'See who wants to get in touch', badge: pendingCount, path: '/wallet?filter=pending' },
    { icon: Wallet, label: 'My Approved Brands', desc: 'Manage the approved brands', path: '/wallet?filter=active' },
    { icon: AlertTriangle, label: 'Raise a Complaint', desc: 'Report unauthorised spam', path: '/complaint' },
  ];

  useEffect(() => { window.scrollTo(0, 0); }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    let animId: number;
    let scrollPos = 0;
    const speed = 0.3;
    const step = () => {
      scrollPos += speed;
      if (scrollPos >= el.scrollWidth - el.clientWidth) scrollPos = 0;
      el.scrollLeft = scrollPos;
      animId = requestAnimationFrame(step);
    };
    animId = requestAnimationFrame(step);
    const pause = () => cancelAnimationFrame(animId);
    const resume = () => { scrollPos = el.scrollLeft; animId = requestAnimationFrame(step); };
    el.addEventListener('touchstart', pause);
    el.addEventListener('touchend', resume);
    return () => { cancelAnimationFrame(animId); el.removeEventListener('touchstart', pause); el.removeEventListener('touchend', resume); };
  }, []);

  return (
    <div className="min-h-screen bg-background pb-24 relative overflow-x-hidden">
      <div className="absolute top-[-60px] right-[-40px] h-[200px] w-[200px] rounded-full bg-primary/5 blur-2xl pointer-events-none" />
      <div className="absolute top-[300px] left-[-80px] h-[250px] w-[250px] rounded-full bg-accent/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[200px] right-[-60px] h-[180px] w-[180px] rounded-full bg-primary/4 blur-2xl pointer-events-none" />

      {/* Sticky Header */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg px-5 pt-6 pb-2 flex items-center justify-between max-w-lg mx-auto">
        <div className="flex items-center gap-3">
          <button onClick={cycleBrand} className="cursor-pointer">
            <div className="h-9 w-9 rounded-full bg-primary flex items-center justify-center">
              <WiselyLogo className="h-5 w-5" color="#ffffff" />
            </div>
          </button>
          <div>
            <p className="font-display font-bold text-foreground leading-tight text-base">Consent Wallet</p>
            <p className="text-[11px] text-muted-foreground">Stop spam. Stay in control.</p>
          </div>
        </div>
        <button onClick={() => router.push('/notifications')} className="relative p-2 rounded-xl bg-card shadow-card">
          <Bell className="h-5 w-5 text-foreground" />
          {unreadCount > 0 && (
            <>
              <span className="absolute top-1.5 right-1.5 h-2.5 w-2.5 rounded-full bg-destructive" />
              <span className="absolute top-1.5 right-1.5 h-2.5 w-2.5 rounded-full bg-destructive animate-ping-slow" />
            </>
          )}
        </button>
      </div>

      {/* Hero */}
      <div className="px-5 mt-[84px]">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}
          className="hero-gradient rounded-2xl p-5 pb-5 relative overflow-hidden shadow-card">
          <div className="absolute -top-8 -right-8 h-28 w-28 rounded-full bg-primary-foreground/10" />
          <div className="absolute -bottom-6 -left-6 h-20 w-20 rounded-full bg-primary-foreground/8" />
          <p className="relative font-medium text-primary-foreground/80 mb-1 text-sm">Hello there 👋</p>
          <h1 className="relative text-[22px] font-display font-bold leading-tight mb-2 text-primary-foreground">
            Choose which brands can<br />message & call you
          </h1>
          <p className="relative text-xs text-primary-foreground/70 leading-relaxed max-w-[85%]">
            One place to manage all marketing messages & calls from brands.
          </p>
        </motion.div>
      </div>

      {/* Stats */}
      <div className="px-5 mt-4">
        <div className="grid grid-cols-3 gap-2.5">
          <motion.button initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            onClick={() => router.push('/wallet')}
            className="bg-card rounded-2xl p-3.5 border border-border/50 shadow-sm text-center">
            <span className="text-xl font-display font-bold text-green-600 tabular-nums">{activeCount}</span>
            <p className="text-[10px] text-muted-foreground font-medium mt-0.5">Approved</p>
          </motion.button>
          <motion.button initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            onClick={() => router.push('/wallet?filter=pending')}
            className="bg-card rounded-2xl p-3.5 border border-border/50 shadow-sm text-center">
            <span className="text-xl font-display font-bold text-warning tabular-nums">{pendingCount}</span>
            <p className="text-[10px] text-muted-foreground font-medium mt-0.5">New Requests</p>
          </motion.button>
          <motion.button initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            onClick={() => router.push('/wallet?filter=revoked')}
            className="bg-card rounded-2xl p-3.5 border border-border/50 shadow-sm text-center">
            <span className="text-xl font-display font-bold text-destructive tabular-nums">{revokedCount}</span>
            <p className="text-[10px] text-muted-foreground font-medium mt-0.5">Revoked</p>
          </motion.button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-5 mt-6">
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Quick Actions</h2>
        <div className="flex flex-col gap-2.5">
          {quickActions.map((action, i) => (
            <motion.button
              key={action.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 * i + 0.3 }}
              onClick={() => router.push(action.path)}
              className="text-left px-4 py-3.5 flex items-center gap-3.5 active:scale-[0.98] transition-all rounded-2xl backdrop-blur-xl bg-card/60 border border-border/50 shadow-sm hover:shadow-md">
              <div className="relative h-10 w-10 rounded-xl bg-muted flex items-center justify-center flex-shrink-0">
                <action.icon className="h-[18px] w-[18px] text-foreground" />
                {action.badge > 0 && (
                  <span className="absolute -top-1 -right-1 h-[18px] w-[18px] rounded-full bg-destructive text-destructive-foreground text-[9px] font-bold flex items-center justify-center ring-2 ring-card/80">
                    {action.badge}
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-display font-semibold text-[13px] text-card-foreground">{action.label}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">{action.desc}</p>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground/40 flex-shrink-0" />
            </motion.button>
          ))}
        </div>
      </div>

      {/* Brands Carousel */}
      <div className="px-5 mt-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Who can contact you</h2>
          <button onClick={() => router.push('/wallet?filter=active')} className="text-xs font-semibold text-accent">View all →</button>
        </div>
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : (
          <div ref={scrollRef} className="flex gap-3 overflow-x-auto pb-2 -mx-5 px-5 scrollbar-hide">
            {enterprises.filter((e) => {
              if (e.status === 'revoked') return false;
              const channels = [...new Set(e.brands.flatMap((b) => b.lobs.filter((l) => l.consentEnabled).flatMap((l) => l.preferredChannels)))];
              return channels.length > 0;
            }).slice(0, 4).map((ent, i) => (
              <motion.button
                key={ent.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * i + 0.5 }}
                onClick={() => router.push(`/enterprise/${ent.id}`)}
                className="min-w-[260px] bg-card rounded-2xl border border-border shadow-card flex-shrink-0 text-left p-4 hover:shadow-elevated transition-all">
                <div className="flex items-center gap-3">
                  <img src={ent.logo} alt={ent.name} className="h-14 w-14 rounded-2xl bg-secondary object-cover flex-shrink-0 p-2 border border-border" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-[15px] text-card-foreground leading-tight">{ent.name}</p>
                        {(() => {
                          const activeLobNames = ent.brands.flatMap((b) => b.lobs).filter((l) => l.consentEnabled).map((l) => l.name);
                          return (
                            <p className="text-xs text-muted-foreground mt-0.5 truncate">
                              {activeLobNames.length === 0 ? 'No Consents' : (
                                <>{activeLobNames.slice(0, 2).join(', ')}{activeLobNames.length > 2 && <span className="ml-1 inline-flex items-center px-1.5 py-0 rounded-full text-[10px] font-semibold bg-secondary text-muted-foreground">+{activeLobNames.length - 2}</span>}</>
                              )}
                            </p>
                          );
                        })()}
                        {(() => {
                          const channels = [...new Set(ent.brands.flatMap((b) => b.lobs.filter((l) => l.consentEnabled).flatMap((l) => l.preferredChannels)))];
                          return channels.length > 0 ? (
                            <div className="flex flex-wrap gap-1 mt-1.5">
                              {channels.map((ch) => (
                                <span key={ch} className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-secondary text-muted-foreground">{ch}</span>
                              ))}
                            </div>
                          ) : null;
                        })()}
                      </div>
                      <span className="flex-shrink-0 px-3 py-1 rounded-full text-[11px] font-semibold self-start bg-green-500/10 text-green-600">Active</span>
                    </div>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

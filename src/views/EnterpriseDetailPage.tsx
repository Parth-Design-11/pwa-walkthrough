'use client'

import { useState, useRef, useEffect } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, MoreHorizontal, ChevronDown, ShieldOff, Check, History, Ban, ShieldCheck } from 'lucide-react';
import { useEnterprises } from '@/contexts/EnterpriseContext';
import type { LOB, Brand } from '@/server/wallet-types';
import ConfirmDialog from '@/components/ConfirmDialog';
import { toast } from 'sonner';

function getStatusInfo(lob: LOB): { label: string; className: string } {
  if (!lob.consentEnabled) {
    return { label: 'Revoked', className: 'text-destructive' };
  }
  if (!lob.validTill) {
    return { label: 'Active', className: 'text-green-600' };
  }
  const now = new Date();
  const expiry = new Date(lob.validTill);
  const diffDays = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { label: 'Expired', className: 'text-destructive' };
  if (diffDays <= 30) return { label: `Expiring in ${diffDays}d`, className: 'text-orange-500' };
  return { label: `${diffDays} days to expire`, className: 'text-green-600' };
}

function LOBItem({ lob, onToggle, onChannelChange, isLast }: {
  lob: LOB;
  onToggle: (id: string) => void;
  onChannelChange: (id: string, channels: string[]) => void;
  isLast: boolean;
}) {
  return (
    <div className="relative flex gap-3">
      <div className="flex flex-col items-center pt-2">
        <div className={`h-2.5 w-2.5 rounded-full flex-shrink-0 ${lob.consentEnabled ? 'bg-muted-foreground/40' : 'bg-muted-foreground/30'}`} />
        <div className={`w-px mt-1 ${isLast ? 'h-4' : 'flex-1'} bg-border/50`} />
      </div>
      <motion.div layout className={`flex-1 min-w-0 ${!isLast ? 'pb-5 mb-3 border-b border-border' : 'pb-2'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            <div className="min-w-0">
              <span className="font-display font-semibold text-card-foreground block leading-tight text-base">{lob.name}</span>
            </div>
          </div>
          <button
            onClick={() => onToggle(lob.id)}
            className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 ${lob.consentEnabled ? 'bg-green-500' : 'bg-muted'}`}>
            <motion.div
              className="absolute top-0.5 h-5 w-5 rounded-full bg-card shadow-card"
              animate={{ left: lob.consentEnabled ? '20px' : '2px' }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }} />
          </button>
        </div>
        <AnimatePresence>
          {lob.consentEnabled && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-visible">
              <div className="mt-1.5 flex flex-col gap-2.5">
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase font-semibold tracking-wider mb-1.5">Preferred Channels</p>
                  <div className="flex flex-wrap items-center gap-2">
                    {lob.availableChannels.map((ch) => {
                      const isSelected = lob.preferredChannels.includes(ch);
                      return (
                        <button
                          key={ch}
                          onClick={() => {
                            const next = isSelected
                              ? lob.preferredChannels.filter((c) => c !== ch)
                              : [...lob.preferredChannels, ch];
                            onChannelChange(lob.id, next);
                          }}
                          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-medium transition-all ${
                            isSelected
                              ? 'bg-[hsl(var(--chip-active)/0.1)] text-[hsl(var(--chip-active))] ring-1 ring-[hsl(var(--chip-active)/0.4)]'
                              : 'bg-secondary text-muted-foreground'
                          }`}>
                          <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center transition-colors ${
                            isSelected ? 'border-[hsl(var(--chip-active))] bg-[hsl(var(--chip-active))]' : 'border-muted-foreground/30 bg-transparent'
                          }`}>
                            {isSelected && <Check className="h-2.5 w-2.5 text-white" />}
                          </div>
                          {ch}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase font-semibold tracking-wider mb-1.5">Consent Benefits</p>
                  <div className="flex flex-wrap gap-1.5">
                    {lob.perks.map((perk) => (
                      <span key={perk} className="px-2.5 py-1 rounded-full text-[10px] font-medium bg-secondary/60 text-muted-foreground">
                        {perk}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

function BrandSection({ brand, onToggleLOB, onChannelChange, onRevokeBrand }: {
  brand: Brand;
  onToggleLOB: (lobId: string) => void;
  onChannelChange: (lobId: string, channels: string[]) => void;
  onRevokeBrand: (brandId: string) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const [showActions, setShowActions] = useState(false);
  const actionsRef = useRef<HTMLDivElement>(null);
  const activeLobs = brand.lobs.filter((l) => l.consentEnabled).length;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (actionsRef.current && !actionsRef.current.contains(e.target as Node)) setShowActions(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <motion.div layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl bg-card shadow-card border border-border/40 overflow-visible">
      <div className={`flex items-center gap-3 p-3 card-header-gradient cursor-pointer rounded-t-2xl ${!expanded ? 'rounded-b-2xl' : ''}`} onClick={() => setExpanded(!expanded)}>
        <img src={brand.logo} alt={brand.name} className="h-12 w-12 rounded-xl bg-primary-foreground/15 object-cover p-2 border border-primary-foreground/20 flex-shrink-0" />
        <div className="flex-1 min-w-0 space-y-0 my-px">
          <div className="flex items-center gap-1.5">
            <p className="font-display font-bold text-sm card-header-text">{brand.name}</p>
            <motion.div animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
              <ChevronDown className="h-3.5 w-3.5 card-header-text-muted" />
            </motion.div>
          </div>
          <span className="text-[10px] font-medium card-header-text-muted">
            {activeLobs}/{brand.lobs.length} active
          </span>
        </div>
        <div className="relative" ref={actionsRef}>
          <button onClick={(e) => { e.stopPropagation(); setShowActions(!showActions); }} className="p-2 rounded-xl hover:bg-primary-foreground/15 transition-colors">
            <MoreHorizontal className="h-4 w-4 card-header-text" />
          </button>
          <AnimatePresence>
            {showActions && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -4 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-full mt-1 z-50 bg-card rounded-xl border border-border shadow-elevated overflow-hidden min-w-[160px]">
                <button
                  onClick={() => { onRevokeBrand(brand.id); setShowActions(false); }}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-destructive hover:bg-destructive/10 transition-colors">
                  <ShieldOff className="h-3.5 w-3.5" /> Revoke all
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden pl-4 pr-4 pt-3 pb-3">
            {brand.lobs.map((lob, i) => (
              <LOBItem key={lob.id} lob={lob} onToggle={onToggleLOB} onChannelChange={onChannelChange} isLast={i === brand.lobs.length - 1} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function EnterpriseDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const searchParams = useSearchParams();
  const { enterprises, revokeLOB, grantLOB, updateChannels, revokeEnterprise, approveEnterprise, revokeBrand, loading } = useEnterprises();
  const enterprise = enterprises.find((e) => e.id === id);

  const [confirmRevoke, setConfirmRevoke] = useState(false);
  const [confirmApproveAll, setConfirmApproveAll] = useState(false);
  const [confirmBrandRevoke, setConfirmBrandRevoke] = useState<string | null>(null);
  const [confirmLobToggle, setConfirmLobToggle] = useState<string | null>(null);

  // If we landed here from Wisely (or any deep link) with ?grant=<lobId>,
  // automatically open the consent prompt for that LOB.
  const grantParam = searchParams.get('grant');
  useEffect(() => {
    if (!grantParam || !enterprise) return;
    const lob = enterprise.brands.flatMap((b) => b.lobs).find((l) => l.id === grantParam);
    if (lob && !lob.consentEnabled) {
      setConfirmLobToggle(grantParam);
    }
    // consume the param so refresh/back doesn't reopen the dialog
    const next = new URLSearchParams(searchParams.toString());
    next.delete('grant');
    router.replace(`/enterprise/${id}${next.toString() ? `?${next.toString()}` : ''}`);
  }, [grantParam, enterprise, searchParams, router, id]);

  if (loading) {
    return <div className="p-5 text-center text-muted-foreground">Loading...</div>;
  }

  if (!enterprise) {
    return <div className="p-5 text-center text-muted-foreground">Enterprise not found</div>;
  }

  const brandData = enterprise.brands;
  const allRevoked = brandData.every((b) => b.lobs.every((l) => !l.consentEnabled));
  const totalBrands = brandData.length;

  const handleToggleLOB = (lobId: string) => setConfirmLobToggle(lobId);

  const confirmToggleLOB = async (_reason?: string, selectedChannels?: string[]) => {
    if (!confirmLobToggle) return;
    const lob = brandData.flatMap((b) => b.lobs).find((l) => l.id === confirmLobToggle);
    if (!lob) return;

    try {
      if (lob.consentEnabled) {
        await revokeLOB(confirmLobToggle);
        toast.success(`Consent revoked for ${lob.name}`);
      } else {
        await grantLOB(confirmLobToggle, selectedChannels ?? ['SMS']);
        toast.success(`Consent granted for ${lob.name}`);
      }
    } catch {
      toast.error('Failed to update consent');
    }
    setConfirmLobToggle(null);
  };

  const handleChannelChange = async (lobId: string, channels: string[]) => {
    try {
      await updateChannels(lobId, channels);
      toast.success('Channel preferences updated');
    } catch {
      toast.error('Failed to update channels');
    }
  };

  const handleRevokeBrand = (brandId: string) => setConfirmBrandRevoke(brandId);

  const confirmBrandRevokeAction = async () => {
    if (!confirmBrandRevoke) return;
    try {
      await revokeBrand(confirmBrandRevoke);
      const brand = brandData.find((b) => b.id === confirmBrandRevoke);
      toast.success(`All consents revoked for ${brand?.name}`);
    } catch {
      toast.error('Failed to revoke brand');
    }
    setConfirmBrandRevoke(null);
  };

  const handleRevokeAll = async () => {
    try {
      await revokeEnterprise(enterprise.id);
      toast.success(`All consents revoked for ${enterprise.name}`);
    } catch {
      toast.error('Failed to revoke all');
    }
    setConfirmRevoke(false);
  };

  const handleApproveAll = async () => {
    try {
      await approveEnterprise(enterprise.id);
      toast.success(`All consents approved for ${enterprise.name}`);
    } catch {
      toast.error('Failed to approve all');
    }
    setConfirmApproveAll(false);
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="hero-gradient rounded-b-3xl px-5 pt-8 pb-5 text-primary-foreground">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="p-2 rounded-xl bg-primary-foreground/15 hover:bg-primary-foreground/25 transition-all flex-shrink-0">
            <ArrowLeft className="h-4 w-4 text-primary-foreground" />
          </button>
          <div className="flex-1 min-w-0 flex items-center gap-3">
            <img src={enterprise.logo} alt={enterprise.name} className="h-14 w-14 rounded-xl bg-primary-foreground/15 object-cover p-2 border border-primary-foreground/20 flex-shrink-0" />
            <div className="min-w-0 space-y-0">
              <h1 className="font-display font-bold text-lg text-primary-foreground leading-tight truncate">{enterprise.name}</h1>
              <span className="text-xs text-primary-foreground/70 leading-tight">Consent across {totalBrands} brands</span>
            </div>
          </div>
          <button onClick={() => router.push(`/activity?enterprise=${id}`)} className="p-2 rounded-xl bg-primary-foreground/15 hover:bg-primary-foreground/25 transition-all flex-shrink-0">
            <History className="h-4 w-4 text-primary-foreground" />
          </button>
        </div>
      </div>

      <div className="px-4 mt-6">
        <div className="space-y-4">
          {[...brandData]
            .sort((a, b) => {
              const aHasIssues = a.lobs.some((l) => !l.consentEnabled);
              const bHasIssues = b.lobs.some((l) => !l.consentEnabled);
              if (aHasIssues && !bHasIssues) return -1;
              if (!aHasIssues && bHasIssues) return 1;
              return 0;
            })
            .map((brand) => (
              <BrandSection
                key={brand.id}
                brand={brand}
                onToggleLOB={handleToggleLOB}
                onChannelChange={handleChannelChange}
                onRevokeBrand={handleRevokeBrand}
              />
            ))}
        </div>
      </div>

      <div className="px-5 mt-6 flex justify-center">
        {allRevoked ? (
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => setConfirmApproveAll(true)}
            className="px-5 h-10 rounded-xl bg-card border border-green-500/30 text-green-600 font-display font-semibold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-card">
            <ShieldCheck className="h-3.5 w-3.5" /> Approve all
          </motion.button>
        ) : (
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => setConfirmRevoke(true)}
            className="px-5 h-10 rounded-xl bg-card border border-destructive/30 text-destructive font-display font-semibold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-card">
            <Ban className="h-3.5 w-3.5" /> Revoke all
          </motion.button>
        )}
      </div>

      <ConfirmDialog open={confirmRevoke} title="Revoke All Consents?" description={`This will stop ${enterprise.name} from sending you any updates.`} confirmLabel="Revoke All" variant="destructive" showReasons onConfirm={handleRevokeAll} onCancel={() => setConfirmRevoke(false)} />
      <ConfirmDialog open={confirmApproveAll} title="Approve All Consents?" description={`This will allow ${enterprise.name} to send you updates across all business lines.`} confirmLabel="Approve All" variant="success" onConfirm={handleApproveAll} onCancel={() => setConfirmApproveAll(false)} />
      <ConfirmDialog open={!!confirmBrandRevoke} title="Revoke Brand Consents?" description="All Businesses (LOBs) under this brand will have their consent revoked." confirmLabel="Revoke" variant="destructive" showReasons onConfirm={confirmBrandRevokeAction} onCancel={() => setConfirmBrandRevoke(null)} />
      {(() => {
        const lob = confirmLobToggle ? brandData.flatMap((b) => b.lobs).find((l) => l.id === confirmLobToggle) : null;
        const isRevoking = lob?.consentEnabled;
        return (
          <ConfirmDialog
            open={!!confirmLobToggle}
            title={isRevoking ? "Revoke Consent?" : "Approve Consent"}
            description={isRevoking ? "You will lose out on promotions from this business line" : "Select the channels you wish to receive communication from"}
            confirmLabel={isRevoking ? "Revoke" : "Yes, Approve Selected"}
            variant={isRevoking ? "destructive" : "success"}
            showReasons={!!isRevoking}
            showChannels={!isRevoking}
            availableChannels={lob?.availableChannels ?? []}
            onConfirm={confirmToggleLOB}
            onCancel={() => setConfirmLobToggle(null)}
          />
        );
      })()}
    </div>
  );
}

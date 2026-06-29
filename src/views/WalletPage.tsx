'use client'

import { useState, useMemo, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, History, X, ShieldCheck, SlidersHorizontal, ChevronDown } from 'lucide-react';
import { useEnterprises } from '@/contexts/EnterpriseContext';
import { FilterCheckboxRow, filterOptionId } from '@/components/FilterCheckboxRow';
import type { Enterprise } from '@/server/wallet-types';
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetClose,
} from '@/components/ui/sheet';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

type Filter = 'all' | 'pending' | 'active' | 'revoked';

const VALID_FILTERS = new Set<Filter>(['all', 'pending', 'active', 'revoked']);

const statusOrder: Record<string, number> = { pending: 0, active: 1, revoked: 2 };
const statusBadgeStyle: Record<string, string> = {
  active: 'bg-green-500/10 text-green-600',
  expiring: 'bg-amber-500/10 text-amber-600',
  pending: 'bg-amber-500/10 text-amber-600',
  revoked: 'bg-red-500/10 text-red-600',
};

type ComputedEnterprise = Enterprise & {
  preferredChannels: string[];
  allChannelsForFilter: string[];
  activeLobNames: string[];
  activeConsents: number;
};

function collectUniqueChannels(enterprises: Enterprise[]): string[] {
  const channels = new Set<string>();
  for (const enterprise of enterprises) {
    for (const brand of enterprise.brands) {
      for (const lob of brand.lobs) {
        for (const channel of lob.availableChannels) {
          channels.add(channel);
        }
      }
    }
  }
  return [...channels].sort((a, b) => a.localeCompare(b));
}

function computeEnterpriseRow(ent: Enterprise): ComputedEnterprise {
  const allLobs = ent.brands.flatMap((b) => b.lobs);
  const activeLobs = allLobs.filter((l) => l.consentEnabled);
  const preferredChannels = Array.from(new Set(activeLobs.flatMap((l) => l.preferredChannels)));
  const allChannelsForFilter = Array.from(
    new Set(allLobs.flatMap((l) => [...l.availableChannels, ...l.preferredChannels])),
  );
  const activeLobNames = activeLobs.map((l) => l.name);
  return { ...ent, preferredChannels, allChannelsForFilter, activeLobNames, activeConsents: activeLobs.length };
}

function matchesWalletFilter(
  ent: ComputedEnterprise,
  filter: Filter,
  search: string,
  selectedIndustries: string[],
  selectedChannels: string[],
): boolean {
  if (filter === 'active' && ent.status !== 'active') return false;
  if (filter === 'pending' && ent.status !== 'pending') return false;
  if (filter === 'revoked' && ent.status !== 'revoked') return false;
  if (search && !ent.name.toLowerCase().includes(search.toLowerCase())) return false;
  if (selectedIndustries.length > 0 && !selectedIndustries.includes(ent.industry)) return false;
  if (selectedChannels.length > 0 && !selectedChannels.some((ch) => ent.allChannelsForFilter.includes(ch))) {
    return false;
  }
  return true;
}

function getEmptyStateMessage(filter: Filter, activeFilterCount: number): string {
  if (activeFilterCount > 0) return 'No enterprises match your filters';
  if (filter === 'all') return 'No records found';
  if (filter === 'pending') return 'No records pending';
  if (filter === 'active') return 'No active records';
  return 'No revoked records';
}

export default function WalletPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialFilter = (searchParams.get('filter') as Filter) || 'all';
  const [filter, setFilter] = useState<Filter>(
    VALID_FILTERS.has(initialFilter) ? initialFilter : 'all',
  );
  const [search, setSearch] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showFilterSheet, setShowFilterSheet] = useState(false);
  const [openSection, setOpenSection] = useState<'industry' | 'channel' | null>(null);
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>([]);
  const [selectedChannels, setSelectedChannels] = useState<string[]>([]);
  const { enterprises, loading } = useEnterprises();

  useEffect(() => {
    const param = searchParams.get('filter') as Filter | null;
    if (param && VALID_FILTERS.has(param)) {
      setFilter(param);
    }
  }, [searchParams]);

  const allIndustries = useMemo(
    () => Array.from(new Set(enterprises.map((e) => e.industry))).sort((a, b) => a.localeCompare(b)),
    [enterprises],
  );
  const allChannels = useMemo(() => collectUniqueChannels(enterprises), [enterprises]);

  const activeFilterCount = selectedIndustries.length + selectedChannels.length;

  const toggleIndustry = (ind: string) =>
    setSelectedIndustries(prev => prev.includes(ind) ? prev.filter(i => i !== ind) : [...prev, ind]);
  const toggleChannel = (ch: string) =>
    setSelectedChannels(prev => prev.includes(ch) ? prev.filter(c => c !== ch) : [...prev, ch]);

  const computed = useMemo(
    () => enterprises.map(computeEnterpriseRow),
    [enterprises],
  );

  const filters = [
    { key: 'all' as Filter, label: 'All', count: computed.length },
    { key: 'pending' as Filter, label: 'Pending', count: computed.filter(e => e.status === 'pending').length },
    { key: 'active' as Filter, label: 'Active', count: computed.filter(e => e.status === 'active').length },
    { key: 'revoked' as Filter, label: 'Revoked', count: computed.filter(e => e.status === 'revoked').length },
  ];

  const filtered = computed
    .filter((e) => matchesWalletFilter(e, filter, search, selectedIndustries, selectedChannels))
    .sort((a, b) => (statusOrder[a.status] ?? 99) - (statusOrder[b.status] ?? 99));

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="hero-gradient rounded-b-3xl px-5 pt-8 pb-6 text-primary-foreground sticky top-0 z-50">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">My Wallet</h1>
            <p className="text-sm text-primary-foreground/70 mt-1">Manage your consents</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setShowSearch(!showSearch)} className={`p-2.5 rounded-xl transition-all ${showSearch ? 'bg-primary-foreground text-accent' : 'bg-primary-foreground/15 text-primary-foreground hover:bg-primary-foreground/25'}`}>
              {showSearch ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
            </button>
            <button onClick={() => router.push('/activity')} className="p-2.5 rounded-xl bg-primary-foreground/15 text-primary-foreground hover:bg-primary-foreground/25 transition-all">
              <History className="h-4 w-4" />
            </button>
          </div>
        </div>
        <AnimatePresence>
          {showSearch && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <input autoFocus value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search enterprises..."
                className="w-full mt-4 h-11 px-4 rounded-xl bg-primary-foreground/15 border border-primary-foreground/20 text-sm text-primary-foreground placeholder:text-primary-foreground/50 focus:outline-none" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="px-5 pt-4 pb-2 flex gap-2 overflow-x-auto scrollbar-hide sticky top-0 z-20 bg-background items-center">
        <button onClick={() => setShowFilterSheet(true)} className={`flex-shrink-0 p-2 rounded-full transition-all relative ${activeFilterCount > 0 ? 'bg-foreground text-background' : 'bg-card border border-border text-muted-foreground hover:text-foreground'}`}>
          <SlidersHorizontal className="h-3.5 w-3.5" />
          {activeFilterCount > 0 && <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-destructive text-destructive-foreground text-[9px] font-bold flex items-center justify-center">{activeFilterCount}</span>}
        </button>
        {filters.map((f) => (
          <button key={f.key} onClick={() => setFilter(f.key)} className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-semibold transition-all ${filter === f.key ? 'bg-foreground text-background' : 'bg-card border border-border text-muted-foreground hover:text-foreground'}`}>
            {f.label} ({f.count})
          </button>
        ))}
      </div>

      <Sheet open={showFilterSheet} onOpenChange={setShowFilterSheet}>
        <SheetContent side="left" className="w-80 p-0 [&>button:last-child]:hidden">
          <SheetHeader className="px-5 pt-5 pb-3 border-b border-border">
            <div className="flex items-center justify-between">
              <SheetTitle className="text-lg font-bold text-foreground">Filters</SheetTitle>
              <div className="flex items-center gap-3">
                {activeFilterCount > 0 && <button onClick={() => { setSelectedIndustries([]); setSelectedChannels([]); }} className="text-xs font-semibold text-destructive hover:underline">Clear all</button>}
                <SheetClose className="rounded-sm opacity-70 hover:opacity-100 transition-opacity"><X className="h-4 w-4" /><span className="sr-only">Close</span></SheetClose>
              </div>
            </div>
            <SheetDescription className="sr-only">Filter enterprises by industry or channel</SheetDescription>
          </SheetHeader>
          <div className="py-2">
            <Collapsible open={openSection === 'channel'} onOpenChange={(open) => setOpenSection(open ? 'channel' : null)}>
              <CollapsibleTrigger asChild>
                <button
                  type="button"
                  className="w-full flex items-center justify-between px-5 py-4 hover:bg-secondary/50 transition-colors cursor-pointer text-left"
                >
                  <div>
                    <p className="text-sm font-semibold text-foreground">Channel</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{selectedChannels.length === 0 ? 'All channels' : `${selectedChannels.length} selected`}</p>
                  </div>
                  <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${openSection === 'channel' ? 'rotate-180' : ''}`} />
                </button>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="px-5 pb-2 space-y-1">
                  {allChannels.map((ch) => (
                    <FilterCheckboxRow
                      key={ch}
                      id={filterOptionId('filter-channel', ch)}
                      label={ch}
                      checked={selectedChannels.includes(ch)}
                      onCheckedChange={() => toggleChannel(ch)}
                    />
                  ))}
                </div>
              </CollapsibleContent>
            </Collapsible>
            <div className="h-px bg-border mx-5" />
            <Collapsible open={openSection === 'industry'} onOpenChange={(open) => setOpenSection(open ? 'industry' : null)}>
              <CollapsibleTrigger asChild>
                <button
                  type="button"
                  className="w-full flex items-center justify-between px-5 py-4 hover:bg-secondary/50 transition-colors cursor-pointer text-left"
                >
                  <div>
                    <p className="text-sm font-semibold text-foreground">Industry</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{selectedIndustries.length === 0 ? 'All industries' : `${selectedIndustries.length} selected`}</p>
                  </div>
                  <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${openSection === 'industry' ? 'rotate-180' : ''}`} />
                </button>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="px-5 pb-2 space-y-1">
                  {allIndustries.map((ind) => (
                    <FilterCheckboxRow
                      key={ind}
                      id={filterOptionId('filter-industry', ind)}
                      label={ind}
                      checked={selectedIndustries.includes(ind)}
                      onCheckedChange={() => toggleIndustry(ind)}
                    />
                  ))}
                </div>
              </CollapsibleContent>
            </Collapsible>
          </div>
        </SheetContent>
      </Sheet>

      <div className="px-5 mt-3 space-y-3">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <p className="text-sm text-muted-foreground">Loading consents...</p>
          </div>
        ) : filtered.map((ent, i) => (
          <motion.button key={ent.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04, duration: 0.3 }}
            onClick={() => router.push(`/enterprise/${ent.id}`)}
            className="w-full p-4 bg-card rounded-2xl border border-border shadow-card text-left hover:shadow-elevated hover:border-foreground/10 transition-all">
            <div className="flex items-center gap-3">
              <img src={ent.logo} alt={ent.name} className="h-14 w-14 rounded-2xl bg-secondary object-cover flex-shrink-0 p-2 border border-border" />
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-[15px] text-card-foreground leading-tight">{ent.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 truncate">
                      {ent.activeLobNames.length === 0 ? 'No Consents' : (
                        <>{ent.activeLobNames.slice(0, 2).join(', ')}{ent.activeLobNames.length > 2 && <span className="ml-1 inline-flex items-center px-1.5 py-0 rounded-full text-[10px] font-semibold bg-secondary text-muted-foreground">+{ent.activeLobNames.length - 2}</span>}</>
                      )}
                    </p>
                    {ent.preferredChannels.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {ent.preferredChannels.map((ch) => (
                          <span key={ch} className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-secondary text-muted-foreground">{ch}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <span className={`flex-shrink-0 px-3 py-1 rounded-full text-[11px] font-semibold self-start ${statusBadgeStyle[ent.status] ?? statusBadgeStyle.active}`}>
                    {ent.statusLabel}
                  </span>
                </div>
              </div>
            </div>
          </motion.button>
        ))}
        {!loading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <ShieldCheck className="h-10 w-10 text-muted-foreground/30 mb-3" />
            <p className="text-sm font-medium text-muted-foreground">
              {getEmptyStateMessage(filter, activeFilterCount)}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

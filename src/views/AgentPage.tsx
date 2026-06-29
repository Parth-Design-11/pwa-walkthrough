'use client'

import { useEffect, useRef, useState, useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowUp, Compass, History, Plus, MessageSquare, Trash2 } from 'lucide-react';
import { resolveLogoUrl } from '@/lib/logoResolver';
import { WiselyLogo } from '@/components/WiselyLogo';
import { useEnterprises } from '@/contexts/EnterpriseContext';
import type { Enterprise, Brand, LOB } from '@/server/wallet-types';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from '@/components/ui/carousel';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  listThreads,
  getThread,
  saveThread,
  deleteThread,
  newThreadId,
  deriveTitle,
  type StoredMessage,
} from '@/lib/chatThreads';

type Offer = {
  lob_id: string;
  lob_name: string;
  brand_id: string;
  brand_name: string;
  brand_logo: string | null;
  enterprise_id: string;
  enterprise_name: string;
  category: string | null;
  perks: string[];
  available_channels: string[];
  match_reason: string;
};

type Message = {
  id: string;
  role: 'user' | 'agent';
  content: string;
  intent?: 'consent' | 'discovery' | 'chat';
  category?: string;
  offers?: Offer[];
  searching?: boolean;
};

function toStoredMessages(messages: Message[]): StoredMessage[] {
  return messages.map(({ id, role, content, intent, category, offers }) => ({
    id,
    role,
    content,
    intent,
    category,
    offers,
  }));
}

const quickReplies = [
  { label: 'Find better health insurance', discovery: true },
  { label: 'Show me credit cards', discovery: true },
  { label: 'Which consents expire soon?', discovery: false },
  { label: 'Show revoked consents', discovery: false },
];

// ---------- Discovery powered by real enterprises ----------
const CATEGORY_KEYWORDS: Record<string, string[]> = {
  'health insurance': ['health', 'medical', 'mediclaim', 'hospital'],
  'credit card': ['credit card', 'cc ', ' cc', 'rewards card', 'card'],
  'personal loan': ['loan', 'borrow', 'cash'],
  'investments': ['invest', 'stock', 'mutual fund', 'demat', 'trading'],
  'motor insurance': ['car insurance', 'bike insurance', 'vehicle', 'motor'],
  'banking': ['bank', 'account', 'savings', 'deposit'],
  'shopping': ['shopping', 'retail', 'ecommerce', 'store'],
  'travel': ['travel', 'flight', 'hotel', 'airline'],
  'telecom': ['telecom', 'mobile', 'broadband', 'internet'],
};

type ClassifyResult = {
  intent: 'consent' | 'discovery' | 'chat';
  category: string;
  offers: Offer[];
  reply: string;
};

function isLobMatch(
  matchedCategory: string,
  rawText: string,
  lobHay: string,
  brandHay: string,
  entHay: string,
  industryHit: boolean,
  brandHit: boolean,
): boolean {
  if (matchedCategory && lobHay.includes(matchedCategory)) return true;
  if (industryHit || brandHit) return true;
  if (matchedCategory) return false;
  return rawText.split(/\s+/).some(
    (w) => w.length > 3 && (lobHay.includes(w) || brandHay.includes(w) || entHay.includes(w)),
  );
}

function getMatchReason(industryHit: boolean, ent: Enterprise, brand: Brand): string {
  if (industryHit) return `Matches your search in ${ent.industry}`;
  return `Recommended ${brand.category || 'offer'}`;
}

function buildOfferFromLob(
  lob: LOB,
  brand: Brand,
  ent: Enterprise,
  matchedCategory: string,
  rawText: string,
  industryHit: boolean,
  brandHit: boolean,
): Offer | null {
  if (lob.consentEnabled) return null;

  const t = rawText.toLowerCase();
  const brandHay = `${brand.category ?? ''} ${brand.name ?? ''}`.toLowerCase();
  const entHay = `${ent.industry ?? ''} ${ent.name ?? ''}`.toLowerCase();
  const lobHay = lob.name.toLowerCase();

  if (!isLobMatch(matchedCategory, t, lobHay, brandHay, entHay, industryHit, brandHit)) {
    return null;
  }

  return {
    lob_id: lob.id,
    lob_name: lob.name,
    brand_id: brand.id,
    brand_name: brand.name,
    brand_logo: brand.logo,
    enterprise_id: ent.id,
    enterprise_name: ent.name,
    category: brand.category || ent.industry || matchedCategory || null,
    perks: lob.perks ?? [],
    available_channels: lob.availableChannels ?? [],
    match_reason: getMatchReason(industryHit, ent, brand),
  };
}

function buildOffersFromEnterprises(
  enterprises: Enterprise[],
  matchedCategory: string,
  rawText: string,
): Offer[] {
  const offers: Offer[] = [];

  for (const ent of enterprises) {
    const entHay = `${ent.industry ?? ''} ${ent.name ?? ''}`.toLowerCase();
    const industryHit = Boolean(matchedCategory && entHay.includes(matchedCategory));

    for (const brand of ent.brands) {
      const brandHay = `${brand.category ?? ''} ${brand.name ?? ''}`.toLowerCase();
      const brandHit = Boolean(matchedCategory && brandHay.includes(matchedCategory));

      for (const lob of brand.lobs) {
        const offer = buildOfferFromLob(
          lob,
          brand,
          ent,
          matchedCategory,
          rawText,
          industryHit,
          brandHit,
        );
        if (offer) offers.push(offer);
      }
    }
  }

  return offers.slice(0, 8);
}

function discoveryReply(offersLength: number, cat: string): string {
  if (offersLength === 0) {
    return `I couldn't find live ${cat} offers right now — I'll notify you the moment new ones arrive.`;
  }
  const noun = offersLength === 1 ? 'brand' : 'brands';
  return `I found ${offersLength} ${cat} ${noun} for you. You can grant consent to any brand below if you'd like to receive promotional communication from them.`;
}

function classifyIntent(text: string, enterprises: Enterprise[]): ClassifyResult {
  const t = text.toLowerCase();

  // Consent management intents
  if (/(revoke|expire|expiring|expired|my consent|active consent|granted)/.test(t)) {
    let reply = "Here's a quick look at your consents — tap the Consents tab to manage in detail.";
    if (/expire/.test(t)) reply = 'You have a few consents expiring in the next 30 days. Open the Consents tab to renew or revoke.';
    if (/revoke/.test(t)) reply = 'You can revoke any active consent from the Consents tab — tap a brand to see channel-level controls.';
    return { intent: 'consent', category: '', offers: [], reply };
  }

  // Discovery intents
  let matchedCategory = '';
  for (const [cat, kws] of Object.entries(CATEGORY_KEYWORDS)) {
    if (kws.some((k) => t.includes(k))) {
      matchedCategory = cat;
      break;
    }
  }

  if (matchedCategory || /find|show|discover|recommend|better|looking for|need a|want a/.test(t)) {
    const cat = matchedCategory || 'recommended';
    const offers = buildOffersFromEnterprises(enterprises, matchedCategory, t);
    const reply = discoveryReply(offers.length, cat);
    return { intent: 'discovery', category: cat, offers, reply };
  }

  // Generic chat
  return {
    intent: 'chat',
    category: '',
    offers: [],
    reply: "I can help you manage existing consents or discover new brands. Try \"Find me a better health insurance\" or \"Show revoked consents\".",
  };
}

async function fetchAgentReply(
  text: string,
  enterprises: Enterprise[],
  priorMessages: Message[],
): Promise<ClassifyResult> {
  try {
    const res = await fetch('/api/agent/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: priorMessages
          .filter((m) => m.content && m.id !== 'greet')
          .map((m) => ({
            role: m.role === 'agent' ? 'assistant' : 'user',
            content: m.content,
          }))
          .concat([{ role: 'user', content: text }]),
      }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)
    return {
      intent: data.intent ?? 'chat',
      category: data.category ?? '',
      offers: data.offers ?? [],
      reply: data.reply ?? '',
    }
  } catch {
    return classifyIntent(text, enterprises)
  }
}

// Map a discovery category to the industries whose brand logos should orbit
// in the searching hero (e.g. credit card → Banking brands).
const CATEGORY_INDUSTRY: Record<string, string[]> = {
  'health insurance': ['health', 'healthcare', 'insurance'],
  'credit card': ['banking', 'finance', 'bank'],
  'personal loan': ['banking', 'finance'],
  'investments': ['banking', 'finance', 'investment'],
  'motor insurance': ['insurance', 'auto'],
  'banking': ['banking', 'finance'],
  'shopping': ['e-commerce', 'retail', 'fashion'],
  'travel': ['travel', 'airline', 'hospitality'],
  'telecom': ['telecom', 'mobile'],
};

function pickIndustryLogos(enterprises: Enterprise[], category: string): string[] {
  const needles = CATEGORY_INDUSTRY[category] ?? [];
  const matches: string[] = [];
  const fallback: string[] = [];
  for (const ent of enterprises) {
    const hay = `${ent.industry ?? ''} ${ent.name ?? ''}`.toLowerCase();
    const hit = needles.length === 0 || needles.some((n) => hay.includes(n));
    for (const b of ent.brands) {
      const logo = resolveLogoUrl(b.logo);
      if (!logo) continue;
      if (hit) matches.push(logo);
      else fallback.push(logo);
    }
    const entLogo = resolveLogoUrl(ent.logo);
    if (entLogo) (hit ? matches : fallback).push(entLogo);
  }
  // Ensure at least 5 logos by padding with other enterprise logos
  const combined = Array.from(new Set([...matches, ...fallback]));
  return combined.slice(0, 12);
}

const SCANNING_PHASES = [
  'Scanning partner network',
  'Matching to your profile',
  'Negotiating perks',
  'Curating top picks',
];

const PULSE_RINGS = [
  { id: 'inner', delay: 0, inset: 8 },
  { id: 'middle', delay: 0.6, inset: 22 },
  { id: 'outer', delay: 1.2, inset: 36 },
] as const;

function SearchingHero({ category, logos }: Readonly<{ category: string; logos: (string | null)[] }>) {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setPhase((p) => (p + 1) % SCANNING_PHASES.length), 900);
    return () => clearInterval(id);
  }, []);

  const allLogos = logos.slice(0, 12);
  const innerLogos = allLogos.slice(0, 5);
  const outerLogos = allLogos.slice(5, 12);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 220, damping: 24 }}
      className="relative flex flex-col items-center justify-center py-6"
    >
      <div className="relative w-72 h-72 flex items-center justify-center">
        {/* Aurora glow */}
        <motion.div
          className="absolute w-40 h-40 rounded-full bg-gradient-to-tr from-primary via-accent to-orange-300 blur-3xl"
          animate={{ opacity: [0.25, 0.55, 0.25], scale: [0.9, 1.1, 0.9] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Radar sweep */}
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              'conic-gradient(from 0deg, transparent 0deg, hsl(var(--primary) / 0.35) 40deg, transparent 90deg)',
            mask: 'radial-gradient(circle, transparent 30%, black 31%, black 100%)',
            WebkitMask: 'radial-gradient(circle, transparent 30%, black 31%, black 100%)',
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'linear' }}
        />

        {/* Concentric pulse rings */}
        {PULSE_RINGS.map(({ id, delay, inset }) => (
          <motion.div
            key={id}
            className="absolute rounded-full border border-primary/40"
            style={{ inset }}
            animate={{ scale: [0.85, 1.15, 0.85], opacity: [0.6, 0, 0.6] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut', delay }}
          />
        ))}

        {/* Orbiting brand logos — two rings */}
        {[
          { ring: innerLogos, radius: 70, size: 'w-7 h-7', delayBase: 0.08 },
          { ring: outerLogos, radius: 108, size: 'w-8 h-8', delayBase: 0.06 },
        ].flatMap(({ ring, radius, size, delayBase }, ringIdx) =>
          ring.map((logo, i) => {
            const angleOffset = ringIdx === 1 ? Math.PI / ring.length : 0;
            const angle = (i / Math.max(ring.length, 1)) * Math.PI * 2 + angleOffset;
            const key = `${ringIdx}-${i}`;
          return (
            <motion.div
              key={key}
              className={`absolute ${size} rounded-full bg-card border border-border shadow-md flex items-center justify-center overflow-hidden p-1`}
              initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
              animate={{
                x: Math.cos(angle) * radius,
                y: Math.sin(angle) * radius,
                opacity: [0, 1, 1, 0.4, 1],
                scale: [0, 1, 1, 0.85, 1],
              }}
              transition={{
                x: { type: 'spring', stiffness: 80, damping: 12, delay: delayBase * i },
                y: { type: 'spring', stiffness: 80, damping: 12, delay: delayBase * i },
                opacity: { duration: 2.4, repeat: Infinity, delay: 0.15 * i + ringIdx * 0.3 },
                scale: { duration: 2.4, repeat: Infinity, delay: 0.15 * i + ringIdx * 0.3 },
              }}
            >
              {logo ? (
                <img src={logo} alt="" className="w-full h-full object-contain" />
              ) : (
                <Compass className="w-3.5 h-3.5 text-muted-foreground" />
              )}
            </motion.div>
          );
          })
        )}

        {/* Core orb */}
        <motion.div
          className="relative z-10 w-16 h-16 rounded-full bg-background shadow-2xl flex items-center justify-center"
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        >
          <WiselyLogo className="w-8 h-9" animated />
        </motion.div>
      </div>

      <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.25em] text-primary">
        Wisely concierge
      </p>
      <div className="h-5 mt-1 overflow-hidden relative w-full text-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={phase}
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -12, opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="text-xs text-muted-foreground"
          >
            {SCANNING_PHASES[phase]}{' '}
            {category && (
              <span className="font-semibold text-foreground">· {category}</span>
            )}
          </motion.p>
        </AnimatePresence>
      </div>
      <div className="flex gap-1 mt-2">
        {(['first', 'second', 'third'] as const).map((id, i) => (
          <motion.span
            key={id}
            className="w-1.5 h-1.5 rounded-full bg-primary"
            animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.12 }}
          />
        ))}
      </div>
    </motion.div>
  );
}

function OfferCard({ offer, onOpen, index }: Readonly<{ offer: Offer; onOpen: () => void; index: number }>) {
  const logo = resolveLogoUrl(offer.brand_logo);
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.96, filter: 'blur(6px)' }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
      transition={{
        type: 'spring',
        stiffness: 180,
        damping: 22,
        delay: 0.08 + index * 0.09,
      }}
      whileHover={{ y: -3, transition: { type: 'spring', stiffness: 300, damping: 20 } }}
      className="relative bg-card rounded-3xl p-5 shadow-card border border-border/60 overflow-hidden"
    >
      {/* Sheen sweep on enter */}
      <motion.div
        className="absolute inset-y-0 -left-1/3 w-1/3 pointer-events-none"
        style={{
          background:
            'linear-gradient(110deg, transparent 0%, hsl(var(--primary) / 0.18) 50%, transparent 100%)',
        }}
        initial={{ x: 0 }}
        animate={{ x: '450%' }}
        transition={{ duration: 1.1, delay: 0.25 + index * 0.09, ease: 'easeOut' }}
      />
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-xl bg-background border border-border flex items-center justify-center p-1.5 flex-shrink-0 overflow-hidden">
            {logo ? (
              <img src={logo} alt={offer.brand_name} className="w-full h-full object-contain" />
            ) : (
              <Compass className="w-5 h-5 text-muted-foreground" />
            )}
          </div>
          <div className="min-w-0">
            <h3 className="font-display font-bold text-card-foreground text-sm leading-tight truncate">
              {offer.lob_name}
            </h3>
            <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground truncate">
              {offer.brand_name} · {offer.enterprise_name}
            </p>
          </div>
        </div>
        <span className="bg-green-500/10 text-green-600 text-[9px] font-bold px-2 py-1 rounded-full uppercase tracking-wider flex-shrink-0">
          New
        </span>
      </div>

      {offer.perks.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {offer.perks.slice(0, 3).map((p) => (
            <span
              key={p}
              className="px-2 py-0.5 bg-secondary text-[10px] font-medium text-muted-foreground rounded-md border border-border/40"
            >
              {p}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center gap-1.5 mb-4 text-[10px] text-muted-foreground">
        <span className="font-semibold text-foreground">Reach via:</span>
        {offer.available_channels.map((c) => (
          <span key={c} className="px-1.5 py-0.5 rounded bg-accent/10 text-accent font-semibold">
            {c}
          </span>
        ))}
      </div>

      <motion.button
        whileTap={{ scale: 0.97 }}
        whileHover={{ scale: 1.02 }}
        onClick={onOpen}
        className="w-full py-3 rounded-2xl hero-gradient text-primary-foreground font-display font-bold text-sm shadow-card relative overflow-hidden"
      >
        <span className="relative z-10">View & Consent</span>
        <motion.span
          aria-hidden
          className="absolute inset-0 bg-white/20"
          initial={{ x: '-100%' }}
          animate={{ x: '100%' }}
          transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 1.4, ease: 'easeInOut' }}
        />
      </motion.button>
    </motion.div>
  );
}

function AgentMessageContent({
  msg,
  enterprises,
  onOpenOffer,
}: Readonly<{
  msg: Message;
  enterprises: Enterprise[];
  onOpenOffer: (enterpriseId: string, lobId: string) => void;
}>) {
  if (msg.searching) {
    return (
      <SearchingHero
        category={msg.category ?? ''}
        logos={pickIndustryLogos(enterprises, msg.category ?? '')}
      />
    );
  }

  return (
    <div className="space-y-3">
      {msg.content && (
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05, duration: 0.35 }}
          className="text-sm leading-relaxed text-foreground max-w-[95%]"
        >
          {msg.content}
        </motion.p>
      )}
      {msg.offers && msg.offers.length > 0 && (
        <div className="pt-1 -mx-5">
          <Carousel
            opts={{ align: 'start', containScroll: 'trimSnaps' }}
            className="w-full"
          >
            <CarouselContent className="px-5 -ml-3">
              {msg.offers.map((offer, i) => (
                <CarouselItem
                  key={offer.lob_id}
                  className="pl-3 basis-[82%] sm:basis-[60%]"
                >
                  <OfferCard
                    offer={offer}
                    index={i}
                    onOpen={() => onOpenOffer(offer.enterprise_id, offer.lob_id)}
                  />
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
          {msg.offers.length > 1 && (
            <p className="px-5 mt-2 text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">
              ← Swipe · {msg.offers.length} options
            </p>
          )}
        </div>
      )}
      {msg.intent === 'discovery' && msg.offers?.length === 0 && msg.content && (
        <p className="text-xs text-muted-foreground italic">
          No matching brands available right now. Try a different category.
        </p>
      )}
    </div>
  );
}

const GREETING: Message = {
  id: 'greet',
  role: 'agent',
  content:
    "Hey! I'm Wisely. I can help you manage existing consents — or discover new brands worth your consent. Try: \"Find me a better health insurance.\"",
};

export default function AgentPage() {
  const router = useRouter();
  const params = useParams();
  const routeThreadId = params.threadId as string | undefined;
  const { enterprises } = useEnterprises();
  const reduceMotion = useReducedMotion();
  const enterprisesRef = useRef(enterprises);
  useEffect(() => { enterprisesRef.current = enterprises; }, [enterprises]);

  // Resolve active thread id from URL — bootstrap idempotently on first mount.
  const [threadId, setThreadId] = useState<string>(() => {
    if (routeThreadId) return routeThreadId;
    const existing = listThreads();
    return existing[0]?.id ?? newThreadId();
  });

  const [messages, setMessages] = useState<Message[]>(() => {
    const id = routeThreadId ?? threadId;
    const t = getThread(id);
    return (t?.messages as Message[]) ?? [GREETING];
  });
  const [threadsRev, setThreadsRev] = useState(0); // bumps to refresh history list
  const [historyOpen, setHistoryOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep URL in sync with active thread id
  useEffect(() => {
    if (routeThreadId !== threadId) {
      router.replace(`/agent/${threadId}`);
    }
  }, [threadId, routeThreadId, router]);

  // When the URL thread changes (e.g. user picks from history), swap messages.
  useEffect(() => {
    if (!routeThreadId || routeThreadId === threadId) return;
    setThreadId(routeThreadId);
    const t = getThread(routeThreadId);
    setMessages((t?.messages as Message[]) ?? [GREETING]);
  }, [routeThreadId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Persist on every change (skip the lone greeting placeholder)
  useEffect(() => {
    const hasRealMessage = messages.some((m) => m.role === 'user' || m.id !== 'greet');
    if (!hasRealMessage) return;
    saveThread({
      id: threadId,
      title: deriveTitle(toStoredMessages(messages)),
      updatedAt: Date.now(),
      messages: toStoredMessages(messages),
    });
    setThreadsRev((r) => r + 1);
  }, [messages, threadId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, sending]);

  useEffect(() => {
    inputRef.current?.focus();
  }, [threadId]);

  const threads = useMemo(() => listThreads(), [threadsRev]);

  const startNewThread = () => {
    const id = newThreadId();
    setMessages([GREETING]);
    setThreadId(id);
    setHistoryOpen(false);
    router.push(`/agent/${id}`);
  };

  const openThread = (id: string) => {
    setHistoryOpen(false);
    router.push(`/agent/${id}`);
  };

  const removeThread = (id: string) => {
    deleteThread(id);
    setThreadsRev((r) => r + 1);
    if (id === threadId) startNewThread();
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    setInput('');
    const userId = `u-${Date.now()}`;
    const placeholderId = `a-${Date.now()}`;
    // Pre-classify so the searching hero can show the right category immediately
    const preview = classifyIntent(trimmed, enterprisesRef.current);
    setMessages((m) => [
      ...m,
      { id: userId, role: 'user', content: trimmed },
      {
        id: placeholderId,
        role: 'agent',
        content: '',
        searching: true,
        category: preview.category,
      },
    ]);
    setSending(true);

    try {
      const data = await fetchAgentReply(trimmed, enterprisesRef.current, messages);
      setMessages((m) =>
        m.map((msg) =>
          msg.id === placeholderId
            ? {
                ...msg,
                content: data.reply ?? 'Sorry, I had trouble responding.',
                intent: data.intent,
                category: data.category,
                offers: data.offers ?? [],
                searching: false,
              }
            : msg,
        ),
      );
    } catch (err) {
      console.error('agent-chat failed', err);
      setMessages((m) =>
        m.map((msg) =>
          msg.id === placeholderId
            ? {
                ...msg,
                content:
                  "I couldn't reach the assistant. Please try again in a moment.",
                searching: false,
              }
            : msg,
        ),
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-b from-background via-background to-secondary/40">
      {/* Header */}
      <header className="px-5 pt-6 pb-3 flex items-center justify-between sticky top-0 z-30 bg-background/70 backdrop-blur-xl border-b border-border/40">
        <div className="flex items-center gap-3">
          <motion.div
            className="relative"
            animate={reduceMotion ? undefined : { y: [0, -2, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <motion.div
              className="w-10 h-10 rounded-full hero-gradient flex items-center justify-center shadow-lg shadow-primary/20"
              animate={reduceMotion ? undefined : { rotate: [0, 8, -6, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <WiselyLogo className="w-5 h-6" color="#ffffff" />
            </motion.div>
            <motion.div
              className="absolute -inset-1 rounded-full bg-primary/30 blur-md -z-10"
              animate={{ opacity: [0.4, 0.8, 0.4], scale: [0.9, 1.15, 0.9] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            />
          </motion.div>
          <div>
            <h1 className="text-lg font-display font-bold text-foreground leading-none">Wisely</h1>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground">
                Online · Concierge
              </span>
            </div>
          </div>
        </div>
        <Sheet open={historyOpen} onOpenChange={setHistoryOpen}>
          <SheetTrigger asChild>
            <button
              aria-label="Chat history"
              className="relative h-10 w-10 rounded-full bg-card border border-border flex items-center justify-center shadow-sm hover:border-primary/40 transition-colors"
            >
              <History className="h-4 w-4 text-foreground" />
              {threads.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                  {threads.length}
                </span>
              )}
            </button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[88%] sm:max-w-sm p-0 flex flex-col">
            <SheetHeader className="px-5 pt-6 pb-4 border-b border-border/60">
              <SheetTitle className="font-display text-base flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-primary" />
                Chat history
              </SheetTitle>
              <button
                onClick={startNewThread}
                className="mt-3 inline-flex items-center justify-center gap-2 h-10 px-4 rounded-2xl hero-gradient text-primary-foreground font-display font-bold text-sm shadow-card"
              >
                <Plus className="w-4 h-4" />
                New conversation
              </button>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
              {threads.length === 0 && (
                <p className="text-center text-sm text-muted-foreground py-10">
                  No past conversations yet.
                </p>
              )}
              {threads.map((t) => {
                const active = t.id === threadId;
                const preview = t.messages.find((m) => m.role === 'agent' && m.content)?.content ?? '';
                return (
                  <div
                    key={t.id}
                    className={`group flex items-start gap-2 px-3 py-3 rounded-xl border transition-colors ${
                      active
                        ? 'bg-primary/10 border-primary/40'
                        : 'bg-card border-border hover:border-primary/30'
                    }`}
                  >
                    <button
                      onClick={() => openThread(t.id)}
                      className="flex-1 min-w-0 text-left"
                    >
                      <p className="text-sm font-semibold text-foreground truncate">
                        {t.title}
                      </p>
                      {preview && (
                        <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                          {preview}
                        </p>
                      )}
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground/70 font-semibold mt-1">
                        {new Date(t.updatedAt).toLocaleString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </button>
                    <button
                      onClick={() => removeThread(t.id)}
                      aria-label="Delete conversation"
                      className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </SheetContent>
        </Sheet>
      </header>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 pt-4 pb-40 space-y-4">
        <AnimatePresence initial={false} mode="popLayout">
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              layout
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.2 } }}
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
              className={msg.role === 'user' ? 'flex justify-end' : ''}
            >
              {msg.role === 'user' ? (
                <motion.div
                  initial={{ borderRadius: 24 }}
                  className="max-w-[85%] bg-foreground text-background px-4 py-2.5 rounded-2xl rounded-tr-sm text-sm leading-relaxed shadow-md"
                >
                  {msg.content}
                </motion.div>
              ) : (
                <AgentMessageContent
                  msg={msg}
                  enterprises={enterprises}
                  onOpenOffer={(enterpriseId, lobId) =>
                    router.push(`/enterprise/${enterpriseId}?grant=${lobId}`)
                  }
                />
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Composer */}
      <div className="sticky bottom-16 px-4 pt-3 pb-3 bg-background/80 backdrop-blur-xl border-t border-border/40">
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2 -mx-1 px-1">
          {quickReplies.map((q) => (
            <button
              key={q.label}
              onClick={() => sendMessage(q.label)}
              disabled={sending}
              className="flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-card border border-border text-xs font-medium text-foreground shadow-sm hover:border-primary/40 transition-colors disabled:opacity-50"
            >
              {q.discovery && <Compass className="w-3 h-3 text-primary" />}
              {q.label}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex items-center gap-2"
        >
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Wisely or describe what you want…"
            disabled={sending}
            className="flex-1 h-12 px-4 rounded-2xl bg-card border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 shadow-sm disabled:opacity-60"
          />
          <motion.button
            whileTap={{ scale: 0.92 }}
            type="submit"
            disabled={sending || !input.trim()}
            className="h-12 w-12 rounded-2xl bg-foreground text-background flex items-center justify-center shadow-md flex-shrink-0 disabled:opacity-40"
          >
            <ArrowUp className="h-5 w-5" />
          </motion.button>
        </form>
      </div>
    </div>
  );
}

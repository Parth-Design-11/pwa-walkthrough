'use client'

import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, User } from 'lucide-react';
import { activityLog, enterprises } from '@/data/mockData';
import type { ActivityItem } from '@/data/mockData';

const actionStyles: Record<ActivityItem['action'], { bg: string; text: string; dot: string }> = {
  'CONSENT GRANTED': { bg: 'bg-green-100', text: 'text-green-700', dot: 'bg-green-500' },
  'CONSENT REVOKED': { bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500' },
  'CONSENT RENEWED': { bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-500' },
  'PREFERENCE CHANGED': { bg: 'bg-muted', text: 'text-muted-foreground', dot: 'bg-muted-foreground' },
  'CHANNEL UPDATED': { bg: 'bg-purple-100', text: 'text-purple-700', dot: 'bg-purple-500' },
};

function ActivityItemCard({ item, isLast }: { item: ActivityItem; isLast: boolean }) {
  const style = actionStyles[item.action];

  return (
    <div className="relative flex gap-3">
      {/* Timeline dot + line */}
      <div className="flex flex-col items-center pt-4">
        <div className={`h-3 w-3 rounded-full flex-shrink-0 ${style.dot}`} />
        <div className={`w-px mt-1 ${isLast ? 'h-4' : 'flex-1'} bg-border/50`} />
      </div>

      {/* Content card */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className={`flex-1 min-w-0 bg-card rounded-xl border border-border/40 shadow-card p-4 ${!isLast ? 'mb-3' : ''}`}
      >
        {/* Badge + Date row */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${style.bg} ${style.text}`}>
            {item.action}
          </span>
          <span className="text-[10px] text-muted-foreground flex-shrink-0">{item.date}</span>
        </div>

        {/* Title with enterprise + LOB */}
        <div className="flex items-center gap-2">
          {item.logo && (
            <img src={item.logo} alt={item.enterprise} className="h-7 w-7 rounded-lg bg-secondary object-cover p-0.5 flex-shrink-0 border border-border/40" />
          )}
          <div className="min-w-0">
            <p className="font-display font-bold text-sm text-card-foreground leading-tight">{item.title}</p>
            <p className="text-[10px] text-muted-foreground">{item.enterprise}</p>
          </div>
        </div>

        {/* Description */}
        <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{item.description}</p>

        {/* Actor */}
        <div className="flex items-center gap-1.5 mt-3 pt-2 border-t border-border/40">
          {item.actor === 'SELF' ? (
            <>
              <User className="h-3 w-3 text-muted-foreground" />
              <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                By Self
              </span>
            </>
          ) : (
            <>
              <img src={item.logo} alt={item.enterprise} className="h-4 w-4 rounded object-cover" />
              <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                By {item.enterprise}
              </span>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default function ActivityPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const enterpriseId = searchParams.get('enterprise');

  const enterprise = enterpriseId ? enterprises.find(e => e.id === enterpriseId) : null;
  const items = enterpriseId
    ? activityLog.filter(a => a.enterpriseId === enterpriseId)
    : activityLog;

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Hero Header */}
      <div className="hero-gradient rounded-b-3xl px-5 pt-8 pb-5 text-primary-foreground sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="p-2 rounded-xl bg-primary-foreground/15 hover:bg-primary-foreground/25 transition-all flex-shrink-0">
            <ArrowLeft className="h-4 w-4 text-primary-foreground" />
          </button>
          <div className="flex-1 min-w-0">
            {enterprise ? (
              <div className="text-center">
                <h1 className="font-display font-bold text-lg text-primary-foreground leading-tight">{enterprise.name} Activity</h1>
                <p className="text-[10px] text-primary-foreground/70">Full consent audit trail</p>
              </div>
            ) : (
              <div className="text-center">
                <h1 className="font-display font-bold text-lg text-primary-foreground leading-tight">Activity Log</h1>
                <p className="text-[10px] text-primary-foreground/70">All consent activity across enterprises</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Activity Timeline */}
      <div className="px-4 mt-5">
        {items.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground py-10">No activity found</p>
        ) : (
          items.map((item, i) => (
            <ActivityItemCard key={item.id} item={item} isLast={i === items.length - 1} />
          ))
        )}
      </div>
    </div>
  );
}

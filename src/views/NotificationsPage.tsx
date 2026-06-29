'use client'

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { notifications } from '@/data/mockData';

export default function NotificationsPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="hero-gradient rounded-b-3xl px-5 pt-8 pb-5 text-primary-foreground">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="p-2 rounded-xl bg-primary-foreground/15 hover:bg-primary-foreground/25 transition-all flex-shrink-0">
            <ArrowLeft className="h-4 w-4 text-primary-foreground" />
          </button>
          <div className="flex-1 text-center">
            <h1 className="font-display font-bold text-lg text-primary-foreground">Notifications</h1>
          </div>
          <div className="w-8" />
        </div>
      </div>

      <div className="px-5 mt-4 space-y-2.5">
        {notifications.map((n, i) => (
          <motion.div
            key={n.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`p-4 rounded-2xl shadow-card border ${
              n.unread
                ? 'bg-card border-accent/15'
                : 'bg-accent/5 border-border/40'
            }`}
          >
            <div className="flex items-start gap-3">
              <img
                src={n.logo}
                alt=""
                className="h-10 w-10 rounded-xl bg-secondary object-cover p-1 border border-border flex-shrink-0 mt-0.5"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-display font-semibold text-sm text-card-foreground leading-tight">{n.title}</p>
                  {n.unread && <span className="mt-1 h-2 w-2 rounded-full bg-accent flex-shrink-0" />}
                </div>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{n.description}</p>
                <p className="text-[10px] text-muted-foreground/70 mt-1.5 font-medium">{n.time}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

'use client'

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, CheckCircle2, AlertCircle, XCircle } from 'lucide-react';

const mockComplaints = [
  { id: 'CMP-X8K2M9PL', mode: 'SMS', date: '2026-03-10', status: 'under_review' as const, description: 'Received unauthorized promotional SMS from unknown sender.' },
  { id: 'CMP-R4JN7YBQ', mode: 'Robo Call', date: '2026-02-28', status: 'resolved' as const, description: 'Automated call received despite consent revocation.' },
  { id: 'CMP-W1DF5GHT', mode: 'Voice Call', date: '2026-02-15', status: 'rejected' as const, description: 'Unwanted sales call during late hours.' },
];

const statusConfig = {
  under_review: { label: 'Under Review', icon: Clock, color: 'text-amber-500', bg: 'bg-amber-500/10' },
  resolved: { label: 'Resolved', icon: CheckCircle2, color: 'text-accent', bg: 'bg-accent/10' },
  rejected: { label: 'Rejected', icon: XCircle, color: 'text-destructive', bg: 'bg-destructive/10' },
};

export default function ComplaintHistoryPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="hero-gradient rounded-b-3xl px-5 pt-8 pb-6 text-primary-foreground">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="p-2 rounded-xl bg-primary-foreground/15 hover:bg-primary-foreground/25 transition-colors">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-xl font-display font-bold">Complaint History</h1>
            <p className="text-xs text-primary-foreground/70 mt-0.5">Track your submitted complaints</p>
          </div>
        </div>
      </div>

      <div className="px-5 mt-6 space-y-3">
        {mockComplaints.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <AlertCircle className="h-10 w-10 text-muted-foreground/30 mb-3" />
            <p className="text-sm font-medium text-muted-foreground">No complaints raised yet</p>
          </div>
        ) : (
          mockComplaints.map((complaint, i) => {
            const config = statusConfig[complaint.status];
            const StatusIcon = config.icon;
            return (
              <motion.div
                key={complaint.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="p-4 rounded-xl bg-card border border-border shadow-card"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="text-[10px] font-mono text-muted-foreground">{complaint.id}</p>
                    <p className="text-sm font-semibold text-card-foreground mt-0.5">{complaint.mode}</p>
                  </div>
                  <span className={`flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full ${config.color} ${config.bg}`}>
                    <StatusIcon className="h-3 w-3" />
                    {config.label}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2">{complaint.description}</p>
                <p className="text-[10px] text-muted-foreground/60 mt-2">{new Date(complaint.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}

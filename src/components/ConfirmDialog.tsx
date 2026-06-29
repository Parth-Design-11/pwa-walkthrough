import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, MessageSquare, Phone, MessageCircle, ShieldCheck, ShieldOff, type LucideIcon } from 'lucide-react';

const REVOKE_REASONS = [
  'I receive too many messages or calls',
  'I no longer use this service or product',
  "I don't recall giving this consent",
];

const CHANNEL_ICONS: Record<string, LucideIcon> = {
  SMS: MessageSquare,
  Voice: Phone,
  RCS: MessageCircle,
  Push: ShieldCheck,
};

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'default' | 'destructive' | 'success';
  showReasons?: boolean;
  showChannels?: boolean;
  availableChannels?: string[];
  onConfirm: (reason?: string, selectedChannels?: string[]) => void;
  onCancel: () => void;
}

function getCanConfirm(
  showReasons: boolean,
  showChannels: boolean,
  selectedReason: string | null,
  isOther: boolean,
  otherText: string,
  selectedChannels: string[],
): boolean {
  if (showReasons) {
    return selectedReason !== null && (!isOther || otherText.trim().length > 0);
  }
  if (showChannels) {
    return selectedChannels.length > 0;
  }
  return true;
}

function getVariantIconBg(variant: ConfirmDialogProps['variant']): string {
  if (variant === 'destructive') return 'bg-destructive/10';
  if (variant === 'success') return 'bg-success/10';
  return 'bg-accent/10';
}

function getConfirmButtonClasses(variant: ConfirmDialogProps['variant']): string {
  if (variant === 'destructive') {
    return 'bg-destructive text-destructive-foreground hover:bg-destructive/90';
  }
  if (variant === 'success') {
    return 'bg-success text-success-foreground';
  }
  return 'bg-primary text-primary-foreground hover:bg-primary/90';
}

export default function ConfirmDialog({
  open, title, description, confirmLabel = 'Confirm', cancelLabel = 'Cancel',
  variant = 'default', showReasons = false, showChannels = false,
  availableChannels = [], onConfirm, onCancel,
}: Readonly<ConfirmDialogProps>) {
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const [otherText, setOtherText] = useState('');
  const [selectedChannels, setSelectedChannels] = useState<string[]>([]);
  const isOther = selectedReason === 'other';

  useEffect(() => {
    if (open && showChannels) {
      setSelectedChannels([...availableChannels]);
    }
  }, [open, showChannels, availableChannels]);

  const canConfirm = getCanConfirm(
    showReasons,
    showChannels,
    selectedReason,
    isOther,
    otherText,
    selectedChannels,
  );

  const handleConfirm = () => {
    const reason = isOther ? otherText.trim() : selectedReason ?? undefined;
    onConfirm(reason ?? undefined, showChannels ? selectedChannels : undefined);
    setSelectedReason(null);
    setOtherText('');
    setSelectedChannels([]);
  };

  const handleCancel = () => {
    onCancel();
    setSelectedReason(null);
    setOtherText('');
    setSelectedChannels([]);
  };

  const toggleChannel = (ch: string) => {
    setSelectedChannels((prev) =>
      prev.includes(ch) ? prev.filter((c) => c !== ch) : [...prev, ch]
    );
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            type="button"
            className="absolute inset-0 bg-foreground/20 backdrop-blur-sm"
            onClick={handleCancel}
            aria-label="Close dialog"
          />
          <motion.div
            className="relative bg-card rounded-2xl p-6 shadow-elevated max-w-sm w-full"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1, transition: { type: 'spring', bounce: 0.4 } }}
            exit={{ scale: 0.9, opacity: 0 }}
          >
            {/* Centered icon header */}
            <div className="text-center mb-4">
              <div className={`mx-auto h-14 w-14 rounded-full flex items-center justify-center mb-3 ${getVariantIconBg(variant)}`}>
                {variant === 'destructive' ? (
                  <ShieldOff className="h-7 w-7 text-destructive" />
                ) : (
                  <ShieldCheck className={`h-7 w-7 ${variant === 'success' ? 'text-success' : 'text-accent'}`} />
                )}
              </div>
              <h3 className="font-display font-bold text-lg text-card-foreground">{title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{description}</p>
            </div>

            {/* Channel selection for granting */}
            {showChannels && (
              <div className="flex justify-center gap-2.5 mb-2">
                {availableChannels.map((ch) => {
                  const selected = selectedChannels.includes(ch);
                  return (
                    <button
                      key={ch}
                      onClick={() => toggleChannel(ch)}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-full border-2 transition-all ${
                        selected
                          ? 'border-chip-active/40 bg-chip-active/5'
                          : 'border-border bg-secondary/50'
                      }`}
                    >
                      <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        selected ? 'border-chip-active bg-chip-active' : 'border-muted-foreground/30 bg-transparent'
                      }`}>
                        {selected && <Check className="h-3 w-3 text-white" />}
                      </div>
                      <span className={`text-sm font-semibold ${selected ? 'text-chip-active' : 'text-muted-foreground'}`}>{ch}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Revoke reasons */}
            {showReasons && (
              <div className="space-y-2 mb-2">
                <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Reason for revoking</p>
                {REVOKE_REASONS.map((reason) => (
                  <button
                    key={reason}
                    onClick={() => setSelectedReason(reason)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] text-left transition-all ${
                      selectedReason === reason
                        ? 'bg-accent/10 text-accent ring-1 ring-accent/40 font-medium'
                        : 'bg-secondary text-card-foreground hover:bg-secondary/80'
                    }`}
                  >
                    <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                      selectedReason === reason ? 'border-accent bg-accent' : 'border-muted-foreground/30'
                    }`}>
                      {selectedReason === reason && <Check className="h-2.5 w-2.5 text-accent-foreground" />}
                    </div>
                    {reason}
                  </button>
                ))}
                <button
                  onClick={() => setSelectedReason('other')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] text-left transition-all ${
                    isOther
                      ? 'bg-accent/10 text-accent ring-1 ring-accent/40 font-medium'
                      : 'bg-secondary text-card-foreground hover:bg-secondary/80'
                  }`}
                >
                  <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                    isOther ? 'border-accent bg-accent' : 'border-muted-foreground/30'
                  }`}>
                    {isOther && <Check className="h-2.5 w-2.5 text-accent-foreground" />}
                  </div>
                  Others
                </button>
                <AnimatePresence>
                  {isOther && (
                    <motion.textarea
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      value={otherText}
                      onChange={(e) => setOtherText(e.target.value)}
                      placeholder="Please specify your reason..."
                      maxLength={200}
                      className="w-full mt-1 px-3 py-2.5 rounded-xl bg-secondary text-card-foreground text-[13px] placeholder:text-muted-foreground border border-border focus:outline-none focus:ring-1 focus:ring-accent/40 resize-none min-h-[72px]"
                    />
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Buttons - stacked layout */}
            <div className="flex flex-col gap-3 mt-4">
              <button
                onClick={handleConfirm}
                disabled={!canConfirm}
                className={`w-full h-11 rounded-xl font-bold text-xs uppercase tracking-wider transition-colors disabled:opacity-40 disabled:pointer-events-none ${getConfirmButtonClasses(variant)}`}
              >
                {confirmLabel}
              </button>
              <button
                onClick={handleCancel}
                className="w-full h-11 rounded-xl text-muted-foreground font-semibold text-xs uppercase tracking-wider transition-colors"
              >
                {cancelLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

'use client'

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ChevronDown, Send, ShieldCheck, X, ImageIcon, Crop, CheckCircle2, History, Copy } from 'lucide-react';
import { toast } from 'sonner';

const communicationModes = [
  'SMS',
  'Voice Call',
  'Robo Call',
  'Auto Dial Agent',
];

const generateComplaintId = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let id = 'CMP-';
  for (let i = 0; i < 8; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return id;
};

export default function ComplaintPage() {
  const router = useRouter();
  const [selectedMode, setSelectedMode] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showModeDropdown, setShowModeDropdown] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [complaintId, setComplaintId] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const canSubmit = selectedMode && uploadedImage;

  const handleSubmit = () => {
    if (!canSubmit) return;
    setSubmitting(true);
    const id = generateComplaintId();
    setTimeout(() => {
      setSubmitting(false);
      setComplaintId(id);
      setSubmitted(true);
    }, 1200);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size must be under 10MB');
      return;
    }
    setUploadedFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => setUploadedImage(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setUploadedImage(null);
    setUploadedFileName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const copyComplaintId = () => {
    navigator.clipboard.writeText(complaintId);
    toast.success('Complaint ID copied');
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="hero-gradient rounded-b-3xl px-5 pt-8 pb-6 text-primary-foreground">
        <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="p-2 rounded-xl bg-primary-foreground/15 hover:bg-primary-foreground/25 transition-colors">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="flex-1">
            <h1 className="text-xl font-display font-bold">Raise a Complaint</h1>
            <p className="text-xs text-primary-foreground/70 mt-0.5">Report unauthorised spam</p>
          </div>
        </div>
          <button
            onClick={() => router.push('/complaint-history')}
            className="p-2.5 rounded-xl bg-primary-foreground/15 hover:bg-primary-foreground/25 transition-colors"
          >
            <History className="h-4 w-4" />
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {submitted ? (
          /* Success State */
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="px-5 mt-10 flex flex-col items-center text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="p-5 rounded-full bg-accent/10 mb-5"
            >
              <CheckCircle2 className="h-14 w-14 text-accent" />
            </motion.div>

            <h2 className="text-xl font-display font-bold text-card-foreground">Complaint Submitted!</h2>
            <p className="text-sm text-muted-foreground mt-2 max-w-[280px]">
              Our team will review your complaint and take the necessary action. You will be notified of any updates.
            </p>

            <div className="mt-6 w-full max-w-xs p-4 rounded-xl bg-card border border-border shadow-card">
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Complaint ID</p>
              <div className="flex items-center justify-center gap-2">
                <span className="text-lg font-mono font-bold text-card-foreground tracking-wider">{complaintId}</span>
                <button onClick={copyComplaintId} className="p-1.5 rounded-lg hover:bg-secondary transition-colors">
                  <Copy className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
              </div>
              <p className="text-[10px] text-muted-foreground mt-2">Save this ID for future reference</p>
            </div>

            <div className="mt-8 w-full max-w-xs space-y-3">
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={() => router.push('/complaint-history')}
                className="w-full h-12 rounded-xl hero-gradient text-primary-foreground font-display font-bold text-sm flex items-center justify-center gap-2 shadow-card"
              >
                <History className="h-4 w-4" />
                View Complaint History
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={() => router.back()}
                className="w-full h-12 rounded-xl bg-card border border-border text-card-foreground font-display font-bold text-sm flex items-center justify-center shadow-card"
              >
                Go Back
              </motion.button>
            </div>
          </motion.div>
        ) : (
          /* Form */
          <motion.div key="form" className="px-5 mt-6 space-y-5">
            {/* Mode of Communication */}
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Mode of Communication</label>
              <div className="relative mt-1.5">
                <button
                  onClick={() => setShowModeDropdown(!showModeDropdown)}
                  className="w-full h-12 px-4 rounded-xl bg-card border border-border shadow-card text-left text-sm flex items-center justify-between transition-colors hover:border-foreground/20"
                >
                  <span className={selectedMode ? 'text-card-foreground font-medium' : 'text-muted-foreground'}>
                    {selectedMode || 'Select mode of communication'}
                  </span>
                  <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${showModeDropdown ? 'rotate-180' : ''}`} />
                </button>
                {showModeDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute z-20 w-full mt-1 bg-card border border-border rounded-xl shadow-elevated max-h-48 overflow-y-auto"
                  >
                    {communicationModes.map(mode => (
                      <button
                        key={mode}
                        onClick={() => { setSelectedMode(mode); setShowModeDropdown(false); }}
                        className={`w-full px-4 py-3 text-left text-sm transition-colors hover:bg-secondary border-b border-border/30 last:border-0 ${
                          selectedMode === mode ? 'bg-accent/10 text-accent font-medium' : 'text-card-foreground'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </motion.div>
                )}
              </div>
            </div>

            {/* Upload Screenshot */}
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Upload Screenshot</label>
              <div className="mt-1.5 p-4 rounded-xl bg-card border border-border shadow-card">
                <div className="flex items-start gap-2 mb-3 p-3 rounded-lg bg-accent/5 border border-accent/15">
                  <Crop className="h-4 w-4 text-accent mt-0.5 shrink-0" />
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Upload a screenshot of the unauthorized message, call log, or notification. Please <span className="text-accent font-semibold">highlight or crop</span> the relevant part before uploading.
                  </p>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />

                {uploadedImage ? (
                  <div className="relative">
                    <img src={uploadedImage} alt="Uploaded screenshot" className="w-full rounded-lg border border-border object-contain max-h-48" />
                    <button
                      onClick={removeImage}
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-destructive text-destructive-foreground shadow-card"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                    <p className="text-[10px] text-muted-foreground mt-1.5 truncate">{uploadedFileName}</p>
                  </div>
                ) : (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-8 rounded-xl border-2 border-dashed border-border hover:border-accent/40 transition-colors flex flex-col items-center gap-2"
                  >
                    <div className="p-3 rounded-full bg-secondary">
                      <ImageIcon className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <span className="text-xs font-medium text-muted-foreground">Tap to upload screenshot</span>
                    <span className="text-[10px] text-muted-foreground/60">PNG, JPG up to 10MB</span>
                  </button>
                )}
              </div>
            </div>

            {/* Description (Optional) */}
            <div>
              <div className="flex items-center gap-2">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Description</label>
                <span className="text-[10px] text-muted-foreground/60 italic">Optional</span>
              </div>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value.slice(0, 500))}
                placeholder="Add any additional details..."
                rows={4}
                className="w-full mt-1.5 px-4 py-3 rounded-xl bg-card border border-border shadow-card text-sm text-card-foreground placeholder:text-muted-foreground resize-none outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent/50 transition-all"
              />
              <p className="text-[10px] text-muted-foreground mt-1 text-right">{description.length}/500</p>
            </div>

            {/* Submit */}
            <motion.button
              whileTap={{ scale: 0.98 }}
              disabled={!canSubmit || submitting}
              onClick={handleSubmit}
              className="w-full h-12 rounded-xl hero-gradient text-primary-foreground font-display font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-40 shadow-card"
            >
              {submitting ? (
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}>
                  <ShieldCheck className="h-5 w-5" />
                </motion.div>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Submit Complaint
                </>
              )}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

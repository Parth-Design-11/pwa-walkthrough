
-- Create migrations table (matches Consent Harmony Flow schema)
CREATE TABLE public.migrations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  consent_hub_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  error_records INTEGER,
  file_name TEXT,
  sms_sent BOOLEAN DEFAULT false,
  status TEXT NOT NULL DEFAULT 'pending',
  total_records INTEGER,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  valid_records INTEGER
);

-- Create consent_records table (matches Consent Harmony Flow schema)
CREATE TABLE public.consent_records (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  migration_id UUID NOT NULL REFERENCES public.migrations(id) ON DELETE CASCADE,
  phone_number TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  communication_type TEXT,
  collection_date TEXT,
  validity_date TEXT,
  language TEXT,
  sms_sent BOOLEAN DEFAULT false,
  sms_sent_at TIMESTAMP WITH TIME ZONE,
  error_details TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on both tables
ALTER TABLE public.migrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consent_records ENABLE ROW LEVEL SECURITY;

-- Migrations: allow public read
CREATE POLICY "Anyone can read migrations" ON public.migrations FOR SELECT USING (true);

-- Consent records: allow public read and update (for revoking)
CREATE POLICY "Anyone can read consent records" ON public.consent_records FOR SELECT USING (true);
CREATE POLICY "Anyone can update consent records" ON public.consent_records FOR UPDATE USING (true);

-- Index for fast phone number lookups
CREATE INDEX idx_consent_records_phone ON public.consent_records(phone_number);
CREATE INDEX idx_consent_records_status ON public.consent_records(status);

-- Trigger for updated_at on migrations
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_migrations_updated_at
  BEFORE UPDATE ON public.migrations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

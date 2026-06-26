
-- Create enterprises table
CREATE TABLE public.enterprises (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  logo_url text,
  industry text NOT NULL,
  tags jsonb DEFAULT '[]'::jsonb,
  context_info text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Create brands table
CREATE TABLE public.brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enterprise_id uuid NOT NULL REFERENCES public.enterprises(id) ON DELETE CASCADE,
  name text NOT NULL,
  category text,
  logo_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Create lobs table
CREATE TABLE public.lobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id uuid NOT NULL REFERENCES public.brands(id) ON DELETE CASCADE,
  name text NOT NULL,
  logo_url text,
  available_channels text[] DEFAULT '{SMS,Voice,RCS}'::text[],
  perks text[] DEFAULT '{}'::text[],
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Create user_consents table (links phone number to LOB consent state)
CREATE TABLE public.user_consents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phone_number text NOT NULL,
  lob_id uuid NOT NULL REFERENCES public.lobs(id) ON DELETE CASCADE,
  consent_enabled boolean NOT NULL DEFAULT false,
  consent_date text,
  valid_till text,
  preferred_channels text[] DEFAULT '{}'::text[],
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(phone_number, lob_id)
);

-- Enable RLS
ALTER TABLE public.enterprises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_consents ENABLE ROW LEVEL SECURITY;

-- Public read on reference tables
CREATE POLICY "Public read enterprises" ON public.enterprises FOR SELECT USING (true);
CREATE POLICY "Public read brands" ON public.brands FOR SELECT USING (true);
CREATE POLICY "Public read lobs" ON public.lobs FOR SELECT USING (true);

-- User consents: public read and update (no auth in this app)
CREATE POLICY "Public read user_consents" ON public.user_consents FOR SELECT USING (true);
CREATE POLICY "Public update user_consents" ON public.user_consents FOR UPDATE USING (true);
CREATE POLICY "Public insert user_consents" ON public.user_consents FOR INSERT WITH CHECK (true);

-- Auto-update updated_at on user_consents
CREATE TRIGGER update_user_consents_updated_at
  BEFORE UPDATE ON public.user_consents
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

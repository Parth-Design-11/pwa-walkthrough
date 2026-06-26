
-- Audit trail table for webhook events
CREATE TABLE public.consent_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL,
  phone_number text NOT NULL,
  brand_name text NOT NULL,
  lob_name text NOT NULL,
  channels text[] DEFAULT '{}'::text[],
  lob_id uuid REFERENCES public.lobs(id),
  processed boolean DEFAULT false,
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.consent_events ENABLE ROW LEVEL SECURITY;

-- Public read for audit trail viewing
CREATE POLICY "Public read consent_events" ON public.consent_events
  FOR SELECT TO public USING (true);

-- Enable realtime on user_consents so app auto-refreshes
ALTER PUBLICATION supabase_realtime ADD TABLE public.user_consents;

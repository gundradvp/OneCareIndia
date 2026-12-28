-- 007_agent_partner_management.sql
-- Detailed Onboarding & Management for Referral Agents, Accommodation & Transport Partners

ALTER TABLE onecare.accommodation_partners
  ADD COLUMN IF NOT EXISTS contact_phone TEXT,
  ADD COLUMN IF NOT EXISTS contact_email TEXT,
  ADD COLUMN IF NOT EXISTS distance_notes TEXT,
  ADD COLUMN IF NOT EXISTS accessibility_features TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS maps_url TEXT,
  ADD COLUMN IF NOT EXISTS commission_pct NUMERIC(5, 2) DEFAULT 10.00;

CREATE TABLE IF NOT EXISTS onecare.transport_partners (
  transport_partner_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  city_id UUID NOT NULL REFERENCES onecare.cities(city_id),
  contact_phone TEXT NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'verified',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE onecare.transport_partners
  ADD COLUMN IF NOT EXISTS contact_email TEXT,
  ADD COLUMN IF NOT EXISTS vehicle_types TEXT[] DEFAULT '{Sedan,SUV,Wheelchair Van}',
  ADD COLUMN IF NOT EXISTS airport_coverage TEXT;

CREATE TABLE IF NOT EXISTS onecare.referral_agents (
  agent_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES onecare.user_accounts(user_id) ON DELETE SET NULL,
  agency_name TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  country TEXT NOT NULL DEFAULT 'India',
  city TEXT NOT NULL DEFAULT 'Chennai',
  commission_pct NUMERIC(5, 2) NOT NULL DEFAULT 10.00,
  license_no TEXT,
  verification_status TEXT NOT NULL DEFAULT 'verified' CHECK (verification_status IN ('pending', 'verified', 'suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE onecare.accommodation_partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE onecare.transport_partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE onecare.referral_agents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS onecare_accom_public_read ON onecare.accommodation_partners;
CREATE POLICY onecare_accom_public_read ON onecare.accommodation_partners
  FOR SELECT USING (verification_status = 'verified' OR onecare.is_onecare_staff());

DROP POLICY IF EXISTS onecare_accom_staff_write ON onecare.accommodation_partners;
CREATE POLICY onecare_accom_staff_write ON onecare.accommodation_partners
  FOR ALL USING (onecare.is_onecare_staff());

DROP POLICY IF EXISTS onecare_trans_public_read ON onecare.transport_partners;
CREATE POLICY onecare_trans_public_read ON onecare.transport_partners
  FOR SELECT USING (verification_status = 'verified' OR onecare.is_onecare_staff());

DROP POLICY IF EXISTS onecare_trans_staff_write ON onecare.transport_partners;
CREATE POLICY onecare_trans_staff_write ON onecare.transport_partners
  FOR ALL USING (onecare.is_onecare_staff());

DROP POLICY IF EXISTS onecare_agents_access ON onecare.referral_agents;
CREATE POLICY onecare_agents_access ON onecare.referral_agents
  FOR ALL USING (user_id = auth.uid() OR onecare.is_onecare_staff());

GRANT ALL ON onecare.referral_agents TO authenticated, service_role;
GRANT SELECT ON onecare.accommodation_partners, onecare.transport_partners TO anon, authenticated;

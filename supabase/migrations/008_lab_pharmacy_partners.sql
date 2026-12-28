-- 008_lab_pharmacy_partners.sql
-- Diagnostic Lab Partners & Licensed Pharmacy Partners

CREATE TABLE IF NOT EXISTS onecare.lab_partners (
  lab_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  city_id UUID NOT NULL REFERENCES onecare.cities(city_id),
  address TEXT NOT NULL,
  contact_phone TEXT,
  contact_email TEXT,
  accreditations TEXT[] DEFAULT '{NABL}',
  home_sample_collection BOOLEAN NOT NULL DEFAULT TRUE,
  test_categories TEXT[] DEFAULT '{Blood & Pathology,Radiology & MRI,Pre-Op Screening}',
  verification_status TEXT NOT NULL DEFAULT 'verified' CHECK (verification_status IN ('pending', 'verified', 'suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS onecare.pharmacy_partners (
  pharmacy_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  city_id UUID NOT NULL REFERENCES onecare.cities(city_id),
  licence_details TEXT,
  verification_status TEXT NOT NULL DEFAULT 'verified' CHECK (verification_status IN ('pending', 'verified', 'suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE onecare.pharmacy_partners
  ADD COLUMN IF NOT EXISTS address TEXT,
  ADD COLUMN IF NOT EXISTS contact_phone TEXT,
  ADD COLUMN IF NOT EXISTS contact_email TEXT,
  ADD COLUMN IF NOT EXISTS home_delivery BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS operating_hours TEXT DEFAULT '24x7';

ALTER TABLE onecare.lab_partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE onecare.pharmacy_partners ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS onecare_labs_public_read ON onecare.lab_partners;
CREATE POLICY onecare_labs_public_read ON onecare.lab_partners
  FOR SELECT USING (verification_status = 'verified' OR onecare.is_onecare_staff());

DROP POLICY IF EXISTS onecare_labs_staff_write ON onecare.lab_partners;
CREATE POLICY onecare_labs_staff_write ON onecare.lab_partners
  FOR ALL USING (onecare.is_onecare_staff());

DROP POLICY IF EXISTS onecare_pharm_public_read ON onecare.pharmacy_partners;
CREATE POLICY onecare_pharm_public_read ON onecare.pharmacy_partners
  FOR SELECT USING (verification_status = 'verified' OR onecare.is_onecare_staff());

DROP POLICY IF EXISTS onecare_pharm_staff_write ON onecare.pharmacy_partners;
CREATE POLICY onecare_pharm_staff_write ON onecare.pharmacy_partners
  FOR ALL USING (onecare.is_onecare_staff());

GRANT SELECT ON onecare.lab_partners, onecare.pharmacy_partners TO anon, authenticated;
GRANT ALL ON onecare.lab_partners, onecare.pharmacy_partners TO authenticated, service_role;

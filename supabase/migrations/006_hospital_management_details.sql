-- 006_hospital_management_details.sql
-- Detailed Hospital Onboarding, Logo, Maps, Facilities, Specialities & Doctor Roster

ALTER TABLE onecare.hospitals
  ADD COLUMN IF NOT EXISTS slug TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS hospital_type TEXT NOT NULL DEFAULT 'Allopathy',
  ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'Superspeciality',
  ADD COLUMN IF NOT EXISTS since_year INT DEFAULT 2000,
  ADD COLUMN IF NOT EXISTS logo_url TEXT,
  ADD COLUMN IF NOT EXISTS website_url TEXT,
  ADD COLUMN IF NOT EXISTS maps_url TEXT,
  ADD COLUMN IF NOT EXISTS latitude NUMERIC(10, 6),
  ADD COLUMN IF NOT EXISTS longitude NUMERIC(10, 6),
  ADD COLUMN IF NOT EXISTS about TEXT,
  ADD COLUMN IF NOT EXISTS facilities TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS specialities TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS doctors_count INT DEFAULT 0,
  ADD COLUMN IF NOT EXISTS beds_count INT DEFAULT 0,
  ADD COLUMN IF NOT EXISTS section TEXT NOT NULL DEFAULT 'top_rated';

ALTER TABLE onecare.doctors
  ADD COLUMN IF NOT EXISTS designation TEXT,
  ADD COLUMN IF NOT EXISTS speciality_name TEXT,
  ADD COLUMN IF NOT EXISTS experience_years INT DEFAULT 10,
  ADD COLUMN IF NOT EXISTS consultation_fee_inr NUMERIC(10, 2) DEFAULT 2000,
  ADD COLUMN IF NOT EXISTS email TEXT,
  ADD COLUMN IF NOT EXISTS phone TEXT;

-- Enable RLS with open public read for verified hospitals/doctors and full staff management
ALTER TABLE onecare.hospitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE onecare.doctors ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS onecare_hospitals_public_read ON onecare.hospitals;
CREATE POLICY onecare_hospitals_public_read ON onecare.hospitals
  FOR SELECT USING (verification_status = 'verified' OR onecare.is_onecare_staff());

DROP POLICY IF EXISTS onecare_hospitals_staff_write ON onecare.hospitals;
CREATE POLICY onecare_hospitals_staff_write ON onecare.hospitals
  FOR ALL USING (onecare.is_onecare_staff());

DROP POLICY IF EXISTS onecare_doctors_public_read ON onecare.doctors;
CREATE POLICY onecare_doctors_public_read ON onecare.doctors
  FOR SELECT USING (profile_status = 'active' OR onecare.is_onecare_staff());

DROP POLICY IF EXISTS onecare_doctors_staff_write ON onecare.doctors;
CREATE POLICY onecare_doctors_staff_write ON onecare.doctors
  FOR ALL USING (onecare.is_onecare_staff());

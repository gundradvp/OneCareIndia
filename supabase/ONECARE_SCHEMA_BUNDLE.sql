-- ============================================================================
-- OneCare India — Complete Exportable Database Schema & Seed Bundle
-- Schema: onecare (isolated from public / Solar CRM tables)
--
-- IMPORTANT SETUP IN SUPABASE DASHBOARD:
-- 1. Run this entire script in Supabase SQL Editor.
-- 2. Go to Project Settings -> API -> Data API -> Exposed schemas
--    and add: onecare
-- 3. (Optional) Create a private Storage bucket named: medical-documents
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS onecare;
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Grants for Supabase PostgREST roles
GRANT USAGE ON SCHEMA onecare TO anon, authenticated, service_role;

-- ----------------------------------------------------------------------------
-- 1. CORE GEOGRAPHY, ROLES, USERS & AUDIT
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS onecare.cities (
  city_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  state TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'India',
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS onecare.roles (
  role_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_name TEXT NOT NULL UNIQUE,
  description TEXT,
  permission_set JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS onecare.user_accounts (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  auth_provider TEXT NOT NULL DEFAULT 'supabase_auth',
  preferred_language TEXT NOT NULL DEFAULT 'en',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'inactive')),
  mfa_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS onecare.user_roles (
  user_role_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES onecare.user_accounts(user_id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES onecare.roles(role_id) ON DELETE CASCADE,
  scope_type TEXT NOT NULL DEFAULT 'global' CHECK (scope_type IN ('global', 'city', 'case', 'partner')),
  scope_id UUID,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, role_id, scope_type, scope_id)
);

CREATE TABLE IF NOT EXISTS onecare.audit_events (
  event_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES onecare.user_accounts(user_id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  source TEXT NOT NULL DEFAULT 'api',
  outcome TEXT NOT NULL DEFAULT 'success' CHECK (outcome IN ('success', 'denied', 'error')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 2. PATIENTS, ATTENDANTS, CONSENT, CASES & DOCUMENTS
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS onecare.patients (
  patient_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES onecare.user_accounts(user_id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  date_of_birth DATE,
  nationality TEXT NOT NULL DEFAULT 'India',
  residence_country TEXT NOT NULL DEFAULT 'India',
  residence_state TEXT,
  preferred_language TEXT NOT NULL DEFAULT 'en',
  phone TEXT,
  email TEXT,
  emergency_contact_name TEXT,
  emergency_contact_phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS onecare.patient_attendants (
  relationship_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES onecare.patients(patient_id) ON DELETE CASCADE,
  attendant_user_id UUID NOT NULL REFERENCES onecare.user_accounts(user_id) ON DELETE CASCADE,
  relationship_label TEXT NOT NULL DEFAULT 'Family / Attendant',
  permissions JSONB NOT NULL DEFAULT '{"view_journey": true, "manage_bookings": false, "view_documents": false}'::jsonb,
  valid_from TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  valid_to TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked', 'expired')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS onecare.consent_records (
  consent_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES onecare.patients(patient_id) ON DELETE CASCADE,
  consent_type TEXT NOT NULL CHECK (consent_type IN (
    'contact_authorization', 'medical_record_collection', 'hospital_sharing', 'marketing_optional'
  )),
  version TEXT NOT NULL DEFAULT '1.0',
  purpose TEXT NOT NULL,
  recipient_scope TEXT NOT NULL DEFAULT 'OneCare India & Authorized Providers',
  granted BOOLEAN NOT NULL DEFAULT TRUE,
  granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  withdrawn_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS onecare.patient_cases (
  case_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_number TEXT NOT NULL UNIQUE,
  patient_id UUID NOT NULL REFERENCES onecare.patients(patient_id) ON DELETE CASCADE,
  source TEXT NOT NULL DEFAULT 'web_app',
  treatment_category TEXT NOT NULL,
  enquiry_description TEXT,
  city_preference_id UUID REFERENCES onecare.cities(city_id),
  travel_party_size INT NOT NULL DEFAULT 1,
  coordinator_id UUID REFERENCES onecare.user_accounts(user_id),
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal', 'urgent')),
  enquiry_status TEXT NOT NULL DEFAULT 'New' CHECK (enquiry_status IN (
    'New', 'Contacted', 'Awaiting Documents', 'Qualified', 'Not Proceeding', 'Converted'
  )),
  status TEXT NOT NULL DEFAULT 'Open' CHECK (status IN (
    'Open', 'On Hold', 'Escalated', 'Ready to Close', 'Closed', 'Reopened'
  )),
  opened_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  closed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS onecare.journey_milestones (
  milestone_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES onecare.patient_cases(case_id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending',
  owner_role TEXT NOT NULL DEFAULT 'patient_coordinator',
  due_date TIMESTAMPTZ,
  notes TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS onecare.case_notes (
  note_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES onecare.patient_cases(case_id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES onecare.user_accounts(user_id),
  note_type TEXT NOT NULL DEFAULT 'general',
  visibility TEXT NOT NULL DEFAULT 'internal' CHECK (visibility IN ('internal', 'patient_visible')),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS onecare.medical_documents (
  document_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES onecare.patients(patient_id) ON DELETE CASCADE,
  case_id UUID REFERENCES onecare.patient_cases(case_id) ON DELETE SET NULL,
  document_type TEXT NOT NULL,
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size_bytes BIGINT NOT NULL,
  storage_key TEXT NOT NULL UNIQUE,
  file_hash TEXT,
  uploaded_by UUID REFERENCES onecare.user_accounts(user_id),
  issued_by_provider TEXT,
  issued_date DATE,
  sensitivity TEXT NOT NULL DEFAULT 'clinical' CHECK (sensitivity IN ('standard', 'clinical', 'identity')),
  scan_status TEXT NOT NULL DEFAULT 'pending' CHECK (scan_status IN ('pending', 'clean', 'quarantined')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS onecare.document_shares (
  share_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID NOT NULL REFERENCES onecare.medical_documents(document_id) ON DELETE CASCADE,
  recipient_type TEXT NOT NULL CHECK (recipient_type IN ('hospital', 'doctor', 'homecare_provider', 'interpreter')),
  recipient_id UUID NOT NULL,
  consent_id UUID NOT NULL REFERENCES onecare.consent_records(consent_id),
  purpose TEXT NOT NULL,
  expiry_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked', 'expired')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 3. PROVIDERS, CONSULTATIONS, TRAVEL, BOOKINGS & FINANCE
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS onecare.specialities (
  speciality_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL DEFAULT 'Medical'
);

CREATE TABLE IF NOT EXISTS onecare.hospitals (
  hospital_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  city_id UUID NOT NULL REFERENCES onecare.cities(city_id),
  address TEXT NOT NULL,
  contact_phone TEXT,
  contact_email TEXT,
  accreditations TEXT[] DEFAULT '{}',
  verification_status TEXT NOT NULL DEFAULT 'verified' CHECK (verification_status IN ('pending', 'verified', 'suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS onecare.doctors (
  doctor_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id UUID NOT NULL REFERENCES onecare.hospitals(hospital_id) ON DELETE CASCADE,
  speciality_id UUID REFERENCES onecare.specialities(speciality_id),
  full_name TEXT NOT NULL,
  registration_number TEXT,
  languages TEXT[] DEFAULT '{English}',
  profile_status TEXT NOT NULL DEFAULT 'active' CHECK (profile_status IN ('active', 'inactive'))
);

CREATE TABLE IF NOT EXISTS onecare.consultation_requests (
  request_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES onecare.patient_cases(case_id) ON DELETE CASCADE,
  hospital_id UUID REFERENCES onecare.hospitals(hospital_id),
  doctor_id UUID REFERENCES onecare.doctors(doctor_id),
  mode TEXT NOT NULL DEFAULT 'in_person' CHECK (mode IN ('in_person', 'video')),
  preferred_slots JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'Requested',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS onecare.treatment_estimates (
  estimate_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES onecare.patient_cases(case_id) ON DELETE CASCADE,
  hospital_id UUID NOT NULL REFERENCES onecare.hospitals(hospital_id),
  version INT NOT NULL DEFAULT 1,
  currency TEXT NOT NULL DEFAULT 'INR',
  amount NUMERIC(12, 2) NOT NULL,
  is_indicative BOOLEAN NOT NULL DEFAULT TRUE,
  inclusions TEXT NOT NULL,
  exclusions TEXT NOT NULL,
  valid_until DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'Estimate Received',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS onecare.accommodation_partners (
  property_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  city_id UUID NOT NULL REFERENCES onecare.cities(city_id),
  property_type TEXT NOT NULL DEFAULT 'Serviced Apartment',
  address TEXT NOT NULL,
  base_nightly_rate_inr NUMERIC(10, 2) NOT NULL DEFAULT 0,
  verification_status TEXT NOT NULL DEFAULT 'verified'
);

CREATE TABLE IF NOT EXISTS onecare.accommodation_bookings (
  booking_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES onecare.patient_cases(case_id) ON DELETE CASCADE,
  property_id UUID NOT NULL REFERENCES onecare.accommodation_partners(property_id),
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  guests INT NOT NULL DEFAULT 1,
  room_type TEXT NOT NULL,
  amount NUMERIC(12, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  cancellation_terms_snapshot TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Requested',
  idempotency_key TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS onecare.transport_partners (
  transport_partner_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  city_id UUID NOT NULL REFERENCES onecare.cities(city_id),
  contact_phone TEXT NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'verified',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS onecare.transport_bookings (
  trip_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES onecare.patient_cases(case_id) ON DELETE CASCADE,
  trip_type TEXT NOT NULL DEFAULT 'airport_pickup',
  pickup_location TEXT NOT NULL,
  dropoff_location TEXT NOT NULL,
  scheduled_at TIMESTAMPTZ NOT NULL,
  flight_reference TEXT,
  wheelchair_required BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'Requested',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS onecare.quotations (
  quotation_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES onecare.patient_cases(case_id) ON DELETE CASCADE,
  line_items JSONB NOT NULL DEFAULT '[]'::jsonb,
  subtotal NUMERIC(12, 2) NOT NULL,
  tax_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  total_amount NUMERIC(12, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  valid_until DATE NOT NULL,
  terms TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS onecare.invoices (
  invoice_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES onecare.patient_cases(case_id) ON DELETE CASCADE,
  quotation_id UUID REFERENCES onecare.quotations(quotation_id),
  invoice_number TEXT NOT NULL UNIQUE,
  description TEXT,
  amount_due NUMERIC(12, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  due_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'Unpaid',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS onecare.payments (
  payment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID NOT NULL REFERENCES onecare.invoices(invoice_id) ON DELETE CASCADE,
  gateway TEXT NOT NULL DEFAULT 'razorpay',
  gateway_reference TEXT UNIQUE,
  amount NUMERIC(12, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL DEFAULT 'pending',
  idempotency_key TEXT UNIQUE,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS onecare.support_tickets (
  ticket_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES onecare.patient_cases(case_id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'medium',
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  owner_id UUID REFERENCES onecare.user_accounts(user_id),
  status TEXT NOT NULL DEFAULT 'Open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 4. USER PROVISIONING RPC (Isolates OneCare Users from Solar CRM Users)
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION onecare.is_onecare_staff()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM onecare.user_roles ur
    JOIN onecare.roles r ON r.role_id = ur.role_id
    WHERE ur.user_id = auth.uid()
      AND r.role_name IN (
        'patient_coordinator', 'medical_coordinator', 'finance_user',
        'support_user', 'city_ops_manager', 'super_admin'
      )
  );
$$;

-- Called right after Supabase Auth signUp/signIn to provision OneCare profile & role
CREATE OR REPLACE FUNCTION onecare.provision_onecare_user(
  p_full_name TEXT,
  p_requested_role TEXT DEFAULT 'patient',
  p_admin_code TEXT DEFAULT ''
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_email TEXT;
  v_role_name TEXT := 'patient';
  v_role_id UUID;
  v_patient_id UUID;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT email INTO v_email FROM auth.users WHERE id = v_uid;

  -- Only grant admin/coordinator role if valid setup code is provided
  IF p_requested_role IN ('super_admin', 'patient_coordinator') THEN
    IF p_admin_code = 'ONECARE-ADMIN-2026' THEN
      v_role_name := p_requested_role;
    ELSE
      RAISE EXCEPTION 'Invalid OneCare Admin setup code';
    END IF;
  END IF;

  INSERT INTO onecare.user_accounts (user_id, full_name, email, last_login)
  VALUES (v_uid, COALESCE(NULLIF(p_full_name, ''), split_part(COALESCE(v_email, 'User'), '@', 1)), v_email, NOW())
  ON CONFLICT (user_id) DO UPDATE
    SET last_login = NOW(),
        full_name = COALESCE(NULLIF(p_full_name, ''), onecare.user_accounts.full_name);

  SELECT role_id INTO v_role_id FROM onecare.roles WHERE role_name = v_role_name;

  IF v_role_id IS NOT NULL THEN
    INSERT INTO onecare.user_roles (user_id, role_id, scope_type)
    VALUES (v_uid, v_role_id, 'global')
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_role_name = 'patient' THEN
    INSERT INTO onecare.patients (user_id, full_name, email)
    VALUES (v_uid, COALESCE(NULLIF(p_full_name, ''), 'Patient'), v_email)
    ON CONFLICT (user_id) DO NOTHING
    RETURNING patient_id INTO v_patient_id;
  END IF;

  RETURN jsonb_build_object(
    'user_id', v_uid,
    'email', v_email,
    'role', v_role_name,
    'patient_id', v_patient_id
  );
END;
$$;

-- Helper to fetch current user's OneCare roles
CREATE OR REPLACE FUNCTION onecare.get_my_onecare_profile()
RETURNS JSONB
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT jsonb_build_object(
    'user_id', ua.user_id,
    'full_name', ua.full_name,
    'email', ua.email,
    'roles', COALESCE(
      (SELECT jsonb_agg(r.role_name)
       FROM onecare.user_roles ur
       JOIN onecare.roles r ON r.role_id = ur.role_id
       WHERE ur.user_id = ua.user_id),
      '[]'::jsonb
    )
  )
  FROM onecare.user_accounts ua
  WHERE ua.user_id = auth.uid();
$$;

-- ----------------------------------------------------------------------------
-- 5. ROW-LEVEL SECURITY (RLS) & TABLE GRANTS
-- ----------------------------------------------------------------------------

GRANT SELECT ON onecare.cities, onecare.hospitals, onecare.specialities, onecare.doctors, onecare.roles TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA onecare TO authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA onecare TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION onecare.is_onecare_staff() TO authenticated;
GRANT EXECUTE ON FUNCTION onecare.provision_onecare_user(TEXT, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION onecare.get_my_onecare_profile() TO authenticated;

-- Public/authenticated enquiry submission RPC (works from Bolt static & dev without service_role)
CREATE OR REPLACE FUNCTION onecare.submit_public_enquiry(
  p_full_name TEXT,
  p_phone TEXT,
  p_email TEXT DEFAULT NULL,
  p_nationality TEXT DEFAULT 'India',
  p_residence_country TEXT DEFAULT 'India',
  p_preferred_language TEXT DEFAULT 'en',
  p_treatment_category TEXT DEFAULT 'Cardiac Sciences',
  p_preferred_city TEXT DEFAULT 'Chennai',
  p_travel_party_size INT DEFAULT 1,
  p_description TEXT DEFAULT '',
  p_medical_record_consent BOOLEAN DEFAULT FALSE
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_city_id UUID;
  v_patient_id UUID;
  v_case_id UUID;
  v_case_number TEXT;
BEGIN
  v_case_number := 'OCI-' || to_char(NOW(), 'YYYY') || '-' || floor(1000 + random() * 9000)::INT::TEXT;

  SELECT city_id INTO v_city_id
  FROM onecare.cities
  WHERE LOWER(name) = LOWER(p_preferred_city)
  LIMIT 1;

  IF v_uid IS NOT NULL THEN
    SELECT patient_id INTO v_patient_id FROM onecare.patients WHERE user_id = v_uid LIMIT 1;
  END IF;

  IF v_patient_id IS NULL THEN
    INSERT INTO onecare.patients (user_id, full_name, phone, email, nationality, residence_country, preferred_language)
    VALUES (v_uid, p_full_name, p_phone, NULLIF(p_email, ''), p_nationality, p_residence_country, p_preferred_language)
    RETURNING patient_id INTO v_patient_id;
  END IF;

  INSERT INTO onecare.consent_records (patient_id, consent_type, purpose, granted)
  VALUES (v_patient_id, 'contact_authorization', 'Coordinator contact for medical travel enquiry', TRUE);

  IF p_medical_record_consent THEN
    INSERT INTO onecare.consent_records (patient_id, consent_type, purpose, granted)
    VALUES (v_patient_id, 'medical_record_collection', 'Collection and coordinator review of medical records', TRUE);
  END IF;

  INSERT INTO onecare.patient_cases (
    case_number, patient_id, treatment_category, enquiry_description,
    city_preference_id, travel_party_size, enquiry_status, status
  )
  VALUES (
    v_case_number, v_patient_id, p_treatment_category, p_description,
    v_city_id, GREATEST(1, p_travel_party_size), 'New', 'Open'
  )
  RETURNING case_id INTO v_case_id;

  INSERT INTO onecare.journey_milestones (case_id, category, title, status, sort_order) VALUES
    (v_case_id, 'Enquiry', 'Enquiry Submitted & Acknowledged', 'Completed', 1),
    (v_case_id, 'Medical review', 'Coordinator & Medical Review', 'Pending', 2),
    (v_case_id, 'Consultation', 'Doctor Consultation & Estimate', 'Pending', 3),
    (v_case_id, 'Travel', 'Visa & Airport Pickup Planning', 'Pending', 4),
    (v_case_id, 'Accommodation', 'Hospital-Nearby Stay Confirmation', 'Pending', 5),
    (v_case_id, 'Hospital care', 'Admission, Treatment & Discharge', 'Pending', 6);

  INSERT INTO onecare.audit_events (actor_id, action, entity_type, entity_id, metadata)
  VALUES (v_uid, 'enquiry.created', 'patient_case', v_case_id, jsonb_build_object('case_number', v_case_number, 'city', p_preferred_city));

  RETURN jsonb_build_object('case_id', v_case_id, 'case_number', v_case_number, 'enquiry_status', 'New');
END;
$$;

GRANT EXECUTE ON FUNCTION onecare.submit_public_enquiry(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, INT, TEXT, BOOLEAN) TO anon, authenticated;

ALTER TABLE onecare.user_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE onecare.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE onecare.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE onecare.consent_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE onecare.patient_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE onecare.journey_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE onecare.case_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE onecare.medical_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE onecare.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE onecare.audit_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY onecare_ua_self ON onecare.user_accounts
  FOR ALL USING (user_id = auth.uid() OR onecare.is_onecare_staff());

CREATE POLICY onecare_ur_self ON onecare.user_roles
  FOR SELECT USING (user_id = auth.uid() OR onecare.is_onecare_staff());

CREATE POLICY onecare_patients_access ON onecare.patients
  FOR ALL USING (user_id = auth.uid() OR onecare.is_onecare_staff());

CREATE POLICY onecare_cases_access ON onecare.patient_cases
  FOR ALL USING (
    onecare.is_onecare_staff()
    OR EXISTS (SELECT 1 FROM onecare.patients p WHERE p.patient_id = patient_cases.patient_id AND p.user_id = auth.uid())
  );

CREATE POLICY onecare_milestones_access ON onecare.journey_milestones
  FOR ALL USING (
    onecare.is_onecare_staff()
    OR EXISTS (
      SELECT 1 FROM onecare.patient_cases pc
      JOIN onecare.patients p ON p.patient_id = pc.patient_id
      WHERE pc.case_id = journey_milestones.case_id AND p.user_id = auth.uid()
    )
  );

CREATE POLICY onecare_notes_access ON onecare.case_notes
  FOR ALL USING (
    onecare.is_onecare_staff()
    OR (
      visibility = 'patient_visible'
      AND EXISTS (
        SELECT 1 FROM onecare.patient_cases pc
        JOIN onecare.patients p ON p.patient_id = pc.patient_id
        WHERE pc.case_id = case_notes.case_id AND p.user_id = auth.uid()
      )
    )
  );

CREATE POLICY onecare_docs_access ON onecare.medical_documents
  FOR ALL USING (
    onecare.is_onecare_staff()
    OR EXISTS (SELECT 1 FROM onecare.patients p WHERE p.patient_id = medical_documents.patient_id AND p.user_id = auth.uid())
  );

CREATE POLICY onecare_invoices_access ON onecare.invoices
  FOR ALL USING (
    onecare.is_onecare_staff()
    OR EXISTS (
      SELECT 1 FROM onecare.patient_cases pc
      JOIN onecare.patients p ON p.patient_id = pc.patient_id
      WHERE pc.case_id = invoices.case_id AND p.user_id = auth.uid()
    )
  );

CREATE POLICY onecare_audit_access ON onecare.audit_events
  FOR SELECT USING (onecare.is_onecare_staff());

-- ----------------------------------------------------------------------------
-- 6. SEED DATA (5 Launch Cities, 15 Roles, Sample Hospitals)
-- ----------------------------------------------------------------------------

INSERT INTO onecare.cities (name, state, country, active) VALUES
  ('Chennai', 'Tamil Nadu', 'India', TRUE),
  ('Hyderabad', 'Telangana', 'India', TRUE),
  ('Bengaluru', 'Karnataka', 'India', TRUE),
  ('Delhi', 'National Capital Region', 'India', TRUE),
  ('Mumbai', 'Maharashtra', 'India', TRUE)
ON CONFLICT (name) DO NOTHING;

INSERT INTO onecare.roles (role_name, description) VALUES
  ('patient', 'Create profile, submit enquiry, upload reports, manage consent, track journey'),
  ('patient_attendant', 'Authorized family member or attendant with scoped permissions'),
  ('patient_coordinator', 'Named case manager owning journey plan and provider coordination'),
  ('medical_coordinator', 'Coordinate hospital/doctor enquiries, consultations, and estimates'),
  ('hospital_admin', 'Manage hospital profile, doctor availability, and treatment updates'),
  ('doctor', 'Review authorized records and conduct consultations'),
  ('accommodation_partner', 'Manage property inventory, rates, and stay confirmations'),
  ('transport_partner', 'Accept trips and update pickup/drop-off status'),
  ('homecare_provider', 'Accept nursing/home-care requests and record visit completion'),
  ('pharmacy_partner', 'Verify prescriptions and confirm medicine delivery'),
  ('interpreter', 'Accept language assignments for consultations and visits'),
  ('finance_user', 'Manage quotations, invoices, payments, refunds, and payouts'),
  ('support_user', 'Handle enquiries, complaints, and escalations'),
  ('city_ops_manager', 'Manage city-level partners, coordinators, and SLAs'),
  ('super_admin', 'Configure users, roles, cities, catalogues, and policies'),
  ('referral_agent', 'Submit and track referred patient enquiries without access to clinical documents')
ON CONFLICT (role_name) DO NOTHING;

INSERT INTO onecare.specialities (name, category) VALUES
  ('Cardiac Sciences', 'Surgical & Medical'),
  ('Orthopaedics & Joint Replacement', 'Surgical'),
  ('Oncology', 'Medical & Surgical'),
  ('Neurology & Neurosurgery', 'Surgical & Medical'),
  ('Organ Transplant', 'Surgical'),
  ('Fertility & IVF', 'Reproductive')
ON CONFLICT (name) DO NOTHING;

INSERT INTO onecare.hospitals (name, city_id, address, contact_phone, accreditations)
SELECT 'Apollo Hospitals Greams Road', city_id, '21 Greams Lane, Off Greams Road, Chennai', '+91-44-28293333', ARRAY['NABH', 'JCI']
FROM onecare.cities WHERE name = 'Chennai'
ON CONFLICT DO NOTHING;

INSERT INTO onecare.hospitals (name, city_id, address, contact_phone, accreditations)
SELECT 'Yashoda Hospitals Somajiguda', city_id, 'Raj Bhavan Road, Somajiguda, Hyderabad', '+91-40-45674567', ARRAY['NABH']
FROM onecare.cities WHERE name = 'Hyderabad'
ON CONFLICT DO NOTHING;

INSERT INTO onecare.hospitals (name, city_id, address, contact_phone, accreditations)
SELECT 'Manipal Hospital Old Airport Road', city_id, '98 HAL Old Airport Road, Bengaluru', '+91-80-25024444', ARRAY['NABH', 'NABL']
FROM onecare.cities WHERE name = 'Bengaluru'
ON CONFLICT DO NOTHING;

INSERT INTO onecare.hospitals (name, city_id, address, contact_phone, accreditations)
SELECT 'Indraprastha Apollo Hospital', city_id, 'Sarita Vihar, Delhi Mathura Road, New Delhi', '+91-11-26925858', ARRAY['NABH', 'JCI']
FROM onecare.cities WHERE name = 'Delhi'
ON CONFLICT DO NOTHING;

INSERT INTO onecare.hospitals (name, city_id, address, contact_phone, accreditations)
SELECT 'Kokilaben Dhirubhai Ambani Hospital', city_id, 'Rao Saheb Achutrao Patwardhan Marg, Four Bungalows, Mumbai', '+91-22-42696969', ARRAY['NABH', 'JCI']
FROM onecare.cities WHERE name = 'Mumbai'
ON CONFLICT DO NOTHING;

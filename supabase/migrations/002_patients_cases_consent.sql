-- 002_patients_cases_consent.sql
-- Patients, attendants, versioned consent, cases, journey milestones, and secure medical documents

CREATE TABLE IF NOT EXISTS patients (
  patient_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES user_accounts(user_id) ON DELETE SET NULL,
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

CREATE TABLE IF NOT EXISTS patient_attendants (
  relationship_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES patients(patient_id) ON DELETE CASCADE,
  attendant_user_id UUID NOT NULL REFERENCES user_accounts(user_id) ON DELETE CASCADE,
  relationship_label TEXT NOT NULL DEFAULT 'Family / Attendant',
  permissions JSONB NOT NULL DEFAULT '{"view_journey": true, "manage_bookings": false, "view_documents": false}'::jsonb,
  valid_from TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  valid_to TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked', 'expired')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS consent_records (
  consent_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES patients(patient_id) ON DELETE CASCADE,
  consent_type TEXT NOT NULL CHECK (consent_type IN (
    'contact_authorization',
    'medical_record_collection',
    'hospital_sharing',
    'marketing_optional'
  )),
  version TEXT NOT NULL DEFAULT '1.0',
  purpose TEXT NOT NULL,
  recipient_scope TEXT NOT NULL DEFAULT 'OneCare India & Authorized Providers',
  granted BOOLEAN NOT NULL DEFAULT TRUE,
  granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  withdrawn_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS patient_cases (
  case_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_number TEXT NOT NULL UNIQUE,
  patient_id UUID NOT NULL REFERENCES patients(patient_id) ON DELETE CASCADE,
  source TEXT NOT NULL DEFAULT 'web_app',
  treatment_category TEXT NOT NULL,
  enquiry_description TEXT,
  city_preference_id UUID REFERENCES cities(city_id),
  travel_party_size INT NOT NULL DEFAULT 1,
  coordinator_id UUID REFERENCES user_accounts(user_id),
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

CREATE TABLE IF NOT EXISTS journey_milestones (
  milestone_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES patient_cases(case_id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending',
  owner_role TEXT NOT NULL DEFAULT 'patient_coordinator',
  due_date TIMESTAMPTZ,
  notes TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS case_notes (
  note_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES patient_cases(case_id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES user_accounts(user_id),
  note_type TEXT NOT NULL DEFAULT 'general',
  visibility TEXT NOT NULL DEFAULT 'internal' CHECK (visibility IN ('internal', 'patient_visible')),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS medical_documents (
  document_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES patients(patient_id) ON DELETE CASCADE,
  case_id UUID REFERENCES patient_cases(case_id) ON DELETE SET NULL,
  document_type TEXT NOT NULL,
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size_bytes BIGINT NOT NULL,
  storage_key TEXT NOT NULL UNIQUE,
  file_hash TEXT,
  uploaded_by UUID REFERENCES user_accounts(user_id),
  issued_by_provider TEXT,
  issued_date DATE,
  sensitivity TEXT NOT NULL DEFAULT 'clinical' CHECK (sensitivity IN ('standard', 'clinical', 'identity')),
  scan_status TEXT NOT NULL DEFAULT 'pending' CHECK (scan_status IN ('pending', 'clean', 'quarantined')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS document_shares (
  share_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID NOT NULL REFERENCES medical_documents(document_id) ON DELETE CASCADE,
  recipient_type TEXT NOT NULL CHECK (recipient_type IN ('hospital', 'doctor', 'homecare_provider', 'interpreter')),
  recipient_id UUID NOT NULL,
  consent_id UUID NOT NULL REFERENCES consent_records(consent_id),
  purpose TEXT NOT NULL,
  expiry_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked', 'expired')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cases_patient ON patient_cases(patient_id);
CREATE INDEX IF NOT EXISTS idx_cases_coordinator ON patient_cases(coordinator_id);
CREATE INDEX IF NOT EXISTS idx_docs_case ON medical_documents(case_id);

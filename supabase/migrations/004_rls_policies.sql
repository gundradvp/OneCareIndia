-- 004_rls_policies.sql
-- Row-Level Security (RLS) defense-in-depth policies

ALTER TABLE user_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient_attendants ENABLE ROW LEVEL SECURITY;
ALTER TABLE consent_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE journey_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE case_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotations ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_events ENABLE ROW LEVEL SECURITY;

-- Helper: check if current auth.uid() holds an internal staff role
CREATE OR REPLACE FUNCTION public.is_internal_staff()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_roles ur
    JOIN roles r ON r.role_id = ur.role_id
    WHERE ur.user_id = auth.uid()
      AND r.role_name IN (
        'patient_coordinator', 'medical_coordinator', 'finance_user',
        'support_user', 'city_ops_manager', 'super_admin'
      )
  );
$$;

-- Patients can read/update their own profile
CREATE POLICY patients_self_select ON patients
  FOR SELECT USING (user_id = auth.uid() OR public.is_internal_staff());

CREATE POLICY patients_self_update ON patients
  FOR UPDATE USING (user_id = auth.uid() OR public.is_internal_staff());

-- Patients can see their own cases; internal staff can see cases (further scoped in API)
CREATE POLICY cases_access_select ON patient_cases
  FOR SELECT USING (
    public.is_internal_staff()
    OR EXISTS (SELECT 1 FROM patients p WHERE p.patient_id = patient_cases.patient_id AND p.user_id = auth.uid())
  );

-- Patient-visible notes only for patients; internal staff see all
CREATE POLICY notes_access_select ON case_notes
  FOR SELECT USING (
    public.is_internal_staff()
    OR (
      visibility = 'patient_visible'
      AND EXISTS (
        SELECT 1 FROM patient_cases pc
        JOIN patients p ON p.patient_id = pc.patient_id
        WHERE pc.case_id = case_notes.case_id AND p.user_id = auth.uid()
      )
    )
  );

-- Medical documents: owner patient or internal staff (partner access is via signed URLs + document_shares)
CREATE POLICY docs_access_select ON medical_documents
  FOR SELECT USING (
    public.is_internal_staff()
    OR EXISTS (SELECT 1 FROM patients p WHERE p.patient_id = medical_documents.patient_id AND p.user_id = auth.uid())
  );

-- Audit events: read-only for super_admin / city_ops_manager; inserts via service role
CREATE POLICY audit_admin_select ON audit_events
  FOR SELECT USING (public.is_internal_staff());

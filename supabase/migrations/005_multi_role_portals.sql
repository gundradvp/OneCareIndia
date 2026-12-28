-- 005_multi_role_portals.sql
-- Referral Agent role, Partner/Hospital/Agent onboarding applications, and approval RPCs

INSERT INTO onecare.roles (role_name, description) VALUES
  ('referral_agent', 'Submit and track referred patient enquiries without access to clinical documents')
ON CONFLICT (role_name) DO NOTHING;

ALTER TABLE onecare.patient_cases
  ADD COLUMN IF NOT EXISTS referred_by_agent_id UUID REFERENCES onecare.user_accounts(user_id);

CREATE TABLE IF NOT EXISTS onecare.partner_applications (
  application_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES onecare.user_accounts(user_id) ON DELETE CASCADE,
  organization_name TEXT NOT NULL,
  city_name TEXT NOT NULL,
  requested_role TEXT NOT NULL CHECK (requested_role IN (
    'hospital_admin', 'doctor', 'accommodation_partner', 'transport_partner',
    'homecare_provider', 'pharmacy_partner', 'interpreter', 'referral_agent'
  )),
  license_number TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by UUID REFERENCES onecare.user_accounts(user_id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ,
  UNIQUE (user_id, requested_role)
);

ALTER TABLE onecare.partner_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY onecare_apps_access ON onecare.partner_applications
  FOR ALL USING (user_id = auth.uid() OR onecare.is_onecare_staff());

-- Allow referral agents to view cases they referred (read-only)
CREATE POLICY onecare_cases_agent_select ON onecare.patient_cases
  FOR SELECT USING (referred_by_agent_id = auth.uid());

CREATE OR REPLACE FUNCTION onecare.submit_partner_application(
  p_full_name TEXT,
  p_organization_name TEXT,
  p_city_name TEXT,
  p_requested_role TEXT,
  p_license_number TEXT DEFAULT ''
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_email TEXT;
  v_app_id UUID;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT email INTO v_email FROM auth.users WHERE id = v_uid;

  INSERT INTO onecare.user_accounts (user_id, full_name, email, status, last_login)
  VALUES (v_uid, COALESCE(NULLIF(p_full_name, ''), 'Partner User'), v_email, 'active', NOW())
  ON CONFLICT (user_id) DO UPDATE SET last_login = NOW();

  INSERT INTO onecare.partner_applications (
    user_id, organization_name, city_name, requested_role, license_number, status
  )
  VALUES (
    v_uid, p_organization_name, p_city_name, p_requested_role, NULLIF(p_license_number, ''), 'pending'
  )
  ON CONFLICT (user_id, requested_role) DO UPDATE
    SET organization_name = EXCLUDED.organization_name,
        city_name = EXCLUDED.city_name,
        license_number = EXCLUDED.license_number
  RETURNING application_id INTO v_app_id;

  RETURN jsonb_build_object('application_id', v_app_id, 'status', 'pending');
END;
$$;

CREATE OR REPLACE FUNCTION onecare.approve_partner_application(
  p_application_id UUID,
  p_decision TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_app RECORD;
  v_role_id UUID;
BEGIN
  IF NOT onecare.is_onecare_staff() THEN
    RAISE EXCEPTION 'Only OneCare staff/admin can review applications';
  END IF;

  SELECT * INTO v_app FROM onecare.partner_applications WHERE application_id = p_application_id;
  IF v_app IS NULL THEN
    RAISE EXCEPTION 'Application not found';
  END IF;

  UPDATE onecare.partner_applications
  SET status = p_decision,
      reviewed_by = auth.uid(),
      reviewed_at = NOW()
  WHERE application_id = p_application_id;

  IF p_decision = 'approved' THEN
    SELECT role_id INTO v_role_id FROM onecare.roles WHERE role_name = v_app.requested_role;
    IF v_role_id IS NOT NULL THEN
      INSERT INTO onecare.user_roles (user_id, role_id, scope_type)
      VALUES (v_app.user_id, v_role_id, CASE WHEN v_app.requested_role = 'referral_agent' THEN 'global' ELSE 'partner' END)
      ON CONFLICT DO NOTHING;
    END IF;
  END IF;

  RETURN jsonb_build_object('application_id', p_application_id, 'status', p_decision);
END;
$$;

GRANT EXECUTE ON FUNCTION onecare.submit_partner_application(TEXT, TEXT, TEXT, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION onecare.approve_partner_application(UUID, TEXT) TO authenticated;

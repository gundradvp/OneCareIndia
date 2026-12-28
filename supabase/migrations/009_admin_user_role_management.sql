-- 009_admin_user_role_management.sql
-- Admin User Login & Multi-Role Management RPCs

CREATE OR REPLACE FUNCTION onecare.admin_list_users_with_roles()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$
BEGIN
  IF NOT onecare.is_onecare_staff() THEN
    RAISE EXCEPTION 'Insufficient permissions';
  END IF;

  RETURN COALESCE(
    (
      SELECT jsonb_agg(
        jsonb_build_object(
          'user_id', ua.user_id,
          'full_name', ua.full_name,
          'email', ua.email,
          'phone', ua.phone,
          'status', ua.status,
          'last_login', ua.last_login,
          'created_at', ua.created_at,
          'roles', COALESCE(
            (
              SELECT jsonb_agg(r.role_name ORDER BY r.role_name)
              FROM onecare.user_roles ur
              JOIN onecare.roles r ON r.role_id = ur.role_id
              WHERE ur.user_id = ua.user_id
            ),
            '[]'::jsonb
          )
        )
        ORDER BY ua.created_at DESC
      )
      FROM onecare.user_accounts ua
    ),
    '[]'::jsonb
  );
END;
$$;

CREATE OR REPLACE FUNCTION onecare.admin_set_user_roles(
  p_target_user_id UUID,
  p_role_names TEXT[]
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_role_name TEXT;
  v_role_id UUID;
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM onecare.user_roles ur
    JOIN onecare.roles r ON r.role_id = ur.role_id
    WHERE ur.user_id = auth.uid()
      AND r.role_name IN ('super_admin', 'city_ops_manager')
  ) THEN
    RAISE EXCEPTION 'Only Super Admin or City Ops Manager can modify user roles';
  END IF;

  DELETE FROM onecare.user_roles WHERE user_id = p_target_user_id;

  FOREACH v_role_name IN ARRAY p_role_names LOOP
    SELECT role_id INTO v_role_id FROM onecare.roles WHERE role_name = v_role_name;
    IF v_role_id IS NOT NULL THEN
      INSERT INTO onecare.user_roles (user_id, role_id, scope_type)
      VALUES (p_target_user_id, v_role_id, 'global')
      ON CONFLICT DO NOTHING;
    END IF;
  END LOOP;

  INSERT INTO onecare.audit_events (actor_id, action, entity_type, entity_id, metadata)
  VALUES (
    auth.uid(),
    'user_roles.updated',
    'user_account',
    p_target_user_id,
    jsonb_build_object('roles', p_role_names)
  );

  RETURN jsonb_build_object('user_id', p_target_user_id, 'roles', p_role_names);
END;
$$;

CREATE OR REPLACE FUNCTION onecare.admin_set_user_status(
  p_target_user_id UUID,
  p_status TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM onecare.user_roles ur
    JOIN onecare.roles r ON r.role_id = ur.role_id
    WHERE ur.user_id = auth.uid()
      AND r.role_name IN ('super_admin', 'city_ops_manager')
  ) THEN
    RAISE EXCEPTION 'Only Super Admin or City Ops Manager can change account status';
  END IF;

  UPDATE onecare.user_accounts
  SET status = p_status, updated_at = NOW()
  WHERE user_id = p_target_user_id;

  INSERT INTO onecare.audit_events (actor_id, action, entity_type, entity_id, metadata)
  VALUES (auth.uid(), 'user_status.updated', 'user_account', p_target_user_id, jsonb_build_object('status', p_status));

  RETURN jsonb_build_object('user_id', p_target_user_id, 'status', p_status);
END;
$$;

GRANT EXECUTE ON FUNCTION onecare.admin_list_users_with_roles() TO authenticated;
GRANT EXECUTE ON FUNCTION onecare.admin_set_user_roles(UUID, TEXT[]) TO authenticated;
GRANT EXECUTE ON FUNCTION onecare.admin_set_user_status(UUID, TEXT) TO authenticated;

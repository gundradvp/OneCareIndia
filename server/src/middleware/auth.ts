import type { Request, Response, NextFunction } from 'express';
import { getSupabaseAdmin, getSupabaseForToken } from '../config/supabase.js';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email?: string;
    roles: string[];
  };
}

export async function verifyAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    req.user = {
      id: '00000000-0000-0000-0000-000000000001',
      email: 'demo@onecareindia.example',
      roles: ['patient_coordinator', 'super_admin'],
    };
    next();
    return;
  }

  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'Missing Bearer token' },
    });
    return;
  }

  const token = authHeader.slice(7);
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) {
    res.status(401).json({
      success: false,
      error: { code: 'INVALID_TOKEN', message: 'Invalid or expired session token' },
    });
    return;
  }

  const scopedClient = getSupabaseForToken(token) ?? supabase;
  const { data: userRoles } = await scopedClient
    .from('user_roles')
    .select('roles(role_name)')
    .eq('user_id', data.user.id);

  const roles =
    userRoles
      ?.map((row: Record<string, unknown>) => {
        const r = row.roles as { role_name?: string } | null;
        return r?.role_name;
      })
      .filter((r): r is string => Boolean(r)) ?? [];

  if (roles.length === 0) {
    res.status(403).json({
      success: false,
      error: {
        code: 'NO_ONECARE_PROFILE',
        message: 'Account does not have an OneCare India profile. Please register on OneCare India.',
      },
    });
    return;
  }

  req.user = {
    id: data.user.id,
    email: data.user.email,
    roles,
  };

  next();
}

export function requireRole(allowedRoles: string[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    const userRoles = req.user?.roles ?? [];
    const hasAccess = userRoles.some((r) => allowedRoles.includes(r));
    if (!hasAccess) {
      res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Insufficient role permissions' },
      });
      return;
    }
    next();
  };
}

export async function logAuditEvent(params: {
  actorId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
  outcome?: 'success' | 'denied' | 'error';
}): Promise<void> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return;

  await supabase.from('audit_events').insert({
    actor_id: params.actorId ?? null,
    action: params.action,
    entity_type: params.entityType,
    entity_id: params.entityId ?? null,
    metadata: params.metadata ?? {},
    source: 'api',
    outcome: params.outcome ?? 'success',
  });
}

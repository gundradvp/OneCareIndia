import { Router } from 'express';
import { z } from 'zod';
import { getSupabaseAdmin } from '../config/supabase.js';
import { verifyAuth, logAuditEvent, type AuthenticatedRequest } from '../middleware/auth.js';

export const profileRouter = Router();

profileRouter.get('/me', verifyAuth, async (req: AuthenticatedRequest, res) => {
  res.json({
    success: true,
    data: {
      user_id: req.user?.id,
      email: req.user?.email,
      roles: req.user?.roles ?? ['patient'],
    },
  });
});

const attendantSchema = z.object({
  patientId: z.string().uuid(),
  attendantEmail: z.string().email(),
  relationshipLabel: z.string().min(2).default('Family / Attendant'),
  permissions: z.object({
    view_journey: z.boolean().default(true),
    manage_bookings: z.boolean().default(false),
    view_documents: z.boolean().default(false),
  }),
  validTo: z.string().optional(),
});

profileRouter.post('/attendants', verifyAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = attendantSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message ?? 'Invalid attendant data' },
    });
    return;
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    res.status(201).json({
      success: true,
      data: {
        relationship_id: `att-${Date.now()}`,
        attendant_email: parsed.data.attendantEmail,
        relationship_label: parsed.data.relationshipLabel,
        permissions: parsed.data.permissions,
        status: 'active',
      },
    });
    return;
  }

  const { data: userRow } = await supabase
    .from('user_accounts')
    .select('user_id')
    .eq('email', parsed.data.attendantEmail)
    .maybeSingle();

  if (!userRow) {
    res.status(404).json({
      success: false,
      error: { code: 'USER_NOT_FOUND', message: 'Attendant must register an account first' },
    });
    return;
  }

  const { data, error } = await supabase
    .from('patient_attendants')
    .insert({
      patient_id: parsed.data.patientId,
      attendant_user_id: userRow.user_id,
      relationship_label: parsed.data.relationshipLabel,
      permissions: parsed.data.permissions,
      valid_to: parsed.data.validTo ?? null,
      status: 'active',
    })
    .select('*')
    .single();

  if (error) {
    res.status(500).json({ success: false, error: { code: 'DB_ERROR', message: error.message } });
    return;
  }

  await logAuditEvent({
    actorId: req.user?.id,
    action: 'attendant.authorized',
    entityType: 'patient_attendant',
    entityId: data.relationship_id,
  });

  res.status(201).json({ success: true, data });
});

profileRouter.delete('/attendants/:id', verifyAuth, async (req: AuthenticatedRequest, res) => {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    res.json({ success: true, data: { relationship_id: req.params.id, status: 'revoked' } });
    return;
  }

  const { data, error } = await supabase
    .from('patient_attendants')
    .update({ status: 'revoked' })
    .eq('relationship_id', req.params.id)
    .select('relationship_id, status')
    .single();

  if (error) {
    res.status(500).json({ success: false, error: { code: 'DB_ERROR', message: error.message } });
    return;
  }

  await logAuditEvent({
    actorId: req.user?.id,
    action: 'attendant.revoked',
    entityType: 'patient_attendant',
    entityId: String(req.params.id),
  });

  res.json({ success: true, data });
});

profileRouter.post('/consents/:id/withdraw', verifyAuth, async (req: AuthenticatedRequest, res) => {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    res.json({ success: true, data: { consent_id: req.params.id, granted: false, withdrawn_at: new Date().toISOString() } });
    return;
  }

  const { data, error } = await supabase
    .from('consent_records')
    .update({ granted: false, withdrawn_at: new Date().toISOString() })
    .eq('consent_id', req.params.id)
    .select('*')
    .single();

  if (error) {
    res.status(500).json({ success: false, error: { code: 'DB_ERROR', message: error.message } });
    return;
  }

  await logAuditEvent({
    actorId: req.user?.id,
    action: 'consent.withdrawn',
    entityType: 'consent_record',
    entityId: String(req.params.id),
  });

  res.json({ success: true, data });
});

import { Router } from 'express';
import { z } from 'zod';
import { getSupabaseAdmin } from '../config/supabase.js';
import { verifyAuth, requireRole, logAuditEvent, type AuthenticatedRequest } from '../middleware/auth.js';

export const casesRouter = Router();

const DEMO_CASES = [
  {
    case_id: 'case-demo-1',
    case_number: 'OCI-2026-1042',
    patient_name: 'Ramesh Nair',
    nationality: 'UAE (Expat)',
    city_preference: 'Chennai',
    treatment_category: 'Cardiac Sciences',
    coordinator_name: 'Ananya Rao',
    priority: 'urgent',
    enquiry_status: 'Converted',
    status: 'Open',
    opened_at: '2026-12-27T09:30:00Z',
  },
  {
    case_id: 'case-demo-2',
    case_number: 'OCI-2026-1043',
    patient_name: 'Fatima Al-Mansoor',
    nationality: 'Oman',
    city_preference: 'Hyderabad',
    treatment_category: 'Orthopaedics & Joint Replacement',
    coordinator_name: 'Karthik Reddy',
    priority: 'normal',
    enquiry_status: 'Qualified',
    status: 'Open',
    opened_at: '2026-12-28T06:15:00Z',
  },
];

casesRouter.get('/', verifyAuth, async (_req: AuthenticatedRequest, res) => {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    res.json({ success: true, data: DEMO_CASES });
    return;
  }

  const { data, error } = await supabase
    .from('patient_cases')
    .select(`
      case_id, case_number, treatment_category, priority, enquiry_status, status, opened_at,
      patients(full_name, nationality),
      cities(name)
    `)
    .order('opened_at', { ascending: false })
    .limit(50);

  if (error) {
    res.status(500).json({ success: false, error: { code: 'DB_ERROR', message: error.message } });
    return;
  }

  res.json({ success: true, data });
});

casesRouter.get('/:id', verifyAuth, async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    const found = DEMO_CASES.find((c) => c.case_id === id) ?? DEMO_CASES[0];
    res.json({
      success: true,
      data: {
        ...found,
        milestones: [
          { milestone_id: 'm1', category: 'Enquiry', title: 'Enquiry Submitted & Acknowledged', status: 'Completed' },
          { milestone_id: 'm2', category: 'Medical review', title: 'Records Shared with Apollo Chennai', status: 'In Review' },
          { milestone_id: 'm3', category: 'Consultation', title: 'Video Consultation Scheduled', status: 'Scheduled' },
          { milestone_id: 'm4', category: 'Travel', title: 'Medical Visa & Airport Pickup', status: 'Pending' },
        ],
      },
    });
    return;
  }

  const { data: caseRow, error } = await supabase
    .from('patient_cases')
    .select(`
      *,
      patients(*),
      cities(name, state),
      journey_milestones(*),
      treatment_estimates(*)
    `)
    .eq('case_id', id)
    .single();

  if (error || !caseRow) {
    res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Case not found' } });
    return;
  }

  await logAuditEvent({
    actorId: req.user?.id,
    action: 'case.viewed',
    entityType: 'patient_case',
    entityId: String(id),
  });

  res.json({ success: true, data: caseRow });
});

const updateStatusSchema = z.object({
  status: z.enum(['Open', 'On Hold', 'Escalated', 'Ready to Close', 'Closed', 'Reopened']),
});

casesRouter.patch(
  '/:id/status',
  verifyAuth,
  requireRole(['patient_coordinator', 'medical_coordinator', 'city_ops_manager', 'super_admin']),
  async (req: AuthenticatedRequest, res) => {
    const parsed = updateStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid case status' } });
      return;
    }

    const supabase = getSupabaseAdmin();
    if (!supabase) {
      res.json({ success: true, data: { case_id: req.params.id, status: parsed.data.status } });
      return;
    }

    const { data, error } = await supabase
      .from('patient_cases')
      .update({
        status: parsed.data.status,
        closed_at: parsed.data.status === 'Closed' ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      })
      .eq('case_id', req.params.id)
      .select('case_id, status, updated_at')
      .single();

    if (error) {
      res.status(500).json({ success: false, error: { code: 'DB_ERROR', message: error.message } });
      return;
    }

    await logAuditEvent({
      actorId: req.user?.id,
      action: 'case.status_updated',
      entityType: 'patient_case',
      entityId: String(req.params.id),
      metadata: { status: parsed.data.status },
    });

    res.json({ success: true, data });
  }
);

const addNoteSchema = z.object({
  content: z.string().min(2),
  visibility: z.enum(['internal', 'patient_visible']).default('internal'),
  noteType: z.string().default('general'),
});

casesRouter.post('/:id/notes', verifyAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = addNoteSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Note content required' } });
    return;
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    res.status(201).json({
      success: true,
      data: {
        note_id: `note-${Date.now()}`,
        case_id: req.params.id,
        content: parsed.data.content,
        visibility: parsed.data.visibility,
        created_at: new Date().toISOString(),
      },
    });
    return;
  }

  const { data, error } = await supabase
    .from('case_notes')
    .insert({
      case_id: req.params.id,
      author_id: req.user?.id,
      content: parsed.data.content,
      visibility: parsed.data.visibility,
      note_type: parsed.data.noteType,
    })
    .select('*')
    .single();

  if (error) {
    res.status(500).json({ success: false, error: { code: 'DB_ERROR', message: error.message } });
    return;
  }

  res.status(201).json({ success: true, data });
});

const milestoneUpdateSchema = z.object({
  status: z.enum(['Pending', 'In Review', 'Scheduled', 'Completed', 'Cancelled']),
  notes: z.string().optional(),
});

casesRouter.patch(
  '/:caseId/milestones/:milestoneId',
  verifyAuth,
  requireRole(['patient_coordinator', 'medical_coordinator', 'city_ops_manager', 'super_admin']),
  async (req: AuthenticatedRequest, res) => {
    const parsed = milestoneUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid milestone status' } });
      return;
    }

    const supabase = getSupabaseAdmin();
    if (!supabase) {
      res.json({
        success: true,
        data: { milestone_id: req.params.milestoneId, status: parsed.data.status },
      });
      return;
    }

    const { data, error } = await supabase
      .from('journey_milestones')
      .update({
        status: parsed.data.status,
        notes: parsed.data.notes ?? null,
        updated_at: new Date().toISOString(),
      })
      .eq('milestone_id', req.params.milestoneId)
      .eq('case_id', req.params.caseId)
      .select('*')
      .single();

    if (error) {
      res.status(500).json({ success: false, error: { code: 'DB_ERROR', message: error.message } });
      return;
    }

    res.json({ success: true, data });
  }
);

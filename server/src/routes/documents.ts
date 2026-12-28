import { Router } from 'express';
import { z } from 'zod';
import { getSupabaseAdmin } from '../config/supabase.js';
import { verifyAuth, logAuditEvent, type AuthenticatedRequest } from '../middleware/auth.js';

export const documentsRouter = Router();

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'application/zip',
]);

const uploadUrlSchema = z.object({
  patientId: z.string().uuid(),
  caseId: z.string().uuid().optional(),
  fileName: z.string().min(1).max(200),
  mimeType: z.string(),
  fileSizeBytes: z.number().int().positive().max(25 * 1024 * 1024),
  documentType: z.string().min(2),
});

documentsRouter.post('/upload-url', verifyAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = uploadUrlSchema.safeParse(req.body);
  if (!parsed.success || !ALLOWED_MIME_TYPES.has(parsed.data.mimeType)) {
    res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_DOCUMENT',
        message: 'Only PDF, JPEG, PNG, or ZIP files up to 25 MB are permitted',
      },
    });
    return;
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    res.status(201).json({
      success: true,
      data: {
        document_id: 'doc-demo-1',
        signed_upload_url: null,
        message: 'Demo mode: connect Supabase Storage bucket "medical-documents" for signed uploads.',
      },
    });
    return;
  }

  const safeName = parsed.data.fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storageKey = `${parsed.data.patientId}/${Date.now()}_${safeName}`;

  const { data: docRow, error: docErr } = await supabase
    .from('medical_documents')
    .insert({
      patient_id: parsed.data.patientId,
      case_id: parsed.data.caseId ?? null,
      document_type: parsed.data.documentType,
      file_name: safeName,
      mime_type: parsed.data.mimeType,
      file_size_bytes: parsed.data.fileSizeBytes,
      storage_key: storageKey,
      uploaded_by: req.user?.id ?? null,
      scan_status: 'pending',
    })
    .select('document_id, storage_key')
    .single();

  if (docErr || !docRow) {
    res.status(500).json({ success: false, error: { code: 'DB_ERROR', message: docErr?.message ?? 'Insert failed' } });
    return;
  }

  const { data: signedData, error: signErr } = await supabase.storage
    .from('medical-documents')
    .createSignedUploadUrl(storageKey);

  if (signErr) {
    res.status(500).json({ success: false, error: { code: 'STORAGE_ERROR', message: signErr.message } });
    return;
  }

  await logAuditEvent({
    actorId: req.user?.id,
    action: 'document.upload_requested',
    entityType: 'medical_document',
    entityId: docRow.document_id,
    metadata: { file_name: safeName },
  });

  res.status(201).json({
    success: true,
    data: {
      document_id: docRow.document_id,
      signed_upload_url: signedData.signedUrl,
      token: signedData.token,
    },
  });
});

documentsRouter.get('/:id/signed-url', verifyAuth, async (req: AuthenticatedRequest, res) => {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    res.json({ success: true, data: { signed_url: null, expires_in: 120 } });
    return;
  }

  const { data: docRow, error } = await supabase
    .from('medical_documents')
    .select('document_id, storage_key, scan_status')
    .eq('document_id', req.params.id)
    .single();

  if (error || !docRow) {
    res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Document not found' } });
    return;
  }

  const { data: signed, error: signErr } = await supabase.storage
    .from('medical-documents')
    .createSignedUrl(docRow.storage_key, 120);

  if (signErr) {
    res.status(500).json({ success: false, error: { code: 'STORAGE_ERROR', message: signErr.message } });
    return;
  }

  await logAuditEvent({
    actorId: req.user?.id,
    action: 'document.signed_url_issued',
    entityType: 'medical_document',
    entityId: docRow.document_id,
  });

  res.json({ success: true, data: { signed_url: signed.signedUrl, expires_in: 120 } });
});

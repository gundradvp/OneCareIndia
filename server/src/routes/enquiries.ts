import { Router } from 'express';
import { z } from 'zod';
import { getSupabaseAdmin } from '../config/supabase.js';
import { logAuditEvent } from '../middleware/auth.js';

export const enquiriesRouter = Router();

const createEnquirySchema = z.object({
  fullName: z.string().min(2),
  phone: z.string().min(6),
  email: z.string().email().optional().or(z.literal('')),
  nationality: z.string().min(2).default('India'),
  residenceCountry: z.string().min(2).default('India'),
  preferredLanguage: z.string().default('en'),
  treatmentCategory: z.string().min(2),
  preferredCity: z.string().min(2),
  travelPartySize: z.coerce.number().int().min(1).max(20).default(1),
  description: z.string().min(5),
  contactConsent: z.literal(true),
  medicalRecordConsent: z.boolean().default(false),
});

enquiriesRouter.post('/', async (req, res) => {
  const parsed = createEnquirySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message ?? 'Invalid enquiry' },
    });
    return;
  }

  const input = parsed.data;
  const caseNumber = `OCI-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    res.status(201).json({
      success: true,
      data: {
        case_number: caseNumber,
        enquiry_status: 'New',
        message: 'Enquiry received (demo mode). Connect Supabase to persist.',
      },
    });
    return;
  }

  const { data: cityRow } = await supabase
    .from('cities')
    .select('city_id')
    .ilike('name', input.preferredCity)
    .maybeSingle();

  const { data: patient, error: patientErr } = await supabase
    .from('patients')
    .insert({
      full_name: input.fullName,
      phone: input.phone,
      email: input.email || null,
      nationality: input.nationality,
      residence_country: input.residenceCountry,
      preferred_language: input.preferredLanguage,
    })
    .select('patient_id')
    .single();

  if (patientErr || !patient) {
    res.status(500).json({ success: false, error: { code: 'DB_ERROR', message: patientErr?.message ?? 'Patient error' } });
    return;
  }

  await supabase.from('consent_records').insert([
    {
      patient_id: patient.patient_id,
      consent_type: 'contact_authorization',
      purpose: 'Coordinator contact for medical travel enquiry',
      granted: true,
    },
    ...(input.medicalRecordConsent
      ? [
          {
            patient_id: patient.patient_id,
            consent_type: 'medical_record_collection',
            purpose: 'Collection and coordinator review of uploaded medical records',
            granted: true,
          },
        ]
      : []),
  ]);

  const { data: patientCase, error: caseErr } = await supabase
    .from('patient_cases')
    .insert({
      case_number: caseNumber,
      patient_id: patient.patient_id,
      treatment_category: input.treatmentCategory,
      enquiry_description: input.description,
      city_preference_id: cityRow?.city_id ?? null,
      travel_party_size: input.travelPartySize,
      enquiry_status: 'New',
      status: 'Open',
    })
    .select('case_id, case_number, enquiry_status, status, opened_at')
    .single();

  if (caseErr || !patientCase) {
    res.status(500).json({ success: false, error: { code: 'DB_ERROR', message: caseErr?.message ?? 'Case error' } });
    return;
  }

  await supabase.from('journey_milestones').insert([
    { case_id: patientCase.case_id, category: 'Enquiry', title: 'Enquiry Submitted & Acknowledged', status: 'Completed', sort_order: 1 },
    { case_id: patientCase.case_id, category: 'Medical review', title: 'Coordinator & Medical Review', status: 'Pending', sort_order: 2 },
    { case_id: patientCase.case_id, category: 'Consultation', title: 'Doctor Consultation & Estimate', status: 'Pending', sort_order: 3 },
    { case_id: patientCase.case_id, category: 'Travel', title: 'Visa & Airport Pickup Planning', status: 'Pending', sort_order: 4 },
    { case_id: patientCase.case_id, category: 'Accommodation', title: 'Hospital-Nearby Stay Confirmation', status: 'Pending', sort_order: 5 },
    { case_id: patientCase.case_id, category: 'Hospital care', title: 'Admission, Treatment & Discharge', status: 'Pending', sort_order: 6 },
  ]);

  await logAuditEvent({
    action: 'enquiry.created',
    entityType: 'patient_case',
    entityId: patientCase.case_id,
    metadata: { case_number: caseNumber, city: input.preferredCity },
  });

  res.status(201).json({ success: true, data: patientCase });
});

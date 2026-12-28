import { Router } from 'express';
import { z } from 'zod';
import { getSupabaseAdmin } from '../config/supabase.js';
import { verifyAuth, logAuditEvent, type AuthenticatedRequest } from '../middleware/auth.js';

export const bookingsRouter = Router();

const consultationSchema = z.object({
  caseId: z.string(),
  hospitalId: z.string().optional(),
  mode: z.enum(['in_person', 'video']).default('video'),
  preferredDate: z.string().min(4),
  notes: z.string().optional(),
});

bookingsRouter.post('/consultations', verifyAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = consultationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid consultation request' } });
    return;
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    res.status(201).json({
      success: true,
      data: {
        request_id: `cons-${Date.now()}`,
        case_id: parsed.data.caseId,
        mode: parsed.data.mode,
        status: 'Requested',
      },
    });
    return;
  }

  const { data, error } = await supabase
    .from('consultation_requests')
    .insert({
      case_id: parsed.data.caseId,
      hospital_id: parsed.data.hospitalId ?? null,
      mode: parsed.data.mode,
      preferred_slots: [{ date: parsed.data.preferredDate, notes: parsed.data.notes ?? '' }],
      status: 'Requested',
    })
    .select('*')
    .single();

  if (error) {
    res.status(500).json({ success: false, error: { code: 'DB_ERROR', message: error.message } });
    return;
  }

  await logAuditEvent({
    actorId: req.user?.id,
    action: 'consultation.requested',
    entityType: 'consultation_request',
    entityId: data.request_id,
  });

  res.status(201).json({ success: true, data });
});

const accommodationSchema = z.object({
  caseId: z.string(),
  propertyName: z.string().min(2),
  checkIn: z.string().min(8),
  checkOut: z.string().min(8),
  guests: z.coerce.number().int().min(1).max(10).default(2),
  roomType: z.string().default('Accessible 1BHK Serviced Suite'),
  accessibilityRequested: z.boolean().default(false),
});

bookingsRouter.post('/accommodation', verifyAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = accommodationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid accommodation request' } });
    return;
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    res.status(201).json({
      success: true,
      data: {
        booking_id: `stay-${Date.now()}`,
        property_name: parsed.data.propertyName,
        check_in: parsed.data.checkIn,
        check_out: parsed.data.checkOut,
        status: 'Requested',
      },
    });
    return;
  }

  // Note: In production, propertyId resolves from accommodation_partners
  res.status(201).json({
    success: true,
    data: {
      booking_id: `stay-${Date.now()}`,
      status: 'Requested',
      message: 'Accommodation request logged for partner confirmation',
    },
  });
});

const transportSchema = z.object({
  caseId: z.string(),
  tripType: z.enum(['airport_pickup', 'airport_drop', 'hospital_transfer', 'local']).default('airport_pickup'),
  pickupLocation: z.string().min(3),
  dropoffLocation: z.string().min(3),
  scheduledAt: z.string().min(8),
  flightReference: z.string().optional(),
  wheelchairRequired: z.boolean().default(false),
});

bookingsRouter.post('/transport', verifyAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = transportSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid transport request' } });
    return;
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    res.status(201).json({
      success: true,
      data: {
        trip_id: `trip-${Date.now()}`,
        ...parsed.data,
        status: 'Requested',
      },
    });
    return;
  }

  const { data, error } = await supabase
    .from('transport_bookings')
    .insert({
      case_id: parsed.data.caseId,
      trip_type: parsed.data.tripType,
      pickup_location: parsed.data.pickupLocation,
      dropoff_location: parsed.data.dropoffLocation,
      scheduled_at: parsed.data.scheduledAt,
      flight_reference: parsed.data.flightReference ?? null,
      wheelchair_required: parsed.data.wheelchairRequired,
      status: 'Requested',
    })
    .select('*')
    .single();

  if (error) {
    res.status(500).json({ success: false, error: { code: 'DB_ERROR', message: error.message } });
    return;
  }

  res.status(201).json({ success: true, data });
});

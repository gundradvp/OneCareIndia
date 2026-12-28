-- 003_providers_bookings_finance.sql
-- Hospitals, doctors, consultations, estimates, travel, accommodation, transport, finance, and support

CREATE TABLE IF NOT EXISTS specialities (
  speciality_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL DEFAULT 'Medical'
);

CREATE TABLE IF NOT EXISTS hospitals (
  hospital_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  city_id UUID NOT NULL REFERENCES cities(city_id),
  address TEXT NOT NULL,
  contact_phone TEXT,
  contact_email TEXT,
  accreditations TEXT[] DEFAULT '{}',
  verification_status TEXT NOT NULL DEFAULT 'verified' CHECK (verification_status IN ('pending', 'verified', 'suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS doctors (
  doctor_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id UUID NOT NULL REFERENCES hospitals(hospital_id) ON DELETE CASCADE,
  speciality_id UUID REFERENCES specialities(speciality_id),
  full_name TEXT NOT NULL,
  registration_number TEXT,
  languages TEXT[] DEFAULT '{English}',
  profile_status TEXT NOT NULL DEFAULT 'active' CHECK (profile_status IN ('active', 'inactive'))
);

CREATE TABLE IF NOT EXISTS consultation_requests (
  request_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES patient_cases(case_id) ON DELETE CASCADE,
  hospital_id UUID REFERENCES hospitals(hospital_id),
  doctor_id UUID REFERENCES doctors(doctor_id),
  mode TEXT NOT NULL DEFAULT 'in_person' CHECK (mode IN ('in_person', 'video')),
  preferred_slots JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'Requested' CHECK (status IN (
    'Requested', 'Options Shared', 'Scheduled', 'Completed', 'Rescheduled', 'Cancelled'
  )),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appointments (
  appointment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES consultation_requests(request_id) ON DELETE CASCADE,
  provider_reference TEXT,
  start_at TIMESTAMPTZ NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  location TEXT,
  fee_amount NUMERIC(12, 2),
  currency TEXT NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL DEFAULT 'Scheduled'
);

CREATE TABLE IF NOT EXISTS treatment_estimates (
  estimate_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES patient_cases(case_id) ON DELETE CASCADE,
  hospital_id UUID NOT NULL REFERENCES hospitals(hospital_id),
  version INT NOT NULL DEFAULT 1,
  currency TEXT NOT NULL DEFAULT 'INR',
  amount NUMERIC(12, 2) NOT NULL,
  is_indicative BOOLEAN NOT NULL DEFAULT TRUE,
  inclusions TEXT NOT NULL,
  exclusions TEXT NOT NULL,
  valid_until DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'Estimate Received' CHECK (status IN (
    'Awaiting Provider', 'Estimate Received', 'Shared with Patient', 'Accepted', 'Declined', 'Revised'
  )),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS travel_plans (
  travel_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES patient_cases(case_id) ON DELETE CASCADE,
  origin_country TEXT,
  origin_city TEXT,
  arrival_date TIMESTAMPTZ,
  departure_date TIMESTAMPTZ,
  flight_number TEXT,
  arrival_terminal TEXT,
  status TEXT NOT NULL DEFAULT 'Not Planned'
);

CREATE TABLE IF NOT EXISTS visa_assistance_cases (
  visa_case_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES patient_cases(case_id) ON DELETE CASCADE,
  nationality TEXT NOT NULL,
  visa_type TEXT NOT NULL DEFAULT 'Medical Visa (MED)',
  checklist_items JSONB NOT NULL DEFAULT '[]'::jsonb,
  application_reference TEXT,
  status TEXT NOT NULL DEFAULT 'Checklist Pending' CHECK (status IN (
    'Checklist Pending', 'Documents Collected', 'Application Submitted',
    'Decision Pending', 'Approved', 'Rejected', 'Not Required'
  )),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS accommodation_partners (
  property_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  city_id UUID NOT NULL REFERENCES cities(city_id),
  property_type TEXT NOT NULL DEFAULT 'Serviced Apartment',
  address TEXT NOT NULL,
  distance_notes TEXT,
  accessibility_features TEXT[] DEFAULT '{}',
  base_nightly_rate_inr NUMERIC(10, 2) NOT NULL DEFAULT 0,
  verification_status TEXT NOT NULL DEFAULT 'verified'
);

CREATE TABLE IF NOT EXISTS accommodation_bookings (
  booking_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES patient_cases(case_id) ON DELETE CASCADE,
  property_id UUID NOT NULL REFERENCES accommodation_partners(property_id),
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  guests INT NOT NULL DEFAULT 1,
  room_type TEXT NOT NULL,
  accessibility_requested BOOLEAN NOT NULL DEFAULT FALSE,
  amount NUMERIC(12, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  cancellation_terms_snapshot TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Requested' CHECK (status IN (
    'Requested', 'Availability Pending', 'Confirmed', 'Checked In', 'Extended', 'Checked Out', 'Cancelled'
  )),
  idempotency_key TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS transport_partners (
  transport_partner_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  city_id UUID NOT NULL REFERENCES cities(city_id),
  contact_phone TEXT NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'verified'
);

CREATE TABLE IF NOT EXISTS transport_bookings (
  trip_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES patient_cases(case_id) ON DELETE CASCADE,
  transport_partner_id UUID REFERENCES transport_partners(transport_partner_id),
  trip_type TEXT NOT NULL DEFAULT 'airport_pickup' CHECK (trip_type IN ('airport_pickup', 'airport_drop', 'hospital_transfer', 'local')),
  pickup_location TEXT NOT NULL,
  dropoff_location TEXT NOT NULL,
  scheduled_at TIMESTAMPTZ NOT NULL,
  flight_reference TEXT,
  passenger_count INT NOT NULL DEFAULT 1,
  wheelchair_required BOOLEAN NOT NULL DEFAULT FALSE,
  driver_name TEXT,
  vehicle_details TEXT,
  status TEXT NOT NULL DEFAULT 'Requested' CHECK (status IN (
    'Requested', 'Assigned', 'Driver En Route', 'Arrived', 'Passenger Picked Up', 'Completed', 'Exception', 'Cancelled'
  )),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS quotations (
  quotation_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES patient_cases(case_id) ON DELETE CASCADE,
  line_items JSONB NOT NULL DEFAULT '[]'::jsonb,
  subtotal NUMERIC(12, 2) NOT NULL,
  tax_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  total_amount NUMERIC(12, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  valid_until DATE NOT NULL,
  terms TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Draft' CHECK (status IN ('Draft', 'Shared', 'Accepted', 'Declined', 'Expired')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS invoices (
  invoice_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES patient_cases(case_id) ON DELETE CASCADE,
  quotation_id UUID REFERENCES quotations(quotation_id),
  invoice_number TEXT NOT NULL UNIQUE,
  amount_due NUMERIC(12, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  due_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'Unpaid' CHECK (status IN ('Unpaid', 'Partially Paid', 'Paid', 'Refunded', 'Cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS payments (
  payment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID NOT NULL REFERENCES invoices(invoice_id) ON DELETE CASCADE,
  gateway TEXT NOT NULL DEFAULT 'razorpay',
  gateway_reference TEXT UNIQUE,
  amount NUMERIC(12, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'captured', 'failed', 'refunded')),
  idempotency_key TEXT UNIQUE,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS refunds (
  refund_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id UUID NOT NULL REFERENCES payments(payment_id) ON DELETE CASCADE,
  amount NUMERIC(12, 2) NOT NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Requested' CHECK (status IN ('Requested', 'Processing', 'Processed', 'Rejected')),
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS support_tickets (
  ticket_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES patient_cases(case_id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  owner_id UUID REFERENCES user_accounts(user_id),
  status TEXT NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'In Progress', 'Escalated', 'Resolved', 'Closed')),
  resolution TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- seed.sql
-- Initial 5 launch cities, 15 SRS roles, specialities, and sample verified partners

INSERT INTO cities (name, state, country, active) VALUES
  ('Chennai', 'Tamil Nadu', 'India', TRUE),
  ('Hyderabad', 'Telangana', 'India', TRUE),
  ('Bengaluru', 'Karnataka', 'India', TRUE),
  ('Delhi', 'National Capital Region', 'India', TRUE),
  ('Mumbai', 'Maharashtra', 'India', TRUE)
ON CONFLICT (name) DO NOTHING;

INSERT INTO roles (role_name, description) VALUES
  ('patient', 'Create profile, submit enquiry, upload reports, manage consent, track journey'),
  ('patient_attendant', 'Authorized family member or attendant with scoped permissions'),
  ('patient_coordinator', 'Named case manager owning journey plan and provider coordination'),
  ('medical_coordinator', 'Coordinate hospital/doctor enquiries, consultations, and estimates'),
  ('hospital_admin', 'Manage hospital profile, doctor availability, and treatment updates'),
  ('doctor', 'Review authorized records and conduct consultations'),
  ('accommodation_partner', 'Manage property inventory, rates, and stay confirmations'),
  ('transport_partner', 'Accept trips and update pickup/drop-off status'),
  ('homecare_provider', 'Accept nursing/home-care requests and record visit completion'),
  ('pharmacy_partner', 'Verify prescriptions and confirm medicine delivery'),
  ('interpreter', 'Accept language assignments for consultations and visits'),
  ('finance_user', 'Manage quotations, invoices, payments, refunds, and payouts'),
  ('support_user', 'Handle enquiries, complaints, and escalations'),
  ('city_ops_manager', 'Manage city-level partners, coordinators, and SLAs'),
  ('super_admin', 'Configure users, roles, cities, catalogues, and policies')
ON CONFLICT (role_name) DO NOTHING;

INSERT INTO specialities (name, category) VALUES
  ('Cardiac Sciences', 'Surgical & Medical'),
  ('Orthopaedics & Joint Replacement', 'Surgical'),
  ('Oncology', 'Medical & Surgical'),
  ('Neurology & Neurosurgery', 'Surgical & Medical'),
  ('Organ Transplant', 'Surgical'),
  ('Fertility & IVF', 'Reproductive')
ON CONFLICT (name) DO NOTHING;

-- Sample verified hospitals across the 5 launch cities
INSERT INTO hospitals (name, city_id, address, contact_phone, accreditations)
SELECT 'Apollo Hospitals Greams Road', city_id, '21 Greams Lane, Off Greams Road, Chennai', '+91-44-28293333', ARRAY['NABH', 'JCI']
FROM cities WHERE name = 'Chennai'
ON CONFLICT DO NOTHING;

INSERT INTO hospitals (name, city_id, address, contact_phone, accreditations)
SELECT 'Yashoda Hospitals Somajiguda', city_id, 'Raj Bhavan Road, Somajiguda, Hyderabad', '+91-40-45674567', ARRAY['NABH']
FROM cities WHERE name = 'Hyderabad'
ON CONFLICT DO NOTHING;

INSERT INTO hospitals (name, city_id, address, contact_phone, accreditations)
SELECT 'Manipal Hospital Old Airport Road', city_id, '98 HAL Old Airport Road, Bengaluru', '+91-80-25024444', ARRAY['NABH', 'NABL']
FROM cities WHERE name = 'Bengaluru'
ON CONFLICT DO NOTHING;

INSERT INTO hospitals (name, city_id, address, contact_phone, accreditations)
SELECT 'Indraprastha Apollo Hospital', city_id, 'Sarita Vihar, Delhi Mathura Road, New Delhi', '+91-11-26925858', ARRAY['NABH', 'JCI']
FROM cities WHERE name = 'Delhi'
ON CONFLICT DO NOTHING;

INSERT INTO hospitals (name, city_id, address, contact_phone, accreditations)
SELECT 'Kokilaben Dhirubhai Ambani Hospital', city_id, 'Rao Saheb Achutrao Patwardhan Marg, Four Bungalows, Mumbai', '+91-22-42696969', ARRAY['NABH', 'JCI']
FROM cities WHERE name = 'Mumbai'
ON CONFLICT DO NOTHING;

import { Router } from 'express';
import { getSupabaseAdmin } from '../config/supabase.js';

export const directoryRouter = Router();

const DEMO_CITIES = [
  { city_id: 'c1', name: 'Chennai', state: 'Tamil Nadu', country: 'India', active: true },
  { city_id: 'c2', name: 'Hyderabad', state: 'Telangana', country: 'India', active: true },
  { city_id: 'c3', name: 'Bengaluru', state: 'Karnataka', country: 'India', active: true },
  { city_id: 'c4', name: 'Delhi', state: 'National Capital Region', country: 'India', active: true },
  { city_id: 'c5', name: 'Mumbai', state: 'Maharashtra', country: 'India', active: true },
];

const DEMO_HOSPITALS = [
  {
    hospital_id: 'h1',
    name: 'Apollo Hospitals Greams Road',
    city_name: 'Chennai',
    accreditations: ['NABH', 'JCI'],
    specialities: ['Cardiac Sciences', 'Oncology', 'Organ Transplant'],
  },
  {
    hospital_id: 'h2',
    name: 'Yashoda Hospitals Somajiguda',
    city_name: 'Hyderabad',
    accreditations: ['NABH'],
    specialities: ['Orthopaedics & Joint Replacement', 'Neurology'],
  },
  {
    hospital_id: 'h3',
    name: 'Manipal Hospital Old Airport Road',
    city_name: 'Bengaluru',
    accreditations: ['NABH', 'NABL'],
    specialities: ['Cardiac Sciences', 'Fertility & IVF'],
  },
  {
    hospital_id: 'h4',
    name: 'Indraprastha Apollo Hospital',
    city_name: 'Delhi',
    accreditations: ['NABH', 'JCI'],
    specialities: ['Organ Transplant', 'Oncology'],
  },
  {
    hospital_id: 'h5',
    name: 'Kokilaben Dhirubhai Ambani Hospital',
    city_name: 'Mumbai',
    accreditations: ['NABH', 'JCI'],
    specialities: ['Neurology & Neurosurgery', 'Cardiac Sciences'],
  },
];

directoryRouter.get('/cities', async (_req, res) => {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    res.json({ success: true, data: DEMO_CITIES });
    return;
  }

  const { data, error } = await supabase
    .from('cities')
    .select('city_id, name, state, country, active')
    .eq('active', true)
    .order('name');

  if (error) {
    res.status(500).json({ success: false, error: { code: 'DB_ERROR', message: error.message } });
    return;
  }
  res.json({ success: true, data });
});

directoryRouter.get('/hospitals', async (req, res) => {
  const cityFilter = typeof req.query.city === 'string' ? req.query.city.toLowerCase() : '';
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    const filtered = cityFilter
      ? DEMO_HOSPITALS.filter((h) => h.city_name.toLowerCase() === cityFilter)
      : DEMO_HOSPITALS;
    res.json({ success: true, data: filtered });
    return;
  }

  const { data, error } = await supabase
    .from('hospitals')
    .select('hospital_id, name, address, contact_phone, accreditations, verification_status, cities(name)')
    .eq('verification_status', 'verified');

  if (error) {
    res.status(500).json({ success: false, error: { code: 'DB_ERROR', message: error.message } });
    return;
  }
  res.json({ success: true, data });
});

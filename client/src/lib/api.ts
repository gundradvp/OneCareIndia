import { supabase } from './supabase';

const STATIC_DEMO_HOSPITALS = [
  { hospital_id: 'h1', name: 'Apollo Hospitals Greams Road', city_name: 'Chennai', accreditations: ['NABH', 'JCI'] },
  { hospital_id: 'h2', name: 'Yashoda Hospitals Somajiguda', city_name: 'Hyderabad', accreditations: ['NABH'] },
  { hospital_id: 'h3', name: 'Manipal Hospital Old Airport Road', city_name: 'Bengaluru', accreditations: ['NABH', 'NABL'] },
  { hospital_id: 'h4', name: 'Indraprastha Apollo Hospital', city_name: 'Delhi', accreditations: ['NABH', 'JCI'] },
  { hospital_id: 'h5', name: 'Kokilaben Dhirubhai Ambani Hospital', city_name: 'Mumbai', accreditations: ['NABH', 'JCI'] },
];

const STATIC_DEMO_CASES = [
  {
    case_id: 'case-demo-1',
    case_number: 'OCI-2026-1042',
    patient_name: 'Ramesh Nair',
    city_preference: 'Chennai',
    treatment_category: 'Cardiac Sciences',
    enquiry_status: 'Converted',
    status: 'Open',
  },
  {
    case_id: 'case-demo-2',
    case_number: 'OCI-2026-1043',
    patient_name: 'Fatima Al-Mansoor',
    city_preference: 'Hyderabad',
    treatment_category: 'Orthopaedics & Joint Replacement',
    enquiry_status: 'Qualified',
    status: 'Open',
  },
];

const STATIC_DEMO_INVOICES = [
  {
    invoice_id: 'inv-demo-1',
    invoice_number: 'OCI-INV-2026-0081',
    case_number: 'OCI-2026-1042',
    description: 'OneCare Coordination Package + Airport Transfer (Chennai)',
    amount_due: 25000,
    currency: 'INR',
    due_date: '2026-12-31',
    status: 'Unpaid',
  },
  {
    invoice_id: 'inv-demo-2',
    invoice_number: 'OCI-INV-2026-0074',
    case_number: 'OCI-2026-1042',
    description: 'Apollo Chennai — Video Consultation Fee (Pass-through)',
    amount_due: 2500,
    currency: 'INR',
    due_date: '2026-12-27',
    status: 'Paid',
  },
];

function getStaticFallback<T>(path: string, method?: string): T | null {
  if (path.startsWith('/directory/hospitals')) {
    const q = new URLSearchParams(path.split('?')[1] ?? '');
    const city = (q.get('city') ?? '').toLowerCase();
    const list = city
      ? STATIC_DEMO_HOSPITALS.filter((h) => h.city_name.toLowerCase() === city)
      : STATIC_DEMO_HOSPITALS;
    return list as unknown as T;
  }
  if (path === '/cases') {
    return STATIC_DEMO_CASES as unknown as T;
  }
  if (path.startsWith('/cases/') && path.endsWith('/notes') && method === 'POST') {
    return { note_id: `note-${Date.now()}`, created_at: new Date().toISOString() } as unknown as T;
  }
  if (path.startsWith('/cases/')) {
    return {
      ...STATIC_DEMO_CASES[0],
      milestones: [
        { milestone_id: 'm1', category: 'Enquiry', title: 'Enquiry Submitted & Acknowledged', status: 'Completed' },
        { milestone_id: 'm2', category: 'Medical review', title: 'Records Shared with Apollo Chennai', status: 'In Review' },
        { milestone_id: 'm3', category: 'Consultation', title: 'Video Consultation Scheduled', status: 'Scheduled' },
        { milestone_id: 'm4', category: 'Travel', title: 'Medical Visa & Airport Pickup', status: 'Pending' },
      ],
    } as unknown as T;
  }
  if (path === '/finance/invoices') {
    return STATIC_DEMO_INVOICES as unknown as T;
  }
  if (path.startsWith('/finance/invoices/') && path.endsWith('/pay') && method === 'POST') {
    return { status: 'Paid', gateway_reference: `rzp_demo_${Date.now()}` } as unknown as T;
  }
  if (path.startsWith('/bookings/') && method === 'POST') {
    return { id: `req-${Date.now()}`, status: 'Requested' } as unknown as T;
  }
  if (path === '/enquiries' && method === 'POST') {
    return {
      case_number: `OCI-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    } as unknown as T;
  }
  return null;
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }

  if (supabase) {
    const { data } = await supabase.auth.getSession();
    if (data.session?.access_token) {
      headers.set('Authorization', `Bearer ${data.session.access_token}`);
    }
  }

  try {
    const res = await fetch(`/api/v1${path}`, { ...options, headers });
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      const fallback = getStaticFallback<T>(path, options.method);
      if (fallback !== null) return fallback;
      throw new Error(`API unavailable (${res.status})`);
    }
    const json = (await res.json()) as { success: boolean; data?: T; error?: { message: string } };
    if (!res.ok || !json.success) {
      throw new Error(json.error?.message ?? `Request failed (${res.status})`);
    }
    return json.data as T;
  } catch (err) {
    const fallback = getStaticFallback<T>(path, options.method);
    if (fallback !== null) return fallback;
    throw err;
  }
}

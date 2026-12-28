export interface HospitalRecord {
  hospital_id: string;
  slug: string;
  name: string;
  hospitalType: 'Allopathy' | 'Ayurveda' | 'Wellness' | 'Dental';
  category: 'Superspeciality' | 'Multispeciality' | 'Specialty';
  city: 'Chennai' | 'Hyderabad' | 'Bengaluru' | 'Delhi' | 'Mumbai';
  address: string;
  sinceYear: number;
  accreditations: Array<'JCI' | 'NABH' | 'NABL'>;
  specialities: string[];
  doctorsCount: number;
  bedsCount: number;
  section: 'top_rated' | 'metro' | 'destination';
  about: string;
  facilities: string[];
  shortCode: string;
}

export const TREATMENTS_BY_TYPE: Record<string, string[]> = {
  Allopathy: [
    'Coronary Artery Bypass (CABG)',
    'Heart Valve Replacement',
    'Total Knee Replacement',
    'Hip Replacement',
    'Liver Transplant',
    'Kidney Transplant',
    'Chemotherapy & Immunotherapy',
    'Robotic Spine Surgery',
    'IVF & Fertility Treatment',
    'Cochlear Implant',
  ],
  Ayurveda: ['Panchakarma Detox', 'Joint & Spine Rehabilitation', 'Stress & Sleep Recovery'],
  Wellness: ['Executive Preventive Health Check', 'Post-Operative Rehab'],
  Dental: ['Full Mouth Dental Implants', 'Smile Design & Veneers'],
};

export const SPECIALITIES_LIST = [
  { name: 'Cardiac Surgery', short: 'Heart', color: 'text-rose-600 bg-rose-50' },
  { name: 'Cardiology', short: 'Cardio', color: 'text-red-600 bg-red-50' },
  { name: 'Oncology', short: 'Cancer', color: 'text-purple-600 bg-purple-50' },
  { name: 'Orthopaedics', short: 'Ortho', color: 'text-sky-600 bg-sky-50' },
  { name: 'Neurology', short: 'Neuro', color: 'text-indigo-600 bg-indigo-50' },
  { name: 'Organ Transplant', short: 'Transplant', color: 'text-emerald-600 bg-emerald-50' },
  { name: 'Fertility & IVF', short: 'IVF', color: 'text-pink-600 bg-pink-50' },
  { name: 'Gastroenterology', short: 'Gastro', color: 'text-amber-600 bg-amber-50' },
  { name: 'Ayurveda', short: 'Ayurveda', color: 'text-lime-700 bg-lime-50' },
  { name: 'Dentistry', short: 'Dental', color: 'text-cyan-600 bg-cyan-50' },
];

export const HOSPITALS_CATALOG: HospitalRecord[] = [
  {
    hospital_id: 'h1',
    slug: 'apollo-hospitals-greams-road-chennai',
    name: 'Apollo Hospitals Greams Road',
    hospitalType: 'Allopathy',
    category: 'Superspeciality',
    city: 'Chennai',
    address: '21 Greams Lane, Off Greams Road, Chennai, Tamil Nadu',
    sinceYear: 1983,
    accreditations: ['JCI', 'NABH'],
    specialities: ['Cardiac Surgery', 'Cardiology', 'Oncology', 'Organ Transplant'],
    doctorsCount: 320,
    bedsCount: 700,
    section: 'top_rated',
    shortCode: 'AH',
    about: 'Flagship quaternary care hospital in Chennai with dedicated international patient lounges, multilingual coordinators, and robotic cardiac & transplant centres.',
    facilities: ['International Patient Lounge', '24x7 Cardiac & Trauma ICU', 'Airport Transfer Desk', 'Language Interpreters', 'Visa Invitation Desk'],
  },
  {
    hospital_id: 'h2',
    slug: 'yashoda-hospitals-somajiguda-hyderabad',
    name: 'Yashoda Hospitals Somajiguda',
    hospitalType: 'Allopathy',
    category: 'Superspeciality',
    city: 'Hyderabad',
    address: 'Raj Bhavan Road, Somajiguda, Hyderabad, Telangana',
    sinceYear: 1989,
    accreditations: ['NABH', 'NABL'],
    specialities: ['Orthopaedics', 'Neurology', 'Gastroenterology'],
    doctorsCount: 240,
    bedsCount: 550,
    section: 'top_rated',
    shortCode: 'YH',
    about: 'Leading super-speciality hospital in Hyderabad renowned for minimally invasive orthopaedics, neurosurgery, and rapid diagnostic turnaround.',
    facilities: ['Dedicated International Desk', 'Robotic Joint Suite', 'Airport Pickup Support', 'Family Waiting Suites'],
  },
  {
    hospital_id: 'h3',
    slug: 'manipal-hospital-old-airport-road-bengaluru',
    name: 'Manipal Hospital Old Airport Road',
    hospitalType: 'Allopathy',
    category: 'Multispeciality',
    city: 'Bengaluru',
    address: '98 HAL Old Airport Road, Bengaluru, Karnataka',
    sinceYear: 1991,
    accreditations: ['NABH', 'NABL'],
    specialities: ['Cardiology', 'Fertility & IVF', 'Oncology'],
    doctorsCount: 290,
    bedsCount: 650,
    section: 'top_rated',
    shortCode: 'MH',
    about: 'Quaternary care centre in Bengaluru offering comprehensive oncology, cardiac sciences, and fertility care with transparent international packages.',
    facilities: ['Digital Tele-Consultation', 'NABH Accredited Labs', 'Accessible Rooms', 'Interpreter Support'],
  },
  {
    hospital_id: 'h4',
    slug: 'indraprastha-apollo-hospital-delhi',
    name: 'Indraprastha Apollo Hospital',
    hospitalType: 'Allopathy',
    category: 'Superspeciality',
    city: 'Delhi',
    address: 'Sarita Vihar, Delhi Mathura Road, New Delhi',
    sinceYear: 1996,
    accreditations: ['JCI', 'NABH'],
    specialities: ['Organ Transplant', 'Oncology', 'Neurology'],
    doctorsCount: 380,
    bedsCount: 710,
    section: 'metro',
    shortCode: 'IA',
    about: 'JCI-accredited multi-super-speciality hospital in New Delhi serving patients from 120+ countries with liver, kidney, and bone marrow transplant programs.',
    facilities: ['JCI Accredited Care', 'Air Ambulance Coordination', 'Visa & FRRO Assistance', '24x7 Pharmacy'],
  },
  {
    hospital_id: 'h5',
    slug: 'kokilaben-dhirubhai-ambani-hospital-mumbai',
    name: 'Kokilaben Dhirubhai Ambani Hospital',
    hospitalType: 'Allopathy',
    category: 'Superspeciality',
    city: 'Mumbai',
    address: 'Rao Saheb Achutrao Patwardhan Marg, Four Bungalows, Mumbai',
    sinceYear: 2009,
    accreditations: ['JCI', 'NABH'],
    specialities: ['Neurology', 'Cardiac Surgery', 'Oncology'],
    doctorsCount: 350,
    bedsCount: 750,
    section: 'metro',
    shortCode: 'KD',
    about: 'Full-time specialist system hospital in Mumbai equipped with intraoperative MRI, robotic surgery, and dedicated international care coordinators.',
    facilities: ['Full-Time Specialist System', 'International Concierge', 'Serviced Apartments Nearby', 'Robotic Rehabilitation'],
  },
  {
    hospital_id: 'h6',
    slug: 'kaveri-ayurveda-wellness-chennai',
    name: 'Kaveri Ayurveda & Rehab Centre',
    hospitalType: 'Ayurveda',
    category: 'Specialty',
    city: 'Chennai',
    address: 'Adyar Coastal Road, Chennai, Tamil Nadu',
    sinceYear: 2005,
    accreditations: ['NABH'],
    specialities: ['Ayurveda', 'Orthopaedics'],
    doctorsCount: 28,
    bedsCount: 80,
    section: 'destination',
    shortCode: 'KA',
    about: 'NABH-accredited Ayurveda & post-operative rehabilitation sanctuary in Chennai specializing in Panchakarma and chronic pain recovery.',
    facilities: ['Post-Op Physiotherapy', 'Organic Diet Kitchen', 'Quiet Recovery Suites'],
  },
];

export const TESTIMONIALS = [
  {
    id: 't1',
    quote: 'From our first video consult to airport pickup in Chennai and discharge follow-up, OneCare India (Sandhya) handled every detail calmly.',
    attribution: 'Patient from Oman — Apollo Hospitals Chennai',
    initials: 'FA',
  },
  {
    id: 't2',
    quote: 'Having a single named coordinator for hospital estimates, hotel stay near Greams Road, and visa documents saved our family huge stress.',
    attribution: 'Patient from UAE — Yashoda Hospitals Hyderabad',
    initials: 'RN',
  },
  {
    id: 't3',
    quote: 'Clear itemized pricing with zero hidden surprises. Our interpreter and accessible cab were always on time.',
    attribution: 'Patient from Kenya — Manipal Hospital Bengaluru',
    initials: 'JM',
  },
];

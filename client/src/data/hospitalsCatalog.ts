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

export interface SpecialityItem {
  name: string;
  iconKey:
    | 'ayurveda'
    | 'cardiac_surgery'
    | 'cardiology'
    | 'dentistry'
    | 'dermatology'
    | 'ent'
    | 'gastro'
    | 'gynaec_oncology'
    | 'hematology'
    | 'hepatology'
    | 'internal_medicine'
    | 'naturopathy'
    | 'nephrology'
    | 'neuro_surgery'
    | 'obgyn'
    | 'oncology'
    | 'orthopaedics'
    | 'pediatrician'
    | 'physician'
    | 'plastic_surgery'
    | 'rheumatology'
    | 'urology';
  badgeClass: string;
  ringClass: string;
}

export const SPECIALITIES_LIST: SpecialityItem[] = [
  { name: 'Ayurveda', iconKey: 'ayurveda', badgeClass: 'text-lime-700 bg-lime-50', ringClass: 'ring-lime-200' },
  { name: 'Cardiac Surgery', iconKey: 'cardiac_surgery', badgeClass: 'text-rose-600 bg-rose-50', ringClass: 'ring-rose-200' },
  { name: 'Cardiology', iconKey: 'cardiology', badgeClass: 'text-red-600 bg-red-50', ringClass: 'ring-red-200' },
  { name: 'Dentistry', iconKey: 'dentistry', badgeClass: 'text-cyan-600 bg-cyan-50', ringClass: 'ring-cyan-200' },
  { name: 'Dermatology & Cosmetology', iconKey: 'dermatology', badgeClass: 'text-fuchsia-600 bg-fuchsia-50', ringClass: 'ring-fuchsia-200' },
  { name: 'Ear, Nose & Throat', iconKey: 'ent', badgeClass: 'text-amber-600 bg-amber-50', ringClass: 'ring-amber-200' },
  { name: 'Gastroenterology', iconKey: 'gastro', badgeClass: 'text-orange-600 bg-orange-50', ringClass: 'ring-orange-200' },
  { name: 'Gynaec Oncology', iconKey: 'gynaec_oncology', badgeClass: 'text-pink-600 bg-pink-50', ringClass: 'ring-pink-200' },
  { name: 'Hematology & Bone Marrow Transplant', iconKey: 'hematology', badgeClass: 'text-red-700 bg-red-50', ringClass: 'ring-red-200' },
  { name: 'Hepatology', iconKey: 'hepatology', badgeClass: 'text-teal-600 bg-teal-50', ringClass: 'ring-teal-200' },
  { name: 'Internal Medicine', iconKey: 'internal_medicine', badgeClass: 'text-sky-600 bg-sky-50', ringClass: 'ring-sky-200' },
  { name: 'Naturopathy', iconKey: 'naturopathy', badgeClass: 'text-emerald-600 bg-emerald-50', ringClass: 'ring-emerald-200' },
  { name: 'Nephrology', iconKey: 'nephrology', badgeClass: 'text-blue-600 bg-blue-50', ringClass: 'ring-blue-200' },
  { name: 'Neuro Surgery', iconKey: 'neuro_surgery', badgeClass: 'text-indigo-600 bg-indigo-50', ringClass: 'ring-indigo-200' },
  { name: 'Obstetrics & Gynecology', iconKey: 'obgyn', badgeClass: 'text-rose-500 bg-rose-50', ringClass: 'ring-rose-200' },
  { name: 'Oncology', iconKey: 'oncology', badgeClass: 'text-purple-600 bg-purple-50', ringClass: 'ring-purple-200' },
  { name: 'Orthopaedics', iconKey: 'orthopaedics', badgeClass: 'text-sky-700 bg-sky-50', ringClass: 'ring-sky-200' },
  { name: 'Pediatrician', iconKey: 'pediatrician', badgeClass: 'text-amber-500 bg-amber-50', ringClass: 'ring-amber-200' },
  { name: 'Physician', iconKey: 'physician', badgeClass: 'text-slate-700 bg-slate-100', ringClass: 'ring-slate-200' },
  { name: 'Plastic Surgery', iconKey: 'plastic_surgery', badgeClass: 'text-violet-600 bg-violet-50', ringClass: 'ring-violet-200' },
  { name: 'Rheumatology', iconKey: 'rheumatology', badgeClass: 'text-teal-700 bg-teal-50', ringClass: 'ring-teal-200' },
  { name: 'Urology', iconKey: 'urology', badgeClass: 'text-cyan-700 bg-cyan-50', ringClass: 'ring-cyan-200' },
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

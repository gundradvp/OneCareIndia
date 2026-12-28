export interface DoctorRecord {
  doctor_id: string;
  full_name: string;
  designation: string;
  speciality: string;
  hospital_name: string;
  hospital_slug: string;
  city: 'Chennai' | 'Hyderabad' | 'Bengaluru' | 'Delhi' | 'Mumbai';
  experience_years: number;
  languages: string[];
  consultation_fee_inr: number;
  initials: string;
}

export const DOCTORS_CATALOG: DoctorRecord[] = [
  {
    doctor_id: 'd1',
    full_name: 'Dr. Rameshwaram Sundaram',
    designation: 'Chief Cardiothoracic Surgeon',
    speciality: 'Cardiac Surgery',
    hospital_name: 'Apollo Hospitals Greams Road',
    hospital_slug: 'apollo-hospitals-greams-road-chennai',
    city: 'Chennai',
    experience_years: 24,
    languages: ['English', 'Tamil', 'Hindi'],
    consultation_fee_inr: 2500,
    initials: 'RS',
  },
  {
    doctor_id: 'd2',
    full_name: 'Dr. Kavitha Deshmukh',
    designation: 'Senior Consultant — Joint Replacement',
    speciality: 'Orthopaedics',
    hospital_name: 'Yashoda Hospitals Somajiguda',
    hospital_slug: 'yashoda-hospitals-somajiguda-hyderabad',
    city: 'Hyderabad',
    experience_years: 18,
    languages: ['English', 'Telugu', 'Hindi'],
    consultation_fee_inr: 2000,
    initials: 'KD',
  },
  {
    doctor_id: 'd3',
    full_name: 'Dr. Arvind Narayanan',
    designation: 'Director — Medical Oncology',
    speciality: 'Oncology',
    hospital_name: 'Manipal Hospital Old Airport Road',
    hospital_slug: 'manipal-hospital-old-airport-road-bengaluru',
    city: 'Bengaluru',
    experience_years: 21,
    languages: ['English', 'Kannada', 'Hindi'],
    consultation_fee_inr: 2200,
    initials: 'AN',
  },
  {
    doctor_id: 'd4',
    full_name: 'Dr. Meera Malhotra',
    designation: 'Lead — Liver & Organ Transplant',
    speciality: 'Hepatology',
    hospital_name: 'Indraprastha Apollo Hospital',
    hospital_slug: 'indraprastha-apollo-hospital-delhi',
    city: 'Delhi',
    experience_years: 22,
    languages: ['English', 'Hindi', 'Arabic'],
    consultation_fee_inr: 3000,
    initials: 'MM',
  },
  {
    doctor_id: 'd5',
    full_name: 'Dr. Vikramaditya Kulkarni',
    designation: 'Senior Neurosurgeon',
    speciality: 'Neuro Surgery',
    hospital_name: 'Kokilaben Dhirubhai Ambani Hospital',
    hospital_slug: 'kokilaben-dhirubhai-ambani-hospital-mumbai',
    city: 'Mumbai',
    experience_years: 19,
    languages: ['English', 'Marathi', 'Hindi'],
    consultation_fee_inr: 2800,
    initials: 'VK',
  },
  {
    doctor_id: 'd6',
    full_name: 'Vaidya Lakshmi Menon',
    designation: 'Chief Ayurveda Physician',
    speciality: 'Ayurveda',
    hospital_name: 'Kaveri Ayurveda & Rehab Centre',
    hospital_slug: 'kaveri-ayurveda-wellness-chennai',
    city: 'Chennai',
    experience_years: 16,
    languages: ['English', 'Malayalam', 'Tamil'],
    consultation_fee_inr: 1500,
    initials: 'LM',
  },
];

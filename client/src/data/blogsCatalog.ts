export interface BlogPost {
  slug: string;
  title: string;
  category: 'Visa & Travel' | 'Hospital Guide' | 'Cost & Billing' | 'Cardiology' | 'Orthopaedics' | 'Oncology' | 'Transplant' | 'Wellness & Rehab';
  readTime: string;
  publishedAt: string;
  excerpt: string;
  theme: 'sky' | 'emerald' | 'amber' | 'rose' | 'indigo' | 'purple' | 'teal' | 'lime';
  sections: Array<{ heading: string; body: string }>;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'indian-medical-visa-med-checklist',
    title: 'How to Apply for an Indian Medical Visa (MED & MED-X): Step-by-Step Checklist',
    category: 'Visa & Travel',
    readTime: '4 min read',
    publishedAt: '28 Dec 2026',
    excerpt: 'Everything international patients and accompanying attendants need to prepare before submitting a Medical Visa application.',
    theme: 'sky',
    sections: [
      {
        heading: 'Medical Visa vs. Medical Attendant Visa',
        body: 'Patients travelling to India for specialized treatment apply for a Medical (MED) Visa, while up to two accompanying family members or caregivers can apply for a Medical Attendant (MED-X) Visa linked to the primary patient application.',
      },
      {
        heading: 'Documents Required Before Applying',
        body: 'Ensure your passport has at least six months of validity and two blank pages. Keep your local specialist referral, recent diagnostic reports, and an official hospital invitation letter issued by your chosen Indian hospital ready.',
      },
      {
        heading: 'Important Governance Note',
        body: 'OneCare India (Sandhya) coordinates hospital invitation letters and checklist tracking, while visa review and final approval rest solely with the relevant government embassy or consulate.',
      },
    ],
  },
  {
    slug: 'jci-vs-nabh-hospital-accreditation-india',
    title: 'JCI vs NABH Accreditation: How to Choose a Safe Hospital in India',
    category: 'Hospital Guide',
    readTime: '5 min read',
    publishedAt: '27 Dec 2026',
    excerpt: 'Understand what JCI, NABH, and NABL accreditations mean for patient safety, infection control, and clinical standards.',
    theme: 'emerald',
    sections: [
      {
        heading: 'What JCI and NABH Measure',
        body: 'Joint Commission International (JCI) and India’s National Accreditation Board for Hospitals & Healthcare Providers (NABH) audit surgical safety protocols, medication reconciliation, infection control, and nursing ratios.',
      },
      {
        heading: 'Matching Speciality Depth to City Hubs',
        body: 'Chennai, Hyderabad, Bengaluru, Delhi NCR, and Mumbai host quaternary-care centres with dedicated international patient desks, interpreter support, and NABL-certified diagnostic laboratories.',
      },
    ],
  },
  {
    slug: 'understanding-indicative-treatment-estimates',
    title: 'Understanding Indicative Treatment Estimates & Avoiding Billing Surprises',
    category: 'Cost & Billing',
    readTime: '4 min read',
    publishedAt: '26 Dec 2026',
    excerpt: 'Learn how to read inclusions, exclusions, ICU day clauses, and currency terms on hospital estimates.',
    theme: 'amber',
    sections: [
      {
        heading: 'Why Pre-Arrival Estimates Are Indicative',
        body: 'Before an in-person clinical examination and fresh investigations, hospitals issue an indicative estimate based on uploaded reports. Final hospital bills depend on actual procedure complexity, implant choice, and length of stay.',
      },
      {
        heading: 'Separating Hospital Charges from Travel & Stay',
        body: 'Always ask for itemized quotes that separate hospital clinical fees from accommodation, airport transfers, and interpreter services so every rupee or dollar is transparent.',
      },
    ],
  },
  {
    slug: 'cardiac-surgery-india-patient-guide',
    title: 'Cardiac Surgery & Valve Replacement in India: What Patients Should Expect',
    category: 'Cardiology',
    readTime: '6 min read',
    publishedAt: '24 Dec 2026',
    excerpt: 'A practical overview of pre-operative tele-consultations, ICU stay duration, and post-discharge flight clearance.',
    theme: 'rose',
    sections: [
      {
        heading: 'Pre-Travel Tele-Consultation',
        body: 'Sharing your latest angiogram and echocardiogram via a consent-protected vault allows a cardiac surgeon to advise whether minimally invasive or open-heart surgery is appropriate before you book flights.',
      },
      {
        heading: 'Recovery & Fit-to-Fly Clearance',
        body: 'Most patients stay 5–7 days in the hospital followed by 10–14 days in nearby recovery accommodation for stitch removal and cardiologist fit-to-fly clearance.',
      },
    ],
  },
  {
    slug: 'knee-hip-replacement-recovery-india',
    title: 'Total Knee & Hip Replacement: Recovery Timeline & Physiotherapy in India',
    category: 'Orthopaedics',
    readTime: '5 min read',
    publishedAt: '22 Dec 2026',
    excerpt: 'How robotic joint replacement, wheelchair-accessible stays, and structured home physiotherapy speed up mobility.',
    theme: 'indigo',
    sections: [
      {
        heading: 'Early Mobilization After Surgery',
        body: 'Modern robotic-assisted knee and hip replacements in Indian centres emphasize standing within 24 hours under supervised physiotherapy.',
      },
      {
        heading: 'Accessible Stays & Transport',
        body: 'Booking elevator-equipped serviced apartments near the hospital and wheelchair-friendly vehicles makes post-discharge follow-up visits effortless.',
      },
    ],
  },
  {
    slug: 'oncology-immunotherapy-india-overview',
    title: 'Advances in Oncology & Immunotherapy at Top Indian Cancer Centres',
    category: 'Oncology',
    readTime: '5 min read',
    publishedAt: '20 Dec 2026',
    excerpt: 'Multidisciplinary tumour boards, precision radiation, and targeted therapies coordinated with minimal wait times.',
    theme: 'purple',
    sections: [
      {
        heading: 'Multidisciplinary Tumour Boards',
        body: 'Leading cancer hospitals bring surgical, medical, and radiation oncologists together to review pathology slides and PET-CT scans before finalizing a treatment plan.',
      },
      {
        heading: 'Coordinating Multi-Cycle Visits',
        body: 'For therapies requiring multiple cycles, coordinators help align follow-up schedules, pharmacy access, and remote video check-ins once you return home.',
      },
    ],
  },
  {
    slug: 'organ-transplant-coordination-documentation',
    title: 'Preparing for Organ Transplant Coordination & Legal Documentation',
    category: 'Transplant',
    readTime: '6 min read',
    publishedAt: '18 Dec 2026',
    excerpt: 'Key clinical and regulatory documentation international families should understand prior to transplant evaluation.',
    theme: 'teal',
    sections: [
      {
        heading: 'Strict Regulatory Verification',
        body: 'All organ transplants in India are governed by strict statutory authorization committees verifying donor-recipient relationship, identity, and medical fitness.',
      },
      {
        heading: 'Pre-Arrival Compatibility Screening',
        body: 'Initial blood group, HLA typing, and cross-match reports help the hospital transplant team prepare your evaluation schedule in advance.',
      },
    ],
  },
  {
    slug: 'ayurveda-post-operative-rehabilitation',
    title: 'Ayurveda & Post-Operative Rehabilitation: Blending Clinical Care with Wellness',
    category: 'Wellness & Rehab',
    readTime: '4 min read',
    publishedAt: '15 Dec 2026',
    excerpt: 'How NABH-accredited Ayurveda and physiotherapy centres support gentle recovery after major procedures.',
    theme: 'lime',
    sections: [
      {
        heading: 'Physician-Cleared Recovery Plans',
        body: 'Any complementary Ayurveda or restorative therapy after surgery should be cleared by your treating surgeon or physician to ensure safe medication compatibility.',
      },
      {
        heading: 'Holistic Stress & Mobility Support',
        body: 'Guided nutrition, gentle mobility therapy, and calm recovery suites help patients and accompanying family members regain strength before flying home.',
      },
    ],
  },
];

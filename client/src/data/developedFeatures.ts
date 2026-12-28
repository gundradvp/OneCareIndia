export interface FeatureRelease {
  version: string;
  date: string;
  title: string;
  summary: string;
  items: Array<{
    area: 'Frontend' | 'Backend' | 'Database' | 'DevOps';
    name: string;
    details: string;
    routeOrFile?: string;
  }>;
}

export const DEVELOPED_FEATURES: FeatureRelease[] = [
  {
    version: 'v0.15',
    date: '29 Dec 2026',
    title: 'Ubiquitous Login, Multi-Role Support & Admin User/Role Management',
    summary: 'Single unified login screen for all users, automatic role-based routing, multi-role header switcher, and Admin Users & Roles management.',
    items: [
      {
        area: 'Database',
        name: 'Admin User & Multi-Role RPCs',
        details: 'Added admin_list_users_with_roles, admin_set_user_roles (multi-role assignment), and admin_set_user_status RPCs with audit logging.',
        routeOrFile: 'supabase/migrations/009_admin_user_role_management.sql',
      },
      {
        area: 'Frontend',
        name: 'Ubiquitous Login & Role Switcher',
        details: 'Single unified Sign In on /login with automatic role-based landing and a header Role Switcher when a user holds multiple roles.',
        routeOrFile: '/login',
      },
      {
        area: 'Frontend',
        name: 'Admin Login & Role Management Screen',
        details: 'Searchable user table in /ops -> Users & Roles to assign multiple roles across all 16 SRS roles and activate/suspend accounts.',
        routeOrFile: 'client/src/components/UserRoleManagementPanel.tsx',
      },
    ],
  },
  {
    version: 'v0.14',
    date: '29 Dec 2026',
    title: 'Diagnostic Lab Partners & Licensed Pharmacy Partners Management',
    summary: 'Onboarding and directory management for NABL/CAP diagnostic labs and licensed 24x7 pharmacy partners.',
    items: [
      {
        area: 'Database',
        name: 'Lab & Pharmacy Partners Schema',
        details: 'Added onecare.lab_partners (home sample collection, test categories, NABL/CAP) and extended onecare.pharmacy_partners (drug licence, 24x7 delivery) with RLS.',
        routeOrFile: 'supabase/migrations/008_lab_pharmacy_partners.sql',
      },
      {
        area: 'Frontend',
        name: 'Lab & Pharmacy Tabs in Admin Partner Panel',
        details: 'Onboard and manage Lab Partners and Pharmacy Partners inside /ops -> Partners & Agents.',
        routeOrFile: 'client/src/components/PartnerAgentManagementPanel.tsx',
      },
    ],
  },
  {
    version: 'v0.13',
    date: '29 Dec 2026',
    title: 'Operational Reports & SLAs, Audit Trail Viewer, Feedback & Case Closure Guard',
    summary: 'City & speciality analytics with CSV export, security audit log viewer, 5-star patient feedback, and mandatory case closure checklist.',
    items: [
      {
        area: 'Frontend',
        name: 'Operational Reports & SLA Alerts',
        details: 'City breakdown, speciality mix, conversion funnel, 1h SLA alerts, and 1-click CSV export inside /ops.',
        routeOrFile: 'client/src/components/ReportsAnalyticsPanel.tsx',
      },
      {
        area: 'Frontend',
        name: 'Security Audit Trail Viewer',
        details: 'Filterable viewer for onecare.audit_events tracking sensitive record reads, uploads, and case transitions.',
        routeOrFile: 'client/src/components/AuditLogPanel.tsx',
      },
      {
        area: 'Frontend',
        name: 'Patient Feedback & Case Closure Guard',
        details: '5-star rating form (/feedback) and mandatory 4-point Case Closure Checklist in Patient 360.',
        routeOrFile: '/feedback',
      },
    ],
  },
  {
    version: 'v0.12',
    date: '28 Dec 2026',
    title: 'Admin Agent, Stay & Transport Partner Onboarding & Management',
    summary: 'Full onboarding & management workspace for Referral Agents, Accommodation Partners, Transport Fleets, and pending sign-up applications.',
    items: [
      {
        area: 'Database',
        name: 'Referral Agents & Partner Management Schema',
        details: 'Added onecare.referral_agents table plus extended fields on accommodation_partners and transport_partners with RLS.',
        routeOrFile: 'supabase/migrations/007_agent_partner_management.sql',
      },
      {
        area: 'Frontend',
        name: 'Partner & Agent Management Workspace',
        details: '4-tab admin panel in /ops for Pending Applications, Referral Agents (commission %, country, license), Stay Partners (rates, maps, accessibility), and Transport Fleets.',
        routeOrFile: 'client/src/components/PartnerAgentManagementPanel.tsx',
      },
    ],
  },
  {
    version: 'v0.11',
    date: '28 Dec 2026',
    title: 'Admin Hospital Onboarding, Management Dashboard & Doctor Roster',
    summary: 'Full Admin hospital onboarding & management module with logo upload, Google Maps coordinates, 22 specialities, facilities checklist, and per-hospital doctor roster.',
    items: [
      {
        area: 'Database',
        name: 'Extended Hospital & Doctor Schema',
        details: 'Added slug, logo_url, maps_url, latitude/longitude, facilities[], specialities[], beds_count, doctors_count, and doctor fee/experience columns with RLS.',
        routeOrFile: 'supabase/migrations/006_hospital_management_details.sql',
      },
      {
        area: 'Frontend',
        name: 'Hospital Onboarding & Management Dashboard',
        details: 'Admin tab in /ops to onboard/edit hospitals (logo upload, Google Maps link, coordinates, contacts, accreditations, 22 specialities, facilities, description) and manage doctors.',
        routeOrFile: 'client/src/components/HospitalManagementPanel.tsx',
      },
    ],
  },
  {
    version: 'v0.10',
    date: '28 Dec 2026',
    title: 'Site-Wide Multilingual i18n (EN / AR / HI / TA / TE) & RTL Support',
    summary: 'Full 5-language translation dictionary across Home, Hospitals, Doctors, Blogs, Services, Layout, and Footer with persisted language preference and automatic Arabic RTL layout.',
    items: [
      {
        area: 'Frontend',
        name: 'Site-Wide i18n (12 Languages) & RTL Direction',
        details: 'Supports English, Arabic (RTL), German, French, Spanish, Portuguese, Swahili, Amharic, Yoruba, Hindi, Tamil, and Telugu with persisted localStorage preference.',
        routeOrFile: 'client/src/lib/i18n.tsx',
      },
      {
        area: 'DevOps',
        name: 'SPA Refresh Redirects (_redirects)',
        details: 'Added client/public/_redirects (/* /index.html 200) so hard-refreshing any React Router route on Netlify/Bolt works without 404.',
        routeOrFile: 'client/public/_redirects',
      },
    ],
  },
  {
    version: 'v0.9',
    date: '28 Dec 2026',
    title: 'Multi-Role Logins (Hospital, Partner, Agent, Admin) & Approval Workflow',
    summary: '5-portal authentication, partner/agent onboarding applications, Admin approval desk, and scoped Agent & Partner portals.',
    items: [
      {
        area: 'Database',
        name: 'Multi-Role Applications & Approval RPCs',
        details: 'Added referral_agent role, onecare.partner_applications table, submit_partner_application RPC, and approve_partner_application RPC.',
        routeOrFile: 'supabase/migrations/005_multi_role_portals.sql',
      },
      {
        area: 'Frontend',
        name: '5-Portal Sign In & Registration',
        details: 'Dedicated tabs on /login for Patient, Hospital/Doctor, Service Partner, Referral Agent, and Admin/Ops.',
        routeOrFile: '/login',
      },
      {
        area: 'Frontend',
        name: 'Referral Agent Portal',
        details: 'Agents can submit client referrals and track conversion status without accessing private clinical documents.',
        routeOrFile: '/agent',
      },
      {
        area: 'Frontend',
        name: 'Admin Partner/Agent Approvals',
        details: 'Approve or reject incoming Hospital, Partner, and Agent applications directly inside the Operations Control Centre.',
        routeOrFile: '/ops',
      },
    ],
  },
  {
    version: 'v0.8',
    date: '28 Dec 2026',
    title: 'Original Medical Travel Blogs & Copyright-Free SVG Art',
    summary: '8 original medical tourism guides with custom SVG editorial illustrations, category filtering, and Hospitals directory preview.',
    items: [
      {
        area: 'Frontend',
        name: 'Medical Travel Blogs & Article Reader',
        details: '8 original guides (Medical Visa, JCI vs NABH, Indicative Estimates, Cardiac, Orthopaedics, Oncology, Transplant, Ayurveda) with search & topic filter.',
        routeOrFile: '/blogs',
      },
      {
        area: 'Frontend',
        name: 'Copyright-Free Custom SVG Illustrations',
        details: 'Lightweight, bundled geometric SVG & icon illustrations per article category with zero external copyright or hotlink issues.',
        routeOrFile: 'client/src/components/BlogIllustration.tsx',
      },
    ],
  },
  {
    version: 'v0.7',
    date: '28 Dec 2026',
    title: 'Treatment Estimates, Home Nursing, Pharmacy & Flight Itinerary',
    summary: 'Indicative treatment estimate comparison with patient acceptance, plus home nursing, pharmacy delivery, and flight itinerary logging.',
    items: [
      {
        area: 'Frontend',
        name: 'Treatment Estimate Issuing & Comparison',
        details: 'Coordinators issue multi-currency estimates (INR/USD/AED) with inclusions/exclusions from Patient 360; patients compare and Accept or Request Revision on /journey.',
        routeOrFile: '/journey',
      },
      {
        area: 'Frontend',
        name: 'Home Nursing & Pharmacy Delivery',
        details: 'Dedicated request workflows on /services for post-operative nursing visits, physiotherapy, and prescription pharmacy delivery.',
        routeOrFile: '/services',
      },
      {
        area: 'Frontend',
        name: 'Flight Arrival Itinerary Logging',
        details: 'Capture origin city, flight number, arrival date, and terminal on /services to link with airport pickup dispatch.',
        routeOrFile: '/services',
      },
    ],
  },
  {
    version: 'v0.6',
    date: '28 Dec 2026',
    title: 'Live Patient Sync, Family/Consent Center, Partner Portal & Multilingual UI',
    summary: 'Real-time Supabase case sync on Home & Journey, Attendant & Consent controls, scoped Partner Portal, and 5-language switcher.',
    items: [
      {
        area: 'Frontend',
        name: 'Live Patient Case & Milestone Sync',
        details: 'Home and My Journey dynamically load the signed-in patient case, milestones, and patient-visible coordinator notes from Supabase.',
        routeOrFile: 'client/src/hooks/useActivePatientCase.ts',
      },
      {
        area: 'Frontend',
        name: 'Family Attendant & Consent Center',
        details: 'Patients can authorize/revoke family attendants with granular permissions and grant or withdraw consent records.',
        routeOrFile: '/privacy',
      },
      {
        area: 'Frontend',
        name: 'Data-Minimized Partner Portal',
        details: 'Scoped fulfillment tabs for Hospital Desk, Stay Partner, and Transport Dispatch without exposing unrelated clinical records.',
        routeOrFile: '/partner',
      },
      {
        area: 'Frontend',
        name: 'Multilingual UI Switcher (EN / AR / HI / TA / TE)',
        details: 'Header language selector translating navigation and core labels for international and domestic patients.',
        routeOrFile: 'client/src/lib/i18n.tsx',
      },
    ],
  },
  {
    version: 'v0.5',
    date: '28 Dec 2026',
    title: 'Coordinator Controls, Live Vault, Support & Feature Docs',
    summary: 'Full Patient 360 milestone/invoice controls, private storage uploads, support ticketing, and live PDF-exportable feature documentation.',
    items: [
      {
        area: 'Frontend',
        name: 'Patient 360 Milestone & Invoice Actions',
        details: 'Coordinators can update journey milestone statuses in real time and issue itemized patient invoices directly from the Patient 360 drawer.',
        routeOrFile: '/ops',
      },
      {
        area: 'Frontend',
        name: 'Live Medical Document Vault',
        details: 'Uploads files to the private "medical-documents" Supabase Storage bucket, saves metadata in onecare.medical_documents, and issues 60-second signed preview links.',
        routeOrFile: '/documents',
      },
      {
        area: 'Frontend',
        name: 'Support & Incident Ticketing',
        details: 'Patient complaint and escalation form with category, urgency levels, and ticket reference generation.',
        routeOrFile: '/support',
      },
      {
        area: 'Frontend',
        name: 'Developed Features Document & PDF Export',
        details: 'Live release log of everything built so far with 1-click Print/Save as PDF and Markdown (.md) download.',
        routeOrFile: '/docs',
      },
      {
        area: 'Frontend',
        name: 'Authenticated Route & Nav Guards',
        details: 'My Journey, Medical Document Vault, Invoices, Support, and personal case/coordinator cards on Home are hidden from unauthenticated visitors and guarded by PatientRouteGuard.',
        routeOrFile: 'client/src/App.tsx',
      },
    ],
  },
  {
    version: 'v0.4',
    date: '28 Dec 2026',
    title: 'Hospitals & Doctors Directory, 22 Specialities & Responsive Polish',
    summary: 'Replicated medical tourism hospital directory, 22 clinical specialities, doctor booking, and full desktop + mobile responsive layout.',
    items: [
      {
        area: 'Frontend',
        name: 'Hospitals Directory & Detail Pages',
        details: '4-column search filter (Hospital Type -> Treatment -> City), Hero Banner, curated hospital sections, testimonials, Why Choose Us grid, and Tele-Consultation form.',
        routeOrFile: '/hospitals',
      },
      {
        area: 'Frontend',
        name: '22 Medical Specialities with Custom Icons',
        details: 'Expandable grid covering Ayurveda, Cardiac Surgery, Cardiology, Dentistry, Dermatology, ENT, Gastroenterology, Oncology, Orthopaedics, Urology, and more.',
        routeOrFile: '/hospitals',
      },
      {
        area: 'Frontend',
        name: 'Doctor Directory & Consultation Booking',
        details: 'Filterable specialist cards by city and speciality with experience, languages spoken, indicative fee, and consultation request modal.',
        routeOrFile: '/doctors',
      },
      {
        area: 'Frontend',
        name: 'Desktop 4-Column Footer & OneCare India (Sandhya) Branding',
        details: 'Responsive desktop top navigation, 4-column sky-gradient footer, and mobile-first bottom tab bar.',
        routeOrFile: '/',
      },
    ],
  },
  {
    version: 'v0.3',
    date: '28 Dec 2026',
    title: 'Core Patient Journey, Bookings & Operations Portal',
    summary: 'End-to-end patient enquiry, journey timeline, stay/pickup/visa requests, invoices, and Operations Control Centre.',
    items: [
      {
        area: 'Frontend',
        name: 'Patient Home & Journey Tracker',
        details: '12-column desktop / stacked mobile dashboard with Case summary, named coordinator card, active cities, and milestone timeline.',
        routeOrFile: '/journey',
      },
      {
        area: 'Frontend',
        name: 'Travel, Stay, Pickup & Visa Services',
        details: 'Interactive forms for hospital-nearby accommodation, airport pickup requests, and Medical Visa (MED) checklist.',
        routeOrFile: '/services',
      },
      {
        area: 'Frontend',
        name: 'Invoices & Idempotent Payments',
        details: 'Itemized patient invoices with Pay Now flow and Idempotency-Key support.',
        routeOrFile: '/payments',
      },
      {
        area: 'Backend',
        name: 'Express REST API (/api/v1)',
        details: 'Modular routes for enquiries, cases, documents, profile/attendants, bookings, and finance with Zod validation & audit logging.',
        routeOrFile: 'server/src/index.ts',
      },
    ],
  },
  {
    version: 'v0.2',
    date: '28 Dec 2026',
    title: 'Isolated Supabase "onecare" Schema & Real Patient/Admin Login',
    summary: 'Dedicated PostgreSQL schema isolated from Solar CRM, exportable SQL bundle, and role-based authentication.',
    items: [
      {
        area: 'Database',
        name: 'Exportable Schema Bundle (onecare.*)',
        details: 'Self-contained SQL with 20+ tables, 15 SRS roles, 5 launch cities, RLS policies, provision_onecare_user RPC, and submit_public_enquiry RPC.',
        routeOrFile: 'supabase/ONECARE_SCHEMA_BUNDLE.sql',
      },
      {
        area: 'Frontend',
        name: 'Patient & Admin Authentication',
        details: 'Real Supabase Email/Password sign-in & sign-up with Admin Setup Code protection and OpsRouteGuard.',
        routeOrFile: '/login',
      },
    ],
  },
  {
    version: 'v0.1',
    date: '28 Dec 2026',
    title: 'Architecture Blueprint & Bolt Sync Setup',
    summary: 'Initial SRS analysis, system architecture document, and Bolt-compatible monorepo.',
    items: [
      {
        area: 'DevOps',
        name: 'Architecture Spec & Bolt Sync Script',
        details: 'Full technical blueprint and sync.cjs script for 1-command GitHub-to-Bolt synchronization.',
        routeOrFile: 'ARCHITECTURE_AND_TECH_SPEC.md',
      },
    ],
  },
];

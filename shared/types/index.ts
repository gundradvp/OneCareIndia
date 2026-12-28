export type UserRoleName =
  | 'patient'
  | 'patient_attendant'
  | 'patient_coordinator'
  | 'medical_coordinator'
  | 'hospital_admin'
  | 'doctor'
  | 'accommodation_partner'
  | 'transport_partner'
  | 'homecare_provider'
  | 'pharmacy_partner'
  | 'interpreter'
  | 'finance_user'
  | 'support_user'
  | 'city_ops_manager'
  | 'super_admin';

export type CaseStatus =
  | 'Open'
  | 'On Hold'
  | 'Escalated'
  | 'Ready to Close'
  | 'Closed'
  | 'Reopened';

export type EnquiryStatus =
  | 'New'
  | 'Contacted'
  | 'Awaiting Documents'
  | 'Qualified'
  | 'Not Proceeding'
  | 'Converted';

export type MilestoneCategory =
  | 'Enquiry'
  | 'Medical review'
  | 'Consultation'
  | 'Treatment plan'
  | 'Visa'
  | 'Travel'
  | 'Accommodation'
  | 'Hospital care'
  | 'Aftercare'
  | 'Case';

export type DocumentSensitivity = 'standard' | 'clinical' | 'identity';

export type ConsentType =
  | 'contact_authorization'
  | 'medical_record_collection'
  | 'hospital_sharing'
  | 'marketing_optional';

export interface City {
  city_id: string;
  name: string;
  state: string;
  country: string;
  active: boolean;
}

export interface PatientCaseSummary {
  case_id: string;
  case_number: string;
  patient_id: string;
  patient_name: string;
  city_preference: string;
  treatment_category: string;
  coordinator_id: string | null;
  coordinator_name: string | null;
  priority: 'normal' | 'urgent';
  status: CaseStatus;
  enquiry_status: EnquiryStatus;
  opened_at: string;
}

export interface JourneyMilestone {
  milestone_id: string;
  case_id: string;
  category: MilestoneCategory;
  title: string;
  status: string;
  owner_role: string;
  due_date: string | null;
  notes: string | null;
  updated_at: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

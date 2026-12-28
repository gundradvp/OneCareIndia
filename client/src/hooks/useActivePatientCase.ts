import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/AuthContext';

export interface LiveMilestone {
  milestone_id: string;
  category: string;
  title: string;
  status: string;
  notes?: string | null;
}

export interface LiveNote {
  note_id: string;
  content: string;
  created_at: string;
}

export interface LivePatientCase {
  case_id: string;
  case_number: string;
  treatment_category: string;
  city_name: string;
  status: string;
  enquiry_status: string;
  milestones: LiveMilestone[];
  notes: LiveNote[];
}

export function useActivePatientCase() {
  const { session, isConfigured } = useAuth();
  const [activeCase, setActiveCase] = useState<LivePatientCase | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!supabase || !session?.user?.id || !isConfigured) {
      setActiveCase(null);
      return;
    }

    let cancelled = false;
    setLoading(true);

    async function fetchCase() {
      try {
        const { data: patient } = await supabase!
          .from('patients')
          .select('patient_id')
          .eq('user_id', session!.user.id)
          .maybeSingle();

        if (!patient) {
          if (!cancelled) setActiveCase(null);
          return;
        }

        const { data: caseRow } = await supabase!
          .from('patient_cases')
          .select('case_id, case_number, treatment_category, status, enquiry_status, cities(name)')
          .eq('patient_id', patient.patient_id)
          .order('opened_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (!caseRow) {
          if (!cancelled) setActiveCase(null);
          return;
        }

        const [{ data: milestones }, { data: notes }] = await Promise.all([
          supabase!
            .from('journey_milestones')
            .select('milestone_id, category, title, status, notes')
            .eq('case_id', caseRow.case_id)
            .order('sort_order'),
          supabase!
            .from('case_notes')
            .select('note_id, content, created_at')
            .eq('case_id', caseRow.case_id)
            .eq('visibility', 'patient_visible')
            .order('created_at', { ascending: false }),
        ]);

        if (!cancelled) {
          const cityObj = caseRow.cities as { name?: string } | null;
          setActiveCase({
            case_id: caseRow.case_id,
            case_number: caseRow.case_number,
            treatment_category: caseRow.treatment_category,
            city_name: cityObj?.name ?? 'India',
            status: caseRow.status,
            enquiry_status: caseRow.enquiry_status,
            milestones: (milestones as LiveMilestone[]) ?? [],
            notes: (notes as LiveNote[]) ?? [],
          });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchCase();
    return () => {
      cancelled = true;
    };
  }, [session, isConfigured]);

  return { activeCase, loading };
}

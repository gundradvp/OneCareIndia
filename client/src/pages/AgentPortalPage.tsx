import React, { useEffect, useState } from 'react';
import { Briefcase, UserPlus, CheckCircle2, Lock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/AuthContext';

interface AgentCaseRow {
  case_id: string;
  case_number: string;
  treatment_category: string;
  enquiry_status: string;
  status: string;
  opened_at: string;
}

export function AgentPortalPage() {
  const { session, profile } = useAuth();
  const [referrals, setReferrals] = useState<AgentCaseRow[]>([]);
  const [patientName, setPatientName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Chennai');
  const [speciality, setSpeciality] = useState('Cardiac Surgery');
  const [notes, setNotes] = useState('');
  const [createdRef, setCreatedRef] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!supabase || !session?.user?.id) return;
    supabase
      .from('patient_cases')
      .select('case_id, case_number, treatment_category, enquiry_status, status, opened_at')
      .eq('referred_by_agent_id', session.user.id)
      .order('opened_at', { ascending: false })
      .then(({ data }) => {
        if (data) setReferrals(data as AgentCaseRow[]);
      });
  }, [session, createdRef]);

  async function handleRefer(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setCreatedRef(null);
    try {
      if (supabase && session?.user?.id) {
        const { data, error } = await supabase.rpc('submit_public_enquiry', {
          p_full_name: patientName,
          p_phone: phone,
          p_treatment_category: speciality,
          p_preferred_city: city,
          p_description: `Agent Referral (${profile?.full_name ?? 'Agent'}): ${notes}`,
          p_medical_record_consent: false,
        });
        if (error) throw error;
        const result = data as { case_id: string; case_number: string };
        await supabase
          .from('patient_cases')
          .update({ referred_by_agent_id: session.user.id })
          .eq('case_id', result.case_id);
        setCreatedRef(result.case_number);
      } else {
        setCreatedRef(`OCI-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`);
      }
      setPatientName('');
      setPhone('');
      setNotes('');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-sky-600" />
            Referral Agent Portal
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Submit patient referrals and track conversion status. Clinical documents remain private to the patient and care team.
          </p>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 shrink-0">
          <Lock className="w-3 h-3" />
          No Clinical Document Access
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Submit Referral Form */}
        <form
          onSubmit={handleRefer}
          className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-3 h-fit"
        >
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
            <UserPlus className="w-4 h-4 text-brand-600" />
            Refer New Patient
          </h2>

          {createdRef && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Referral logged: <strong>{createdRef}</strong></span>
            </div>
          )}

          <input
            required
            type="text"
            value={patientName}
            onChange={(e) => setPatientName(e.target.value)}
            placeholder="Patient Full Name *"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            required
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Patient Phone / WhatsApp *"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
            >
              {['Chennai', 'Hyderabad', 'Bengaluru', 'Delhi', 'Mumbai'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              value={speciality}
              onChange={(e) => setSpeciality(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
            >
              {['Cardiac Surgery', 'Orthopaedics', 'Oncology', 'Neuro Surgery', 'Organ Transplant', 'Ayurveda'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Travel dates, language preference, or brief notes"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700"
          >
            {submitting ? 'Submitting...' : 'Submit Patient Referral'}
          </button>
        </form>

        {/* Referred Cases Tracker */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Your Referred Cases</h2>
            <span className="text-xs text-slate-500">{referrals.length} referrals</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Case #</th>
                  <th className="px-4 py-2.5 font-semibold">Speciality</th>
                  <th className="px-4 py-2.5 font-semibold">Enquiry Status</th>
                  <th className="px-4 py-2.5 font-semibold">Case Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {referrals.map((r) => (
                  <tr key={r.case_id}>
                    <td className="px-4 py-3 font-semibold text-brand-700">{r.case_number}</td>
                    <td className="px-4 py-3 text-slate-700">{r.treatment_category}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-medium">
                        {r.enquiry_status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-medium">
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {referrals.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-slate-400">
                      No referrals submitted yet. Use the form on the left to refer a patient.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

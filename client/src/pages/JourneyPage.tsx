import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Circle, MessageSquare, FileSpreadsheet } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useActivePatientCase } from '../hooks/useActivePatientCase';
import { supabase } from '../lib/supabase';

interface EstimateItem {
  estimate_id: string;
  currency: string;
  amount: number;
  inclusions: string;
  exclusions: string;
  valid_until: string;
  status: string;
  hospitals?: { name: string };
}

const FALLBACK_MILESTONES = [
  { milestone_id: 'f1', category: 'Enquiry', title: 'Enquiry Submitted & Acknowledged', status: 'Completed' },
  { milestone_id: 'f2', category: 'Medical review', title: 'Coordinator & Medical Review', status: 'In Review' },
  { milestone_id: 'f3', category: 'Consultation', title: 'Doctor Consultation & Estimate', status: 'Pending' },
  { milestone_id: 'f4', category: 'Travel', title: 'Visa & Airport Pickup Planning', status: 'Pending' },
];

export function JourneyPage() {
  const { activeCase, loading } = useActivePatientCase();
  const [estimates, setEstimates] = useState<EstimateItem[]>([]);
  const milestones = activeCase?.milestones?.length ? activeCase.milestones : FALLBACK_MILESTONES;

  useEffect(() => {
    if (!supabase || !activeCase?.case_id) return;
    supabase
      .from('treatment_estimates')
      .select('estimate_id, currency, amount, inclusions, exclusions, valid_until, status, hospitals(name)')
      .eq('case_id', activeCase.case_id)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data) setEstimates(data as unknown as EstimateItem[]);
      });
  }, [activeCase?.case_id]);

  async function respondEstimate(estimateId: string, nextStatus: 'Accepted' | 'Revised') {
    if (supabase) {
      await supabase.from('treatment_estimates').update({ status: nextStatus }).eq('estimate_id', estimateId);
    }
    setEstimates((prev) =>
      prev.map((e) => (e.estimate_id === estimateId ? { ...e, status: nextStatus } : e))
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs text-slate-500">
            {activeCase
              ? `Case #${activeCase.case_number} • ${activeCase.city_name} • ${activeCase.treatment_category}`
              : loading
              ? 'Loading your case...'
              : 'No active enquiry yet'}
          </p>
          <h1 className="text-base font-semibold text-slate-900 mt-0.5">Your Medical Journey Timeline</h1>
        </div>
        {!activeCase && !loading && (
          <Link to="/enquiry" className="px-3 py-1.5 rounded-xl bg-brand-600 text-white text-xs font-semibold">
            Start Enquiry
          </Link>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        {milestones.map((m, idx) => {
          const isDone = m.status === 'Completed';
          const isActive = m.status === 'In Review' || m.status === 'Scheduled';
          return (
            <div key={m.milestone_id} className="flex gap-3">
              <div className="flex flex-col items-center">
                {isDone ? (
                  <CheckCircle2 className="w-5 h-5 text-brand-600 shrink-0" />
                ) : isActive ? (
                  <Clock className="w-5 h-5 text-blue-600 shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-300 shrink-0" />
                )}
                {idx < milestones.length - 1 && <div className="w-px flex-1 bg-slate-200 my-1" />}
              </div>
              <div className="pb-3 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                    {m.category}
                  </span>
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                      isDone
                        ? 'bg-emerald-50 text-emerald-700'
                        : isActive
                        ? 'bg-blue-50 text-blue-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {m.status}
                  </span>
                </div>
                <p className="text-sm font-medium text-slate-900 mt-0.5">{m.title}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Indicative Treatment Estimates Comparison (SRS Section 2.4) */}
      {estimates.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
              <FileSpreadsheet className="w-4 h-4 text-sky-600" />
              Indicative Treatment Estimates
            </h2>
            <span className="text-[11px] text-slate-500">Subject to clinical evaluation</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {estimates.map((est) => (
              <div key={est.estimate_id} className="rounded-xl border border-slate-200 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-slate-900">{est.hospitals?.name ?? 'Partner Hospital'}</p>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-sky-50 text-sky-700">
                    {est.status}
                  </span>
                </div>
                <p className="text-lg font-extrabold text-brand-700">
                  {est.currency} {Number(est.amount).toLocaleString('en-IN')}
                </p>
                <p className="text-[11px] text-slate-600">
                  <strong>Inclusions:</strong> {est.inclusions}
                </p>
                <p className="text-[11px] text-slate-500">
                  <strong>Exclusions:</strong> {est.exclusions}
                </p>
                <p className="text-[11px] text-slate-400">Valid until: {est.valid_until}</p>
                {est.status !== 'Accepted' && (
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => respondEstimate(est.estimate_id, 'Accepted')}
                      className="flex-1 py-1.5 rounded-lg bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700"
                    >
                      Accept Estimate
                    </button>
                    <button
                      type="button"
                      onClick={() => respondEstimate(est.estimate_id, 'Revised')}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Request Revision
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeCase && activeCase.notes.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
            <MessageSquare className="w-4 h-4 text-brand-600" />
            Coordinator Updates
          </h2>
          {activeCase.notes.map((n) => (
            <div key={n.note_id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
              {n.content}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

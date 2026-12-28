import { CheckCircle2, Clock, Circle } from 'lucide-react';

const MILESTONES = [
  { category: 'Enquiry', title: 'Enquiry Submitted & Acknowledged', status: 'Completed', owner: 'Patient' },
  { category: 'Medical review', title: 'Records Shared with Apollo Chennai', status: 'In Review', owner: 'Medical Coordinator' },
  { category: 'Consultation', title: 'Video Consultation Scheduled', status: 'Scheduled', owner: 'Hospital' },
  { category: 'Treatment plan', title: 'Indicative Treatment Estimate', status: 'Pending', owner: 'Hospital' },
  { category: 'Visa', title: 'Medical Visa Checklist & Invitation Letter', status: 'Pending', owner: 'Travel Desk' },
  { category: 'Travel', title: 'Flight Itinerary & Airport Pickup', status: 'Pending', owner: 'Transport Partner' },
  { category: 'Accommodation', title: 'Serviced Apartment near Greams Road', status: 'Pending', owner: 'Accommodation Desk' },
];

export function JourneyPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-4">
        <p className="text-xs text-slate-500">Case #OCI-2026-1042 • Chennai</p>
        <h1 className="text-base font-semibold text-slate-900 mt-0.5">Your Medical Journey Timeline</h1>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-4">
        {MILESTONES.map((m, idx) => {
          const isDone = m.status === 'Completed';
          const isActive = m.status === 'In Review' || m.status === 'Scheduled';
          return (
            <div key={m.title} className="flex gap-3">
              <div className="flex flex-col items-center">
                {isDone ? (
                  <CheckCircle2 className="w-5 h-5 text-brand-600 shrink-0" />
                ) : isActive ? (
                  <Clock className="w-5 h-5 text-blue-600 shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-300 shrink-0" />
                )}
                {idx < MILESTONES.length - 1 && <div className="w-px flex-1 bg-slate-200 my-1" />}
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
                <p className="text-xs text-slate-500 mt-0.5">Owner: {m.owner}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

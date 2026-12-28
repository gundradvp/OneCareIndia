import { useState } from 'react';
import { Building2, Hotel, Car, HeartHandshake, Pill, CheckCircle2, Lock } from 'lucide-react';
import { useAuth } from '../lib/AuthContext';

type PartnerTab = 'hospital' | 'accommodation' | 'transport' | 'nursing' | 'pharmacy';

interface PartnerTask {
  id: string;
  type: PartnerTab;
  title: string;
  city: string;
  schedule: string;
  minimalDetails: string;
  status: 'Pending' | 'Confirmed' | 'Completed';
}

const INITIAL_TASKS: PartnerTask[] = [
  {
    id: 'pt-1',
    type: 'hospital',
    title: 'Video Consultation — Cardiac Sciences (Case #OCI-2026-1042)',
    city: 'Chennai',
    schedule: '29 Dec 2026, 11:00 AM IST',
    minimalDetails: 'Patient: Male, 54 yrs • Authorized Reports: Coronary Angiogram PDF',
    status: 'Pending',
  },
  {
    id: 'pt-2',
    type: 'accommodation',
    title: '1BHK Accessible Serviced Suite (2 Guests)',
    city: 'Chennai',
    schedule: 'Check-in: 05 Jan 2027 • Check-out: 12 Jan 2027',
    minimalDetails: 'Wheelchair elevator access requested • No clinical data shared',
    status: 'Pending',
  },
  {
    id: 'pt-3',
    type: 'transport',
    title: 'Airport Pickup — Flight EK 544 (MAA Terminal)',
    city: 'Chennai',
    schedule: '05 Jan 2027, 10:30 AM IST',
    minimalDetails: 'Pickup: Chennai Airport -> Drop: Apollo Greams Road • 2 Passengers + Wheelchair',
    status: 'Confirmed',
  },
  {
    id: 'pt-4',
    type: 'nursing',
    title: 'Post-Operative Nursing Visit & Vitals Check',
    city: 'Chennai',
    schedule: '12 Jan 2027, 09:00 AM IST',
    minimalDetails: 'Green Park Serviced Suites • Clinician wound-care instructions attached',
    status: 'Pending',
  },
  {
    id: 'pt-5',
    type: 'pharmacy',
    title: 'Post-Discharge Prescription Fulfilment',
    city: 'Chennai',
    schedule: 'Same-day delivery before 06:00 PM',
    minimalDetails: 'Verified prescription #RX-8821 • Delivery to hotel reception',
    status: 'Pending',
  },
];

export function PartnerPortalPage() {
  const { profile } = useAuth();
  const roles = profile?.roles ?? [];
  const defaultTab: PartnerTab = roles.includes('transport_partner')
    ? 'transport'
    : roles.includes('accommodation_partner')
    ? 'accommodation'
    : roles.includes('homecare_provider')
    ? 'nursing'
    : roles.includes('pharmacy_partner')
    ? 'pharmacy'
    : 'hospital';

  const [tab, setTab] = useState<PartnerTab>(defaultTab);
  const [tasks, setTasks] = useState<PartnerTask[]>(INITIAL_TASKS);

  function updateStatus(id: string, status: PartnerTask['status']) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  }

  const visible = tasks.filter((t) => t.type === tab);

  const TAB_ITEMS: Array<{ id: PartnerTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'hospital', label: 'Hospital / Doctor', icon: Building2 },
    { id: 'accommodation', label: 'Stay Partner', icon: Hotel },
    { id: 'transport', label: 'Transport', icon: Car },
    { id: 'nursing', label: 'Home Nursing', icon: HeartHandshake },
    { id: 'pharmacy', label: 'Pharmacy', icon: Pill },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Partner &amp; Hospital Fulfilment Portal</h1>
          <p className="text-xs text-slate-500">
            Data-minimized workspace: partners see only the details required to fulfil their assigned service.
          </p>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 shrink-0">
          <Lock className="w-3 h-3" />
          Data Minimization Active
        </span>
      </div>

      {/* Partner Role Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {TAB_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`py-2.5 px-3 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 border transition ${
              tab === id ? 'bg-sky-500 text-white border-sky-500' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Task Cards */}
      <div className="space-y-3">
        {visible.map((t) => (
          <div key={t.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                  {t.city}
                </span>
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                    t.status === 'Completed'
                      ? 'bg-emerald-50 text-emerald-700'
                      : t.status === 'Confirmed'
                      ? 'bg-blue-50 text-blue-700'
                      : 'bg-amber-50 text-amber-800'
                  }`}
                >
                  {t.status}
                </span>
              </div>
              <h2 className="text-sm font-bold text-slate-900">{t.title}</h2>
              <p className="text-xs text-slate-600">{t.schedule}</p>
              <p className="text-xs text-slate-500">{t.minimalDetails}</p>
            </div>

            <div className="flex gap-2 shrink-0">
              {t.status === 'Pending' && (
                <button
                  type="button"
                  onClick={() => updateStatus(t.id, 'Confirmed')}
                  className="px-3.5 py-2 rounded-xl bg-sky-500 text-white text-xs font-semibold hover:bg-sky-600"
                >
                  Confirm Request
                </button>
              )}
              {t.status === 'Confirmed' && (
                <button
                  type="button"
                  onClick={() => updateStatus(t.id, 'Completed')}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Mark Completed
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

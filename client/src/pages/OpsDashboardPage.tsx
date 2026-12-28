import { useEffect, useState } from 'react';
import { Users, Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '../lib/api';

interface OpsCaseRow {
  case_id: string;
  case_number: string;
  patient_name?: string;
  patients?: { full_name: string; nationality?: string };
  city_preference?: string;
  cities?: { name: string };
  treatment_category: string;
  priority: string;
  enquiry_status: string;
  status: string;
}

export function OpsDashboardPage() {
  const [cases, setCases] = useState<OpsCaseRow[]>([]);

  useEffect(() => {
    apiFetch<OpsCaseRow[]>('/cases')
      .then(setCases)
      .catch(() => setCases([]));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Operations Control Centre</h1>
          <p className="text-xs text-slate-500">
            Centralized oversight across Chennai, Hyderabad, Bengaluru, Delhi &amp; Mumbai
          </p>
        </div>
      </div>

      {/* Suggested Dashboard KPIs (SRS Section 7.2) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Active Cases</span>
            <Users className="w-4 h-4 text-brand-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-1">{cases.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>First Response SLA</span>
            <Clock className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-1">&lt; 1 hr</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Open Escalations</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-1">1</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Arrival Readiness</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-1">94%</p>
        </div>
      </div>

      {/* Case Queue Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Enquiry &amp; Case Inbox</h2>
          <span className="text-xs text-slate-500">{cases.length} records</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Case #</th>
                <th className="px-4 py-2.5 font-semibold">Patient</th>
                <th className="px-4 py-2.5 font-semibold">City</th>
                <th className="px-4 py-2.5 font-semibold">Speciality</th>
                <th className="px-4 py-2.5 font-semibold">Enquiry</th>
                <th className="px-4 py-2.5 font-semibold">Case Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {cases.map((c) => (
                <tr key={c.case_id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-brand-700">{c.case_number}</td>
                  <td className="px-4 py-3 text-slate-900">
                    {c.patient_name ?? c.patients?.full_name ?? 'Patient'}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {c.city_preference ?? c.cities?.name ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{c.treatment_category}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-medium">
                      {c.enquiry_status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-medium">
                      {c.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

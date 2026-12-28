import { BarChart3, Download, AlertCircle, CheckCircle2 } from 'lucide-react';

interface ReportCaseRow {
  case_id: string;
  case_number: string;
  city_preference?: string;
  cities?: { name: string };
  treatment_category: string;
  enquiry_status: string;
  status: string;
  opened_at?: string;
}

export function ReportsAnalyticsPanel({ cases }: { cases: ReportCaseRow[] }) {
  const byCity: Record<string, number> = {};
  const bySpeciality: Record<string, number> = {};
  const byEnquiryStatus: Record<string, number> = {};

  for (const c of cases) {
    const city = c.city_preference ?? c.cities?.name ?? 'Unspecified';
    byCity[city] = (byCity[city] ?? 0) + 1;
    bySpeciality[c.treatment_category] = (bySpeciality[c.treatment_category] ?? 0) + 1;
    byEnquiryStatus[c.enquiry_status] = (byEnquiryStatus[c.enquiry_status] ?? 0) + 1;
  }

  const newUncontacted = cases.filter((c) => c.enquiry_status === 'New').length;
  const convertedCount = cases.filter((c) => c.enquiry_status === 'Converted').length;
  const conversionRate = cases.length > 0 ? Math.round((convertedCount / cases.length) * 100) : 0;

  function handleExportCsv() {
    const header = ['Case Number', 'City', 'Speciality', 'Enquiry Status', 'Case Status'];
    const rows = cases.map((c) => [
      c.case_number,
      c.city_preference ?? c.cities?.name ?? '',
      c.treatment_category,
      c.enquiry_status,
      c.status,
    ]);
    const csv = [header, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `OneCare_Ops_Report_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-sky-600" />
            Operational Reports &amp; SLA Monitoring
          </h2>
          <p className="text-xs text-slate-500">
            City-level volume, speciality mix, conversion funnel, and 1-hour / 4-hour SLA alerts.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 shrink-0"
        >
          <Download className="w-4 h-4" />
          Export CSV Report
        </button>
      </div>

      {/* SLA Alert Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <p className="text-xs text-slate-500">Enquiries Awaiting First Contact (1h SLA)</p>
          <p className="text-2xl font-bold text-amber-600 mt-1 flex items-center gap-2">
            {newUncontacted}
            {newUncontacted > 0 && <AlertCircle className="w-5 h-5" />}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <p className="text-xs text-slate-500">Enquiry-to-Case Conversion</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1 flex items-center gap-2">
            {conversionRate}%
            <CheckCircle2 className="w-5 h-5" />
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <p className="text-xs text-slate-500">Active Cities Covered</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{Object.keys(byCity).length}</p>
        </div>
      </div>

      {/* Breakdowns */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Cases by City</h3>
          {Object.entries(byCity).map(([city, count]) => (
            <div key={city} className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-800">{city}</span>
              <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 font-bold">{count}</span>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Cases by Speciality</h3>
          {Object.entries(bySpeciality).map(([spec, count]) => (
            <div key={spec} className="flex items-center justify-between text-xs gap-2">
              <span className="font-medium text-slate-800 truncate">{spec}</span>
              <span className="px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 font-bold shrink-0">{count}</span>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Conversion Funnel</h3>
          {Object.entries(byEnquiryStatus).map(([st, count]) => (
            <div key={st} className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-800">{st}</span>
              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold">{count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

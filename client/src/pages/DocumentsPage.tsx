import { Lock, Upload, FileText, ShieldCheck } from 'lucide-react';

const SAMPLE_DOCS = [
  { id: '1', name: 'Coronary_Angiogram_Report.pdf', type: 'Diagnostic Report', sharedWith: 'Apollo Hospitals Chennai' },
  { id: '2', name: 'Passport_Bio_Page.jpg', type: 'Travel & Visa ID', sharedWith: 'Travel Desk Only' },
];

export function DocumentsPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
        <div className="flex items-center justify-between">
          <h1 className="text-base font-semibold text-slate-900">Medical Document Vault</h1>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
            <Lock className="w-3 h-3" />
            Private &amp; Audited
          </span>
        </div>
        <p className="text-xs text-slate-500">
          Files are encrypted in private storage and shared only via time-limited signed links with your consent.
        </p>

        <label className="mt-2 flex items-center justify-center gap-2 w-full py-3 rounded-xl border-2 border-dashed border-brand-300 bg-brand-50 text-brand-700 text-xs font-semibold cursor-pointer hover:bg-brand-100 transition">
          <Upload className="w-4 h-4" />
          <span>Upload Report / Prescription (PDF, JPG, PNG)</span>
          <input type="file" accept=".pdf,.jpg,.jpeg,.png,.zip" className="hidden" />
        </label>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Uploaded Records</h2>
        {SAMPLE_DOCS.map((doc) => (
          <div key={doc.id} className="flex items-start gap-3 p-3 rounded-xl border border-slate-200">
            <FileText className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-900 truncate">{doc.name}</p>
              <p className="text-xs text-slate-500">{doc.type}</p>
              <p className="text-[11px] text-emerald-700 mt-1 inline-flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                Shared: {doc.sharedWith}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

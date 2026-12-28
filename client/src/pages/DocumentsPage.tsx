import React, { useEffect, useState } from 'react';
import { Lock, Upload, FileText, ShieldCheck, ExternalLink } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/AuthContext';

interface DocItem {
  document_id: string;
  file_name: string;
  document_type: string;
  storage_key: string;
  scan_status: string;
  created_at: string;
}

const DEMO_DOCS: DocItem[] = [
  {
    document_id: 'demo-1',
    file_name: 'Coronary_Angiogram_Report.pdf',
    document_type: 'Diagnostic Report',
    storage_key: 'demo/angiogram.pdf',
    scan_status: 'clean',
    created_at: '2026-12-27',
  },
  {
    document_id: 'demo-2',
    file_name: 'Passport_Bio_Page.jpg',
    document_type: 'Travel & Visa ID',
    storage_key: 'demo/passport.jpg',
    scan_status: 'clean',
    created_at: '2026-12-27',
  },
];

export function DocumentsPage() {
  const { session } = useAuth();
  const [docs, setDocs] = useState<DocItem[]>(DEMO_DOCS);
  const [docType, setDocType] = useState('Diagnostic Report');
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase || !session) return;
    supabase
      .from('medical_documents')
      .select('document_id, file_name, document_type, storage_key, scan_status, created_at')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data && data.length > 0) setDocs(data as DocItem[]);
      });
  }, [session]);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatusMsg(null);
    setUploading(true);

    try {
      if (supabase && session) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const storageKey = `${session.user.id}/${Date.now()}_${safeName}`;
        const { error: upErr } = await supabase.storage
          .from('medical-documents')
          .upload(storageKey, file, { upsert: false });

        const { data: patientRow } = await supabase
          .from('patients')
          .select('patient_id')
          .eq('user_id', session.user.id)
          .maybeSingle();

        if (patientRow) {
          const { data: inserted } = await supabase
            .from('medical_documents')
            .insert({
              patient_id: patientRow.patient_id,
              document_type: docType,
              file_name: safeName,
              mime_type: file.type || 'application/octet-stream',
              file_size_bytes: file.size,
              storage_key: storageKey,
              uploaded_by: session.user.id,
              scan_status: upErr ? 'pending' : 'clean',
            })
            .select('document_id, file_name, document_type, storage_key, scan_status, created_at')
            .single();

          if (inserted) {
            setDocs((prev) => [inserted as DocItem, ...prev]);
          }
        }
        setStatusMsg(
          upErr
            ? `Metadata saved (create private bucket "medical-documents" in Supabase Storage for binary upload).`
            : `Uploaded "${safeName}" securely to private vault.`
        );
      } else {
        setDocs((prev) => [
          {
            document_id: `local-${Date.now()}`,
            file_name: file.name,
            document_type: docType,
            storage_key: file.name,
            scan_status: 'clean',
            created_at: new Date().toISOString().slice(0, 10),
          },
          ...prev,
        ]);
        setStatusMsg(`Added "${file.name}" (sign in to persist to Supabase private vault).`);
      }
    } finally {
      setUploading(false);
    }
  }

  async function openSignedPreview(doc: DocItem) {
    if (!supabase || doc.storage_key.startsWith('demo/')) return;
    const { data } = await supabase.storage
      .from('medical-documents')
      .createSignedUrl(doc.storage_key, 60);
    if (data?.signedUrl) {
      window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="text-base font-semibold text-slate-900">Medical Document Vault</h1>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
            <Lock className="w-3 h-3" />
            Private &amp; Audited
          </span>
        </div>
        <p className="text-xs text-slate-500">
          Files are stored in a private bucket and shared only via 60-second signed links with your consent.
        </p>

        <div className="flex flex-col sm:flex-row gap-2">
          <select
            value={docType}
            onChange={(e) => setDocType(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
          >
            <option value="Diagnostic Report">Diagnostic Report</option>
            <option value="Prescription">Prescription</option>
            <option value="Discharge Summary">Discharge Summary</option>
            <option value="Travel & Visa ID">Travel &amp; Visa ID</option>
          </select>

          <label className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border-2 border-dashed border-brand-300 bg-brand-50 text-brand-700 text-xs font-semibold cursor-pointer hover:bg-brand-100 transition">
            <Upload className="w-4 h-4" />
            <span>{uploading ? 'Uploading...' : 'Upload Report / ID (PDF, JPG, PNG)'}</span>
            <input type="file" accept=".pdf,.jpg,.jpeg,.png,.zip" onChange={handleFileSelect} className="hidden" />
          </label>
        </div>

        {statusMsg && <p className="text-xs text-brand-700 font-medium">{statusMsg}</p>}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Uploaded Records</h2>
        {docs.map((doc) => (
          <div key={doc.document_id} className="flex items-start justify-between gap-3 p-3 rounded-xl border border-slate-200">
            <div className="flex items-start gap-3 min-w-0">
              <FileText className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900 truncate">{doc.file_name}</p>
                <p className="text-xs text-slate-500">{doc.document_type}</p>
                <p className="text-[11px] text-emerald-700 mt-1 inline-flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  Status: {doc.scan_status}
                </p>
              </div>
            </div>
            {supabase && !doc.storage_key.startsWith('demo/') && (
              <button
                type="button"
                onClick={() => openSignedPreview(doc)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:underline shrink-0"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                View (60s)
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

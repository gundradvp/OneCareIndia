import { useEffect, useState } from 'react';
import { ShieldCheck, Search } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface AuditRow {
  event_id: string;
  action: string;
  entity_type: string;
  outcome: string;
  source: string;
  created_at: string;
  metadata?: Record<string, unknown>;
}

const DEMO_AUDITS: AuditRow[] = [
  {
    event_id: 'aud-1',
    action: 'enquiry.created',
    entity_type: 'patient_case',
    outcome: 'success',
    source: 'api',
    created_at: new Date().toISOString(),
    metadata: { case_number: 'OCI-2026-1042', city: 'Chennai' },
  },
  {
    event_id: 'aud-2',
    action: 'document.signed_url_issued',
    entity_type: 'medical_document',
    outcome: 'success',
    source: 'api',
    created_at: new Date().toISOString(),
    metadata: { expires_in: 60 },
  },
];

export function AuditLogPanel() {
  const [events, setEvents] = useState<AuditRow[]>(DEMO_AUDITS);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('audit_events')
      .select('event_id, action, entity_type, outcome, source, created_at, metadata')
      .order('created_at', { ascending: false })
      .limit(100)
      .then(({ data }) => {
        if (data && data.length > 0) setEvents(data as AuditRow[]);
      });
  }, []);

  const visible = events.filter((e) => {
    if (!filter.trim()) return true;
    const q = filter.toLowerCase();
    return e.action.toLowerCase().includes(q) || e.entity_type.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            Security &amp; Compliance Audit Trail
          </h2>
          <p className="text-xs text-slate-500">
            Immutable log of sensitive record reads, consent changes, and case status transitions.
          </p>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter action or entity..."
            className="rounded-xl border border-slate-300 pl-8 pr-3 py-1.5 text-xs"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Timestamp (UTC)</th>
                <th className="px-4 py-2.5 font-semibold">Action</th>
                <th className="px-4 py-2.5 font-semibold">Entity</th>
                <th className="px-4 py-2.5 font-semibold">Outcome</th>
                <th className="px-4 py-2.5 font-semibold">Metadata</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((ev) => (
                <tr key={ev.event_id}>
                  <td className="px-4 py-2.5 text-slate-500 font-mono text-[11px]">
                    {ev.created_at.replace('T', ' ').slice(0, 19)}
                  </td>
                  <td className="px-4 py-2.5 font-semibold text-slate-900">{ev.action}</td>
                  <td className="px-4 py-2.5 text-slate-600">{ev.entity_type}</td>
                  <td className="px-4 py-2.5">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-medium">
                      {ev.outcome}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-slate-500 font-mono text-[11px] truncate max-w-xs">
                    {JSON.stringify(ev.metadata ?? {})}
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

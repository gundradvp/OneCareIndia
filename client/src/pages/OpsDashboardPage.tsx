import React, { useEffect, useState } from 'react';
import { Users, Clock, AlertTriangle, CheckCircle2, X, Send, Receipt } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/AuthContext';
import { HospitalManagementPanel } from '../components/HospitalManagementPanel';
import { PartnerAgentManagementPanel, type PartnerApplicationRow } from '../components/PartnerAgentManagementPanel';
import { ReportsAnalyticsPanel } from '../components/ReportsAnalyticsPanel';
import { AuditLogPanel } from '../components/AuditLogPanel';
import { UserRoleManagementPanel } from '../components/UserRoleManagementPanel';

interface OpsCaseRow {
  case_id: string;
  case_number: string;
  patient_name?: string;
  patients?: { full_name: string; nationality?: string; phone?: string };
  city_preference?: string;
  cities?: { name: string };
  treatment_category: string;
  enquiry_description?: string;
  priority: string;
  enquiry_status: string;
  status: string;
}

interface CaseDetail extends OpsCaseRow {
  milestones?: Array<{ milestone_id: string; category: string; title: string; status: string }>;
}

export function OpsDashboardPage() {
  const { session } = useAuth();
  const [opsTab, setOpsTab] = useState<'cases' | 'approvals' | 'hospitals' | 'users' | 'reports' | 'audit'>('cases');
  const [applications, setApplications] = useState<PartnerApplicationRow[]>([]);
  const [cases, setCases] = useState<OpsCaseRow[]>([]);
  const [selectedCase, setSelectedCase] = useState<CaseDetail | null>(null);
  const [noteText, setNoteText] = useState('');
  const [noteVisibility, setNoteVisibility] = useState<'internal' | 'patient_visible'>('internal');
  const [notesLog, setNotesLog] = useState<Array<{ content: string; visibility: string }>>([]);

  // Quick Invoice form in Patient 360
  const [invDesc, setInvDesc] = useState('OneCare Coordination Package');
  const [invAmount, setInvAmount] = useState('15000');
  const [invSaved, setInvSaved] = useState<string | null>(null);

  // Quick Treatment Estimate form in Patient 360
  const [estAmount, setEstAmount] = useState('350000');
  const [estCurrency, setEstCurrency] = useState('INR');
  const [estInclusions, setEstInclusions] = useState('Surgery, 5 days room stay, standard consumables');
  const [estExclusions, setEstExclusions] = useState('Extra ICU days, non-standard implants, travel');
  const [estSaved, setEstSaved] = useState<string | null>(null);

  // Case Closure Checklist (SRS Section 12.1)
  const [closureChecks, setClosureChecks] = useState({
    bookingsFinal: false,
    invoicesSettled: false,
    dischargeComplete: false,
    feedbackOffered: false,
  });
  const [closureMsg, setClosureMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadCases() {
      if (supabase) {
        const { data, error } = await supabase
          .from('patient_cases')
          .select('case_id, case_number, treatment_category, enquiry_description, priority, enquiry_status, status, patients(full_name, nationality, phone), cities(name)')
          .order('opened_at', { ascending: false })
          .limit(50);
        if (!error && data) {
          setCases(data as unknown as OpsCaseRow[]);
          return;
        }
      }
      apiFetch<OpsCaseRow[]>('/cases')
        .then(setCases)
        .catch(() => setCases([]));
    }
    loadCases();
    if (supabase) {
      supabase
        .from('partner_applications')
        .select('application_id, organization_name, city_name, requested_role, license_number, status, created_at')
        .order('created_at', { ascending: false })
        .then(({ data }) => {
          if (data) setApplications(data as PartnerApplicationRow[]);
        });
    }
  }, []);

  async function handleReviewApplication(appId: string, decision: 'approved' | 'rejected') {
    if (supabase) {
      const { error } = await supabase.rpc('approve_partner_application', {
        p_application_id: appId,
        p_decision: decision,
      });
      if (error) return;
    }
    setApplications((prev) =>
      prev.map((a) => (a.application_id === appId ? { ...a, status: decision } : a))
    );
  }

  async function openCase360(row: OpsCaseRow) {
    setInvSaved(null);
    setEstSaved(null);
    setClosureMsg(null);
    setClosureChecks({ bookingsFinal: false, invoicesSettled: false, dischargeComplete: false, feedbackOffered: false });
    if (supabase) {
      const { data: milestones } = await supabase
        .from('journey_milestones')
        .select('milestone_id, category, title, status')
        .eq('case_id', row.case_id)
        .order('sort_order');
      const { data: notes } = await supabase
        .from('case_notes')
        .select('content, visibility')
        .eq('case_id', row.case_id)
        .order('created_at', { ascending: false });
      setNotesLog((notes as Array<{ content: string; visibility: string }>) ?? []);
      setSelectedCase({
        ...row,
        milestones: (milestones as CaseDetail['milestones']) ?? [],
      });
      return;
    }

    try {
      const detail = await apiFetch<CaseDetail>(`/cases/${row.case_id}`);
      setSelectedCase(detail);
    } catch {
      setSelectedCase(row);
    }
  }

  async function updateMilestoneStatus(milestoneId: string, nextStatus: string) {
    if (!selectedCase) return;
    if (supabase) {
      await supabase
        .from('journey_milestones')
        .update({ status: nextStatus, updated_at: new Date().toISOString() })
        .eq('milestone_id', milestoneId);
    }
    setSelectedCase({
      ...selectedCase,
      milestones: (selectedCase.milestones ?? []).map((m) =>
        m.milestone_id === milestoneId ? { ...m, status: nextStatus } : m
      ),
    });
  }

  async function handleCreateInvoice(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCase) return;
    const invNum = `OCI-INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    if (supabase) {
      const { error } = await supabase.from('invoices').insert({
        case_id: selectedCase.case_id,
        invoice_number: invNum,
        description: invDesc,
        amount_due: Number(invAmount) || 0,
        currency: 'INR',
        due_date: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
        status: 'Unpaid',
      });
      if (!error) {
        setInvSaved(`Invoice ${invNum} issued!`);
      }
    } else {
      setInvSaved(`Invoice ${invNum} issued (demo)`);
    }
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCase || !noteText.trim()) return;
    if (supabase && session?.user?.id) {
      await supabase.from('case_notes').insert({
        case_id: selectedCase.case_id,
        author_id: session.user.id,
        content: noteText,
        visibility: noteVisibility,
      });
    } else {
      await apiFetch(`/cases/${selectedCase.case_id}/notes`, {
        method: 'POST',
        body: JSON.stringify({ content: noteText, visibility: noteVisibility }),
      });
    }
    setNotesLog((prev) => [{ content: noteText, visibility: noteVisibility }, ...prev]);
    setNoteText('');
  }

  async function handleCloseCase() {
    if (!selectedCase) return;
    const allChecked = Object.values(closureChecks).every(Boolean);
    if (!allChecked) {
      setClosureMsg('Complete all 4 closure checks before closing this case.');
      return;
    }
    if (supabase) {
      await supabase
        .from('patient_cases')
        .update({ status: 'Closed', closed_at: new Date().toISOString() })
        .eq('case_id', selectedCase.case_id);
    }
    setCases((prev) =>
      prev.map((c) => (c.case_id === selectedCase.case_id ? { ...c, status: 'Closed' } : c))
    );
    setSelectedCase({ ...selectedCase, status: 'Closed' });
    setClosureMsg('Case marked Closed.');
  }

  async function handleIssueEstimate(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCase) return;
    if (supabase) {
      const { data: hosp } = await supabase.from('hospitals').select('hospital_id').limit(1).maybeSingle();
      if (hosp) {
        const { error } = await supabase.from('treatment_estimates').insert({
          case_id: selectedCase.case_id,
          hospital_id: hosp.hospital_id,
          currency: estCurrency,
          amount: Number(estAmount) || 0,
          is_indicative: true,
          inclusions: estInclusions,
          exclusions: estExclusions,
          valid_until: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
          status: 'Shared with Patient',
        });
        if (!error) {
          setEstSaved(`Indicative estimate (${estCurrency} ${estAmount}) shared!`);
          return;
        }
      }
    }
    setEstSaved(`Indicative estimate (${estCurrency} ${estAmount}) shared (demo)`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Operations Control Centre</h1>
          <p className="text-xs text-slate-500">
            Centralized oversight across Chennai, Hyderabad, Bengaluru, Delhi &amp; Mumbai
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setOpsTab('cases')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
              opsTab === 'cases' ? 'bg-brand-600 text-white border-brand-600' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            Cases ({cases.length})
          </button>
          <button
            type="button"
            onClick={() => setOpsTab('approvals')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
              opsTab === 'approvals' ? 'bg-brand-600 text-white border-brand-600' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            Partners &amp; Agents ({applications.filter((a) => a.status === 'pending').length})
          </button>
          <button
            type="button"
            onClick={() => setOpsTab('hospitals')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
              opsTab === 'hospitals' ? 'bg-brand-600 text-white border-brand-600' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            Hospitals &amp; Doctors
          </button>
          <button
            type="button"
            onClick={() => setOpsTab('users')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
              opsTab === 'users' ? 'bg-brand-600 text-white border-brand-600' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            Users &amp; Roles
          </button>
          <button
            type="button"
            onClick={() => setOpsTab('reports')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
              opsTab === 'reports' ? 'bg-brand-600 text-white border-brand-600' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            Reports &amp; SLAs
          </button>
          <button
            type="button"
            onClick={() => setOpsTab('audit')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
              opsTab === 'audit' ? 'bg-brand-600 text-white border-brand-600' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            Audit Trail
          </button>
        </div>
      </div>

      {/* Dashboard KPIs (SRS Section 7.2) */}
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

      {opsTab === 'hospitals' ? (
        <HospitalManagementPanel />
      ) : opsTab === 'users' ? (
        <UserRoleManagementPanel />
      ) : opsTab === 'reports' ? (
        <ReportsAnalyticsPanel cases={cases} />
      ) : opsTab === 'audit' ? (
        <AuditLogPanel />
      ) : opsTab === 'approvals' ? (
        <PartnerAgentManagementPanel
          applications={applications}
          onReviewApplication={handleReviewApplication}
        />
      ) : (
      /* Case Queue Table */
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Enquiry &amp; Case Inbox (Click row for Patient 360)</h2>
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
                <tr
                  key={c.case_id}
                  onClick={() => openCase360(c)}
                  className="hover:bg-brand-50/50 cursor-pointer transition"
                >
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
      )}

      {/* Patient 360 Drawer */}
      {selectedCase && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex justify-end">
          <div className="w-full max-w-md bg-white h-full overflow-y-auto p-5 space-y-5 shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-200 pb-3">
              <div>
                <p className="text-xs font-semibold text-brand-600">{selectedCase.case_number}</p>
                <h3 className="text-base font-bold text-slate-900">
                  {selectedCase.patient_name ?? selectedCase.patients?.full_name}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedCase.treatment_category} • {selectedCase.city_preference ?? selectedCase.cities?.name}
                </p>
                {selectedCase.patients?.phone && (
                  <p className="text-xs text-slate-600 mt-0.5">Phone: {selectedCase.patients.phone}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedCase(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {selectedCase.enquiry_description && (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700">
                <p className="font-semibold text-slate-900 mb-1">Enquiry Notes</p>
                <p>{selectedCase.enquiry_description}</p>
              </div>
            )}

            {/* Journey Milestones with live status dropdown */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Journey Milestones
              </h4>
              {(selectedCase.milestones ?? []).map((m) => (
                <div key={m.milestone_id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-slate-200 text-xs">
                  <div>
                    <p className="font-medium text-slate-900">{m.title}</p>
                    <p className="text-[11px] text-slate-500">{m.category}</p>
                  </div>
                  <select
                    value={m.status}
                    onChange={(e) => updateMilestoneStatus(m.milestone_id, e.target.value)}
                    className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-[11px] font-medium"
                  >
                    {['Pending', 'In Review', 'Scheduled', 'Completed', 'Cancelled'].map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            {/* Issue Indicative Treatment Estimate */}
            <form onSubmit={handleIssueEstimate} className="space-y-2 pt-2 border-t border-slate-200">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Issue Indicative Treatment Estimate
              </h4>
              <div className="flex gap-2">
                <select
                  value={estCurrency}
                  onChange={(e) => setEstCurrency(e.target.value)}
                  className="rounded-xl border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
                >
                  <option value="INR">INR</option>
                  <option value="USD">USD</option>
                  <option value="AED">AED</option>
                </select>
                <input
                  type="number"
                  value={estAmount}
                  onChange={(e) => setEstAmount(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
                  placeholder="Amount"
                />
                <button type="submit" className="px-3 py-1.5 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700">
                  Share
                </button>
              </div>
              <input
                type="text"
                value={estInclusions}
                onChange={(e) => setEstInclusions(e.target.value)}
                placeholder="Inclusions"
                className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
              />
              <input
                type="text"
                value={estExclusions}
                onChange={(e) => setEstExclusions(e.target.value)}
                placeholder="Exclusions"
                className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
              />
              {estSaved && <p className="text-[11px] text-emerald-700 font-medium">{estSaved}</p>}
            </form>

            {/* Issue Invoice */}
            <form onSubmit={handleCreateInvoice} className="space-y-2 pt-2 border-t border-slate-200">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500 flex items-center gap-1">
                <Receipt className="w-3.5 h-3.5" />
                Issue Patient Invoice
              </h4>
              <input
                type="text"
                value={invDesc}
                onChange={(e) => setInvDesc(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
              />
              <div className="flex gap-2">
                <input
                  type="number"
                  value={invAmount}
                  onChange={(e) => setInvAmount(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
                  placeholder="Amount (INR)"
                />
                <button type="submit" className="px-3 py-1.5 rounded-xl bg-sky-500 text-white text-xs font-semibold hover:bg-sky-600">
                  Issue
                </button>
              </div>
              {invSaved && <p className="text-[11px] text-emerald-700 font-medium">{invSaved}</p>}
            </form>

            {/* Case Notes */}
            <form onSubmit={handleAddNote} className="space-y-2 pt-2 border-t border-slate-200">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Add Case Note</h4>
                <select
                  value={noteVisibility}
                  onChange={(e) => setNoteVisibility(e.target.value as 'internal' | 'patient_visible')}
                  className="text-[11px] border border-slate-300 rounded-lg px-2 py-1"
                >
                  <option value="internal">Internal Only</option>
                  <option value="patient_visible">Patient Visible</option>
                </select>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Write coordination update..."
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="px-3 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold inline-flex items-center gap-1"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
              {notesLog.map((n, i) => (
                <div key={i} className="p-2 rounded-lg bg-slate-50 text-xs text-slate-700">
                  <span className="text-[10px] font-semibold uppercase text-slate-500 mr-1.5">[{n.visibility}]</span>
                  {n.content}
                </div>
              ))}
            </form>

            {/* Case Closure Checklist (SRS Section 12.1) */}
            <div className="space-y-2 pt-2 border-t border-slate-200">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Case Closure Checklist
              </h4>
              <div className="space-y-1.5 text-xs text-slate-700">
                {[
                  { key: 'bookingsFinal' as const, label: 'All confirmed bookings have a final status' },
                  { key: 'invoicesSettled' as const, label: 'Invoices, payments & refunds settled' },
                  { key: 'dischargeComplete' as const, label: 'Discharge & return travel tasks complete' },
                  { key: 'feedbackOffered' as const, label: 'Patient offered feedback opportunity' },
                ].map(({ key, label }) => (
                  <label key={key} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={closureChecks[key]}
                      onChange={(e) => setClosureChecks({ ...closureChecks, [key]: e.target.checked })}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
              <button
                type="button"
                onClick={handleCloseCase}
                disabled={selectedCase.status === 'Closed'}
                className="w-full py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-50"
              >
                {selectedCase.status === 'Closed' ? 'Case Closed' : 'Close Case'}
              </button>
              {closureMsg && <p className="text-[11px] font-medium text-brand-700">{closureMsg}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

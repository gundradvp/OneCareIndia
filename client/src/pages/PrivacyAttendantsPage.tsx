import React, { useEffect, useState } from 'react';
import { UserPlus, ShieldCheck, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/AuthContext';

interface ConsentItem {
  consent_id: string;
  consent_type: string;
  purpose: string;
  granted: boolean;
  granted_at: string;
}

interface AttendantItem {
  id: string;
  email: string;
  relationship: string;
  permissions: { view_journey: boolean; manage_bookings: boolean; view_documents: boolean };
  status: 'active' | 'revoked';
}

export function PrivacyAttendantsPage() {
  const { session } = useAuth();
  const [consents, setConsents] = useState<ConsentItem[]>([
    {
      consent_id: 'c-1',
      consent_type: 'contact_authorization',
      purpose: 'Coordinator contact for medical travel enquiry',
      granted: true,
      granted_at: '2026-12-28',
    },
    {
      consent_id: 'c-2',
      consent_type: 'medical_record_collection',
      purpose: 'Collection and hospital sharing of uploaded medical reports',
      granted: true,
      granted_at: '2026-12-28',
    },
  ]);

  const [attendants, setAttendants] = useState<AttendantItem[]>([]);
  const [attEmail, setAttEmail] = useState('');
  const [attRelation, setAttRelation] = useState('Spouse / Family');
  const [perms, setPerms] = useState({ view_journey: true, manage_bookings: false, view_documents: false });
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase || !session?.user?.id) return;
    supabase
      .from('patients')
      .select('patient_id')
      .eq('user_id', session.user.id)
      .maybeSingle()
      .then(({ data: p }) => {
        if (!p) return;
        supabase!
          .from('consent_records')
          .select('consent_id, consent_type, purpose, granted, granted_at')
          .eq('patient_id', p.patient_id)
          .order('granted_at', { ascending: false })
          .then(({ data }) => {
            if (data && data.length > 0) setConsents(data as ConsentItem[]);
          });
      });
  }, [session]);

  async function toggleConsent(item: ConsentItem) {
    const nextGranted = !item.granted;
    if (supabase && !item.consent_id.startsWith('c-')) {
      await supabase
        .from('consent_records')
        .update({
          granted: nextGranted,
          withdrawn_at: nextGranted ? null : new Date().toISOString(),
        })
        .eq('consent_id', item.consent_id);
    }
    setConsents((prev) =>
      prev.map((c) => (c.consent_id === item.consent_id ? { ...c, granted: nextGranted } : c))
    );
  }

  function handleAddAttendant(e: React.FormEvent) {
    e.preventDefault();
    if (!attEmail.trim()) return;
    setAttendants((prev) => [
      {
        id: `att-${Date.now()}`,
        email: attEmail,
        relationship: attRelation,
        permissions: perms,
        status: 'active',
      },
      ...prev,
    ]);
    setMsg(`Authorized ${attEmail} as ${attRelation}`);
    setAttEmail('');
  }

  function revokeAttendant(id: string) {
    setAttendants((prev) => prev.map((a) => (a.id === id ? { ...a, status: 'revoked' } : a)));
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Consent Center */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-xs">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-brand-600" />
          <h1 className="text-base font-bold text-slate-900">Consent &amp; Privacy Center</h1>
        </div>
        <p className="text-xs text-slate-500">
          Control how OneCare India (Sandhya) collects and shares your information. Withdrawing consent stops future sharing immediately.
        </p>
        <div className="space-y-2.5 pt-1">
          {consents.map((c) => (
            <div key={c.consent_id} className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200">
              <div>
                <p className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                  {c.consent_type.replace(/_/g, ' ')}
                </p>
                <p className="text-xs text-slate-600 mt-0.5">{c.purpose}</p>
              </div>
              <button
                type="button"
                onClick={() => toggleConsent(c)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition shrink-0 ${
                  c.granted
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-red-50 hover:text-red-700'
                    : 'bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                }`}
              >
                {c.granted ? 'Granted (Withdraw)' : 'Withdrawn (Grant)'}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Family / Attendant Authorization */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
        <div className="flex items-center gap-2">
          <UserPlus className="w-5 h-5 text-sky-600" />
          <h2 className="text-base font-bold text-slate-900">Family &amp; Attendant Access</h2>
        </div>

        {msg && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{msg}</span>
          </div>
        )}

        <form onSubmit={handleAddAttendant} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              required
              type="email"
              value={attEmail}
              onChange={(e) => setAttEmail(e.target.value)}
              placeholder="Attendant Email *"
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={attRelation}
              onChange={(e) => setAttRelation(e.target.value)}
              placeholder="Relationship (e.g. Spouse)"
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-slate-700">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={perms.view_journey}
                onChange={(e) => setPerms({ ...perms, view_journey: e.target.checked })}
              />
              View Journey
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={perms.manage_bookings}
                onChange={(e) => setPerms({ ...perms, manage_bookings: e.target.checked })}
              />
              Manage Travel &amp; Stay
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={perms.view_documents}
                onChange={(e) => setPerms({ ...perms, view_documents: e.target.checked })}
              />
              View Medical Vault
            </label>
          </div>

          <button type="submit" className="px-4 py-2 rounded-xl bg-sky-500 text-white text-xs font-semibold hover:bg-sky-600">
            Authorize Attendant
          </button>
        </form>

        {attendants.length > 0 ? (
          <div className="space-y-2 pt-2 border-t border-slate-100">
            {attendants.map((a) => (
              <div key={a.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-200 text-xs">
                <div>
                  <p className="font-semibold text-slate-900">{a.email}</p>
                  <p className="text-slate-500">{a.relationship} • Status: {a.status}</p>
                </div>
                {a.status === 'active' && (
                  <button
                    type="button"
                    onClick={() => revokeAttendant(a.id)}
                    className="inline-flex items-center gap-1 text-red-600 font-semibold hover:underline"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Revoke
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5" />
            No attendants authorized yet.
          </p>
        )}
      </section>
    </div>
  );
}

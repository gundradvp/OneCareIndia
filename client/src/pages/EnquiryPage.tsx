import React, { useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { supabase } from '../lib/supabase';

const CITIES = ['Chennai', 'Hyderabad', 'Bengaluru', 'Delhi', 'Mumbai'];
const SPECIALITIES = [
  'Cardiac Sciences',
  'Orthopaedics & Joint Replacement',
  'Oncology',
  'Neurology & Neurosurgery',
  'Organ Transplant',
  'Fertility & IVF',
];

export function EnquiryPage() {
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    nationality: 'India',
    residenceCountry: 'India',
    preferredLanguage: 'en',
    treatmentCategory: SPECIALITIES[0],
    preferredCity: CITIES[0],
    travelPartySize: 2,
    description: '',
    contactConsent: false,
    medicalRecordConsent: false,
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdCaseNumber, setCreatedCaseNumber] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!form.contactConsent) {
      setError('Please provide authorization for OneCare India (Sandhya) to contact you.');
      return;
    }

    setSubmitting(true);
    try {
      if (supabase) {
        const { data, error: rpcErr } = await supabase.rpc('submit_public_enquiry', {
          p_full_name: form.fullName,
          p_phone: form.phone,
          p_email: form.email || null,
          p_nationality: form.nationality,
          p_residence_country: form.residenceCountry,
          p_preferred_language: form.preferredLanguage,
          p_treatment_category: form.treatmentCategory,
          p_preferred_city: form.preferredCity,
          p_travel_party_size: form.travelPartySize,
          p_description: form.description,
          p_medical_record_consent: form.medicalRecordConsent,
        });
        if (rpcErr) throw rpcErr;
        setCreatedCaseNumber((data as { case_number: string }).case_number);
      } else {
        const res = await apiFetch<{ case_number: string }>('/enquiries', {
          method: 'POST',
          body: JSON.stringify(form),
        });
        setCreatedCaseNumber(res.case_number);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit enquiry');
    } finally {
      setSubmitting(false);
    }
  }

  if (createdCaseNumber) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-3">
        <CheckCircle2 className="w-12 h-12 text-brand-600 mx-auto" />
        <h1 className="text-lg font-semibold text-slate-900">Enquiry Received</h1>
        <p className="text-xs text-slate-600">
          Your reference number is <span className="font-semibold text-slate-900">{createdCaseNumber}</span>.
          A case coordinator will review your needs and contact you shortly.
        </p>
        <button
          type="button"
          onClick={() => setCreatedCaseNumber(null)}
          className="mt-2 inline-flex items-center justify-center px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold"
        >
          Submit Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-xs">
      <div>
        <h1 className="text-base font-semibold text-slate-900">New Medical Journey Enquiry</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Share your needs—our coordinator will organize hospital options &amp; travel support.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-3">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Patient Full Name *</label>
          <input
            required
            type="text"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            placeholder="e.g. Ramesh Nair"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Mobile / WhatsApp *</label>
            <input
              required
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+971 50 123 4567"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="name@example.com"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Preferred City *</label>
            <select
              value={form.preferredCity}
              onChange={(e) => setForm({ ...form, preferredCity: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Travellers (incl. attendants)</label>
            <input
              type="number"
              min={1}
              max={20}
              value={form.travelPartySize}
              onChange={(e) => setForm({ ...form, travelPartySize: Number(e.target.value) })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Treatment Category *</label>
          <select
            value={form.treatmentCategory}
            onChange={(e) => setForm({ ...form, treatmentCategory: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            {SPECIALITIES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Symptoms / Coordination Needs *</label>
          <textarea
            required
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe your treatment needs, preferred dates, or accessibility requirements..."
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        {/* Separate Consent Checkboxes (SRS Section 4.1 & 11.1) */}
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2.5">
          <label className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.contactConsent}
              onChange={(e) => setForm({ ...form, contactConsent: e.target.checked })}
              className="mt-0.5 rounded border-slate-300 text-brand-600"
            />
            <span>
              <strong>Contact Authorization (Required):</strong> I authorize OneCare India (Sandhya) to contact me regarding this enquiry.
            </span>
          </label>
          <label className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.medicalRecordConsent}
              onChange={(e) => setForm({ ...form, medicalRecordConsent: e.target.checked })}
              className="mt-0.5 rounded border-slate-300 text-brand-600"
            />
            <span>
              <strong>Medical Document Consent (Optional):</strong> I consent to collecting and reviewing my medical reports for hospital coordination.
            </span>
          </label>
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 disabled:opacity-60 transition"
      >
        {submitting ? 'Submitting...' : 'Submit Enquiry'}
      </button>
    </form>
  );
}

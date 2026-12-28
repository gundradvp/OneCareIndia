import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, BedDouble, Users, CheckCircle2, ShieldCheck } from 'lucide-react';
import { HOSPITALS_CATALOG } from '../data/hospitalsCatalog';
import { supabase } from '../lib/supabase';
import { apiFetch } from '../lib/api';

export function HospitalDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const hospital = HOSPITALS_CATALOG.find((h) => h.slug === slug) ?? HOSPITALS_CATALOG[0];

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleEnquire(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const desc = `Hospital Enquiry: ${hospital.name} (${hospital.city}) — ${notes}`;
      if (supabase) {
        const { data, error } = await supabase.rpc('submit_public_enquiry', {
          p_full_name: name,
          p_phone: phone,
          p_email: email || null,
          p_treatment_category: hospital.specialities[0] ?? 'Cardiac Sciences',
          p_preferred_city: hospital.city,
          p_description: desc,
          p_medical_record_consent: true,
        });
        if (error) throw error;
        setSubmittedRef((data as { case_number: string }).case_number);
      } else {
        const res = await apiFetch<{ case_number: string }>('/enquiries', {
          method: 'POST',
          body: JSON.stringify({
            fullName: name,
            phone,
            email,
            treatmentCategory: hospital.specialities[0] ?? 'Cardiac Sciences',
            preferredCity: hospital.city,
            description: desc,
            contactConsent: true,
          }),
        });
        setSubmittedRef(res.case_number);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6 pb-12">
      <Link to="/hospitals" className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:underline">
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Hospitals Directory
      </Link>

      {/* Header Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-start gap-4">
          <div className="w-20 h-20 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center text-2xl font-bold text-sky-600 shrink-0">
            {hospital.shortCode}
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-slate-900">{hospital.name}</h1>
            <p className="text-sm text-slate-600 mt-0.5">{hospital.address}</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {hospital.accreditations.map((acc) => (
                <span key={acc} className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  {acc}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 text-center border-t md:border-t-0 pt-3 md:pt-0">
          <div>
            <MapPin className="w-4 h-4 text-sky-600 mx-auto" />
            <p className="text-xs font-bold text-slate-900 mt-1">{hospital.city}</p>
            <p className="text-[11px] text-slate-500">Location</p>
          </div>
          <div>
            <Users className="w-4 h-4 text-sky-600 mx-auto" />
            <p className="text-xs font-bold text-slate-900 mt-1">{hospital.doctorsCount}+</p>
            <p className="text-[11px] text-slate-500">Doctors</p>
          </div>
          <div>
            <BedDouble className="w-4 h-4 text-sky-600 mx-auto" />
            <p className="text-xs font-bold text-slate-900 mt-1">{hospital.bedsCount}</p>
            <p className="text-[11px] text-slate-500">Beds</p>
          </div>
        </div>
      </div>

      {/* Main 3-Column / Sidebar Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sticky Left Anchor Menu */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-20 bg-white rounded-xl border border-slate-200 p-4 space-y-2 text-xs font-semibold text-slate-700">
            <a href="#about" className="block py-1.5 px-2 rounded hover:bg-sky-50 hover:text-sky-600">About the hospital</a>
            <a href="#specialties" className="block py-1.5 px-2 rounded hover:bg-sky-50 hover:text-sky-600">Teams &amp; Specialties</a>
            <a href="#facilities" className="block py-1.5 px-2 rounded hover:bg-sky-50 hover:text-sky-600">Facilities</a>
          </div>
        </aside>

        {/* Center Content */}
        <div className="lg:col-span-5 space-y-6">
          <section id="about" className="bg-white rounded-xl border border-slate-200 p-5 space-y-2">
            <h2 className="text-base font-bold text-sky-600">About the Hospital</h2>
            <p className="text-sm text-slate-700 leading-relaxed">{hospital.about}</p>
            <p className="text-xs text-slate-500">Established: {hospital.sinceYear} • Category: {hospital.category}</p>
          </section>

          <section id="specialties" className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
            <h2 className="text-base font-bold text-sky-600">Teams &amp; Specialties</h2>
            <div className="flex flex-wrap gap-2">
              {hospital.specialities.map((s) => (
                <span key={s} className="px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-sky-800 text-xs font-medium">
                  {s}
                </span>
              ))}
            </div>
          </section>

          <section id="facilities" className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
            <h2 className="text-base font-bold text-sky-600">International Patient Facilities</h2>
            <ul className="space-y-2 text-sm text-slate-700">
              {hospital.facilities.map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Right Sidebar Enquiry Form */}
        <aside id="enquire" className="lg:col-span-4">
          <div className="bg-white rounded-xl border border-sky-200 shadow-md p-5 space-y-3">
            <h2 className="text-base font-bold text-sky-600">Enquire for {hospital.name}</h2>
            {submittedRef ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-center space-y-1.5">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <p className="text-xs font-bold text-slate-900">Enquiry Logged: {submittedRef}</p>
                <p className="text-[11px] text-slate-600">Our coordinator will share an indicative estimate shortly.</p>
              </div>
            ) : (
              <form onSubmit={handleEnquire} className="space-y-2.5">
                <input
                  required
                  type="text"
                  placeholder="Patient Name *"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-md border border-sky-300 px-3 py-2 text-xs"
                />
                <input
                  required
                  type="tel"
                  placeholder="Phone / WhatsApp *"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-md border border-sky-300 px-3 py-2 text-xs"
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-md border border-sky-300 px-3 py-2 text-xs"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Describe medical requirement *"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-md border border-sky-300 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 rounded-md bg-sky-500 text-white text-xs font-semibold hover:bg-sky-600 transition"
                >
                  {submitting ? 'Submitting...' : 'Request Consultation & Estimate'}
                </button>
              </form>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

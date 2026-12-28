import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Languages, Award, Video, CheckCircle2, X } from 'lucide-react';
import { DOCTORS_CATALOG, type DoctorRecord } from '../data/doctorsCatalog';
import { supabase } from '../lib/supabase';
import { apiFetch } from '../lib/api';
import { useI18n } from '../lib/i18n';

export function DoctorsDirectoryPage() {
  const { t } = useI18n();
  const [city, setCity] = useState('');
  const [speciality, setSpeciality] = useState('');
  const [bookingDoc, setBookingDoc] = useState<DoctorRecord | null>(null);
  const [patientName, setPatientName] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredDate, setPreferredDate] = useState('2027-01-10');
  const [bookedRef, setBookedRef] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return DOCTORS_CATALOG.filter((d) => {
      if (city && d.city !== city) return false;
      if (speciality && d.speciality !== speciality) return false;
      return true;
    });
  }, [city, speciality]);

  const specialities = Array.from(new Set(DOCTORS_CATALOG.map((d) => d.speciality)));

  async function handleBook(e: React.FormEvent) {
    e.preventDefault();
    if (!bookingDoc) return;
    const desc = `Consultation with ${bookingDoc.full_name} (${bookingDoc.hospital_name}) on ${preferredDate}`;
    if (supabase) {
      const { data, error } = await supabase.rpc('submit_public_enquiry', {
        p_full_name: patientName,
        p_phone: phone,
        p_treatment_category: bookingDoc.speciality,
        p_preferred_city: bookingDoc.city,
        p_description: desc,
        p_medical_record_consent: true,
      });
      if (!error && data) {
        setBookedRef((data as { case_number: string }).case_number);
        return;
      }
    }
    const res = await apiFetch<{ case_number: string }>('/enquiries', {
      method: 'POST',
      body: JSON.stringify({
        fullName: patientName,
        phone,
        treatmentCategory: bookingDoc.speciality,
        preferredCity: bookingDoc.city,
        description: desc,
        contactConsent: true,
      }),
    });
    setBookedRef(res.case_number);
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-sky-600">{t('findSpecialists')}</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Book video or in-person consultations with partner specialists across India
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="rounded-lg border border-sky-400 px-3 py-2 text-xs bg-white"
          >
            <option value="">All Cities</option>
            {['Chennai', 'Hyderabad', 'Bengaluru', 'Delhi', 'Mumbai'].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select
            value={speciality}
            onChange={(e) => setSpeciality(e.target.value)}
            className="rounded-lg border border-sky-400 px-3 py-2 text-xs bg-white"
          >
            <option value="">All Specialities</option>
            {specialities.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((doc) => (
          <div key={doc.doctor_id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4 shadow-xs hover:border-sky-400 transition">
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-14 h-14 rounded-2xl bg-sky-50 border border-sky-200 text-sky-700 font-bold flex items-center justify-center shrink-0">
                  {doc.initials}
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">{doc.full_name}</h2>
                  <p className="text-xs text-sky-600 font-medium">{doc.designation}</p>
                  <Link to={`/hospitals/${doc.hospital_slug}`} className="text-[11px] text-slate-500 hover:underline block mt-0.5">
                    {doc.hospital_name}
                  </Link>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 pt-1">
                <p className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-sky-600" />
                  {doc.city} • {doc.speciality}
                </p>
                <p className="flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-emerald-600" />
                  {doc.experience_years}+ years experience
                </p>
                <p className="flex items-center gap-1.5">
                  <Languages className="w-3.5 h-3.5 text-slate-500" />
                  {doc.languages.join(', ')}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <div>
                <p className="text-[10px] text-slate-500 uppercase">Indicative Fee</p>
                <p className="text-sm font-bold text-slate-900">INR {doc.consultation_fee_inr.toLocaleString('en-IN')}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setBookingDoc(doc);
                  setBookedRef(null);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-500 text-white text-xs font-semibold hover:bg-sky-600 transition"
              >
                <Video className="w-3.5 h-3.5" />
                {t('bookConsult')}
              </button>
            </div>
          </div>
        ))}
      </div>

      {bookingDoc && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl p-5 space-y-4 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold text-sky-600">Video / In-Person Consultation</p>
                <h3 className="text-base font-bold text-slate-900">{bookingDoc.full_name}</h3>
                <p className="text-xs text-slate-500">{bookingDoc.hospital_name}</p>
              </div>
              <button type="button" onClick={() => setBookingDoc(null)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            {bookedRef ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-center space-y-1.5">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <p className="text-xs font-bold text-slate-900">Consultation Requested: {bookedRef}</p>
                <p className="text-[11px] text-slate-600">Our coordinator will confirm the slot shortly.</p>
              </div>
            ) : (
              <form onSubmit={handleBook} className="space-y-3">
                <input
                  required
                  type="text"
                  placeholder="Patient Name *"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  required
                  type="tel"
                  placeholder="Phone / WhatsApp *"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                <button type="submit" className="w-full py-2.5 rounded-xl bg-sky-500 text-white text-xs font-semibold hover:bg-sky-600">
                  Request Consultation
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

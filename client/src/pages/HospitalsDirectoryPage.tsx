import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Search,
  ChevronRight,
  Stethoscope,
  Headphones,
  UserCheck,
  Clock,
  ShieldCheck,
  FileHeart,
  CheckCircle2,
  AlertCircle,
  Leaf,
  HeartPulse,
  Heart,
  Smile,
  Sparkles,
  Ear,
  Activity,
  ShieldPlus,
  Droplets,
  FlaskConical,
  Sprout,
  Droplet,
  Brain,
  Baby,
  Microscope,
  Bone,
  HeartHandshake,
  Wand2,
  Hand,
  Pill,
} from 'lucide-react';
import {
  HOSPITALS_CATALOG,
  SPECIALITIES_LIST,
  TESTIMONIALS,
  TREATMENTS_BY_TYPE,
  type HospitalRecord,
  type SpecialityItem,
} from '../data/hospitalsCatalog';
import { BLOG_POSTS } from '../data/blogsCatalog';
import { BlogIllustration } from '../components/BlogIllustration';
import { supabase } from '../lib/supabase';
import { apiFetch } from '../lib/api';

const SPECIALITY_ICONS: Record<SpecialityItem['iconKey'], React.ComponentType<{ className?: string }>> = {
  ayurveda: Leaf,
  cardiac_surgery: HeartPulse,
  cardiology: Heart,
  dentistry: Smile,
  dermatology: Sparkles,
  ent: Ear,
  gastro: Activity,
  gynaec_oncology: ShieldPlus,
  hematology: Droplets,
  hepatology: FlaskConical,
  internal_medicine: Stethoscope,
  naturopathy: Sprout,
  nephrology: Droplet,
  neuro_surgery: Brain,
  obgyn: Baby,
  oncology: Microscope,
  orthopaedics: Bone,
  pediatrician: HeartHandshake,
  physician: UserCheck,
  plastic_surgery: Wand2,
  rheumatology: Hand,
  urology: Pill,
};

const CITIES = ['Chennai', 'Hyderabad', 'Bengaluru', 'Delhi', 'Mumbai'];

function HospitalRowCard({ hospital }: { hospital: HospitalRecord }) {
  return (
    <div className="py-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
      {/* Left: Logo + Identity */}
      <div className="flex items-start gap-4 flex-1 min-w-0">
        <div className="w-24 h-24 md:w-32 md:h-32 shrink-0 rounded-xl border border-slate-200 bg-gradient-to-br from-sky-50 to-white flex flex-col items-center justify-center p-2 text-center shadow-xs">
          <span className="text-xl md:text-2xl font-bold text-sky-600">{hospital.shortCode}</span>
          <span className="text-[10px] text-slate-500 mt-1 line-clamp-1">{hospital.city}</span>
        </div>

        <div className="space-y-1.5 min-w-0">
          <Link
            to={`/hospitals/${hospital.slug}`}
            className="text-base md:text-lg font-bold text-slate-900 hover:text-sky-600 transition block"
          >
            {hospital.name}
          </Link>
          <p className="text-sm text-slate-600">{hospital.category}</p>
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {hospital.accreditations.map((acc) => (
              <span
                key={acc}
                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border border-emerald-300 bg-emerald-50 text-emerald-800"
              >
                {acc}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Middle: Location + Established Year */}
      <div className="flex md:flex-col items-center md:items-start gap-4 md:gap-1 md:w-44 text-sm text-slate-700">
        <div className="inline-flex items-center gap-1.5 font-medium">
          <MapPin className="w-4 h-4 text-sky-600 shrink-0" />
          <span>{hospital.city}</span>
        </div>
        <p className="text-xs text-slate-500 md:pl-5">Since {hospital.sinceYear}</p>
      </div>

      {/* Right: View More + Enquire Now */}
      <div className="flex sm:flex-row md:flex-col gap-2 md:w-48 shrink-0">
        <Link
          to={`/hospitals/${hospital.slug}`}
          className="flex-1 text-center py-2 px-4 rounded-md border border-sky-500 bg-white text-slate-800 text-xs font-semibold hover:bg-sky-50 transition"
        >
          View More
        </Link>
        <Link
          to={`/hospitals/${hospital.slug}#enquire`}
          className="flex-1 text-center py-2 px-4 rounded-md bg-sky-500 text-white text-xs font-semibold shadow-sm hover:bg-sky-600 transition"
        >
          Enquire Now
        </Link>
      </div>
    </div>
  );
}

export function HospitalsDirectoryPage() {
  const [hospitalType, setHospitalType] = useState<string>('');
  const [treatment, setTreatment] = useState<string>('');
  const [cityFilter, setCityFilter] = useState<string>('');
  const [appliedFilter, setAppliedFilter] = useState<{ type: string; city: string; spec: string }>({
    type: '',
    city: '',
    spec: '',
  });
  const [showAllSpecialities, setShowAllSpecialities] = useState(false);

  // Tele-Consultation Form state
  const [consultForm, setConsultForm] = useState({
    patientName: '',
    email: '',
    city: '',
    country: 'India',
    phoneCode: '+91',
    phone: '',
    problem: '',
    dob: '',
    interpreter: 'No',
    preferredDate: '',
    timeSlot: '10:00 - 10:30 AM',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const availableTreatments = hospitalType ? TREATMENTS_BY_TYPE[hospitalType] ?? [] : [];

  const filteredHospitals = useMemo(() => {
    return HOSPITALS_CATALOG.filter((h) => {
      if (appliedFilter.type && h.hospitalType !== appliedFilter.type) return false;
      if (appliedFilter.city && h.city !== appliedFilter.city) return false;
      if (appliedFilter.spec && !h.specialities.includes(appliedFilter.spec)) return false;
      return true;
    });
  }, [appliedFilter]);

  const hasActiveFilter = Boolean(appliedFilter.type || appliedFilter.city || appliedFilter.spec);
  const topRated = filteredHospitals.filter((h) => h.section === 'top_rated');
  const metros = filteredHospitals.filter((h) => h.section === 'metro');
  const destinations = filteredHospitals.filter((h) => h.section === 'destination');

  const visibleSpecialities = showAllSpecialities ? SPECIALITIES_LIST : SPECIALITIES_LIST.slice(0, 5);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setAppliedFilter({ type: hospitalType, city: cityFilter, spec: '' });
  }

  async function handleTeleConsultSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const fullPhone = `${consultForm.phoneCode} ${consultForm.phone}`.trim();
      const desc = `${consultForm.problem} | DOB: ${consultForm.dob || 'N/A'} | Interpreter: ${consultForm.interpreter} | Preferred: ${consultForm.preferredDate} ${consultForm.timeSlot}`;
      if (supabase) {
        const { data, error } = await supabase.rpc('submit_public_enquiry', {
          p_full_name: consultForm.patientName,
          p_phone: fullPhone,
          p_email: consultForm.email || null,
          p_nationality: consultForm.country,
          p_residence_country: consultForm.country,
          p_preferred_language: 'en',
          p_treatment_category: treatment || 'Cardiac Sciences',
          p_preferred_city: consultForm.city || 'Chennai',
          p_travel_party_size: 1,
          p_description: desc,
          p_medical_record_consent: true,
        });
        if (error) throw error;
        setSubmittedRef((data as { case_number: string }).case_number);
      } else {
        const res = await apiFetch<{ case_number: string }>('/enquiries', {
          method: 'POST',
          body: JSON.stringify({
            fullName: consultForm.patientName,
            phone: fullPhone,
            email: consultForm.email,
            nationality: consultForm.country,
            residenceCountry: consultForm.country,
            treatmentCategory: treatment || 'Cardiac Sciences',
            preferredCity: consultForm.city || 'Chennai',
            description: desc,
            contactConsent: true,
          }),
        });
        setSubmittedRef(res.case_number);
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to submit tele-consultation request');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-12 pb-12">
      {/* 1. Hero 4-Column Floating Search Filter Card */}
      <section className="bg-white rounded-xl shadow-md border border-slate-100 p-4">
        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <select
            value={hospitalType}
            onChange={(e) => {
              setHospitalType(e.target.value);
              setTreatment('');
            }}
            className="h-11 rounded-md border border-sky-400 px-3 text-sm bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-400"
          >
            <option value="">Hospital Type</option>
            <option value="Allopathy">Allopathy</option>
            <option value="Ayurveda">Ayurveda</option>
            <option value="Wellness">Wellness</option>
            <option value="Dental">Dental</option>
          </select>

          <select
            value={treatment}
            onChange={(e) => setTreatment(e.target.value)}
            className="h-11 rounded-md border border-sky-400 px-3 text-sm bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-400"
          >
            <option value="">{hospitalType ? 'Select Treatment' : 'Select Hospital Type first'}</option>
            {availableTreatments.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="h-11 rounded-md border border-sky-400 px-3 text-sm bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-400"
          >
            <option value="">City (All 5 Hubs)</option>
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="h-11 rounded-md bg-sky-500 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 hover:bg-sky-600 transition shadow-sm"
          >
            <Search className="w-4 h-4" />
            Search
          </button>
        </form>
      </section>

      {/* 2. Hero Banner */}
      <section className="rounded-2xl overflow-hidden bg-gradient-to-r from-sky-700 via-sky-600 to-teal-600 text-white p-6 md:p-10 shadow-md flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-sky-100">
            OneCare India (Sandhya) Partner Network
          </p>
          <h1 className="text-2xl md:text-3xl font-extrabold leading-tight">
            WHERE HEALING MEETS HOSPITALITY
          </h1>
          <p className="text-sm text-sky-100">
            Top Accredited Hospitals. Transparent Estimates. Named Case Coordinators across Chennai, Hyderabad, Bengaluru, Delhi &amp; Mumbai.
          </p>
        </div>
        <a
          href="#tele-consultation"
          className="shrink-0 px-6 py-3 rounded-full bg-slate-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-slate-800 transition shadow"
        >
          Consult Now
        </a>
      </section>

      {/* 3. Speciality Icon Grid (22 Specialities with custom vector icons) */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-center text-sky-500">Speciality</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {visibleSpecialities.map((spec) => {
            const active = appliedFilter.spec === spec.name;
            const SpecIcon = SPECIALITY_ICONS[spec.iconKey];
            return (
              <button
                key={spec.name}
                type="button"
                onClick={() =>
                  setAppliedFilter((prev) => ({
                    ...prev,
                    spec: prev.spec === spec.name ? '' : spec.name,
                  }))
                }
                className="group flex flex-col items-center text-center focus:outline-none"
              >
                <div
                  className={`w-28 h-28 md:w-32 md:h-32 rounded-2xl border flex flex-col items-center justify-center p-3 transition shadow-xs ${
                    active
                      ? 'border-sky-600 bg-sky-50 ring-2 ring-sky-400'
                      : 'border-sky-400 bg-white group-hover:bg-sky-50 group-hover:-translate-y-0.5'
                  }`}
                >
                  <div className={`w-14 h-14 rounded-2xl ring-1 flex items-center justify-center ${spec.badgeClass} ${spec.ringClass}`}>
                    <SpecIcon className="w-7 h-7 stroke-[1.75]" />
                  </div>
                </div>
                <span className="mt-2.5 text-xs md:text-sm font-medium text-slate-800 leading-snug max-w-[140px]">
                  {spec.name}
                </span>
              </button>
            );
          })}
        </div>

        <div className="text-center">
          <button
            type="button"
            onClick={() => setShowAllSpecialities((v) => !v)}
            className="px-6 py-2 rounded-md border border-sky-500 bg-white text-slate-800 text-xs font-semibold hover:bg-sky-50 transition"
          >
            {showAllSpecialities ? 'Show Less' : `View All ${SPECIALITIES_LIST.length} Specialities`}
          </button>
        </div>
      </section>

      {/* 4. Curated Hospital Directory Sections */}
      {hasActiveFilter ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <h2 className="text-xl font-bold text-sky-500">
              Filtered Hospitals ({filteredHospitals.length})
            </h2>
            <button
              type="button"
              onClick={() => {
                setHospitalType('');
                setTreatment('');
                setCityFilter('');
                setAppliedFilter({ type: '', city: '', spec: '' });
              }}
              className="text-xs font-semibold text-sky-600 hover:underline"
            >
              Reset Filters
            </button>
          </div>
          {filteredHospitals.map((h) => (
            <HospitalRowCard key={h.hospital_id} hospital={h} />
          ))}
        </section>
      ) : (
        <>
          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex-1" />
              <h2 className="text-xl md:text-2xl font-bold text-sky-500 text-center">
                Top Rated Hospitals In India
              </h2>
              <div className="flex-1 text-right">
                <Link to="/services" className="text-xs font-semibold text-sky-600 hover:underline inline-flex items-center">
                  View More <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
            <div>
              {topRated.map((h) => (
                <HospitalRowCard key={h.hospital_id} hospital={h} />
              ))}
            </div>
          </section>

          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex-1" />
              <h2 className="text-xl md:text-2xl font-bold text-sky-500 text-center">
                Popular Hospitals In Metros
              </h2>
              <div className="flex-1 text-right">
                <Link to="/services" className="text-xs font-semibold text-sky-600 hover:underline inline-flex items-center">
                  View More <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
            <div>
              {metros.map((h) => (
                <HospitalRowCard key={h.hospital_id} hospital={h} />
              ))}
            </div>
          </section>

          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex-1" />
              <h2 className="text-xl md:text-2xl font-bold text-sky-500 text-center">
                Hospitals In Top Travel Destinations
              </h2>
              <div className="flex-1 text-right">
                <Link to="/services" className="text-xs font-semibold text-sky-600 hover:underline inline-flex items-center">
                  View More <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
            <div>
              {destinations.map((h) => (
                <HospitalRowCard key={h.hospital_id} hospital={h} />
              ))}
            </div>
          </section>
        </>
      )}

      {/* 5. Patient Testimonials */}
      <section className="space-y-10 pt-4">
        <h2 className="text-2xl font-bold text-center text-sky-500">Patient Testimonials</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          {TESTIMONIALS.map((t) => (
            <div key={t.id} className="bg-white rounded-lg shadow-md border border-slate-100 p-6 pt-10 relative text-center">
              <div className="w-16 h-16 rounded-full bg-sky-600 text-white font-bold text-lg flex items-center justify-center border-4 border-white shadow absolute -top-8 left-1/2 -translate-x-1/2">
                {t.initials}
              </div>
              <p className="text-xs md:text-sm text-slate-600 leading-relaxed">“{t.quote}”</p>
              <p className="text-xs font-bold text-slate-900 mt-4">{t.attribution}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Why Choose Us? (6-Point Grid) */}
      <section className="space-y-6 pt-4">
        <h2 className="text-2xl font-bold text-center text-sky-500">Why Choose Us?</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          {[
            { icon: Stethoscope, label: 'Curated Doctor-Hospital-Destination' },
            { icon: Headphones, label: '24x7x365 Patient Care Support' },
            { icon: Clock, label: 'Prompt Coordinator Follow-up' },
            { icon: UserCheck, label: 'Personal Case Coordinator' },
            { icon: ShieldCheck, label: 'End-to-End Travel & Stay' },
            { icon: FileHeart, label: 'Consent-Protected Medical Vault' },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex flex-col items-center text-center space-y-2.5">
              <div className="w-16 h-16 rounded-full border-2 border-lime-500 bg-white flex items-center justify-center text-lime-600 shadow-xs">
                <Icon className="w-7 h-7" />
              </div>
              <p className="text-xs md:text-sm font-medium text-slate-700 max-w-[180px]">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Blogs Section */}
      <section className="space-y-6 pt-4">
        <h2 className="text-2xl font-bold text-center text-sky-500">Blogs</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {BLOG_POSTS.slice(0, 3).map((post) => (
            <div
              key={post.slug}
              className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between text-center"
            >
              <div>
                <BlogIllustration theme={post.theme} category={post.category} />
                <div className="p-4">
                  <h3 className="text-sm font-bold text-slate-900 line-clamp-2 leading-snug">
                    {post.title}
                  </h3>
                </div>
              </div>
              <div className="pb-4">
                <Link
                  to={`/blogs/${post.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:underline"
                >
                  Read More <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
        <div className="text-center">
          <Link
            to="/blogs"
            className="inline-flex items-center gap-1 px-6 py-2.5 rounded-md bg-white border border-slate-200 shadow-sm text-xs font-semibold text-slate-800 hover:bg-sky-50 transition"
          >
            View more <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* 8. Free Tele-Consultation Lead Form */}
      <section id="tele-consultation" className="max-w-2xl mx-auto bg-white rounded-xl shadow-lg border border-slate-100 p-6 md:p-8 space-y-5">
        <div className="text-center space-y-1">
          <h2 className="text-xl md:text-2xl font-bold text-sky-500">Need Help? We will assist you!</h2>
          <p className="text-xs md:text-sm text-slate-600">Book your free tele consultation now!</p>
        </div>

        {submittedRef ? (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-6 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <p className="text-sm font-bold text-slate-900">Consultation Request Received</p>
            <p className="text-xs text-slate-600">
              Case Reference: <span className="font-semibold text-slate-900">{submittedRef}</span>
            </p>
          </div>
        ) : (
          <form onSubmit={handleTeleConsultSubmit} className="space-y-3">
            {formError && (
              <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <input
              required
              type="text"
              placeholder="Patient Name *"
              value={consultForm.patientName}
              onChange={(e) => setConsultForm({ ...consultForm, patientName: e.target.value })}
              className="w-full rounded-md border border-sky-400 px-3 py-2 text-sm"
            />
            <input
              type="email"
              placeholder="Email ID"
              value={consultForm.email}
              onChange={(e) => setConsultForm({ ...consultForm, email: e.target.value })}
              className="w-full rounded-md border border-sky-400 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Preferred Indian City (e.g. Chennai)"
                value={consultForm.city}
                onChange={(e) => setConsultForm({ ...consultForm, city: e.target.value })}
                className="w-full rounded-md border border-sky-400 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Country *"
                value={consultForm.country}
                onChange={(e) => setConsultForm({ ...consultForm, country: e.target.value })}
                className="w-full rounded-md border border-sky-400 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                value={consultForm.phoneCode}
                onChange={(e) => setConsultForm({ ...consultForm, phoneCode: e.target.value })}
                className="rounded-md border border-sky-400 px-3 py-2 text-sm"
              />
              <input
                required
                type="tel"
                placeholder="Mobile Number *"
                value={consultForm.phone}
                onChange={(e) => setConsultForm({ ...consultForm, phone: e.target.value })}
                className="col-span-2 rounded-md border border-sky-400 px-3 py-2 text-sm"
              />
            </div>

            <textarea
              required
              rows={3}
              placeholder="Describe your medical problem in short *"
              value={consultForm.problem}
              onChange={(e) => setConsultForm({ ...consultForm, problem: e.target.value })}
              className="w-full rounded-md border border-sky-400 px-3 py-2 text-sm"
            />

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700 pt-1">
              <span>Do you need an interpreter during consultation?</span>
              <div className="flex items-center gap-4">
                {['Yes', 'No'].map((opt) => (
                  <label key={opt} className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="interpreter"
                      checked={consultForm.interpreter === opt}
                      onChange={() => setConsultForm({ ...consultForm, interpreter: opt })}
                    />
                    {opt}
                  </label>
                ))}
              </div>
            </div>

            <div className="text-center pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="px-10 py-2.5 rounded-md bg-sky-500 text-white text-sm font-semibold hover:bg-sky-600 disabled:opacity-60 transition shadow"
              >
                {submitting ? 'Submitting...' : 'Submit'}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}

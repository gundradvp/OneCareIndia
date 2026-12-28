import React, { useEffect, useState } from 'react';
import {
  Building2,
  Plus,
  MapPin,
  Phone,
  Mail,
  Globe,
  Stethoscope,
  Users,
  BedDouble,
  X,
  CheckCircle2,
  ExternalLink,
  Upload,
  Trash2,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { HOSPITALS_CATALOG, SPECIALITIES_LIST } from '../data/hospitalsCatalog';

export interface ManagedHospital {
  hospital_id: string;
  slug: string;
  name: string;
  city_name: string;
  hospital_type: string;
  category: string;
  since_year: number;
  logo_url: string;
  address: string;
  contact_phone: string;
  contact_email: string;
  website_url: string;
  maps_url: string;
  latitude: string;
  longitude: string;
  accreditations: string[];
  specialities: string[];
  facilities: string[];
  doctors_count: number;
  beds_count: number;
  section: string;
  verification_status: 'verified' | 'pending' | 'suspended';
  about: string;
}

export interface ManagedDoctor {
  doctor_id: string;
  hospital_id: string;
  full_name: string;
  designation: string;
  speciality_name: string;
  registration_number: string;
  experience_years: number;
  languages: string[];
  consultation_fee_inr: number;
  profile_status: 'active' | 'inactive';
}

const PRESET_FACILITIES = [
  'International Patient Lounge',
  '24x7 Cardiac & Trauma ICU',
  'Airport Transfer Desk',
  'Language Interpreters',
  'Visa Invitation Desk',
  'Air Ambulance Coordination',
  'Wheelchair Accessible Suites',
  '24x7 Pharmacy & Lab',
];

const ACCREDITATION_OPTIONS = ['JCI', 'NABH', 'NABL', 'ISO'];
const CITIES = ['Chennai', 'Hyderabad', 'Bengaluru', 'Delhi', 'Mumbai'];

const EMPTY_FORM: Omit<ManagedHospital, 'hospital_id'> = {
  slug: '',
  name: '',
  city_name: 'Chennai',
  hospital_type: 'Allopathy',
  category: 'Superspeciality',
  since_year: 2010,
  logo_url: '',
  address: '',
  contact_phone: '',
  contact_email: '',
  website_url: '',
  maps_url: '',
  latitude: '',
  longitude: '',
  accreditations: ['NABH'],
  specialities: ['Cardiology', 'Orthopaedics'],
  facilities: ['International Patient Lounge', 'Visa Invitation Desk'],
  doctors_count: 50,
  beds_count: 250,
  section: 'top_rated',
  verification_status: 'verified',
  about: '',
};

export function HospitalManagementPanel() {
  const [hospitals, setHospitals] = useState<ManagedHospital[]>([]);
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Omit<ManagedHospital, 'hospital_id'>>(EMPTY_FORM);
  const [customFacility, setCustomFacility] = useState('');
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  // Doctor Roster Modal
  const [doctorModalHospital, setDoctorModalHospital] = useState<ManagedHospital | null>(null);
  const [doctors, setDoctors] = useState<ManagedDoctor[]>([]);
  const [newDoc, setNewDoc] = useState({
    full_name: '',
    designation: 'Senior Consultant',
    speciality_name: 'Cardiology',
    registration_number: '',
    experience_years: 12,
    languages: 'English, Hindi',
    consultation_fee_inr: 2000,
  });

  useEffect(() => {
    async function load() {
      if (supabase) {
        const { data } = await supabase
          .from('hospitals')
          .select('*, cities(name)')
          .order('created_at', { ascending: false });
        if (data && data.length > 0) {
          setHospitals(
            data.map((row: Record<string, unknown>) => ({
              hospital_id: String(row.hospital_id),
              slug: String(row.slug ?? row.hospital_id),
              name: String(row.name ?? ''),
              city_name: ((row.cities as { name?: string } | null)?.name ?? 'Chennai'),
              hospital_type: String(row.hospital_type ?? 'Allopathy'),
              category: String(row.category ?? 'Superspeciality'),
              since_year: Number(row.since_year ?? 2000),
              logo_url: String(row.logo_url ?? ''),
              address: String(row.address ?? ''),
              contact_phone: String(row.contact_phone ?? ''),
              contact_email: String(row.contact_email ?? ''),
              website_url: String(row.website_url ?? ''),
              maps_url: String(row.maps_url ?? ''),
              latitude: row.latitude != null ? String(row.latitude) : '',
              longitude: row.longitude != null ? String(row.longitude) : '',
              accreditations: (row.accreditations as string[]) ?? [],
              specialities: (row.specialities as string[]) ?? [],
              facilities: (row.facilities as string[]) ?? [],
              doctors_count: Number(row.doctors_count ?? 0),
              beds_count: Number(row.beds_count ?? 0),
              section: String(row.section ?? 'top_rated'),
              verification_status: (row.verification_status as ManagedHospital['verification_status']) ?? 'verified',
              about: String(row.about ?? ''),
            }))
          );
          return;
        }
      }
      setHospitals(
        HOSPITALS_CATALOG.map((h) => ({
          hospital_id: h.hospital_id,
          slug: h.slug,
          name: h.name,
          city_name: h.city,
          hospital_type: h.hospitalType,
          category: h.category,
          since_year: h.sinceYear,
          logo_url: '',
          address: h.address,
          contact_phone: '+91-44-28293333',
          contact_email: 'intl@hospital.example',
          website_url: 'https://onecareindia.in',
          maps_url: `https://maps.google.com/?q=${encodeURIComponent(h.name + ' ' + h.city)}`,
          latitude: '',
          longitude: '',
          accreditations: h.accreditations,
          specialities: h.specialities,
          facilities: h.facilities,
          doctors_count: h.doctorsCount,
          beds_count: h.bedsCount,
          section: h.section,
          verification_status: 'verified',
          about: h.about,
        }))
      );
    }
    load();
  }, []);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setSaveMsg(null);
    setShowForm(true);
  }

  function openEdit(h: ManagedHospital) {
    setEditingId(h.hospital_id);
    const { hospital_id: _id, ...rest } = h;
    setForm(rest);
    setSaveMsg(null);
    setShowForm(true);
  }

  function toggleArrayItem(field: 'accreditations' | 'specialities' | 'facilities', value: string) {
    setForm((prev) => {
      const exists = prev[field].includes(value);
      return {
        ...prev,
        [field]: exists ? prev[field].filter((v) => v !== value) : [...prev[field], value],
      };
    });
  }

  function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, logo_url: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSaveHospital(e: React.FormEvent) {
    e.preventDefault();
    const generatedSlug =
      form.slug.trim() ||
      `${form.name}-${form.city_name}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    if (supabase) {
      const { data: cityRow } = await supabase
        .from('cities')
        .select('city_id')
        .ilike('name', form.city_name)
        .maybeSingle();

      const payload = {
        name: form.name,
        slug: generatedSlug,
        city_id: cityRow?.city_id,
        hospital_type: form.hospital_type,
        category: form.category,
        since_year: Number(form.since_year) || 2000,
        logo_url: form.logo_url || null,
        address: form.address,
        contact_phone: form.contact_phone || null,
        contact_email: form.contact_email || null,
        website_url: form.website_url || null,
        maps_url: form.maps_url || null,
        latitude: form.latitude ? Number(form.latitude) : null,
        longitude: form.longitude ? Number(form.longitude) : null,
        accreditations: form.accreditations,
        specialities: form.specialities,
        facilities: form.facilities,
        doctors_count: Number(form.doctors_count) || 0,
        beds_count: Number(form.beds_count) || 0,
        section: form.section,
        verification_status: form.verification_status,
        about: form.about || null,
      };

      if (editingId && editingId.length > 10) {
        const { data, error } = await supabase
          .from('hospitals')
          .update(payload)
          .eq('hospital_id', editingId)
          .select('hospital_id')
          .single();
        if (!error && data) {
          setHospitals((prev) =>
            prev.map((h) => (h.hospital_id === editingId ? { ...form, slug: generatedSlug, hospital_id: editingId } : h))
          );
          setSaveMsg('Hospital updated in Supabase!');
          setShowForm(false);
          return;
        }
      } else {
        const { data, error } = await supabase
          .from('hospitals')
          .insert(payload)
          .select('hospital_id')
          .single();
        if (!error && data) {
          setHospitals((prev) => [{ ...form, slug: generatedSlug, hospital_id: data.hospital_id }, ...prev]);
          setSaveMsg('Hospital onboarded to Supabase!');
          setShowForm(false);
          return;
        }
      }
    }

    // Local / Demo fallback update
    if (editingId) {
      setHospitals((prev) =>
        prev.map((h) => (h.hospital_id === editingId ? { ...form, slug: generatedSlug, hospital_id: editingId } : h))
      );
    } else {
      setHospitals((prev) => [{ ...form, slug: generatedSlug, hospital_id: `h-${Date.now()}` }, ...prev]);
    }
    setSaveMsg('Hospital saved!');
    setShowForm(false);
  }

  async function openDoctorsModal(h: ManagedHospital) {
    setDoctorModalHospital(h);
    if (supabase && h.hospital_id.length > 10) {
      const { data } = await supabase
        .from('doctors')
        .select('*')
        .eq('hospital_id', h.hospital_id);
      if (data) {
        setDoctors(data as ManagedDoctor[]);
        return;
      }
    }
    setDoctors([]);
  }

  async function handleAddDoctor(e: React.FormEvent) {
    e.preventDefault();
    if (!doctorModalHospital) return;
    const langs = newDoc.languages.split(',').map((s) => s.trim()).filter(Boolean);
    if (supabase && doctorModalHospital.hospital_id.length > 10) {
      const { data, error } = await supabase
        .from('doctors')
        .insert({
          hospital_id: doctorModalHospital.hospital_id,
          full_name: newDoc.full_name,
          designation: newDoc.designation,
          speciality_name: newDoc.speciality_name,
          registration_number: newDoc.registration_number || null,
          experience_years: Number(newDoc.experience_years) || 10,
          languages: langs.length ? langs : ['English'],
          consultation_fee_inr: Number(newDoc.consultation_fee_inr) || 2000,
          profile_status: 'active',
        })
        .select('*')
        .single();
      if (!error && data) {
        setDoctors((prev) => [data as ManagedDoctor, ...prev]);
        setNewDoc({ ...newDoc, full_name: '', registration_number: '' });
        return;
      }
    }
    setDoctors((prev) => [
      {
        doctor_id: `doc-${Date.now()}`,
        hospital_id: doctorModalHospital.hospital_id,
        full_name: newDoc.full_name,
        designation: newDoc.designation,
        speciality_name: newDoc.speciality_name,
        registration_number: newDoc.registration_number,
        experience_years: Number(newDoc.experience_years) || 10,
        languages: langs,
        consultation_fee_inr: Number(newDoc.consultation_fee_inr) || 2000,
        profile_status: 'active',
      },
      ...prev,
    ]);
    setNewDoc({ ...newDoc, full_name: '', registration_number: '' });
  }

  async function handleDeleteDoctor(doctorId: string) {
    if (supabase && doctorId.length > 10) {
      await supabase.from('doctors').delete().eq('doctor_id', doctorId);
    }
    setDoctors((prev) => prev.filter((d) => d.doctor_id !== doctorId));
  }

  const filtered = hospitals.filter((h) => {
    if (cityFilter && h.city_name !== cityFilter) return false;
    if (search.trim() && !h.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Top Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-sky-600" />
            Hospital Onboarding &amp; Network Management
          </h2>
          <p className="text-xs text-slate-500">
            Manage logos, cities, Google Maps coordinates, specialities, facilities, and doctor rosters.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search hospitals..."
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
          >
            <option value="">All Cities</option>
            {CITIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 transition"
          >
            <Plus className="w-4 h-4" />
            Onboard Hospital
          </button>
        </div>
      </div>

      {saveMsg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{saveMsg}</span>
        </div>
      )}

      {/* Hospitals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((h) => (
          <div key={h.hospital_id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                {h.logo_url ? (
                  <img
                    src={h.logo_url}
                    alt={h.name}
                    className="w-14 h-14 rounded-xl object-contain border border-slate-200 bg-white shrink-0"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-sky-50 border border-sky-200 text-sky-700 font-bold flex items-center justify-center shrink-0">
                    {h.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 truncate">{h.name}</h3>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                    {h.city_name} • {h.category} ({h.hospital_type})
                  </p>
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {h.accreditations.map((a) => (
                      <span key={a} className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                  h.verification_status === 'verified'
                    ? 'bg-emerald-50 text-emerald-700'
                    : h.verification_status === 'pending'
                    ? 'bg-amber-50 text-amber-800'
                    : 'bg-red-50 text-red-700'
                }`}
              >
                {h.verification_status}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-600 bg-slate-50 rounded-xl p-2.5">
              <span className="flex items-center gap-1">
                <BedDouble className="w-3.5 h-3.5 text-sky-600" />
                {h.beds_count} Beds
              </span>
              <span className="flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-sky-600" />
                {h.doctors_count} Doctors
              </span>
              <span className="flex items-center gap-1">
                <Stethoscope className="w-3.5 h-3.5 text-sky-600" />
                {h.specialities.length} Specs
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100 text-xs">
              <div className="flex items-center gap-3 text-slate-500">
                {h.maps_url && (
                  <a
                    href={h.maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sky-600 hover:underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Map
                  </a>
                )}
                {h.contact_phone && (
                  <span className="inline-flex items-center gap-1">
                    <Phone className="w-3 h-3" />
                    {h.contact_phone}
                  </span>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => openDoctorsModal(h)}
                  className="px-3 py-1.5 rounded-lg border border-sky-400 text-sky-700 font-semibold hover:bg-sky-50"
                >
                  Doctors
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(h)}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800"
                >
                  Edit Details
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Detailed Hospital Onboarding / Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-3 sm:p-6">
          <div className="w-full max-w-4xl max-h-[92vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {editingId ? 'Edit Hospital Profile' : 'Onboard New Hospital'}
              </h3>
              <button type="button" onClick={() => setShowForm(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveHospital} className="overflow-y-auto p-6 space-y-6 text-xs">
              {/* Section 1: Identity */}
              <div className="space-y-3">
                <h4 className="font-bold text-sky-700 uppercase tracking-wider">1. Identity &amp; Classification</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Hospital Name *</label>
                    <input
                      required
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">URL Slug (auto if blank)</label>
                    <input
                      type="text"
                      value={form.slug}
                      onChange={(e) => setForm({ ...form, slug: e.target.value })}
                      placeholder="apollo-hospitals-chennai"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Hospital Type</label>
                    <select
                      value={form.hospital_type}
                      onChange={(e) => setForm({ ...form, hospital_type: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white"
                    >
                      {['Allopathy', 'Ayurveda', 'Wellness', 'Dental'].map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Category</label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white"
                    >
                      {['Superspeciality', 'Multispeciality', 'Specialty'].map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Established Year</label>
                    <input
                      type="number"
                      value={form.since_year}
                      onChange={(e) => setForm({ ...form, since_year: Number(e.target.value) })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Verification Status</label>
                    <select
                      value={form.verification_status}
                      onChange={(e) =>
                        setForm({ ...form, verification_status: e.target.value as ManagedHospital['verification_status'] })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white"
                    >
                      <option value="verified">Verified (Live)</option>
                      <option value="pending">Pending Review</option>
                      <option value="suspended">Suspended</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 2: Logo & Branding */}
              <div className="space-y-3 border-t border-slate-100 pt-4">
                <h4 className="font-bold text-sky-700 uppercase tracking-wider">2. Hospital Logo</h4>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  {form.logo_url ? (
                    <img src={form.logo_url} alt="Preview" className="w-16 h-16 rounded-xl object-contain border border-slate-200" />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                      Logo
                    </div>
                  )}
                  <div className="flex-1 w-full space-y-2">
                    <input
                      type="text"
                      value={form.logo_url}
                      onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
                      placeholder="Paste Logo Image URL (https://...) or upload below"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    />
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-semibold cursor-pointer hover:bg-slate-200">
                      <Upload className="w-3.5 h-3.5" />
                      Upload Logo File
                      <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                    </label>
                  </div>
                </div>
              </div>

              {/* Section 3: City, Address & Maps */}
              <div className="space-y-3 border-t border-slate-100 pt-4">
                <h4 className="font-bold text-sky-700 uppercase tracking-wider">3. City, Address &amp; Maps</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">City *</label>
                    <select
                      value={form.city_name}
                      onChange={(e) => setForm({ ...form, city_name: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white"
                    >
                      {CITIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Google Maps URL</label>
                    <input
                      type="url"
                      value={form.maps_url}
                      onChange={(e) => setForm({ ...form, maps_url: e.target.value })}
                      placeholder="https://maps.google.com/?q=..."
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-medium text-slate-700 mb-1">Full Street Address *</label>
                    <input
                      required
                      type="text"
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Latitude</label>
                    <input
                      type="text"
                      value={form.latitude}
                      onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                      placeholder="13.0632"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Longitude</label>
                    <input
                      type="text"
                      value={form.longitude}
                      onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                      placeholder="80.2518"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>
                </div>
              </div>

              {/* Section 4: Contact & Capacity */}
              <div className="space-y-3 border-t border-slate-100 pt-4">
                <h4 className="font-bold text-sky-700 uppercase tracking-wider">4. Contact Details &amp; Capacity</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1 flex items-center gap-1">
                      <Phone className="w-3 h-3" /> Phone
                    </label>
                    <input
                      type="tel"
                      value={form.contact_phone}
                      onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1 flex items-center gap-1">
                      <Mail className="w-3 h-3" /> International Desk Email
                    </label>
                    <input
                      type="email"
                      value={form.contact_email}
                      onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1 flex items-center gap-1">
                      <Globe className="w-3 h-3" /> Website
                    </label>
                    <input
                      type="url"
                      value={form.website_url}
                      onChange={(e) => setForm({ ...form, website_url: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Beds Count</label>
                    <input
                      type="number"
                      value={form.beds_count}
                      onChange={(e) => setForm({ ...form, beds_count: Number(e.target.value) })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Doctors Count</label>
                    <input
                      type="number"
                      value={form.doctors_count}
                      onChange={(e) => setForm({ ...form, doctors_count: Number(e.target.value) })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Accreditations</label>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {ACCREDITATION_OPTIONS.map((acc) => {
                        const active = form.accreditations.includes(acc);
                        return (
                          <button
                            key={acc}
                            type="button"
                            onClick={() => toggleArrayItem('accreditations', acc)}
                            className={`px-2.5 py-1 rounded-full font-bold border ${
                              active ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-600 border-slate-300'
                            }`}
                          >
                            {acc}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 5: Specialities & Facilities */}
              <div className="space-y-3 border-t border-slate-100 pt-4">
                <h4 className="font-bold text-sky-700 uppercase tracking-wider">5. Specialities ({form.specialities.length} selected)</h4>
                <div className="flex flex-wrap gap-1.5">
                  {SPECIALITIES_LIST.map((s) => {
                    const active = form.specialities.includes(s.name);
                    return (
                      <button
                        key={s.name}
                        type="button"
                        onClick={() => toggleArrayItem('specialities', s.name)}
                        className={`px-2.5 py-1 rounded-full border transition ${
                          active ? 'bg-sky-600 text-white border-sky-600 font-semibold' : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        {s.name}
                      </button>
                    );
                  })}
                </div>

                <h4 className="font-bold text-sky-700 uppercase tracking-wider pt-2">6. Facilities ({form.facilities.length} selected)</h4>
                <div className="flex flex-wrap gap-1.5">
                  {Array.from(new Set([...PRESET_FACILITIES, ...form.facilities])).map((fac) => {
                    const active = form.facilities.includes(fac);
                    return (
                      <button
                        key={fac}
                        type="button"
                        onClick={() => toggleArrayItem('facilities', fac)}
                        className={`px-2.5 py-1 rounded-full border transition ${
                          active ? 'bg-brand-600 text-white border-brand-600 font-semibold' : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        {fac}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customFacility}
                    onChange={(e) => setCustomFacility(e.target.value)}
                    placeholder="Add custom facility..."
                    className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (customFacility.trim()) {
                        toggleArrayItem('facilities', customFacility.trim());
                        setCustomFacility('');
                      }
                    }}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 text-white font-semibold"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Section 7: Description */}
              <div className="space-y-2 border-t border-slate-100 pt-4">
                <h4 className="font-bold text-sky-700 uppercase tracking-wider">7. Description / About Hospital</h4>
                <textarea
                  rows={4}
                  value={form.about}
                  onChange={(e) => setForm({ ...form, about: e.target.value })}
                  placeholder="Describe clinical excellence, international patient desk, robotic/transplant centres..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700"
                >
                  {editingId ? 'Save Changes' : 'Onboard Hospital'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Doctor Roster Manager Modal */}
      {doctorModalHospital && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-3 sm:p-6">
          <div className="w-full max-w-2xl max-h-[90vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-sky-600">{doctorModalHospital.city_name}</p>
                <h3 className="text-base font-bold text-slate-900">Doctors — {doctorModalHospital.name}</h3>
              </div>
              <button type="button" onClick={() => setDoctorModalHospital(null)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-5 text-xs">
              <form onSubmit={handleAddDoctor} className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-3">
                <p className="font-bold text-slate-900">Add Doctor to Hospital</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    required
                    type="text"
                    placeholder="Doctor Full Name *"
                    value={newDoc.full_name}
                    onChange={(e) => setNewDoc({ ...newDoc, full_name: e.target.value })}
                    className="rounded-xl border border-slate-300 px-3 py-2 bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Designation"
                    value={newDoc.designation}
                    onChange={(e) => setNewDoc({ ...newDoc, designation: e.target.value })}
                    className="rounded-xl border border-slate-300 px-3 py-2 bg-white"
                  />
                  <select
                    value={newDoc.speciality_name}
                    onChange={(e) => setNewDoc({ ...newDoc, speciality_name: e.target.value })}
                    className="rounded-xl border border-slate-300 px-3 py-2 bg-white"
                  >
                    {SPECIALITIES_LIST.map((s) => (
                      <option key={s.name} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Medical Reg. Number"
                    value={newDoc.registration_number}
                    onChange={(e) => setNewDoc({ ...newDoc, registration_number: e.target.value })}
                    className="rounded-xl border border-slate-300 px-3 py-2 bg-white"
                  />
                  <input
                    type="number"
                    placeholder="Experience (Years)"
                    value={newDoc.experience_years}
                    onChange={(e) => setNewDoc({ ...newDoc, experience_years: Number(e.target.value) })}
                    className="rounded-xl border border-slate-300 px-3 py-2 bg-white"
                  />
                  <input
                    type="number"
                    placeholder="Consult Fee (INR)"
                    value={newDoc.consultation_fee_inr}
                    onChange={(e) => setNewDoc({ ...newDoc, consultation_fee_inr: Number(e.target.value) })}
                    className="rounded-xl border border-slate-300 px-3 py-2 bg-white"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Languages (comma separated)"
                  value={newDoc.languages}
                  onChange={(e) => setNewDoc({ ...newDoc, languages: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white"
                />
                <button type="submit" className="px-4 py-2 rounded-xl bg-sky-500 text-white font-semibold hover:bg-sky-600">
                  + Add Doctor
                </button>
              </form>

              <div className="space-y-2">
                {doctors.map((d) => (
                  <div key={d.doctor_id} className="flex items-center justify-between p-3 rounded-xl border border-slate-200">
                    <div>
                      <p className="font-bold text-slate-900">{d.full_name}</p>
                      <p className="text-slate-500">
                        {d.designation} • {d.speciality_name} • {d.experience_years} yrs • INR {d.consultation_fee_inr}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteDoctor(d.doctor_id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                      title="Remove doctor"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {doctors.length === 0 && (
                  <p className="text-center text-slate-400 py-4">No doctors added to this hospital yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
